import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { getDb, users } from '../../../db';
import {
	SESSION_COOKIE,
	SESSION_TTL_MS,
	clearLoginFailures,
	clientIp,
	cookieOptions,
	createSession,
	isLoginRateLimited,
	loginIdentifier,
	normalizeEmail,
	recordLoginFailure,
	verifyPassword
} from '../../../lib/auth';
import { formString, readForm, redirectWith } from '../../../lib/server/http';
import { loginSchema } from '../../../lib/validation';

function safeNext(value: string): string {
	// Only allow internal admin paths (no protocol-relative or absolute redirects).
	if (!value.startsWith('/admin') || value.startsWith('//')) return '/admin';
	return value;
}

export const POST: APIRoute = async (context) => {
	const form = await readForm(context);
	if (!form) return redirectWith('/admin/login', { error: 'Enter your email and password.' });
	const next = safeNext(formString(form, 'next'));
	const parsed = loginSchema.safeParse({
		email: formString(form, 'email'),
		password: formString(form, 'password')
	});
	if (!parsed.success) {
		return redirectWith('/admin/login', { error: 'Enter your email and password.', next });
	}
	const email = normalizeEmail(parsed.data.email);
	const db = getDb();
	const ip = clientIp(context);
	const identifier = loginIdentifier(email, ip);

	try {
		if (await isLoginRateLimited(db, identifier)) {
			return redirectWith('/admin/login', {
				error: 'Too many attempts. Wait 15 minutes and try again.',
				next
			});
		}
		const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
		const user = rows[0];
		const valid =
			Boolean(user?.isActive) &&
			(await verifyPassword(parsed.data.password, user?.passwordHash ?? ''));
		if (!valid || !user) {
			await recordLoginFailure(db, identifier);
			return redirectWith('/admin/login', { error: 'Invalid email or password.', next });
		}
		await clearLoginFailures(db, identifier);
		const { token } = await createSession(db, user.id);
		context.cookies.set(
			SESSION_COOKIE,
			token,
			cookieOptions(new URL(context.request.url), Math.floor(SESSION_TTL_MS / 1000))
		);
		return new Response(null, { status: 303, headers: { Location: next } });
	} catch (error) {
		console.error('[admin/login] failed', error);
		return redirectWith('/admin/login', { error: 'Unable to sign in right now. Try again.', next });
	}
};
