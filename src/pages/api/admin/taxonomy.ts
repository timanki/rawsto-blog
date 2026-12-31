import type { APIRoute } from 'astro';
import { and, eq } from 'drizzle-orm';
import {
	categories,
	categoryTranslations,
	getDb,
	postCategories,
	postTags,
	tagTranslations,
	tags
} from '../../../db';
import { guardAdminMutation } from '../../../lib/auth';
import { findLanguage, slugInUse } from '../../../lib/server/cms';
import { formString, readForm, redirectWith } from '../../../lib/server/http';
import {
	SLUG_PATTERN,
	firstIssue,
	slugifyTitle,
	taxonomyInputSchema
} from '../../../lib/validation';

async function categoryParentChain(
	db: ReturnType<typeof getDb>,
	startId: string | null
): Promise<string[]> {
	const chain: string[] = [];
	let cursor = startId;
	for (let i = 0; cursor && i < 60; i += 1) {
		chain.push(cursor);
		const row = (
			await db
				.select({ parentId: categories.parentId })
				.from(categories)
				.where(eq(categories.id, cursor))
				.limit(1)
		)[0];
		cursor = row?.parentId ?? null;
	}
	return chain;
}

/** CRUD for categories and tags (entity + per-language translations). */
export const POST: APIRoute = async (context) => {
	const form = await readForm(context);
	const guard = await guardAdminMutation(context, form ?? undefined);
	if (!guard.ok) return guard.response;
	const rawEntity = form ? formString(form, 'entity') : 'category';
	const fallbackBack = rawEntity === 'tag' ? '/admin/tags' : '/admin/categories';
	if (!form) return redirectWith(fallbackBack, { error: 'Invalid form submission.' });

	const parsed = taxonomyInputSchema.safeParse({
		entity: rawEntity,
		intent: formString(form, 'intent') || 'create',
		entityId: formString(form, 'entityId'),
		translationId: formString(form, 'translationId'),
		languageId: formString(form, 'languageId'),
		name: formString(form, 'name'),
		slug: formString(form, 'slug'),
		parentId: formString(form, 'parentId')
	});
	if (!parsed.success) return redirectWith(fallbackBack, { error: firstIssue(parsed.error) });
	const input = parsed.data;
	const isCategory = input.entity === 'category';
	const back = isCategory ? '/admin/categories' : '/admin/tags';
	const db = getDb();

	try {
		// ---------- Delete ----------
		if (input.intent === 'delete') {
			if (!input.entityId) return redirectWith(back, { error: 'Item not found.' });
			if (isCategory) {
				const children = await db
					.select({ id: categories.id })
					.from(categories)
					.where(eq(categories.parentId, input.entityId))
					.limit(1);
				if (children.length > 0) {
					return redirectWith(back, {
						error: 'Delete or move child categories before deleting this one.'
					});
				}
				const links = await db
					.select({ postId: postCategories.postId })
					.from(postCategories)
					.where(eq(postCategories.categoryId, input.entityId))
					.limit(1);
				if (links.length > 0) {
					return redirectWith(back, {
						error: 'This category is linked to posts. Remove those links first.'
					});
				}
				await db.delete(categories).where(eq(categories.id, input.entityId));
				return redirectWith(back, { notice: 'Category deleted.' });
			}
			const links = await db
				.select({ postId: postTags.postId })
				.from(postTags)
				.where(eq(postTags.tagId, input.entityId))
				.limit(1);
			if (links.length > 0) {
				return redirectWith(back, { error: 'This tag is linked to posts. Remove those links first.' });
			}
			await db.delete(tags).where(eq(tags.id, input.entityId));
			return redirectWith(back, { notice: 'Tag deleted.' });
		}

		// ---------- Create / update ----------
		const language = await findLanguage(db, input.languageId);
		if (!language) return redirectWith(back, { error: 'Choose a valid language.' });
		const name = input.name.trim();
		if (!name) return redirectWith(back, { error: 'Name is required.' });
		const slug = input.slug || slugifyTitle(name);
		if (!slug || !SLUG_PATTERN.test(slug)) {
			return redirectWith(back, {
				error: 'Slug must use lowercase letters, numbers and single hyphens.'
			});
		}
		const now = Date.now();

		// Create new entity + first translation
		if (input.intent === 'create' || !input.entityId) {
			if (await slugInUse(db, input.entity, language.id, slug)) {
				return redirectWith(back, { error: 'That slug is already used in this language.' });
			}
			const entityId = crypto.randomUUID();
			if (isCategory) {
				let parentId: string | null = null;
				if (input.parentId) {
					const parent = (
						await db.select().from(categories).where(eq(categories.id, input.parentId)).limit(1)
					)[0];
					if (!parent) return redirectWith(back, { error: 'Parent category not found.' });
					parentId = parent.id;
				}
				await db.insert(categories).values({ id: entityId, parentId, createdAt: now, updatedAt: now });
				await db.insert(categoryTranslations).values({
					id: crypto.randomUUID(),
					categoryId: entityId,
					languageId: language.id,
					name,
					slug
				});
				return redirectWith(back, { notice: 'Category created.' });
			}
			await db.insert(tags).values({ id: entityId, createdAt: now, updatedAt: now });
			await db.insert(tagTranslations).values({
				id: crypto.randomUUID(),
				tagId: entityId,
				languageId: language.id,
				name,
				slug
			});
			return redirectWith(back, { notice: 'Tag created.' });
		}

		// Update entity (+ edit existing translation or add a new language)
		if (isCategory) {
			const entity = (
				await db.select().from(categories).where(eq(categories.id, input.entityId)).limit(1)
			)[0];
			if (!entity) return redirectWith(back, { error: 'Category not found.' });

			let translation: typeof categoryTranslations.$inferSelect | undefined;
			if (input.translationId) {
				translation = (
					await db
						.select()
						.from(categoryTranslations)
						.where(eq(categoryTranslations.id, input.translationId))
						.limit(1)
				)[0];
				if (!translation || translation.categoryId !== entity.id) {
					return redirectWith(back, { error: 'Translation not found.' });
				}
			} else {
				const dup = await db
					.select({ id: categoryTranslations.id })
					.from(categoryTranslations)
					.where(
						and(
							eq(categoryTranslations.categoryId, entity.id),
							eq(categoryTranslations.languageId, language.id)
						)
					)
					.limit(1);
				if (dup.length > 0) {
					return redirectWith(back, { error: 'This language already has a translation.' });
				}
			}
			if (await slugInUse(db, 'category', language.id, slug, translation?.id ?? '')) {
				return redirectWith(back, { error: 'That slug is already used in this language.' });
			}

			let parentId: string | null = null;
			if (input.parentId) {
				if (input.parentId === entity.id) {
					return redirectWith(back, { error: 'A category cannot be its own parent.' });
				}
				const parent = (
					await db.select().from(categories).where(eq(categories.id, input.parentId)).limit(1)
				)[0];
				if (!parent) return redirectWith(back, { error: 'Parent category not found.' });
				const chain = await categoryParentChain(db, parent.parentId);
				if (chain.includes(entity.id)) {
					return redirectWith(back, {
						error: 'Cannot move a category under one of its own descendants.'
					});
				}
				parentId = parent.id;
			}
			await db.update(categories).set({ parentId, updatedAt: now }).where(eq(categories.id, entity.id));
			if (translation) {
				await db
					.update(categoryTranslations)
					.set({ name, slug, languageId: language.id })
					.where(eq(categoryTranslations.id, translation.id));
			} else {
				await db.insert(categoryTranslations).values({
					id: crypto.randomUUID(),
					categoryId: entity.id,
					languageId: language.id,
					name,
					slug
				});
			}
			return redirectWith(back, { notice: 'Category saved.' });
		}

		const tag = (
			await db.select().from(tags).where(eq(tags.id, input.entityId)).limit(1)
		)[0];
		if (!tag) return redirectWith(back, { error: 'Tag not found.' });
		let translation: typeof tagTranslations.$inferSelect | undefined;
		if (input.translationId) {
			translation = (
				await db.select().from(tagTranslations).where(eq(tagTranslations.id, input.translationId)).limit(1)
			)[0];
			if (!translation || translation.tagId !== tag.id) {
				return redirectWith(back, { error: 'Translation not found.' });
			}
		} else {
			const dup = await db
				.select({ id: tagTranslations.id })
				.from(tagTranslations)
				.where(and(eq(tagTranslations.tagId, tag.id), eq(tagTranslations.languageId, language.id)))
				.limit(1);
			if (dup.length > 0) {
				return redirectWith(back, { error: 'This language already has a translation.' });
			}
		}
		if (await slugInUse(db, 'tag', language.id, slug, translation?.id ?? '')) {
			return redirectWith(back, { error: 'That slug is already used in this language.' });
		}
		await db.update(tags).set({ updatedAt: now }).where(eq(tags.id, tag.id));
		if (translation) {
			await db
				.update(tagTranslations)
				.set({ name, slug, languageId: language.id })
				.where(eq(tagTranslations.id, translation.id));
		} else {
			await db.insert(tagTranslations).values({
				id: crypto.randomUUID(),
				tagId: tag.id,
				languageId: language.id,
				name,
				slug
			});
		}
		return redirectWith(back, { notice: 'Tag saved.' });
	} catch (error) {
		console.error('[admin/taxonomy] failed', error);
		return redirectWith(back, { error: 'Unable to save. Try again.' });
	}
};
