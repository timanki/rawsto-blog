import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { eq } from 'drizzle-orm';
import { getDb, media } from '../../../db';
import { guardAdminMutation } from '../../../lib/auth';
import { formString, readForm, redirectWith } from '../../../lib/server/http';
import {
	MAX_UPLOAD_BYTES,
	parseDimension,
	sniffImage
} from '../../../lib/server/media';
import { mediaAltSchema } from '../../../lib/validation';

/** Media library mutations: upload (multipart), alt text update and delete (R2 + D1). */
export const POST: APIRoute = async (context) => {
	const form = await readForm(context);
	const guard = await guardAdminMutation(context, form ?? undefined);
	if (!guard.ok) return guard.response;
	if (!form) return redirectWith('/admin/media', { error: 'Invalid form submission.' });

	const db = getDb();
	const fileEntry = form.get('file');
	const action = formString(form, '_action') || (fileEntry && typeof fileEntry !== 'string' ? 'upload' : '');

	try {
		if (action === 'upload') {
			if (!fileEntry || typeof fileEntry === 'string') {
				return redirectWith('/admin/media', { error: 'Choose an image file to upload.' });
			}
			const file = fileEntry as File;
			if (file.size <= 0) return redirectWith('/admin/media', { error: 'The selected file is empty.' });
			if (file.size > MAX_UPLOAD_BYTES) {
				return redirectWith('/admin/media', { error: 'File is too large. The limit is 5 MB.' });
			}
			const buffer = await file.arrayBuffer();
			const sniffed = sniffImage(new Uint8Array(buffer.slice(0, 32)));
			if (!sniffed) {
				return redirectWith('/admin/media', {
					error: 'Unsupported file type. Upload a JPEG, PNG, WebP, GIF or AVIF image.'
				});
			}
			const width = parseDimension(form.get('width'));
			const height = parseDimension(form.get('height'));
			const altText = formString(form, 'altText').trim().slice(0, 300);
			const originalFilename = (file.name || `upload.${sniffed.ext}`).slice(0, 200);
			const id = crypto.randomUUID();
			const objectKey = `${id}.${sniffed.ext}`;

			await env.MEDIA.put(objectKey, buffer, {
				httpMetadata: {
					contentType: sniffed.mime,
					cacheControl: 'public, max-age=31536000, immutable'
				},
				customMetadata: { originalFilename }
			});
			try {
				await db.insert(media).values({
					id,
					objectKey,
					originalFilename,
					mimeType: sniffed.mime,
					fileSize: file.size,
					width,
					height,
					altText,
					uploadedBy: guard.user.id,
					createdAt: Date.now()
				});
			} catch (dbError) {
				await env.MEDIA.delete(objectKey);
				throw dbError;
			}
			return redirectWith('/admin/media', { notice: 'Media uploaded.' });
		}

		if (action === 'update_alt') {
			const parsed = mediaAltSchema.safeParse({
				id: formString(form, 'id'),
				altText: formString(form, 'altText')
			});
			if (!parsed.success) return redirectWith('/admin/media', { error: 'Invalid media update.' });
			await db
				.update(media)
				.set({ altText: parsed.data.altText })
				.where(eq(media.id, parsed.data.id));
			return redirectWith('/admin/media', { notice: 'Alt text saved.' });
		}

		if (action === 'delete') {
			const id = formString(form, 'id');
			const row = (await db.select().from(media).where(eq(media.id, id)).limit(1))[0];
			if (!row) return redirectWith('/admin/media', { error: 'Media not found.' });
			await env.MEDIA.delete(row.objectKey);
			await db.delete(media).where(eq(media.id, row.id));
			return redirectWith('/admin/media', { notice: 'Media deleted.' });
		}

		return redirectWith('/admin/media', { error: 'Unknown media action.' });
	} catch (error) {
		console.error('[admin/media] failed', error);
		return redirectWith('/admin/media', { error: 'Unable to update the media library. Try again.' });
	}
};
