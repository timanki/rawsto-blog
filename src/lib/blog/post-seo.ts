import type { LocaleCode } from '../../i18n/locales';
import { localeHome, localePostDetail } from './site';
import type { BlogPost } from './types';

export type JsonLdObject = Record<string, unknown>;

type BreadcrumbItem = { name: string; path: string };

export type PostSeoOptions = {
	/** Page path used by CollectionPage JSON-LD (category archive); defaults to the locale home. */
	pagePath?: string;
	/** Main product origin used for Organization identity, logo and author URL. */
	appOrigin?: string;
	/** Localized blog name ("Rawsto Blog" in English). */
	blogName?: string;
	/** Localized fallback author name ("Rawsto Team" in English). */
	authorFallback?: string;
	/** Localized display name (CollectionPage / Blog). */
	name?: string;
	/** Localized description (CollectionPage / Blog). */
	description?: string;
	/** Locale for home/collection JSON-LD (defaults to post locale or English). */
	inLanguage?: LocaleCode;
};

const DEFAULT_APP_ORIGIN = 'https://rawsto.co';

function trimOrigin(origin: string): string {
	return origin.replace(/\/+$/, '');
}

function organization(appOrigin: string): JsonLdObject {
	const base = trimOrigin(appOrigin);
	return {
		'@type': 'Organization',
		name: 'Rawsto',
		url: base,
		logo: {
			'@type': 'ImageObject',
			url: `${base}/logo.png`,
			width: 512,
			height: 512
		}
	};
}

export function organizationJsonLd(appOrigin: string = DEFAULT_APP_ORIGIN): JsonLdObject {
	return { '@context': 'https://schema.org', ...organization(appOrigin) };
}

/**
 * Article JSON-LD for /{slug} (or /{lang}/{slug}).
 * Page URLs use the blog origin and the post's locale; author and publisher identity
 * point at rawsto.co.
 */
export function articleJsonLd(
	post: BlogPost,
	origin: string,
	options: PostSeoOptions = {}
): JsonLdObject {
	const homePath = localeHome(post.lang);
	const appOrigin = trimOrigin(options.appOrigin ?? DEFAULT_APP_ORIGIN);
	const site = trimOrigin(origin);
	const image = post.img.startsWith('http') ? post.img : `${site}${post.img || '/og.png'}`;
	const url = `${site}${localePostDetail(post.lang, post.slug)}`;
	return {
		'@context': 'https://schema.org',
		'@type': 'Article',
		headline: post.title,
		description: post.body,
		image,
		url,
		datePublished: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
		dateModified: new Date(post.updatedAt).toISOString(),
		author: {
			'@type': 'Organization',
			name: post.author || options.authorFallback || 'Rawsto Team',
			url: `${appOrigin}/about`
		},
		publisher: organization(appOrigin),
		mainEntityOfPage: { '@type': 'WebPage', '@id': url },
		inLanguage: post.lang,
		isPartOf: {
			'@type': 'Blog',
			name: options.blogName ?? 'Rawsto Blog',
			url: `${site}${homePath}`
		}
	};
}

export function breadcrumbJsonLd(origin: string, items: BreadcrumbItem[]): JsonLdObject {
	const site = trimOrigin(origin);
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: `${site}${item.path}`
		}))
	};
}

export function collectionPageJsonLd(
	origin: string,
	posts: BlogPost[],
	options: PostSeoOptions = {}
): JsonLdObject {
	const lang = options.inLanguage ?? posts[0]?.lang ?? 'en';
	const pagePath = options.pagePath ?? localeHome(lang);
	const site = trimOrigin(origin);
	const appOrigin = trimOrigin(options.appOrigin ?? DEFAULT_APP_ORIGIN);
	return {
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name: options.name ?? 'Rawsto Blog',
		description: options.description ?? 'Practical posts for taking, organizing, and sharing notes in Rawsto.',
		url: `${site}${pagePath}`,
		inLanguage: lang,
		isPartOf: {
			'@type': 'WebSite',
			name: options.blogName ?? 'Rawsto Blog',
			url: `${site}${localeHome(lang)}`
		},
		publisher: organization(appOrigin),
		mainEntity: {
			'@type': 'ItemList',
			numberOfItems: posts.length,
			itemListElement: posts.map((post, index) => ({
				'@type': 'ListItem',
				position: index + 1,
				url: `${site}${localePostDetail(post.lang, post.slug)}`,
				name: post.title
			}))
		}
	};
}

/** Blog home JSON-LD: a Blog with its published posts for one locale. */
export function blogHomeJsonLd(
	origin: string,
	posts: BlogPost[],
	options: PostSeoOptions = {}
): JsonLdObject {
	const lang = options.inLanguage ?? posts[0]?.lang ?? 'en';
	const site = trimOrigin(origin);
	const appOrigin = trimOrigin(options.appOrigin ?? DEFAULT_APP_ORIGIN);
	return {
		'@context': 'https://schema.org',
		'@type': 'Blog',
		name: options.name ?? 'Rawsto Blog',
		description:
			options.description ?? 'Practical posts for taking, organizing, and sharing notes in Rawsto.',
		url: `${site}${localeHome(lang)}`,
		inLanguage: lang,
		publisher: organization(appOrigin),
		blogPost: posts.map((post) => ({
			'@type': 'BlogPosting',
			headline: post.title,
			description: post.body,
			url: `${site}${localePostDetail(post.lang, post.slug)}`,
			datePublished: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
			dateModified: new Date(post.updatedAt).toISOString(),
			inLanguage: post.lang
		}))
	};
}
