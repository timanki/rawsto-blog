import type { BlogPost } from './types.js';

export type JsonLdObject = Record<string, unknown>;

type BreadcrumbItem = { name: string; path: string };

export type GuideSeoOptions = {
	/** Canonical guide index path on this origin. Blog: '/guide'; rawsto.co: '/guides'. */
	guideIndexPath?: string;
	/** Main product origin used for Organization identity, logo and author URL. */
	appOrigin?: string;
};

const DEFAULT_APP_ORIGIN = 'https://rawsto.co';
const DEFAULT_GUIDE_INDEX_PATH = '/guide';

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
 * Article JSON-LD for /guide/{slug}.
 * Adapted from rawsto src/lib/seo.ts: the guide index path and the product origin are
 * parameters so blog.rawsto.co can use '/guide' and https://rawsto.co for author/publisher
 * while keeping page URLs on the blog origin.
 */
export function articleJsonLd(
	post: BlogPost,
	origin: string,
	options: GuideSeoOptions = {}
): JsonLdObject {
	const guideIndexPath = options.guideIndexPath ?? DEFAULT_GUIDE_INDEX_PATH;
	const appOrigin = trimOrigin(options.appOrigin ?? DEFAULT_APP_ORIGIN);
	const site = trimOrigin(origin);
	const image = post.img.startsWith('http') ? post.img : `${site}${post.img || '/og.png'}`;
	const url = `${site}/guide/${post.slug}`;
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
			name: post.author || 'Rawsto Team',
			url: `${appOrigin}/about`
		},
		publisher: organization(appOrigin),
		mainEntityOfPage: { '@type': 'WebPage', '@id': url },
		inLanguage: 'en',
		isPartOf: { '@type': 'Blog', name: 'Rawsto Guides', url: `${site}${guideIndexPath}` }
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
	options: Pick<GuideSeoOptions, 'guideIndexPath'> = {}
): JsonLdObject {
	const guideIndexPath = options.guideIndexPath ?? DEFAULT_GUIDE_INDEX_PATH;
	const site = trimOrigin(origin);
	return {
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name: 'Rawsto Guides',
		description: 'Guides for taking, organizing, and sharing notes in Rawsto.',
		url: `${site}${guideIndexPath}`,
		mainEntity: {
			'@type': 'ItemList',
			numberOfItems: posts.length,
			itemListElement: posts.map((post, index) => ({
				'@type': 'ListItem',
				position: index + 1,
				url: `${site}/guide/${post.slug}`,
				name: post.title
			}))
		}
	};
}
