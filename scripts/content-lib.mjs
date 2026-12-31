// Shared helpers for the content pipeline (build-content, patch-content, validate-content,
// generate-covers, import-content). Node 24 can import the TypeScript sanitizer directly.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sanitizeArticleHtml } from '../src/lib/server/sanitize.ts';

export { sanitizeArticleHtml };

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const LOCALES = ['en', 'es', 'hi', 'zh', 'id'];
export const CONCLUSION_TAGS = {
	en: 'Conclusion',
	es: 'Conclusión',
	hi: 'निष्कर्ष',
	zh: '结论',
	id: 'Kesimpulan'
};

export const SUPPORTING_IMAGES = [
	'ai-assistant-steps.png',
	'poll-live-results.png',
	'editor-blocks-layout.png',
	'code-math-embed.png',
	'import-flow.png',
	'folders-tabs-pins.png',
	'share-link-controls.png',
	'local-to-cloud.png',
	'free-premium-split.png',
	'themes-palette.png'
];

export const COVER_MOTIFS = [
	'ai', 'polls', 'blocks', 'code', 'import', 'math', 'tabs', 'themes', 'meeting',
	'lecture', 'lesson', 'writing', 'dev', 'privacy', 'pricing', 'guest', 'update'
];

// All posts in the December 2026 batch. Kept here so a draft can link to sibling posts that
// are still being authored; the batch is imported and published together.
export const PLANNED_NEW_SLUGS = [
	'rawsto-ai-assistant',
	'polls-in-shared-notes',
	'structure-long-notes-editor-blocks',
	'code-blocks-syntax-highlighting',
	'import-pdf-word-ocr-notes',
	'equations-and-embeds-in-notes',
	'tabs-pinned-notes-folders',
	'themes-and-theme-builder',
	'meeting-notes-that-end-with-a-link',
	'lecture-notes-student-workflow',
	'lesson-plans-without-student-accounts',
	'drafting-workflow-for-writers',
	'developer-notes-in-the-browser',
	'what-stays-in-your-browser-and-what-syncs',
	'rawsto-free-vs-premium',
	'what-you-can-do-before-signing-up',
	'new-in-rawsto-ai-polls-editor-blocks'
];

export const COMPARISON_SLUGS = [
	'rawsto-vs-evernote',
	'rawsto-vs-ilovenote',
	'rawsto-vs-hyper-notepad',
	'rawsto-vs-memo-notepad'
];

export const VERIFIED_RAWSTO_PATHS = new Set([
	'/',
	'/n',
	'/features',
	'/pricing',
	'/guides',
	'/tools',
	'/about',
	'/releases',
	'/signin',
	// Guides
	'/guide/getting-started-with-rawsto',
	'/guide/autosave-vs-manual-save',
	'/guide/share-a-note-with-a-link',
	'/guide/password-protection-and-auto-expire',
	'/guide/organize-notes-with-folders-search-sorting',
	'/guide/calendar-task-manager',
	'/guide/recurring-tasks-and-reminders',
	'/guide/format-notes-tables-images-checklists-code',
	'/guide/small-notes-inline-annotations',
	'/guide/live-calculations-in-notes',
	'/guide/backlinks-and-wiki-links',
	'/guide/import-export-print-pdf',
	// Tools
	'/tools/word-counter',
	'/tools/character-counter',
	'/tools/paragraph-counter',
	'/tools/sentence-counter',
	'/tools/syllable-counter',
	'/tools/case-converter',
	'/tools/remove-duplicate-lines',
	'/tools/sort-lines-alphabetically',
	'/tools/find-and-replace-text',
	'/tools/remove-extra-spaces',
	'/tools/text-reverser',
	'/tools/reading-time-calculator',
	'/tools/slug-generator',
	'/tools/word-frequency-counter',
	'/tools/line-numbering',
	'/tools/keyword-density-checker',
	'/tools/text-cleaner',
	'/tools/line-counter',
	'/tools/remove-empty-lines',
	'/tools/reverse-line-order',
	'/tools/remove-line-breaks',
	'/tools/column-to-comma-separated-list',
	'/tools/comma-separated-list-to-column',
	'/tools/word-shuffler',
	'/tools/html-entity-encoder-decoder',
	'/tools/random-word-picker',
	'/tools/text-compare',
	'/tools/fancy-text-generator'
]);

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function readJson(relativePath) {
	return JSON.parse(readFileSync(path.join(root, relativePath), 'utf8'));
}

export function loadTaxonomy() {
	return readJson('content/taxonomy.json');
}

export function loadPosts({ includeDrafts = false } = {}) {
	const dir = path.join(root, 'content', 'posts');
	const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')).sort() : [];
	const posts = files.map((file) => JSON.parse(readFileSync(path.join(dir, file), 'utf8')));
	if (includeDrafts) {
		const draftsDir = path.join(root, 'content', 'drafts');
		if (existsSync(draftsDir)) {
			for (const folder of readdirSync(draftsDir)) {
				const metaPath = path.join(draftsDir, folder, 'meta.json');
				if (!existsSync(metaPath)) continue;
				const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
				const locales = {};
				for (const code of LOCALES) {
					const htmlPath = path.join(draftsDir, folder, `${code}.html`);
					locales[code] = {
						...(meta.locales?.[code] ?? {}),
						content: existsSync(htmlPath) ? readFileSync(htmlPath, 'utf8') : ''
					};
				}
				posts.push({ ...meta, locales });
			}
		}
	}
	return posts;
}

/** Deterministic UUID-like identifier (v5 layout) from a stable string key. */
export function deterministicId(key) {
	const hash = createHash('sha1').update(`rawsto-blog:${key}`).digest();
	hash[6] = (hash[6] & 0x0f) | 0x50;
	hash[8] = (hash[8] & 0x3f) | 0x80;
	const hex = hash.subarray(0, 16).toString('hex');
	return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function stripHtml(html) {
	return String(html)
		.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
		.replace(/<[^>]+>/g, ' ')
		.replace(/&nbsp;/gi, ' ')
		.replace(/&amp;/gi, '&')
		.replace(/&lt;/gi, '<')
		.replace(/&gt;/gi, '>')
		.replace(/&quot;/gi, '"')
		.replace(/&#0?39;|&apos;/gi, "'")
		.replace(/\s+/g, ' ')
		.trim();
}

export function wordCount(html) {
	const text = stripHtml(html);
	return text ? text.split(/\s+/).filter(Boolean).length : 0;
}

export function extractAttrValues(html, tag, attr) {
	const values = [];
	const re = new RegExp(`<${tag}\\b[^>]*\\b${attr}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'gi');
	let match;
	while ((match = re.exec(html))) values.push(match[2] ?? match[3] ?? '');
	return values;
}

export function countMatches(html, pattern) {
	return (html.match(pattern) || []).length;
}

export function structureCounts(html) {
	return {
		h1: countMatches(html, /<h1\b/gi),
		h2: countMatches(html, /<h2\b/gi),
		h3: countMatches(html, /<h3\b/gi),
		p: countMatches(html, /<p\b/gi),
		table: countMatches(html, /<table\b/gi),
		tr: countMatches(html, /<tr\b/gi),
		figure: countMatches(html, /<figure\b/gi),
		img: countMatches(html, /<img\b/gi),
		blockquote: countMatches(html, /<blockquote\b/gi),
		li: countMatches(html, /<li\b/gi),
		'post-card': countMatches(html, /class="post-card"/g),
		postCallout: countMatches(html, /class="post-callout"/g),
		postCards: countMatches(html, /class="post-cards"/g),
		postConclusion: countMatches(html, /class="post-conclusion"/g)
	};
}

export function normalizeRawstoUrl(href) {
	try {
		const url = new URL(href);
		if (url.protocol !== 'https:' || url.hostname !== 'rawsto.co') return null;
		let pathname = url.pathname.replace(/\/+$/, '');
		if (pathname === '') pathname = '/';
		return pathname;
	} catch {
		return null;
	}
}

/**
 * Validate a single post document. Returns { errors, warnings }.
 * @param {any} post
 * @param {{categories: Set<string>, tags: Set<string>, slugs: Set<string>, requireCovers?: boolean, requireImages?: boolean}} context
 */
export function validatePost(post, context) {
	const errors = [];
	const warnings = [];
	const where = post?.slug || '(missing slug)';
	const err = (message) => errors.push(`[${where}] ${message}`);
	const warn = (message) => warnings.push(`[${where}] ${message}`);

	if (!post || typeof post !== 'object') {
		return { errors: ['[unknown] post is not an object'], warnings };
	}
	if (!post.slug || !SLUG_PATTERN.test(post.slug)) err('slug is missing or invalid');
	if (post.relationKey !== post.slug) err('relationKey must equal slug');
	if (!Array.isArray(post.categories) || post.categories.length === 0) err('categories missing');
	else {
		for (const key of post.categories) {
			if (!context.categories.has(key)) err(`unknown category key "${key}"`);
		}
		if (new Set(post.categories).size !== post.categories.length) err('duplicate categories');
	}
	if (!Array.isArray(post.tags)) err('tags missing');
	else {
		for (const key of post.tags) {
			if (!context.tags.has(key)) err(`unknown tag key "${key}"`);
		}
	}
	if (!post.publishedAt || Number.isNaN(Date.parse(post.publishedAt))) err('publishedAt invalid');
	if (!post.locales || typeof post.locales !== 'object') {
		err('locales missing');
		return { errors, warnings };
	}
	for (const code of Object.keys(post.locales)) {
		if (!LOCALES.includes(code)) err(`unexpected locale "${code}"`);
	}
	for (const code of LOCALES) {
		if (!post.locales[code]) err(`missing locale "${code}"`);
	}

	const cover = post.cover;
	const isComparison = post.categories?.includes('comparisons');
	if (!isComparison) {
		if (!cover || cover.style !== 'editorial') err('editorial cover metadata missing');
		else {
			if (!['Product', 'Workflows', 'How-to'].includes(cover.category)) err('cover.category invalid');
			if (!cover.title || cover.title.length > 110) err('cover.title missing or too long');
			if (!cover.subtitle || cover.subtitle.length > 100) err('cover.subtitle missing or too long');
			if (!COVER_MOTIFS.includes(cover.motif)) err(`cover.motif invalid: ${cover.motif}`);
			if (context.requireCovers) {
				const coverFile = path.join(root, 'public', 'covers', `${post.slug}.png`);
				if (!existsSync(coverFile)) err(`cover file missing: public/covers/${post.slug}.png`);
			}
		}
	} else if (!post.media || !post.media.id || !post.media.objectKey) {
		err('comparison post missing media block');
	}

	const baseHrefs = post.locales.en ? extractAttrValues(post.locales.en.content ?? '', 'a', 'href') : [];
	const baseSrcs = post.locales.en ? extractAttrValues(post.locales.en.content ?? '', 'img', 'src') : [];
	const baseStructure = post.locales.en ? structureCounts(post.locales.en.content ?? '') : null;

	for (const code of LOCALES) {
		const locale = post.locales[code];
		if (!locale) continue;
		const prefix = `[${where}:${code}]`;
		const fail = (message) => errors.push(`${prefix} ${message}`);
		const content = locale.content ?? '';
		const text = stripHtml(content);
		const words = wordCount(content);

		for (const field of ['title', 'excerpt', 'metaTitle', 'metaDescription', 'featuredAlt']) {
			if (typeof locale[field] !== 'string' || !locale[field].trim()) fail(`${field} missing`);
		}
		if ((locale.title ?? '').length > 200) fail('title longer than 200 characters');
		if ((locale.excerpt ?? '').length > 600) fail('excerpt longer than 600 characters');
		if ((locale.metaTitle ?? '').length > 200) fail('metaTitle longer than 200 characters');
		if ((locale.metaDescription ?? '').length > 500) fail('metaDescription longer than 500 characters');
		if ((locale.featuredAlt ?? '').length > 300) fail('featuredAlt longer than 300 characters');
		if (!content.trim()) {
			fail('content empty');
			continue;
		}

		if (/<h1\b/i.test(content)) fail('h1 not allowed');
		if (/<(script|style|iframe|object|embed|link|meta|base)\b/i.test(content)) fail('forbidden tag present');
		if (/\son[a-z]+\s*=/i.test(content)) fail('inline event handler present');
		if (/\sstyle\s*=/i.test(content)) fail('inline style attribute present');
		if (/class\s*=\s*("([^"]*)"|'([^']*)')/i.test(content)) {
			const allowed = new Set([
				'table-scroll', 'note-columns', 'note-column', 'note-collapsible', 'note-collapsible-body',
				'post-cards', 'post-card', 'post-callout', 'post-conclusion', 'post-card-kicker',
				'post-card-title', 'post-conclusion-tag', 'post-card-link', 'checklist', 'note-image',
				'align-center', 'align-right'
			]);
			for (const match of content.matchAll(/class\s*=\s*"([^"]*)"/gi)) {
				for (const cls of match[1].split(/\s+/).filter(Boolean)) {
					if (!allowed.has(cls)) fail(`disallowed class "${cls}"`);
				}
			}
		}

		// Sanitizer round-trip: text and core structure must survive sanitization.
		let clean = '';
		try {
			clean = sanitizeArticleHtml(content);
		} catch (error) {
			fail(`sanitizer failed: ${error.message}`);
			continue;
		}
		if (stripHtml(clean) !== text) fail('sanitizer would remove or alter text content');
		if (extractAttrValues(clean, 'a', 'href').length !== extractAttrValues(content, 'a', 'href').length) {
			fail('sanitizer would drop or alter links');
		}
		if (extractAttrValues(clean, 'img', 'src').length !== extractAttrValues(content, 'img', 'src').length) {
			fail('sanitizer would drop or alter images');
		}

		// Requirements (comparison refreshes are long-form VS articles: tables + conclusion only)
		const structure = structureCounts(content);
		if (structure.h2 < 5) fail(`needs at least 5 h2 sections (including conclusion), found ${structure.h2}`);
		if (structure.table < 1) fail('needs at least 1 table');
		if (!isComparison) {
			if (structure.postCards < 1) fail('needs at least 1 .post-cards block');
			if (structure['post-card'] < 2) fail('needs at least 2 .post-card items');
			if (structure.figure < 1) fail('needs at least 1 supporting figure');
			if (structure.img < 1) fail('needs at least 1 supporting image');
		}
		if (structure.postConclusion !== 1) fail(`needs exactly one .post-conclusion block, found ${structure.postConclusion}`);

		// Figures: every figure must use a known supporting image, and no other image is allowed.
		const srcs = extractAttrValues(content, 'img', 'src');
		for (const src of srcs) {
			const match = /^\/images\/blog\/([a-z0-9-]+\.png)$/.exec(src);
			if (!match || !SUPPORTING_IMAGES.includes(match[1])) {
				fail(`image src not allowed: ${src}`);
				continue;
			}
			if (context.requireImages !== false && !existsSync(path.join(root, 'public', 'images', 'blog', match[1]))) {
				fail(`supporting image file missing: public/images/blog/${match[1]}`);
			}
		}
		const altValues = extractAttrValues(content, 'img', 'alt');
		if (altValues.some((value) => !value.trim())) fail('image alt text missing');

		// Links
		const hrefs = extractAttrValues(content, 'a', 'href');
		const internalSlugs = new Set();
		const rawstoPaths = new Set();
		for (const href of hrefs) {
			if (href.startsWith('/') && !href.startsWith('//')) {
				const slug = href.slice(1);
				if (!context.slugs.has(slug)) fail(`internal link points to unknown/unpublished slug: ${href}`);
				else internalSlugs.add(slug);
				continue;
			}
			if (href.startsWith('#')) continue;
			const rawstoPath = normalizeRawstoUrl(href);
			if (!rawstoPath) {
				fail(`external link not allowed: ${href}`);
				continue;
			}
			if (!VERIFIED_RAWSTO_PATHS.has(rawstoPath)) fail(`rawsto.co URL not in verified list: ${href}`);
			else rawstoPaths.add(rawstoPath);
		}
		if (!isComparison && internalSlugs.size < 2) {
			fail(`needs at least 2 distinct internal blog backlinks, found ${internalSlugs.size}`);
		}
		if (rawstoPaths.size < 2) {
			fail(`needs at least 2 distinct rawsto.co links, found ${rawstoPaths.size}`);
		}

		// Conclusion block must be the last element and contain the localized tag.
		const marker = '<div class="post-conclusion">';
		const conclusionStart = content.lastIndexOf(marker);
		if (conclusionStart === -1) fail('conclusion block missing');
		else {
			const tail = content.slice(conclusionStart).trim();
			const opens = countMatches(tail, /<div\b/gi);
			const closes = countMatches(tail, /<\/div>/gi);
			if (!tail.endsWith('</div>') || opens !== closes) fail('conclusion block must be the final element');
			const expectedTag = CONCLUSION_TAGS[code];
			const tagMatch = /<span class="post-conclusion-tag">([\s\S]*?)<\/span>/.exec(tail);
			if (!tagMatch) fail('conclusion tag chip missing');
			else if (stripHtml(tagMatch[1]).trim() !== expectedTag) {
				fail(`conclusion tag should read "${expectedTag}", found "${stripHtml(tagMatch[1]).trim()}"`);
			}
			if (!/<h2\b/.test(tail)) fail('conclusion block needs an h2 heading');
		}

		// Locale parity with English source. Older comparison translations came from the
		// CMS/TipTap and legitimately wrap table cells in <p>, so only core blocks are compared.
		if (code !== 'en' && baseStructure && post.locales.en) {
			const parityKeys = isComparison
				? ['h2', 'h3', 'table', 'figure', 'img', 'post-card', 'postConclusion']
				: ['h2', 'h3', 'p', 'table', 'tr', 'figure', 'img', 'blockquote', 'li', 'post-card', 'postCallout', 'postCards', 'postConclusion'];
			for (const key of parityKeys) {
				if (structure[key] !== baseStructure[key]) {
					fail(`structure mismatch with en for ${key}: ${structure[key]} vs ${baseStructure[key]}`);
				}
			}
			const hrefsLocale = extractAttrValues(content, 'a', 'href');
			if (JSON.stringify(hrefsLocale) !== JSON.stringify(baseHrefs)) fail('link href order must match en');
			const srcsLocale = extractAttrValues(content, 'img', 'src');
			if (JSON.stringify(srcsLocale) !== JSON.stringify(baseSrcs)) fail('image src list must match en');
		}

		if (code === 'en') {
			if (words < 650) fail(`English body too short: ${words} words (target 900-1200)`);
			else if (words < 850 || words > 1350) warn(`English word count ${words} outside target 900-1200`);
			if (!locale.title) fail('title missing');
		} else if (text.length < 400) {
			fail('localized content looks too short');
		}
	}

	return { errors, warnings };
}

export function validateContent({ includeDrafts = true, requireCovers = false, requireImages = true, only = '' } = {}) {
	const taxonomy = loadTaxonomy();
	const categoryKeys = new Set(taxonomy.categories.map((entry) => entry.key));
	const tagKeys = new Set(taxonomy.tags.map((entry) => entry.key));
	let posts = loadPosts({ includeDrafts });
	if (only) posts = posts.filter((post) => post.slug === only);
	const slugs = new Set([
		...posts.map((post) => post.slug),
		...PLANNED_NEW_SLUGS,
		...COMPARISON_SLUGS
	]);
	const context = { categories: categoryKeys, tags: tagKeys, slugs, requireCovers, requireImages };

	const errors = [];
	const warnings = [];
	const seenSlugs = new Set();
	for (const post of posts) {
		if (seenSlugs.has(post.slug)) errors.push(`[${post.slug}] duplicate slug`);
		seenSlugs.add(post.slug);
		const result = validatePost(post, context);
		errors.push(...result.errors);
		warnings.push(...result.warnings);
	}
	return { errors, warnings, posts };
}

export function isoNow() {
	return new Date().toISOString();
}
