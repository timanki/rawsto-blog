import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { getDb, postTranslations, posts } from '../../../../db';
import { guardAdminMutation } from '../../../../lib/auth';
import { addRevision, findLanguage, slugInUse } from '../../../../lib/server/cms';
import { sanitizeArticleHtml } from '../../../../lib/server/sanitize';
import { bulkTranslationsSchema, firstIssue } from '../../../../lib/validation';

// Non-AI bulk save used after the admin reviews AI translations. New languages are created as
// drafts; existing translations are updated in place and keep their current status/publishedAt.
// Every change is sanitized again and recorded in revision history.

function jsonResponse(data: unknown, status = 200): Response {
	return new Response(JSON.stringify(data), {
		status,
		headers: { 'Content-Type': 'application/json; charset=utf-8' }
	});
}

export const POST: APIRoute = async (context) => {
	const guard = await guardAdminMutation(context);
	if (!guard.ok) return guard.response;

	const contentLength = Number(context.request.headers.get('content-length') || '0');
	if (Number.isFinite(contentLength) && contentLength > 2_000_000) {
		return jsonResponse({ error: 'Request body is too large.', code: 'payload_too_large' }, 413);
	}

	let raw: unknown;
	try {
		raw = await context.request.json();
	} catch {
		return jsonResponse({ error: 'Invalid JSON body.', code: 'bad_request' }, 400);
	}

	const parsed = bulkTranslationsSchema.safeParse(raw);
	if (!parsed.success) {
		return jsonResponse({ error: firstIssue(parsed.error), code: 'bad_request' }, 400);
	}
	const input = parsed.data;

	const seenLanguages = new Set<string>();
	for (const item of input.translations) {
		if (seenLanguages.has(item.languageId)) {
			return jsonResponse(
				{ error: 'Each language can only be saved once per request.', code: 'duplicate_language' },
				400
			);
		}
		seenLanguages.add(item.languageId);
	}

	const db = getDb();
	try {
		const post = (
			await db.select({ id: posts.id }).from(posts).where(eq(posts.id, input.postId)).limit(1)
		)[0];
		if (!post) {
			return jsonResponse({ error: 'Post not found.', code: 'not_found' }, 404);
		}

		const existingRows = await db
			.select()
			.from(postTranslations)
			.where(eq(postTranslations.postId, post.id));
		const existingByLanguage = new Map(existingRows.map((row) => [row.languageId, row]));

		// Validate everything before writing anything so a slug conflict or invalid field does not
		// leave a half-applied set of translations.
		const fieldErrors: Record<string, string> = {};
		const planned: {
			item: (typeof input.translations)[number];
			languageCode: string;
			existing: (typeof existingRows)[number] | undefined;
			content: string;
		}[] = [];

		for (const item of input.translations) {
			const language = await findLanguage(db, item.languageId);
			if (!language || !language.isActive) {
				fieldErrors[item.languageId] = 'Choose an active language.';
				continue;
			}
			const existing = existingByLanguage.get(item.languageId);
			const content = sanitizeArticleHtml(item.content);
			if (!content) {
				fieldErrors[item.languageId] = 'Content is empty after sanitization.';
				continue;
			}
			if (await slugInUse(db, 'post', language.id, item.slug, existing?.id ?? '')) {
				fieldErrors[item.languageId] = 'That slug is already used in this language.';
				continue;
			}
			planned.push({ item, languageCode: language.code, existing, content });
		}

		if (Object.keys(fieldErrors).length > 0) {
			return jsonResponse(
				{ error: 'Some translations could not be saved. Fix the highlighted fields.', code: 'validation_error', fieldErrors },
				400
			);
		}

		const sourceTranslation =
			(input.sourceLanguageId && existingByLanguage.get(input.sourceLanguageId)) ||
			existingRows.find((row) => row.featuredMediaId) ||
			existingRows[0] ||
			undefined;
		const fallbackMediaId = sourceTranslation?.featuredMediaId ?? null;
		const now = Date.now();
		const results: {
			languageId: string;
			languageCode: string;
			translationId: string;
			created: boolean;
			status: string;
		}[] = [];

		for (const entry of planned) {
			const { item, languageCode, existing, content } = entry;
			const sharedValues = {
				title: item.title,
				slug: item.slug,
				excerpt: item.excerpt,
				content,
				metaTitle: item.metaTitle || null,
				metaDescription: item.metaDescription || null,
				featuredAlt: item.featuredAlt || null,
				updatedAt: now
			};

			if (existing) {
				await db
					.update(postTranslations)
					.set(sharedValues)
					.where(eq(postTranslations.id, existing.id));
				await addRevision(db, existing.id, item.title, content, guard.user.id);
				results.push({
					languageId: item.languageId,
					languageCode,
					translationId: existing.id,
					created: false,
					status: existing.status
				});
			} else {
				const translationId = crypto.randomUUID();
				await db.insert(postTranslations).values({
					id: translationId,
					postId: post.id,
					languageId: item.languageId,
					...sharedValues,
					status: 'draft',
					featuredMediaId: fallbackMediaId,
					canonicalUrl: null,
					publishedAt: null,
					createdAt: now
				});
				await addRevision(db, translationId, item.title, content, guard.user.id);
				results.push({
					languageId: item.languageId,
					languageCode,
					translationId,
					created: true,
					status: 'draft'
				});
			}
		}

		await db.update(posts).set({ updatedAt: now }).where(eq(posts.id, post.id));
		return jsonResponse({ ok: true, results });
	} catch (error) {
		console.error('[translations/bulk] save failed', error);
		return jsonResponse(
			{ error: 'Unable to save the translations. Try again.', code: 'internal_error' },
			500
		);
	}
};
