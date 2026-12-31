import type { APIRoute } from 'astro';
import { isLocale, type LocaleCode } from '../../i18n/locales';
import { buildRssResponse } from '../../lib/server/rss';
import { isLocaleActive } from '../../lib/server/settings';

// Per-locale RSS feeds: /es/rss.xml, /hi/rss.xml, /zh/rss.xml, /id/rss.xml (dynamic, D1).
export const GET: APIRoute = async ({ params }) => {
	const { lang } = params;
	if (!isLocale(lang) || lang === 'en' || !(await isLocaleActive(lang))) {
		return new Response('Not found', {
			status: 404,
			headers: { 'Content-Type': 'text/plain; charset=utf-8' }
		});
	}
	return buildRssResponse(lang as LocaleCode);
};
