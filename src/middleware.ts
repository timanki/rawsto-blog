import { defineMiddleware } from 'astro:middleware';
import { getDb } from './db';
import {
	SESSION_COOKIE,
	resolveSession,
	touchSession
} from './lib/auth';

const ADMIN_PAGE = /^\/admin(?:\/|$)/;
const ADMIN_API = /^\/api\/admin(?:\/|$)/;
const PUBLIC_ADMIN_PATHS = new Set(['/admin/login', '/api/admin/login']);

function redirectTo(location: string, status = 303): Response {
	return new Response(null, { status, headers: { Location: location } });
}

export const onRequest = defineMiddleware(async (context, next) => {
	const url = new URL(context.request.url);
	const path = url.pathname;
	context.locals.user = null;
	context.locals.session = null;
	context.locals.csrfToken = null;

	const isAdminPage = ADMIN_PAGE.test(path);
	const isAdminApi = ADMIN_API.test(path);

	if (isAdminPage || isAdminApi) {
		const token = context.cookies.get(SESSION_COOKIE)?.value;
		if (token) {
			try {
				const db = getDb();
				const resolved = await resolveSession(db, token);
				if (resolved) {
					context.locals.user = resolved.user;
					context.locals.session = resolved.session;
					context.locals.csrfToken = resolved.session.csrfToken;
					await touchSession(db, resolved.session);
				}
			} catch (error) {
				console.error('[auth] session resolution failed', error);
			}
		}

		const isPublicAdminPath = PUBLIC_ADMIN_PATHS.has(path);
		if (!context.locals.user && !isPublicAdminPath) {
			if (isAdminApi) {
				return new Response('Unauthorized', {
					status: 401,
					headers: { 'Content-Type': 'text/plain; charset=utf-8' }
				});
			}
			const nextPath = `${path}${url.search}`;
			return redirectTo(`/admin/login?next=${encodeURIComponent(nextPath)}`, 303);
		}
		if (context.locals.user && path === '/admin/login') {
			return redirectTo('/admin', 303);
		}
	}

	const response = await next();

	if (isAdminPage || isAdminApi) {
		response.headers.set('Cache-Control', 'no-store');
		response.headers.set('X-Robots-Tag', 'noindex, nofollow');
	}
	if (!response.headers.has('X-Content-Type-Options')) {
		response.headers.set('X-Content-Type-Options', 'nosniff');
	}
	if (!response.headers.has('Referrer-Policy')) {
		response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	}
	if (!response.headers.has('X-Frame-Options')) {
		response.headers.set('X-Frame-Options', 'SAMEORIGIN');
	}
	return response;
});
