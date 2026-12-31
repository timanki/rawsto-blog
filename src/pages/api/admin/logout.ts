import type { APIRoute } from 'astro';
import { getDb } from '../../../db';
import { SESSION_COOKIE, destroySession, guardAdminMutation } from '../../../lib/auth';
import { readForm, redirectWith } from '../../../lib/server/http';

export const POST: APIRoute = async (context) => {
	const form = await readForm(context);
	const guard = await guardAdminMutation(context, form ?? undefined);
	if (!guard.ok) return guard.response;
	try {
		await destroySession(getDb(), guard.session.id);
	} catch (error) {
		console.error('[admin/logout] failed', error);
	}
	context.cookies.delete(SESSION_COOKIE, { path: '/' });
	return redirectWith('/admin/login', { notice: 'You have been logged out.' });
};
