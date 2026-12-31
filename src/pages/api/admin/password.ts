import type { APIRoute } from 'astro';
import { and, eq, ne } from 'drizzle-orm';
import { getDb, sessions, users } from '../../../db';
import {
	guardAdminMutation,
	hashPassword,
	validatePasswordStrength,
	verifyPassword
} from '../../../lib/auth';
import { formString, readForm, redirectWith } from '../../../lib/server/http';
import { firstIssue, passwordChangeSchema } from '../../../lib/validation';

export const POST: APIRoute = async (context) => {
	const form = await readForm(context);
	const guard = await guardAdminMutation(context, form ?? undefined);
	if (!guard.ok) return guard.response;
	if (!form) return redirectWith('/admin/account', { error: 'Invalid form submission.' });

	const parsed = passwordChangeSchema.safeParse({
		currentPassword: formString(form, 'currentPassword'),
		newPassword: formString(form, 'newPassword'),
		confirmPassword: formString(form, 'confirmPassword')
	});
	if (!parsed.success) {
		return redirectWith('/admin/account', { error: firstIssue(parsed.error) });
	}
	const strength = validatePasswordStrength(parsed.data.newPassword);
	if (strength) return redirectWith('/admin/account', { error: strength });

	try {
		const db = getDb();
		const rows = await db.select().from(users).where(eq(users.id, guard.user.id)).limit(1);
		const user = rows[0];
		if (!user || !(await verifyPassword(parsed.data.currentPassword, user.passwordHash))) {
			return redirectWith('/admin/account', { error: 'Current password is incorrect.' });
		}
		const passwordHash = await hashPassword(parsed.data.newPassword);
		await db
			.update(users)
			.set({ passwordHash, updatedAt: Date.now() })
			.where(eq(users.id, user.id));
		// Sign out every other session; keep the current one active.
		await db
			.delete(sessions)
			.where(and(eq(sessions.userId, user.id), ne(sessions.id, guard.session.id)));
		return redirectWith('/admin/account', { notice: 'Password updated. Other sessions were signed out.' });
	} catch (error) {
		console.error('[admin/password] failed', error);
		return redirectWith('/admin/account', { error: 'Unable to update the password right now.' });
	}
};
