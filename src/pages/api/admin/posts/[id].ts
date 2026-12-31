import type { APIRoute } from 'astro';
import { eq, inArray } from 'drizzle-orm';
import {
	categories,
	getDb,
	postCategories,
	postTags,
	posts,
	tags,
	users
} from '../../../../db';
import { guardAdminMutation } from '../../../../lib/auth';
import { formString, formStrings, readForm, redirectWith } from '../../../../lib/server/http';
import { SLUG_PATTERN } from '../../../../lib/validation';

/** Post-level metadata (author, relation key, categories, tags) and post deletion. */
export const POST: APIRoute = async (context) => {
	const postId = context.params.id ?? '';
	const form = await readForm(context);
	const guard = await guardAdminMutation(context, form ?? undefined);
	if (!guard.ok) return guard.response;
	const backTo = `/admin/posts/${postId}`;
	if (!form) return redirectWith(backTo, { error: 'Invalid form submission.' });

	const db = getDb();
	const intent = formString(form, 'intent') || 'meta';

	try {
		const post = (await db.select().from(posts).where(eq(posts.id, postId)).limit(1))[0];
		if (!post) return redirectWith('/admin/posts', { error: 'Post not found.' });

		if (intent === 'delete') {
			await db.delete(posts).where(eq(posts.id, postId));
			return redirectWith('/admin/posts', { notice: 'Post deleted.' });
		}

		const authorId = formString(form, 'authorId');
		let validAuthorId: string | null = null;
		if (authorId) {
			const author = (
				await db.select({ id: users.id }).from(users).where(eq(users.id, authorId)).limit(1)
			)[0];
			if (!author) return redirectWith(backTo, { error: 'Choose a valid author.' });
			validAuthorId = author.id;
		}

		const relationKeyRaw = formString(form, 'relationKey').trim().toLowerCase();
		if (relationKeyRaw && !SLUG_PATTERN.test(relationKeyRaw)) {
			return redirectWith(backTo, {
				error: 'Relation key must use lowercase letters, numbers and single hyphens.'
			});
		}

		const categoryIds = [...new Set(formStrings(form, 'categoryIds'))];
		const tagIds = [...new Set(formStrings(form, 'tagIds'))];

		const validCategoryIds =
			categoryIds.length > 0
				? (await db.select({ id: categories.id }).from(categories).where(inArray(categories.id, categoryIds))).map(
						(row) => row.id
					)
				: [];
		const validTagIds =
			tagIds.length > 0
				? (await db.select({ id: tags.id }).from(tags).where(inArray(tags.id, tagIds))).map((row) => row.id)
				: [];

		await db
			.update(posts)
			.set({
				authorId: validAuthorId,
				relationKey: relationKeyRaw || null,
				updatedAt: Date.now()
			})
			.where(eq(posts.id, postId));

		await db.delete(postCategories).where(eq(postCategories.postId, postId));
		if (validCategoryIds.length > 0) {
			await db
				.insert(postCategories)
				.values(validCategoryIds.map((categoryId) => ({ postId, categoryId })));
		}
		await db.delete(postTags).where(eq(postTags.postId, postId));
		if (validTagIds.length > 0) {
			await db.insert(postTags).values(validTagIds.map((tagId) => ({ postId, tagId })));
		}

		return redirectWith(backTo, { notice: 'Post settings saved.' });
	} catch (error) {
		console.error('[admin/posts/[id]] failed', error);
		return redirectWith(backTo, { error: 'Unable to update the post. Try again.' });
	}
};
