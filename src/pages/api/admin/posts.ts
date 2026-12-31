import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { getDb, postTranslations, posts } from '../../../db';
import { guardAdminMutation } from '../../../lib/auth';
import { addRevision, findLanguage, findMedia, slugInUse, uniqueSlug } from '../../../lib/server/cms';
import { formString, readForm, redirectWith } from '../../../lib/server/http';
import { sanitizeArticleHtml } from '../../../lib/server/sanitize';
import {
	firstIssue,
	newPostSchema,
	parseDateInput,
	slugifyTitle
} from '../../../lib/validation';

/** Create a new post + its first translation atomically-ish (delete post on failure). */
export const POST: APIRoute = async (context) => {
	const form = await readForm(context);
	const guard = await guardAdminMutation(context, form ?? undefined);
	if (!guard.ok) return guard.response;
	if (!form) return redirectWith('/admin/posts/new', { error: 'Invalid form submission.' });

	const parsed = newPostSchema.safeParse({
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
		featuredAlt: formString(form, 'featuredAlt')
	});
	if (!parsed.success) {
		return redirectWith('/admin/posts/new', { error: firstIssue(parsed.error) });
	}
	const input = parsed.data;
	const db = getDb();
	let createdPostId = '';

	try {
		const language = await findLanguage(db, input.languageId);
		if (!language) return redirectWith('/admin/posts/new', { error: 'Choose a valid language.' });
		if (!language.isActive) {
			return redirectWith('/admin/posts/new', { error: 'That language is not active.' });
		}

		let slug: string;
		if (input.slug !== '') {
			slug = input.slug;
			if (await slugInUse(db, 'post', language.id, slug)) {
				return redirectWith('/admin/posts/new', {
					error: 'That slug is already used in this language.'
				});
			}
		} else {
			slug = await uniqueSlug(db, 'post', language.id, slugifyTitle(input.title) || 'untitled');
		}

		const featured = input.featuredMediaId ? await findMedia(db, input.featuredMediaId) : null;
		if (input.featuredMediaId && !featured) {
			return redirectWith('/admin/posts/new', { error: 'Featured image not found.' });
		}

		const now = Date.now();
		const publishedAt =
			parseDateInput(input.publishedAt) ?? (input.status === 'published' ? now : null);
		const content = sanitizeArticleHtml(input.content);
		const postId = crypto.randomUUID();
		const translationId = crypto.randomUUID();
		createdPostId = postId;

		await db.insert(posts).values({
			id: postId,
			authorId: guard.user.id,
			relationKey: null,
			createdAt: now,
			updatedAt: now
		});
		await db.insert(postTranslations).values({
			id: translationId,
			postId,
			languageId: language.id,
			title: input.title,
			slug,
			excerpt: input.excerpt,
			content,
			status: input.status,
			featuredMediaId: featured?.id ?? null,
			featuredAlt: input.featuredAlt || null,
			metaTitle: input.metaTitle || null,
			metaDescription: input.metaDescription || null,
			canonicalUrl: input.canonicalUrl || null,
			publishedAt,
			createdAt: now,
			updatedAt: now
		});
		await addRevision(db, translationId, input.title, content, guard.user.id);
		return redirectWith(`/admin/posts/${postId}`, {
			notice: 'Post created.',
			lang: language.code
		});
	} catch (error) {
		console.error('[admin/posts] create failed', error);
		if (createdPostId) {
			try {
				await db.delete(posts).where(eq(posts.id, createdPostId));
			} catch {
				/* best-effort cleanup */
			}
		}
		return redirectWith('/admin/posts/new', { error: 'Unable to create the post. Try again.' });
	}
};
