import { and, eq, gt, lt } from 'drizzle-orm';
import type { APIContext } from 'astro';
import { loginAttempts, sessions, users, type AppDb } from '../db';

// Session / auth helpers for the CMS admin. Uses Web Crypto only (Workers compatible).

export const SESSION_COOKIE = 'rawsto_admin_session';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const SESSION_RENEW_WINDOW_MS = 24 * 60 * 60 * 1000;
const PBKDF2_ITERATIONS = 100_000;
const PBKDF2_KEY_BYTES = 32;
const PBKDF2_SALT_BYTES = 16;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 8;

export type SessionUser = {
	id: string;
	name: string;
	email: string;
	role: 'admin' | 'editor' | 'author';
};

export type AdminSession = {
	id: string;
	userId: string;
	csrfToken: string;
	expiresAt: number;
};

const encoder = new TextEncoder();

function toBase64(bytes: Uint8Array): string {
	let binary = '';
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary);
}

function fromBase64(value: string): Uint8Array {
	const binary = atob(value);
	const out = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
	return out;
}

export function toBase64Url(bytes: Uint8Array): string {
	return toBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function randomToken(bytes = 32): string {
	const buffer = new Uint8Array(bytes);
	crypto.getRandomValues(buffer);
	return toBase64Url(buffer);
}

export async function sha256Hex(value: string): Promise<string> {
	const digest = await crypto.subtle.digest('SHA-256', encoder.encode(value));
	return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function derivePasswordBits(
	password: string,
	salt: Uint8Array,
	iterations: number
): Promise<Uint8Array> {
	const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
		'deriveBits'
	]);
	const bits = await crypto.subtle.deriveBits(
		{ name: 'PBKDF2', salt: salt as unknown as BufferSource, iterations, hash: 'SHA-256' },
		key,
		PBKDF2_KEY_BYTES * 8
	);
	return new Uint8Array(bits);
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
	return diff === 0;
}

export function constantTimeEqual(a: string, b: string): boolean {
	return timingSafeEqualBytes(encoder.encode(a), encoder.encode(b));
}

/** Format: pbkdf2_sha256$iterations$saltBase64$hashBase64 */
export async function hashPassword(password: string): Promise<string> {
	const salt = new Uint8Array(PBKDF2_SALT_BYTES);
	crypto.getRandomValues(salt);
	const hash = await derivePasswordBits(password, salt, PBKDF2_ITERATIONS);
	return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${toBase64(salt)}$${toBase64(hash)}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
	const parts = stored.split('$');
	if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;
	const iterations = Number(parts[1]);
	if (!Number.isFinite(iterations) || iterations < 1000 || iterations > 1_000_000) return false;
	try {
		const salt = fromBase64(parts[2]);
		const expected = fromBase64(parts[3]);
		const actual = await derivePasswordBits(password, salt, iterations);
		return timingSafeEqualBytes(actual, expected);
	} catch {
		return false;
	}
}

export function validatePasswordStrength(password: string): string | null {
	if (password.length < 10) return 'Password must be at least 10 characters.';
	if (password.length > 200) return 'Password is too long.';
	if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
		return 'Password must include at least one letter and one number.';
	}
	return null;
}

// ---------- Sessions ----------

export async function createSession(
	db: AppDb,
	userId: string
): Promise<{ token: string; session: AdminSession }> {
	const token = randomToken(32);
	const tokenHash = await sha256Hex(token);
	const csrfToken = randomToken(24);
	const now = Date.now();
	const session: AdminSession = {
		id: crypto.randomUUID(),
		userId,
		csrfToken,
		expiresAt: now + SESSION_TTL_MS
	};
	await db.insert(sessions).values({
		id: session.id,
		userId,
		tokenHash,
		csrfToken,
		expiresAt: session.expiresAt,
		createdAt: now
	});
	return { token, session };
}

export async function resolveSession(
	db: AppDb,
	token: string | undefined
): Promise<{ user: SessionUser; session: AdminSession } | null> {
	if (!token) return null;
	const tokenHash = await sha256Hex(token);
	const rows = await db
		.select({ session: sessions, user: users })
		.from(sessions)
		.innerJoin(users, eq(users.id, sessions.userId))
		.where(eq(sessions.tokenHash, tokenHash))
		.limit(1);
	const row = rows[0];
	if (!row) return null;
	if (row.session.expiresAt <= Date.now() || !row.user.isActive) {
		await db.delete(sessions).where(eq(sessions.id, row.session.id));
		return null;
	}
	return {
		user: {
			id: row.user.id,
			name: row.user.name,
			email: row.user.email,
			role: row.user.role
		},
		session: {
			id: row.session.id,
			userId: row.session.userId,
			csrfToken: row.session.csrfToken,
			expiresAt: row.session.expiresAt
		}
	};
}

/** Sliding expiry: extend a session that has less than 24h left. */
export async function touchSession(db: AppDb, session: AdminSession): Promise<void> {
	if (session.expiresAt - Date.now() > SESSION_RENEW_WINDOW_MS) return;
	const expiresAt = Date.now() + SESSION_TTL_MS;
	await db.update(sessions).set({ expiresAt }).where(eq(sessions.id, session.id));
}

export async function destroySession(db: AppDb, sessionId: string): Promise<void> {
	await db.delete(sessions).where(eq(sessions.id, sessionId));
}

export async function deleteExpiredSessions(db: AppDb): Promise<void> {
	await db.delete(sessions).where(lt(sessions.expiresAt, Date.now()));
}

// ---------- Login rate limiting ----------

export function loginIdentifier(email: string, ip: string): string {
	return `${email.trim().toLowerCase()}|${ip}`;
}

export function clientIp(context: APIContext): string {
	return (
		context.request.headers.get('cf-connecting-ip') ||
		context.request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
		'local'
	);
}

export async function isLoginRateLimited(db: AppDb, identifier: string): Promise<boolean> {
	const since = Date.now() - LOGIN_WINDOW_MS;
	const rows = await db
		.select({ id: loginAttempts.id })
		.from(loginAttempts)
		.where(and(eq(loginAttempts.identifier, identifier), gt(loginAttempts.attemptedAt, since)));
	return rows.length >= LOGIN_MAX_ATTEMPTS;
}

export async function recordLoginFailure(db: AppDb, identifier: string): Promise<void> {
	const now = Date.now();
	await db.insert(loginAttempts).values({
		id: crypto.randomUUID(),
		identifier,
		attemptedAt: now
	});
	await db.delete(loginAttempts).where(lt(loginAttempts.attemptedAt, now - LOGIN_WINDOW_MS));
}

export async function clearLoginFailures(db: AppDb, identifier: string): Promise<void> {
	await db.delete(loginAttempts).where(eq(loginAttempts.identifier, identifier));
}

// ---------- Guard helpers for API routes / admin pages ----------

export function normalizeEmail(email: string): string {
	return email.trim().toLowerCase();
}

export type AdminGuardResult =
	| { ok: true; user: SessionUser; session: AdminSession }
	| { ok: false; response: Response };

/**
 * Validate the authenticated admin + CSRF token for a mutating API request.
 * Returns a ready-to-return Response on failure (401/403).
 */
export async function guardAdminMutation(
	context: APIContext,
	formData?: FormData
): Promise<AdminGuardResult> {
	const user = context.locals.user;
	const session = context.locals.session;
	if (!user || !session) {
		return {
			ok: false,
			response: new Response('Unauthorized', {
				status: 401,
				headers: { 'Content-Type': 'text/plain; charset=utf-8' }
			})
		};
	}
	if (user.role !== 'admin') {
		return {
			ok: false,
			response: new Response('Forbidden', {
				status: 403,
				headers: { 'Content-Type': 'text/plain; charset=utf-8' }
			})
		};
	}
	let provided = context.request.headers.get('x-csrf-token') ?? '';
	if (!provided && formData) {
		const value = formData.get('_csrf');
		if (typeof value === 'string') provided = value;
	}
	if (!provided || !constantTimeEqual(provided, session.csrfToken)) {
		return {
			ok: false,
			response: new Response('Invalid CSRF token', {
				status: 403,
				headers: { 'Content-Type': 'text/plain; charset=utf-8' }
			})
		};
	}
	return { ok: true, user, session };
}

export function cookieOptions(url: URL, maxAgeSeconds: number) {
	return {
		path: '/',
		httpOnly: true,
		secure: url.protocol === 'https:',
		sameSite: 'lax' as const,
		maxAge: maxAgeSeconds
	};
}
