import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { MEDIA_OBJECT_KEY_PATTERN } from '../../lib/server/media';

/** Serve uploaded media from R2 (public, immutable cache). Keys are random UUID + extension. */
export const GET: APIRoute = async ({ params }) => {
	const key = params.key ?? '';
	if (!MEDIA_OBJECT_KEY_PATTERN.test(key)) {
		return new Response('Not found', { status: 404 });
	}
	const object = await env.MEDIA.get(key);
	if (!object) return new Response('Not found', { status: 404 });
	const headers = new Headers();
	headers.set('Content-Type', object.httpMetadata?.contentType || 'application/octet-stream');
	headers.set('Cache-Control', 'public, max-age=31536000, immutable');
	headers.set('X-Content-Type-Options', 'nosniff');
	if (object.etag) headers.set('ETag', object.etag);
	return new Response(object.body as unknown as BodyInit, { status: 200, headers });
};
