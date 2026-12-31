import { asc, eq } from 'drizzle-orm';
import { getDb, languages, settings, type AppDb } from '../../db';
import {
	DEFAULT_LOCALE,
	LOCALE_CODES,
	LOCALES,
	type LocaleCode
} from '../../i18n/locales';

export const SETTING_KEYS = [
	'site_name',
	'site_description',
	'default_seo_title',
	'default_seo_description',
	'posts_per_page'
] as const;

export type SettingKey = (typeof SETTING_KEYS)[number];

export const DEFAULT_SETTINGS: Record<SettingKey, string> = {
	site_name: 'Rawsto Blog',
	site_description: 'Practical posts for taking, organizing, and sharing notes in Rawsto.',
	default_seo_title: '',
	default_seo_description: '',
	posts_per_page: '10'
};

export type DbLanguage = typeof languages.$inferSelect;

/** All settings merged over defaults. */
export async function getSettings(db: AppDb = getDb()): Promise<Record<SettingKey, string>> {
	const rows = await db.select().from(settings);
	const merged = { ...DEFAULT_SETTINGS };
	for (const row of rows) {
		if ((SETTING_KEYS as readonly string[]).includes(row.key)) {
			merged[row.key as SettingKey] = row.value;
		}
	}
	return merged;
}

export async function saveSettings(
	values: Partial<Record<SettingKey, string>>,
	db: AppDb = getDb()
): Promise<void> {
	const now = Date.now();
	for (const key of SETTING_KEYS) {
		if (!(key in values)) continue;
		const value = values[key] ?? '';
		await db
			.insert(settings)
			.values({ key, value, updatedAt: now })
			.onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: now } });
	}
}

/** Rows from the languages table ordered by creation (seed order: en, es, hi, zh, id). */
export async function getLanguages(db: AppDb = getDb()): Promise<DbLanguage[]> {
	return db.select().from(languages).orderBy(asc(languages.createdAt), asc(languages.code));
}

/** Locale codes with UI dictionaries, in the canonical switcher order. */
export function supportedLocaleCodes(rows: DbLanguage[]): LocaleCode[] {
	const active = new Set(rows.filter((row) => row.isActive).map((row) => row.code));
	if (active.size === 0) return [DEFAULT_LOCALE];
	return LOCALE_CODES.filter((code) => active.has(code));
}

export async function getActiveLocales(db: AppDb = getDb()): Promise<LocaleCode[]> {
	const rows = await getLanguages(db);
	return supportedLocaleCodes(rows);
}

export async function isLocaleActive(
	code: string,
	db: AppDb = getDb()
): Promise<boolean> {
	if (code === DEFAULT_LOCALE) {
		const rows = await getLanguages(db);
		const row = rows.find((item) => item.code === DEFAULT_LOCALE);
		return rows.length === 0 || Boolean(row?.isActive);
	}
	const rows = await db
		.select({ id: languages.id })
		.from(languages)
		.where(eq(languages.code, code))
		.limit(1);
	if (rows.length === 0) return false;
	const active = await getActiveLocales(db);
	return active.includes(code as LocaleCode);
}

export function languageSeed(code: LocaleCode) {
	const meta = LOCALES[code];
	return {
		id: `lang_${code}`,
		code,
		name: meta.name,
		nativeName: meta.nativeName,
		isDefault: code === DEFAULT_LOCALE,
		isActive: true
	};
}
