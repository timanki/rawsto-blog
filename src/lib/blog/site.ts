import { DEFAULT_LOCALE, type LocaleCode } from '../../i18n/locales';

// Single source of truth for blog.rawsto.co cross-domain URLs and route shapes.
// The blog home IS the posts index; post details live at /{slug} (English) and
// /{lang}/{slug} (other locales). Product guides stay on rawsto.co/guides.

export const APP_ORIGIN = 'https://rawsto.co';

const envOrigin = (import.meta.env.PUBLIC_SITE_URL as string | undefined) || '';

/** Canonical blog origin. Never let a preview host leak into canonical/OG/JSON-LD URLs. */
export const SITE_ORIGIN = (envOrigin || 'https://blog.rawsto.co').replace(/\/+$/, '');

export type LangOption = {
	code: LocaleCode;
	/** Native language name shown in the footer dropdown. */
	label: string;
	/** Equivalent URL of the current page in that language (or its fallback). */
	href: string;
	current: boolean;
};

/** Home URL (also the posts index): '/' for English (default), '/{lang}' for other locales. */
export function localeHome(locale: LocaleCode = DEFAULT_LOCALE): string {
	return locale === DEFAULT_LOCALE ? '/' : `/${locale}`;
}

/** Post detail URL: '/{slug}' for English, '/{lang}/{slug}' for other locales. */
export function localePostDetail(locale: LocaleCode, slug: string): string {
	return locale === DEFAULT_LOCALE ? `/${slug}` : `/${locale}/${slug}`;
}

/** Category archive URL for a localized slug: '/category/{slug}' for English, '/{lang}/category/{slug}' otherwise. */
export function localeCategory(locale: LocaleCode, slug: string): string {
	return locale === DEFAULT_LOCALE ? `/category/${slug}` : `/${locale}/category/${slug}`;
}

/** RSS feed path per locale: '/rss.xml' for English, '/{lang}/rss.xml' for others. */
export function localeRssPath(locale: LocaleCode = DEFAULT_LOCALE): string {
	return locale === DEFAULT_LOCALE ? '/rss.xml' : `/${locale}/rss.xml`;
}

/** Product guides live on rawsto.co (localized): https://rawsto.co/guides, /es/guides, ... */
export function appGuidesUrl(locale: LocaleCode = DEFAULT_LOCALE): string {
	return locale === DEFAULT_LOCALE ? `${APP_ORIGIN}/guides` : `${APP_ORIGIN}/${locale}/guides`;
}

export type CtaUser = { name?: string | null } | null | undefined;

/** Mirrors rawsto src/lib/notes-cta.ts. */
export function notesCtaCopy(user?: CtaUser) {
	if (user) {
		return {
			label: 'Open your notes',
			shortLabel: 'My notes',
			ariaLabel: 'Open your notes workspace'
		};
	}
	return {
		label: 'Start writing',
		shortLabel: 'Start',
		ariaLabel: 'Open the notepad and start writing'
	};
}
