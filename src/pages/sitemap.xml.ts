import type { APIRoute } from 'astro';
import { DEFAULT_LOCALE, type LocaleCode } from '../i18n/locales';
import { listPublishedCategoryIndex, listPublishedPostIndex } from '../lib/server/blog';
import { getActiveLocales } from '../lib/server/settings';
import {
	localeCategory,
	localeHome,
	localePostDetail,
	SITE_ORIGIN
} from '../lib/blog/site';

function escapeXml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

type SitemapEntry = {
	loc: string;
	lastmod?: string;
	alternates: { hreflang: string; href: string }[];
};

export const GET: APIRoute = async () => {
	const origin = SITE_ORIGIN;
	const activeLocales = await getActiveLocales();
	const postIndex = await listPublishedPostIndex();
	const categoryIndex = await listPublishedCategoryIndex();

	const latestPerLocale: Partial<Record<LocaleCode, number>> = {};
	for (const group of postIndex) {
		for (const code of activeLocales) {
			const translation = group.translations[code];
			if (!translation) continue;
			latestPerLocale[code] = Math.max(latestPerLocale[code] ?? 0, translation.updatedAt);
		}
	}
	const latestIso = (code: LocaleCode): string | undefined => {
		const value = latestPerLocale[code];
		return value ? new Date(value).toISOString() : undefined;
	};

	const entries: SitemapEntry[] = [];

	// Home pages (posts index): one URL per active locale, all alternates + x-default (English).
	const homeAlternates: { hreflang: string; href: string }[] = activeLocales.map((code) => ({
		hreflang: code,
		href: `${origin}${localeHome(code)}`
	}));
	homeAlternates.push({
		hreflang: 'x-default',
		href: `${origin}${localeHome(DEFAULT_LOCALE)}`
	});
	for (const code of activeLocales) {
		entries.push({
			loc: `${origin}${localeHome(code)}`,
			lastmod: latestIso(code),
			alternates: homeAlternates
		});
	}

	// Post details: only published translations in active locales; alternates are reciprocal
	// for the published locales of that post + x-default to English when published.
	for (const group of postIndex) {
		const publishedLocales = activeLocales.filter((code) => group.translations[code]);
		if (publishedLocales.length === 0) continue;
		const detailAlternates: { hreflang: string; href: string }[] = publishedLocales.map((code) => ({
			hreflang: code,
			href: `${origin}${localePostDetail(code, group.translations[code]!.slug)}`
		}));
		const enTranslation = group.translations[DEFAULT_LOCALE];
		const xDefaultHref = enTranslation
			? `${origin}${localePostDetail(DEFAULT_LOCALE, enTranslation.slug)}`
			: (detailAlternates[0]?.href ?? `${origin}${localeHome(DEFAULT_LOCALE)}`);
		const alternates = [...detailAlternates, { hreflang: 'x-default', href: xDefaultHref }];

		for (const code of publishedLocales) {
			const translation = group.translations[code]!;
			entries.push({
				loc: `${origin}${localePostDetail(code, translation.slug)}`,
				lastmod: new Date(translation.updatedAt).toISOString(),
				alternates
			});
		}
	}

	// Category archives: only active locales with at least one published post in the category;
	// alternates are reciprocal across those locales + x-default to English when available.
	for (const group of categoryIndex) {
		const locales = activeLocales.filter((code) => group.translations[code]);
		if (locales.length === 0) continue;
		const categoryAlternates: { hreflang: string; href: string }[] = locales.map((code) => ({
			hreflang: code,
			href: `${origin}${localeCategory(code, group.translations[code]!.slug)}`
		}));
		const enCategory = group.translations[DEFAULT_LOCALE];
		const xDefaultHref = enCategory
			? `${origin}${localeCategory(DEFAULT_LOCALE, enCategory.slug)}`
			: (categoryAlternates[0]?.href ?? `${origin}${localeHome(DEFAULT_LOCALE)}`);
		const alternates = [...categoryAlternates, { hreflang: 'x-default', href: xDefaultHref }];
		for (const code of locales) {
			const translation = group.translations[code]!;
			entries.push({
				loc: `${origin}${localeCategory(code, translation.slug)}`,
				lastmod: new Date(translation.lastmod).toISOString(),
				alternates
			});
		}
	}

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries
	.map((entry) => {
		const lines = [`  <url>`, `    <loc>${escapeXml(entry.loc)}</loc>`];
		if (entry.lastmod) lines.push(`    <lastmod>${entry.lastmod}</lastmod>`);
		for (const alt of entry.alternates) {
			lines.push(
				`    <xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}" />`
			);
		}
		lines.push(`  </url>`);
		return lines.join('\n');
	})
	.join('\n')}
</urlset>
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=300'
		}
	});
};
