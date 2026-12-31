import { and, desc, eq, inArray } from 'drizzle-orm';
import {
	categories,
	categoryTranslations,
	getDb,
	languages,
	media,
	postCategories,
	postTranslations,
	posts,
	users,
	type AppDb
} from '../../db';
import { formatMessage, getMessages } from '../../i18n';
import {
	DEFAULT_LOCALE,
	LOCALE_CODES,
	LOCALES,
	type LocaleCode
} from '../../i18n/locales';
import { formatPostDate, readMinutes } from '../blog/blog-utils';
import { postRelations } from '../blog/post-relations';
import {
	APP_ORIGIN,
	localeCategory,
	localeHome,
	localePostDetail,
	type LangOption
} from '../blog/site';
import type { BlogPost, BlogPostCategory } from '../blog/types';
import { getActiveLocales, isLocaleActive } from './settings';

export type SeoAlternate = { lang: string; href: string };

// Main-app paths that would 404 on blog.rawsto.co if left root-relative inside article HTML.
const MAIN_APP_PREFIX =
	/^\/(?:n(?:[/?#]|$)|features(?:[/?#]|$)|pricing(?:[/?#]|$)|guides?(?:[/?#]|$)|contact(?:[/?#]|$)|signin(?:[/?#]|$)|about(?:[/?#]|$)|releases(?:[/?#]|$)|terms(?:[/?#]|$)|privacy(?:[/?#]|$)|cookies(?:[/?#]|$)|tools(?:[/?#]|$)|account(?:[/?#]|$)|admin(?:[/?#]|$))/;

// Root-relative internal post link: exactly one slug segment, optional query/hash.
const INTERNAL_POST_LINK = /^\/[a-z0-9]+(?:-[a-z0-9]+)*$/i;

function wrapTables(html: string): string {
	const unwrapped = html.replace(
		/<div class="table-scroll">\s*(<table\b[\s\S]*?<\/table>)\s*<\/div>/gi,
		'$1'
	);
	return unwrapped.replace(
		/<table\b[\s\S]*?<\/table>/gi,
		(table) => `<div class="table-scroll">${table}</div>`
	);
}

/**
 * Render-time preparation for article HTML before it reaches {@html}:
 * - strips executable/embedding elements, inline event handlers, and javascript:/data:text/html URLs
 * - wraps bare tables in `.table-scroll`
 * - rewrites root-relative main-app links (e.g. /n, /pricing, /tools/..., /guides, /guide/...)
 *   to rawsto.co
 * - in non-default locales, prefixes internal blog post links (/{slug}) with the locale.
 * Full allowlist sanitization happens on write in sanitizeArticleHtml().
 */
export function prepareArticleHtml(html: string, locale: LocaleCode = DEFAULT_LOCALE): string {
	let out = html
		.replace(/<(script|style|iframe|object|embed|link|meta|base)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
		.replace(/<(script|style|iframe|object|embed|link|meta|base)\b[^>]*\/?>/gi, '')
		.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
		.replace(/\s(href|src)\s*=\s*(["'])\s*(?:javascript|data:text\/html):[^"']*\2/gi, ' $1="#"');

	out = wrapTables(out);

	out = out.replace(/\shref\s*=\s*(["'])(\/[^"']*)\1/gi, (match, quote: string, path: string) => {
		if (!MAIN_APP_PREFIX.test(path)) return match;
		return ` href=${quote}${APP_ORIGIN}${path}${quote}`;
	});

	if (locale !== DEFAULT_LOCALE) {
		out = out.replace(
			/(\shref\s*=\s*["'])(\/[^"'?#]*)((?:[?#][^"']*)?)(["'])/gi,
			(match, prefix: string, path: string, suffix: string, quote: string) => {
				if (!INTERNAL_POST_LINK.test(path)) return match;
				return `${prefix}/${locale}${path}${suffix}${quote}`;
			}
		);
	}

	return out.trim();
}

const postSelect = {
	postId: posts.id,
	relationKey: posts.relationKey,
	translationId: postTranslations.id,
	slug: postTranslations.slug,
	title: postTranslations.title,
	excerpt: postTranslations.excerpt,
	content: postTranslations.content,
	publishedAt: postTranslations.publishedAt,
	createdAt: postTranslations.createdAt,
	updatedAt: postTranslations.updatedAt,
	metaTitle: postTranslations.metaTitle,
	metaDescription: postTranslations.metaDescription,
	canonicalUrl: postTranslations.canonicalUrl,
	authorName: users.name,
	mediaKey: media.objectKey,
	mediaAlt: media.altText,
	featuredAlt: postTranslations.featuredAlt
};

type PostRow = {
	postId: string;
	relationKey: string | null;
	translationId: string;
	slug: string;
	title: string;
	excerpt: string;
	content: string;
	publishedAt: number | null;
	createdAt: number;
	updatedAt: number;
	metaTitle: string | null;
	metaDescription: string | null;
	canonicalUrl: string | null;
	authorName: string | null;
	mediaKey: string | null;
	mediaAlt: string | null;
	featuredAlt: string | null;
};

function toBlogPost(
	row: PostRow,
	locale: LocaleCode,
	postCategoriesList: BlogPostCategory[] = []
): BlogPost {
	const publishedAt = row.publishedAt ?? null;
	const html = prepareArticleHtml(row.content ?? '', locale);
	const minutes = readMinutes(html, locale);
	const t = getMessages(locale);
	return {
		id: row.postId,
		translationId: row.translationId,
		key: row.relationKey || row.postId,
		lang: locale,
		slug: row.slug,
		title: row.title,
		body: row.excerpt,
		html,
		img: row.mediaKey ? `/media/${row.mediaKey}` : '',
		alt: row.featuredAlt?.trim() || row.mediaAlt || '',
		author: row.authorName ?? '',
		status: 'published',
		date: formatPostDate(new Date(publishedAt ?? row.updatedAt), locale),
		read: formatMessage(t.post.minRead, { n: minutes }),
		publishedAt,
		createdAt: row.createdAt,
		updatedAt: row.updatedAt,
		metaTitle: row.metaTitle ?? '',
		metaDescription: row.metaDescription ?? '',
		canonicalUrl: row.canonicalUrl ?? '',
		categories: postCategoriesList
	};
}

/** Localized categories for a set of post ids, grouped by post id (one query, no N+1). */
async function getCategoriesForPosts(
	db: AppDb,
	postIds: string[],
	locale: LocaleCode
): Promise<Map<string, BlogPostCategory[]>> {
	const map = new Map<string, BlogPostCategory[]>();
	if (postIds.length === 0) return map;
	const rows = await db
		.select({
			postId: postCategories.postId,
			id: categories.id,
			name: categoryTranslations.name,
			slug: categoryTranslations.slug
		})
		.from(postCategories)
		.innerJoin(categories, eq(categories.id, postCategories.categoryId))
		.innerJoin(categoryTranslations, eq(categoryTranslations.categoryId, categories.id))
		.innerJoin(languages, eq(languages.id, categoryTranslations.languageId))
		.where(and(eq(languages.code, locale), inArray(postCategories.postId, postIds)));
	for (const row of rows) {
		const list = map.get(row.postId) ?? [];
		list.push({
			id: row.id,
			name: row.name,
			slug: row.slug,
			href: localeCategory(locale, row.slug)
		});
		map.set(row.postId, list);
	}
	return map;
}

async function attachCategories(
	db: AppDb,
	rows: PostRow[],
	locale: LocaleCode
): Promise<BlogPost[]> {
	const ids = [...new Set(rows.map((row) => row.postId))];
	const map = await getCategoriesForPosts(db, ids, locale);
	return rows.map((row) => toBlogPost(row, locale, map.get(row.postId) ?? []));
}

function publishedBaseQuery(db: AppDb, locale: LocaleCode) {
	return db
		.select(postSelect)
		.from(postTranslations)
		.innerJoin(languages, eq(languages.id, postTranslations.languageId))
		.innerJoin(posts, eq(posts.id, postTranslations.postId))
		.leftJoin(users, eq(users.id, posts.authorId))
		.leftJoin(media, eq(media.id, postTranslations.featuredMediaId))
		.where(
			and(
				eq(languages.code, locale),
				eq(languages.isActive, true),
				eq(postTranslations.status, 'published')
			)
		);
}

/** Published posts for a locale, newest first (published_at DESC nulls last, updated_at tiebreak). */
export async function listPublishedPosts(
	locale: LocaleCode = DEFAULT_LOCALE,
	limit?: number
): Promise<BlogPost[]> {
	const db = getDb();
	if (!(await isLocaleActive(locale, db))) return [];
	const base = publishedBaseQuery(db, locale).orderBy(
		desc(postTranslations.publishedAt),
		desc(postTranslations.updatedAt)
	);
	const rows = typeof limit === 'number' && limit > 0 ? await base.limit(limit) : await base;
	return attachCategories(db, rows, locale);
}

/** A single published post by locale + slug; drafts, inactive locales and unknown slugs return null. */
export async function getPublishedPost(
	locale: LocaleCode,
	slug: string
): Promise<BlogPost | null> {
	const db = getDb();
	if (!(await isLocaleActive(locale, db))) return null;
	const rows = await db
		.select(postSelect)
		.from(postTranslations)
		.innerJoin(languages, eq(languages.id, postTranslations.languageId))
		.innerJoin(posts, eq(posts.id, postTranslations.postId))
		.leftJoin(users, eq(users.id, posts.authorId))
		.leftJoin(media, eq(media.id, postTranslations.featuredMediaId))
		.where(
			and(
				eq(languages.code, locale),
				eq(languages.isActive, true),
				eq(postTranslations.status, 'published'),
				eq(postTranslations.slug, slug)
			)
		)
		.limit(1);
	if (!rows[0]) return null;
	const [post] = await attachCategories(db, rows, locale);
	return post ?? null;
}

async function publishedTranslationRows(db: AppDb, postId: string) {
	return db
		.select({ code: languages.code, slug: postTranslations.slug })
		.from(postTranslations)
		.innerJoin(languages, eq(languages.id, postTranslations.languageId))
		.where(
			and(
				eq(postTranslations.postId, postId),
				eq(postTranslations.status, 'published'),
				eq(languages.isActive, true)
			)
		);
}

/** hreflang alternates for one post: only active locales where the translation is published. */
export async function getPostAlternateLinks(
	postId: string
): Promise<{ lang: LocaleCode; href: string }[]> {
	const db = getDb();
	const rows = await publishedTranslationRows(db, postId);
	const alternates: { lang: LocaleCode; href: string }[] = [];
	for (const code of LOCALE_CODES) {
		const row = rows.find((item) => item.code === code);
		if (row) alternates.push({ lang: code, href: localePostDetail(code, row.slug) });
	}
	return alternates;
}

export async function getPostAlternateHref(
	postId: string,
	locale: LocaleCode
): Promise<string | null> {
	const db = getDb();
	const rows = await publishedTranslationRows(db, postId);
	const row = rows.find((item) => item.code === locale);
	return row ? localePostDetail(locale, row.slug) : null;
}

/** hreflang alternates for the locale-level home page across active locales. */
export async function getLocalePageAlternates(
	_page: 'home' = 'home'
): Promise<{ lang: LocaleCode; href: string }[]> {
	const active = await getActiveLocales(getDb());
	return active.map((code) => ({ lang: code, href: localeHome(code) }));
}

export type LanguageOptionPage = 'home' | 'detail' | 'category' | 'notFound';

/**
 * Options for the footer language dropdown. Each option points at the equivalent page in
 * that language; on a detail page without a published translation it falls back to that
 * locale's home (never a broken link). Category pages fall back to the target locale's
 * category archive when translated, otherwise to its home.
 */
export async function getLanguageOptions(
	page: LanguageOptionPage,
	locale: LocaleCode,
	postId?: string,
	categoryId?: string
): Promise<LangOption[]> {
	const db = getDb();
	const active = await getActiveLocales(db);
	const translations =
		page === 'detail' && postId ? await publishedTranslationRows(db, postId) : [];
	const categoryRows =
		page === 'category' && categoryId ? await getCategoryTranslationRows(db, categoryId) : [];
	return active.map((code) => {
		let href = localeHome(code);
		if (page === 'detail' && postId) {
			const row = translations.find((item) => item.code === code);
			href = row ? localePostDetail(code, row.slug) : localeHome(code);
		} else if (page === 'category') {
			const row = categoryRows.find((item) => item.code === code);
			href = row ? localeCategory(code, row.slug) : localeHome(code);
		}
		return {
			code,
			label: LOCALES[code].nativeName,
			href,
			current: code === locale
		};
	});
}

// ---------- Categories archive (public) ----------

export type LocalizedCategory = {
	id: string;
	name: string;
	slug: string;
	locale: LocaleCode;
};

async function getCategoryTranslationRows(db: AppDb, categoryId: string) {
	return db
		.select({ code: languages.code, slug: categoryTranslations.slug })
		.from(categoryTranslations)
		.innerJoin(languages, eq(languages.id, categoryTranslations.languageId))
		.where(and(eq(categoryTranslations.categoryId, categoryId), eq(languages.isActive, true)));
}

export async function getCategoryBySlug(
	locale: LocaleCode,
	slug: string
): Promise<LocalizedCategory | null> {
	const db = getDb();
	if (!(await isLocaleActive(locale, db))) return null;
	const rows = await db
		.select({
			id: categories.id,
			name: categoryTranslations.name,
			slug: categoryTranslations.slug
		})
		.from(categoryTranslations)
		.innerJoin(categories, eq(categories.id, categoryTranslations.categoryId))
		.innerJoin(languages, eq(languages.id, categoryTranslations.languageId))
		.where(
			and(
				eq(languages.code, locale),
				eq(languages.isActive, true),
				eq(categoryTranslations.slug, slug)
			)
		)
		.limit(1);
	const row = rows[0];
	return row ? { ...row, locale } : null;
}

/** Category + its published posts for a locale; null when the category slug does not exist (→ 404). */
export async function getCategoryPageData(
	locale: LocaleCode,
	slug: string
): Promise<{ category: LocalizedCategory; posts: BlogPost[] } | null> {
	const db = getDb();
	const category = await getCategoryBySlug(locale, slug);
	if (!category) return null;
	const rows = await db
		.select(postSelect)
		.from(postTranslations)
		.innerJoin(languages, eq(languages.id, postTranslations.languageId))
		.innerJoin(posts, eq(posts.id, postTranslations.postId))
		.innerJoin(postCategories, eq(postCategories.postId, posts.id))
		.leftJoin(users, eq(users.id, posts.authorId))
		.leftJoin(media, eq(media.id, postTranslations.featuredMediaId))
		.where(
			and(
				eq(languages.code, locale),
				eq(languages.isActive, true),
				eq(postTranslations.status, 'published'),
				eq(postCategories.categoryId, category.id)
			)
		)
		.orderBy(desc(postTranslations.publishedAt), desc(postTranslations.updatedAt));
	const postList = await attachCategories(db, rows, locale);
	return { category, posts: postList };
}

/** hreflang alternates for a category archive: active locales that have a category translation. */
export async function getCategoryAlternates(
	categoryId: string
): Promise<{ lang: LocaleCode; href: string }[]> {
	const db = getDb();
	const rows = await getCategoryTranslationRows(db, categoryId);
	const alternates: { lang: LocaleCode; href: string }[] = [];
	for (const code of LOCALE_CODES) {
		const row = rows.find((item) => item.code === code);
		if (row) alternates.push({ lang: code, href: localeCategory(code, row.slug) });
	}
	return alternates;
}

export async function getCategoryAlternateHref(
	categoryId: string,
	locale: LocaleCode
): Promise<string | null> {
	const db = getDb();
	const rows = await getCategoryTranslationRows(db, categoryId);
	const row = rows.find((item) => item.code === locale);
	return row ? localeCategory(locale, row.slug) : null;
}

export type PublishedCategoryIndex = {
	id: string;
	translations: Partial<Record<LocaleCode, { slug: string; lastmod: number }>>;
};

/** Categories that have at least one published post per active locale (for the sitemap). */
export async function listPublishedCategoryIndex(): Promise<PublishedCategoryIndex[]> {
	const db = getDb();
	const rows = await db
		.select({
			categoryId: categories.id,
			code: languages.code,
			slug: categoryTranslations.slug,
			updatedAt: postTranslations.updatedAt
		})
		.from(postCategories)
		.innerJoin(categories, eq(categories.id, postCategories.categoryId))
		.innerJoin(postTranslations, eq(postTranslations.postId, postCategories.postId))
		.innerJoin(languages, eq(languages.id, postTranslations.languageId))
		.innerJoin(
			categoryTranslations,
			and(
				eq(categoryTranslations.categoryId, categories.id),
				eq(categoryTranslations.languageId, languages.id)
			)
		)
		.where(and(eq(postTranslations.status, 'published'), eq(languages.isActive, true)));
	const groups = new Map<string, PublishedCategoryIndex>();
	for (const row of rows) {
		if (!(LOCALE_CODES as readonly string[]).includes(row.code)) continue;
		const code = row.code as LocaleCode;
		let group = groups.get(row.categoryId);
		if (!group) {
			group = { id: row.categoryId, translations: {} };
			groups.set(row.categoryId, group);
		}
		const current = group.translations[code];
		group.translations[code] = {
			slug: row.slug,
			lastmod: Math.max(current?.lastmod ?? 0, row.updatedAt)
		};
	}
	return [...groups.values()];
}

/**
 * Related posts for a post in its locale: curated postRelations hits (by relation_key)
 * first, then the newest other published posts, deduped and sliced to limit.
 */
export async function getRelatedPosts(post: BlogPost, limit = 3): Promise<BlogPost[]> {
	const all = await listPublishedPosts(post.lang);
	const result: BlogPost[] = [];
	const seen = new Set<string>([post.key]);
	const add = (candidate: BlogPost | undefined) => {
		if (!candidate || seen.has(candidate.key) || result.length >= limit) return;
		seen.add(candidate.key);
		result.push(candidate);
	};
	for (const key of postRelations[post.key] ?? []) {
		add(all.find((item) => item.key === key));
	}
	for (const other of all) {
		if (result.length >= limit) break;
		add(other);
	}
	return result;
}

export type PublishedTranslationIndex = {
	key: string;
	translations: Partial<
		Record<LocaleCode, { slug: string; updatedAt: number; publishedAt: number | null }>
	>;
};

/** Published translation index per post (used by the multilingual sitemap). */
export async function listPublishedPostIndex(): Promise<PublishedTranslationIndex[]> {
	const db = getDb();
	const rows = await db
		.select({
			postId: posts.id,
			relationKey: posts.relationKey,
			code: languages.code,
			slug: postTranslations.slug,
			updatedAt: postTranslations.updatedAt,
			publishedAt: postTranslations.publishedAt
		})
		.from(postTranslations)
		.innerJoin(languages, eq(languages.id, postTranslations.languageId))
		.innerJoin(posts, eq(posts.id, postTranslations.postId))
		.where(
			and(eq(postTranslations.status, 'published'), eq(languages.isActive, true))
		);

	const groups = new Map<string, PublishedTranslationIndex>();
	for (const row of rows) {
		if (!(LOCALE_CODES as readonly string[]).includes(row.code)) continue;
		const code = row.code as LocaleCode;
		let group = groups.get(row.postId);
		if (!group) {
			group = { key: row.relationKey || row.postId, translations: {} };
			groups.set(row.postId, group);
		}
		group.translations[code] = {
			slug: row.slug,
			updatedAt: row.updatedAt,
			publishedAt: row.publishedAt ?? null
		};
	}
	return [...groups.values()];
}
