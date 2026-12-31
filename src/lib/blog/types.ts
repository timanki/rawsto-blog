import type { LocaleCode } from '../../i18n/locales';

export type { LocaleCode };

export type BlogPostStatus = 'draft' | 'published';

/** A category linked to a post, localized for the current page locale. */
export type BlogPostCategory = {
	id: string;
	name: string;
	slug: string;
	/** Localized archive URL, e.g. '/category/comparisons' or '/es/category/comparativas'. */
	href: string;
};

/** Public/UI representation of one published translation in a specific locale. */
export type BlogPost = {
	/** posts.id (stable identity across translations). */
	id: string;
	/** post_translations.id. */
	translationId: string;
	/** Stable key shared by translations (relation_key or post id), used for curated relations. */
	key: string;
	/** Locale this translation belongs to. */
	lang: LocaleCode;
	slug: string;
	title: string;
	/** Excerpt / dek shown on cards, hero lead, meta description and related cards. */
	body: string;
	/** Prepared article HTML for this locale. */
	html: string;
	/** Featured image URL (`/media/{objectKey}`), or '' when there is no cover. */
	img: string;
	/** Cover alt text. */
	alt: string;
	/** Author display name; empty string falls back to the localized fallback. */
	author: string;
	status: BlogPostStatus;
	/** Localized date, e.g. "Oct 24, 2026". */
	date: string;
	/** Localized reading time label, e.g. "2 min read". */
	read: string;
	publishedAt: number | null;
	createdAt: number;
	updatedAt: number;
	metaTitle: string;
	metaDescription: string;
	canonicalUrl: string;
	/** Categories linked to the post (shared across translations, names localized). */
	categories: BlogPostCategory[];
};

export type BlogPostInput = {
	title: string;
	slug: string;
	excerpt: string;
	html: string;
	coverUrl: string | null;
	coverAlt: string;
	author: string;
	status: BlogPostStatus;
};
