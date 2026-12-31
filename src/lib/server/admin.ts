import { count, desc, eq, inArray } from 'drizzle-orm';
import {
	categories,
	categoryTranslations,
	languages,
	media,
	postCategories,
	postRevisions,
	postTags,
	postTranslations,
	posts,
	tagTranslations,
	tags,
	users,
	type AppDb
} from '../../db';
import { getLanguages } from './settings';

export type AdminTranslation = typeof postTranslations.$inferSelect & {
	languageCode: string;
	languageName: string;
	languageNative: string;
	languageActive: boolean;
};
export type AdminRevision = typeof postRevisions.$inferSelect & { authorName: string | null };

export async function listAuthors(db: AppDb) {
	return db
		.select({ id: users.id, name: users.name, email: users.email, role: users.role })
		.from(users)
		.where(eq(users.isActive, true))
		.orderBy(users.name);
}

export async function listMediaAdmin(db: AppDb) {
	return db
		.select({
			id: media.id,
			objectKey: media.objectKey,
			originalFilename: media.originalFilename,
			mimeType: media.mimeType,
			fileSize: media.fileSize,
			width: media.width,
			height: media.height,
			altText: media.altText,
			createdAt: media.createdAt,
			uploadedByName: users.name
		})
		.from(media)
		.leftJoin(users, eq(users.id, media.uploadedBy))
		.orderBy(desc(media.createdAt));
}

export type AdminPostListRow = {
	id: string;
	relationKey: string | null;
	authorId: string | null;
	authorName: string | null;
	createdAt: number;
	updatedAt: number;
	translations: {
		id: string;
		languageId: string;
		languageCode: string;
		languageNative: string;
		title: string;
		slug: string;
		status: 'draft' | 'published' | 'scheduled';
		updatedAt: number;
	}[];
};

export async function listPostsAdmin(db: AppDb): Promise<AdminPostListRow[]> {
	const postRows = await db
		.select({
			id: posts.id,
			relationKey: posts.relationKey,
			authorId: posts.authorId,
			authorName: users.name,
			createdAt: posts.createdAt,
			updatedAt: posts.updatedAt
		})
		.from(posts)
		.leftJoin(users, eq(users.id, posts.authorId))
		.orderBy(desc(posts.updatedAt));
	const translationRows = await db
		.select({
			id: postTranslations.id,
			postId: postTranslations.postId,
			languageId: postTranslations.languageId,
			languageCode: languages.code,
			languageNative: languages.nativeName,
			title: postTranslations.title,
			slug: postTranslations.slug,
			status: postTranslations.status,
			updatedAt: postTranslations.updatedAt
		})
		.from(postTranslations)
		.innerJoin(languages, eq(languages.id, postTranslations.languageId));

	return postRows.map((post) => ({
		...post,
		translations: translationRows
			.filter((row) => row.postId === post.id)
			.map(({ postId: _postId, ...rest }) => rest)
	}));
}

export async function getPostAdmin(db: AppDb, postId: string) {
	const postRows = await db
		.select({
			id: posts.id,
			authorId: posts.authorId,
			relationKey: posts.relationKey,
			createdAt: posts.createdAt,
			updatedAt: posts.updatedAt,
			authorName: users.name
		})
		.from(posts)
		.leftJoin(users, eq(users.id, posts.authorId))
		.where(eq(posts.id, postId))
		.limit(1);
	const post = postRows[0];
	if (!post) return null;

	const translationRows = await db
		.select({ translation: postTranslations, language: languages })
		.from(postTranslations)
		.innerJoin(languages, eq(languages.id, postTranslations.languageId))
		.where(eq(postTranslations.postId, postId))
		.orderBy(languages.createdAt);
	const translations: AdminTranslation[] = translationRows.map(({ translation, language }) => ({
		...translation,
		languageCode: language.code,
		languageName: language.name,
		languageNative: language.nativeName,
		languageActive: language.isActive
	}));

	const translationIds = translations.map((row) => row.id);
	const revisions =
		translationIds.length > 0
			? await db
					.select({
						id: postRevisions.id,
						postTranslationId: postRevisions.postTranslationId,
						title: postRevisions.title,
						content: postRevisions.content,
						createdBy: postRevisions.createdBy,
						createdAt: postRevisions.createdAt,
						authorName: users.name
					})
					.from(postRevisions)
					.leftJoin(users, eq(users.id, postRevisions.createdBy))
					.where(inArray(postRevisions.postTranslationId, translationIds))
					.orderBy(desc(postRevisions.createdAt))
			: [];

	const categoryLinks = await db
		.select({ categoryId: postCategories.categoryId })
		.from(postCategories)
		.where(eq(postCategories.postId, postId));
	const tagLinks = await db
		.select({ tagId: postTags.tagId })
		.from(postTags)
		.where(eq(postTags.postId, postId));

	return {
		post,
		translations,
		revisionsByTranslation: new Map<string, AdminRevision[]>(
			translationIds.map((id) => [
				id,
				revisions.filter((revision) => revision.postTranslationId === id) as AdminRevision[]
			])
		),
		selectedCategoryIds: categoryLinks.map((link) => link.categoryId),
		selectedTagIds: tagLinks.map((link) => link.tagId),
		languages: await getLanguages(db),
		mediaList: await listMediaAdmin(db),
		categories: await listCategoriesAdmin(db),
		tags: await listTagsAdmin(db),
		authors: await listAuthors(db)
	};
}

export async function listCategoriesAdmin(db: AppDb) {
	const rows = await db
		.select({ category: categories, translation: categoryTranslations, language: languages })
		.from(categories)
		.leftJoin(categoryTranslations, eq(categoryTranslations.categoryId, categories.id))
		.leftJoin(languages, eq(languages.id, categoryTranslations.languageId))
		.orderBy(categories.createdAt);
	const map = new Map<
		string,
		{
			id: string;
			parentId: string | null;
			createdAt: number;
			updatedAt: number;
			translations: {
				id: string;
				languageId: string;
				languageCode: string;
				languageNative: string;
				name: string;
				slug: string;
			}[];
		}
	>();
	for (const row of rows) {
		let item = map.get(row.category.id);
		if (!item) {
			item = {
				id: row.category.id,
				parentId: row.category.parentId,
				createdAt: row.category.createdAt,
				updatedAt: row.category.updatedAt,
				translations: []
			};
			map.set(row.category.id, item);
		}
		if (row.translation && row.language) {
			item.translations.push({
				id: row.translation.id,
				languageId: row.translation.languageId,
				languageCode: row.language.code,
				languageNative: row.language.nativeName,
				name: row.translation.name,
				slug: row.translation.slug
			});
		}
	}
	return [...map.values()];
}

export async function listTagsAdmin(db: AppDb) {
	const rows = await db
		.select({ tag: tags, translation: tagTranslations, language: languages })
		.from(tags)
		.leftJoin(tagTranslations, eq(tagTranslations.tagId, tags.id))
		.leftJoin(languages, eq(languages.id, tagTranslations.languageId))
		.orderBy(tags.createdAt);
	const map = new Map<
		string,
		{
			id: string;
			createdAt: number;
			updatedAt: number;
			translations: {
				id: string;
				languageId: string;
				languageCode: string;
				languageNative: string;
				name: string;
				slug: string;
			}[];
		}
	>();
	for (const row of rows) {
		let item = map.get(row.tag.id);
		if (!item) {
			item = {
				id: row.tag.id,
				createdAt: row.tag.createdAt,
				updatedAt: row.tag.updatedAt,
				translations: []
			};
			map.set(row.tag.id, item);
		}
		if (row.translation && row.language) {
			item.translations.push({
				id: row.translation.id,
				languageId: row.translation.languageId,
				languageCode: row.language.code,
				languageNative: row.language.nativeName,
				name: row.translation.name,
				slug: row.translation.slug
			});
		}
	}
	return [...map.values()];
}

export async function getDashboardData(db: AppDb) {
	const totalPosts = (await db.select({ value: count() }).from(posts))[0]?.value ?? 0;
	const languageRows = await getLanguages(db);
	const translationRows = await db
		.select({
			postId: postTranslations.postId,
			languageId: postTranslations.languageId,
			status: postTranslations.status
		})
		.from(postTranslations);

	const published = translationRows.filter((row) => row.status === 'published').length;
	const draft = translationRows.filter((row) => row.status === 'draft').length;
	const scheduled = translationRows.filter((row) => row.status === 'scheduled').length;

	const perLanguage = languageRows.map((language) => {
		const rows = translationRows.filter((row) => row.languageId === language.id);
		const translatedPosts = new Set(rows.map((row) => row.postId)).size;
		return {
			id: language.id,
			code: language.code,
			nativeName: language.nativeName,
			isActive: language.isActive,
			published: rows.filter((row) => row.status === 'published').length,
			draft: rows.filter((row) => row.status === 'draft').length,
			untranslated: Math.max(0, totalPosts - translatedPosts)
		};
	});

	const recentRows = await db
		.select({
			id: postRevisions.id,
			postTranslationId: postRevisions.postTranslationId,
			title: postRevisions.title,
			createdAt: postRevisions.createdAt,
			authorName: users.name,
			postId: postTranslations.postId,
			languageCode: languages.code,
			translationTitle: postTranslations.title
		})
		.from(postRevisions)
		.innerJoin(postTranslations, eq(postTranslations.id, postRevisions.postTranslationId))
		.innerJoin(languages, eq(languages.id, postTranslations.languageId))
		.leftJoin(users, eq(users.id, postRevisions.createdBy))
		.orderBy(desc(postRevisions.createdAt))
		.limit(6);

	return { totalPosts, totalTranslations: translationRows.length, published, draft, scheduled, perLanguage, recent: recentRows };
}

export async function getAccountUser(db: AppDb, userId: string) {
	const row = (
		await db
			.select({ id: users.id, name: users.name, email: users.email, role: users.role, createdAt: users.createdAt, updatedAt: users.updatedAt })
			.from(users)
			.where(eq(users.id, userId))
			.limit(1)
	)[0];
	return row ?? null;
}

export async function getPreviewTranslation(db: AppDb, translationId: string) {
	const rows = await db
		.select({
			translation: postTranslations,
			language: languages,
			post: posts,
			authorName: users.name,
			mediaKey: media.objectKey,
			mediaAlt: media.altText
		})
		.from(postTranslations)
		.innerJoin(languages, eq(languages.id, postTranslations.languageId))
		.innerJoin(posts, eq(posts.id, postTranslations.postId))
		.leftJoin(users, eq(users.id, posts.authorId))
		.leftJoin(media, eq(media.id, postTranslations.featuredMediaId))
		.where(eq(postTranslations.id, translationId))
		.limit(1);
	return rows[0] ?? null;
}
