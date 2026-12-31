// Locale registry for blog.rawsto.co. English is the unprefixed default; every other
// locale lives under /{code}. The native names here drive the footer language dropdown.
export const LOCALE_CODES = ['en', 'es', 'hi', 'zh', 'id'] as const;

export type LocaleCode = (typeof LOCALE_CODES)[number];

export const DEFAULT_LOCALE: LocaleCode = 'en';

export type LocaleMeta = {
	code: LocaleCode;
	/** English name (documentation/debug). */
	name: string;
	/** Native name shown in the language dropdown. */
	nativeName: string;
	/** Value for <html lang> and hreflang. */
	htmlLang: string;
	/** Open Graph locale (language_TERRITORY). */
	ogLocale: string;
	/** BCP 47 locale used for Intl date formatting. */
	dateLocale: string;
	dir: 'ltr';
};

export const LOCALES: Record<LocaleCode, LocaleMeta> = {
	en: {
		code: 'en',
		name: 'English',
		nativeName: 'English',
		htmlLang: 'en',
		ogLocale: 'en_US',
		dateLocale: 'en-US',
		dir: 'ltr'
	},
	es: {
		code: 'es',
		name: 'Spanish',
		nativeName: 'Español',
		htmlLang: 'es',
		ogLocale: 'es_ES',
		dateLocale: 'es-ES',
		dir: 'ltr'
	},
	hi: {
		code: 'hi',
		name: 'Hindi',
		nativeName: 'हिन्दी',
		htmlLang: 'hi',
		ogLocale: 'hi_IN',
		dateLocale: 'hi-IN',
		dir: 'ltr'
	},
	zh: {
		code: 'zh',
		name: 'Chinese (Simplified)',
		nativeName: '简体中文',
		htmlLang: 'zh',
		ogLocale: 'zh_CN',
		dateLocale: 'zh-CN',
		dir: 'ltr'
	},
	id: {
		code: 'id',
		name: 'Indonesian',
		nativeName: 'Bahasa Indonesia',
		htmlLang: 'id',
		ogLocale: 'id_ID',
		dateLocale: 'id-ID',
		dir: 'ltr'
	}
};

export const LOCALE_LIST: LocaleMeta[] = LOCALE_CODES.map((code) => LOCALES[code]);

/** Locales that get a /{code} URL prefix. English is served at the root. */
export const NON_DEFAULT_LOCALES: LocaleCode[] = LOCALE_CODES.filter(
	(code) => code !== DEFAULT_LOCALE
);

export function isLocale(value: string | undefined | null): value is LocaleCode {
	return typeof value === 'string' && (LOCALE_CODES as readonly string[]).includes(value);
}

/** Resolve an arbitrary route param to a locale, falling back to the default. */
export function toLocale(value: string | undefined | null): LocaleCode {
	return isLocale(value) ? value : DEFAULT_LOCALE;
}
