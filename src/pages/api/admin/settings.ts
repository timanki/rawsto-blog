import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { getDb, languages } from '../../../db';
import { guardAdminMutation } from '../../../lib/auth';
import { DEFAULT_LOCALE } from '../../../i18n/locales';
import {
	formString,
	formStrings,
	readForm,
	redirectWith
} from '../../../lib/server/http';
import { getLanguages, saveSettings } from '../../../lib/server/settings';
import { firstIssue, settingsInputSchema } from '../../../lib/validation';

/** Site settings + active languages. The default language (en) always stays active. */
export const POST: APIRoute = async (context) => {
	const form = await readForm(context);
	const guard = await guardAdminMutation(context, form ?? undefined);
	if (!guard.ok) return guard.response;
	if (!form) return redirectWith('/admin/settings', { error: 'Invalid form submission.' });

	const parsed = settingsInputSchema.safeParse({
		site_name: formString(form, 'site_name'),
		site_description: formString(form, 'site_description'),
		default_seo_title: formString(form, 'default_seo_title'),
		default_seo_description: formString(form, 'default_seo_description'),
		posts_per_page: formString(form, 'posts_per_page') || '10',
		activeLanguages: formStrings(form, 'activeLanguages')
	});
	if (!parsed.success) return redirectWith('/admin/settings', { error: firstIssue(parsed.error) });
	const input = parsed.data;

	try {
		const db = getDb();
		await saveSettings(
			{
				site_name: input.site_name ?? 'Rawsto Blog',
				site_description: input.site_description ?? '',
				default_seo_title: input.default_seo_title ?? '',
				default_seo_description: input.default_seo_description ?? '',
				posts_per_page: String(input.posts_per_page ?? 10)
			},
			db
		);

		const rows = await getLanguages(db);
		const activeList = new Set(input.activeLanguages ?? []);
		const now = Date.now();
		for (const row of rows) {
			const isActive = row.code === DEFAULT_LOCALE ? true : activeList.has(row.code);
			if (row.isActive !== isActive) {
				await db
					.update(languages)
					.set({ isActive, updatedAt: now })
					.where(eq(languages.id, row.id));
			}
		}
		return redirectWith('/admin/settings', { notice: 'Settings saved.' });
	} catch (error) {
		console.error('[admin/settings] failed', error);
		return redirectWith('/admin/settings', { error: 'Unable to save settings. Try again.' });
	}
};
