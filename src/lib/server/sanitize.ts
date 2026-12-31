import sanitizeHtml from 'sanitize-html';

// Allowlist sanitizer for article HTML saved from the CMS editor. Keeps only the block and
// inline elements styled by prose.css and used by the TipTap toolbar; strips scripts, iframes,
// event handlers, inline styles, javascript: URLs and unknown classes.
const OPTIONS: sanitizeHtml.IOptions = {
	allowedTags: [
		'h2', 'h3', 'h4', 'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's', 'mark', 'del',
		'code', 'pre', 'kbd', 'blockquote', 'ul', 'ol', 'li', 'a', 'img', 'figure', 'figcaption',
		'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'div', 'span', 'details', 'summary'
	],
	allowedAttributes: {
		a: ['href', 'title', 'target', 'rel', 'class'],
		img: ['src', 'alt', 'title', 'width', 'height', 'loading', 'decoding'],
		th: ['colspan', 'rowspan', 'scope'],
		td: ['colspan', 'rowspan'],
		ul: ['class'],
		ol: ['class'],
		li: ['class', 'data-checked'],
		figure: ['class', 'data-align', 'data-size', 'data-sized'],
		figcaption: ['class'],
		div: ['class'],
		span: ['class'],
		strong: ['class'],
		p: ['class'],
		details: ['class', 'open'],
		summary: ['class'],
		code: ['class'],
		pre: ['class']
	},
	allowedClasses: {
		ul: ['checklist'],
		figure: ['note-image'],
		div: [
			'table-scroll',
			'note-columns',
			'note-column',
			'note-collapsible',
			'note-collapsible-body',
			'post-cards',
			'post-card',
			'post-callout',
			'post-conclusion'
		],
		span: ['post-card-kicker', 'post-conclusion-tag'],
		strong: ['post-card-title'],
		a: ['post-card-link']
	},
	allowedSchemes: ['http', 'https', 'mailto'],
	allowedSchemesByTag: { img: ['http', 'https'] },
	allowProtocolRelative: false,
	disallowedTagsMode: 'discard',
	transformTags: {
		b: 'strong',
		i: 'em',
		// TipTap task lists render <ul data-type="taskList"><li data-type="taskItem" data-checked="…">;
		// convert them to the blog's checklist markup styled by prose.css.
		ul: (tagName, attribs) => {
			const next: Record<string, string> = {};
			if (attribs['data-type'] === 'taskList') next.class = 'checklist';
			else if (attribs.class) next.class = attribs.class;
			return { tagName, attribs: next };
		},
		li: (tagName, attribs) => {
			const next: Record<string, string> = {};
			if (attribs['data-checked'] === 'true' || attribs['data-checked'] === 'false') {
				next['data-checked'] = attribs['data-checked'];
			}
			return { tagName, attribs: next };
		},
		a: (tagName, attribs) => {
			const href = attribs.href ?? '';
			const external = /^https?:\/\//i.test(href);
			const next = { ...attribs };
			if (external) next.rel = 'noopener noreferrer';
			return { tagName, attribs: next };
		}
	}
};

/** Sanitize article HTML on write (before storing in post_translations.content). */
export function sanitizeArticleHtml(html: string): string {
	// Unwrap tables before sanitizing so every table ends up wrapped exactly once afterwards.
	const normalized = html.replace(
		/<div class="table-scroll">\s*(<table\b[\s\S]*?<\/table>)\s*<\/div>/gi,
		'$1'
	);
	const clean = sanitizeHtml(normalized, OPTIONS).trim();
	return clean.replace(/<table\b[\s\S]*?<\/table>/gi, (table) => `<div class="table-scroll">${table}</div>`);
}

/** Sanitize a plain-text single-line field (title, name, alt...). */
export function cleanText(value: string): string {
	return value.replace(/\s+/g, ' ').trim();
}
