import type { APIRoute } from 'astro';
import { and, eq } from 'drizzle-orm';
import { getDb, postTranslations, posts } from '../../../db';
import { guardAdminMutation } from '../../../lib/auth';
import { addRevision, findLanguage, findMedia, slugInUse, uniqueSlug } from '../../../lib/server/cms';
import { formString, readForm, redirectWith } from '../../../lib/server/http';
import { sanitizeArticleHtml } from '../../../lib/server/sanitize';
import {
	firstIssue,
	parseDateInput,
	slugifyTitle,
	translationInputSchema
} from '../../../lib/validation';

export const POST: APIRoute = async (context) => {
	const form = await readForm(context);
	const guard = await guardAdminMutation(context, form ?? undefined);
	if (!guard.ok) return guard.response;

	const postIdRaw = form ? formString(form, 'postId') : '';
	const backTo = postIdRaw ? `/admin/posts/${postIdRaw}` : '/admin/posts';
	if (!form) return redirectWith(backTo, { error: 'Invalid form submission.' });

	const db = getDb();
	const intentRaw = formString(form, 'intent') || 'save';

	// ---------- Delete translation ----------
	if (intentRaw === 'delete') {
		const translationId = formString(form, 'translationId');
		try {
			if (!translationId) return redirectWith(backTo, { error: 'Translation not found.' });
			const existing = (
				await db.select().from(postTranslations).where(eq(postTranslations.id, translationId)).limit(1)
			)[0];
			if (!existing || existing.postId !== postIdRaw) {
				return redirectWith(backTo, { error: 'Translation not found.' });
			}
			await db.delete(postTranslations).where(eq(postTranslations.id, translationId));
			await db.update(posts).set({ updatedAt: Date.now() }).where(eq(posts.id, postIdRaw));
			return redirectWith(backTo, { notice: 'Translation deleted.' });
		} catch (error) {
			console.error('[admin/translations] delete failed', error);
			return redirectWith(backTo, { error: 'Unable to delete the translation.' });
		}
	}

	const parsed = translationInputSchema.safeParse({
		postId: postIdRaw,
		translationId: formString(form, 'translationId'),
		languageId: formString(form, 'languageId'),
		title: formString(form, 'title'),
		slug: formString(form, 'slug'),
		excerpt: formString(form, 'excerpt'),
		content: formString(form, 'content'),
		status: formString(form, 'status') || 'draft',
		publishedAt: formString(form, 'publishedAt'),
		metaTitle: formString(form, 'metaTitle'),
		metaDescription: formString(form, 'metaDescription'),
		canonicalUrl: formString(form, 'canonicalUrl'),
		featuredMediaId: formString(form, 'featuredMediaId'),
		featuredAlt: formString(form, 'featuredAlt'),
		intent: intentRaw
	});
	if (!parsed.success) {
		return redirectWith(backTo, { error: firstIssue(parsed.error) });
	}
	const input = parsed.data;
	const anchor = formString(form, 'languageCode') ? `translation-${formString(form, 'languageCode')}` : '';

	try {
		const post = (await db.select().from(posts).where(eq(posts.id, input.postId)).limit(1))[0];
		if (!post) return redirectWith('/admin/posts', { error: 'Post not found.' });
		const language = await findLanguage(db, input.languageId);
		if (!language) return redirectWith(backTo, { error: 'Choose a valid language.' });

		const existing = input.translationId
			? (
					await db
						.select()
						.from(postTranslations)
						.where(eq(postTranslations.id, input.translationId))
						.limit(1)
				)[0]
			: undefined;
		if (
			input.translationId &&
			(!existing || existing.postId !== post.id || existing.languageId !== language.id)
		) {
			return redirectWith(backTo, { error: 'Translation not found.' });
		}
		if (!existing) {
			const dup = await db
				.select({ id: postTranslations.id })
				.from(postTranslations)
				.where(
					and(
						eq(postTranslations.postId, post.id),
						eq(postTranslations.languageId, language.id)
					)
				)
				.limit(1);
			if (dup.length > 0) {
				return redirectWith(backTo, {
					error: 'This language already has a translation for this post.',
					lang: language.code
				});
			}
		}

		let slug: string;
		if (input.slug !== '') {
			slug = input.slug;
			if (await slugInUse(db, 'post', language.id, slug, existing?.id ?? '')) {
				return redirectWith(
					backTo,
					{ error: 'That slug is already used in this language.', lang: language.code },
					anchor
				);
			}
		} else {
			slug = await uniqueSlug(
				db,
				'post',
				language.id,
				existing?.slug || slugifyTitle(input.title) || 'untitled',
				existing?.id ?? ''
			);
		}

		const featured = input.featuredMediaId ? await findMedia(db, input.featuredMediaId) : null;
		if (input.featuredMediaId && !featured) {
			return redirectWith(backTo, { error: 'Featured image not found.', lang: language.code }, anchor);
		}

		const now = Date.now();
		const content = sanitizeArticleHtml(input.content);
		const dateInput = parseDateInput(input.publishedAt);
		let status = input.status;
		let publishedAt: number | null;
		if (input.intent === 'publish') {
			status = 'published';
			publishedAt = dateInput ?? existing?.publishedAt ?? now;
		} else if (input.intent === 'unpublish') {
			status = 'draft';
			publishedAt = existing?.publishedAt ?? dateInput ?? null;
		} else {
			publishedAt = dateInput ?? existing?.publishedAt ?? (status === 'published' ? now : null);
		}

		const values = {
			title: input.title,
			slug,
			excerpt: input.excerpt,
			content,
			status,
			featuredMediaId: featured?.id ?? null,
			featuredAlt: input.featuredAlt || null,
			metaTitle: input.metaTitle || null,
			metaDescription: input.metaDescription || null,
			canonicalUrl: input.canonicalUrl || null,
			publishedAt,
			updatedAt: now
		};

		let translationId = existing?.id ?? '';
		if (existing) {
			await db.update(postTranslations).set(values).where(eq(postTranslations.id, existing.id));
		} else {
			translationId = crypto.randomUUID();
			await db.insert(postTranslations).values({
				id: translationId,
				postId: post.id,
				languageId: language.id,
				createdAt: now,
				...values
			});
		}
		await db.update(posts).set({ updatedAt: now }).where(eq(posts.id, post.id));
		await addRevision(db, translationId, input.title, content, guard.user.id);

		const notice =
			input.intent === 'publish'
				? 'Translation published.'
				: input.intent === 'unpublish'
					? 'Translation unpublished.'
					: 'Translation saved.';
		return redirectWith(backTo, { notice, lang: language.code }, `translation-${language.code}`);
	} catch (error) {
		console.error('[admin/translations] save failed', error);
		return redirectWith(backTo, { error: 'Unable to save the translation. Try again.' });
	}
};
