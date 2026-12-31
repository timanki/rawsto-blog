// Minimal blog types used by the guide pages (mirrors src/lib/types.ts in rawsto.co).
export type BlogPostStatus = 'draft' | 'published';

export type BlogPost = {
	id: string;
	slug: string;
	title: string;
	/** Excerpt / dek shown on cards, hero lead, meta description and related cards. */
	body: string;
	/** Rich HTML from the CMS. Sanitize on write; render only trusted content. */
	html: string;
	/** Cover image URL, or '' when the post has no cover. */
	img: string;
	/** Cover alt text. */
	alt: string;
	/** Author display name; empty string falls back to "Rawsto Team". */
	author: string;
	status: BlogPostStatus;
	/** Formatted en-US UTC date, e.g. "Oct 24, 2026". */
	date: string;
	/** Reading time label, e.g. "2 min read". */
	read: string;
	publishedAt: number | null;
	createdAt: number;
	updatedAt: number;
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
