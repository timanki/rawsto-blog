import { and, eq } from 'drizzle-orm';
import {
	categoryTranslations,
	languages,
	media,
	postRevisions,
	postTranslations,
	tagTranslations,
	type AppDb
} from '../../db';

export type DbLanguage = typeof languages.$inferSelect;
export type DbMedia = typeof media.$inferSelect;

export async function findLanguage(db: AppDb, id: string): Promise<DbLanguage | null> {
	if (!id) return null;
	const rows = await db.select().from(languages).where(eq(languages.id, id)).limit(1);
	return rows[0] ?? null;
}

export async function findLanguageByCode(db: AppDb, code: string): Promise<DbLanguage | null> {
	const rows = await db.select().from(languages).where(eq(languages.code, code)).limit(1);
	return rows[0] ?? null;
}

export async function findMedia(db: AppDb, id: string): Promise<DbMedia | null> {
	if (!id) return null;
	const rows = await db.select().from(media).where(eq(media.id, id)).limit(1);
	return rows[0] ?? null;
}

/** True when the slug is already used in that language by another translation. */
export async function slugInUse(
	db: AppDb,
	entity: 'post' | 'category' | 'tag',
	languageId: string,
	slug: string,
	excludeId = ''
): Promise<boolean> {
	if (entity === 'post') {
		const rows = await db
			.select({ id: postTranslations.id })
			.from(postTranslations)
			.where(and(eq(postTranslations.languageId, languageId), eq(postTranslations.slug, slug)));
		return rows.some((row) => row.id !== excludeId);
	}
	if (entity === 'category') {
		const rows = await db
			.select({ id: categoryTranslations.id })
			.from(categoryTranslations)
			.where(and(eq(categoryTranslations.languageId, languageId), eq(categoryTranslations.slug, slug)));
		return rows.some((row) => row.id !== excludeId);
	}
	const rows = await db
		.select({ id: tagTranslations.id })
		.from(tagTranslations)
		.where(and(eq(tagTranslations.languageId, languageId), eq(tagTranslations.slug, slug)));
	return rows.some((row) => row.id !== excludeId);
}

/** Append -2, -3, ... until the slug is unique inside the language. */
export async function uniqueSlug(
	db: AppDb,
	entity: 'post' | 'category' | 'tag',
	languageId: string,
	desired: string,
	excludeId = ''
): Promise<string> {
	const base = desired.slice(0, 72).replace(/-+$/g, '') || 'untitled';
	let candidate = base;
	for (let n = 2; n < 500; n += 1) {
		if (!(await slugInUse(db, entity, languageId, candidate, excludeId))) return candidate;
		candidate = `${base}-${n}`;
	}
	throw new Error('Unable to generate a unique slug.');
}

export async function addRevision(
	db: AppDb,
	postTranslationId: string,
	title: string,
	content: string,
	userId: string | null
): Promise<void> {
	await db.insert(postRevisions).values({
		id: crypto.randomUUID(),
		postTranslationId,
		title,
		content,
		createdBy: userId,
		createdAt: Date.now()
	});
}
