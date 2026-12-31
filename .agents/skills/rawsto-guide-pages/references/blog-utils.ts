// Exact copy of rawsto.co src/lib/blog-utils.ts (29 Dec 2026).
const WORDS_PER_MINUTE = 200;

export function slugify(value: string): string {
	return value
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.replace(/-{2,}/g, '-')
		.slice(0, 80)
		.replace(/-+$/g, '');
}

export function stripHtml(html: string): string {
	return html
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

export type TocItem = { id: string; text: string; level: 2 | 3 };

/**
 * Adds unique id attributes to <h2>/<h3> in article HTML and returns the TOC entries.
 * - Existing id attributes are stripped first.
 * - Duplicate headings get -2, -3, ... suffixes.
 * - Headings with no slug fall back to section-<n>.
 * - Only h2/h3 become TOC entries (h4 stays in the article without a TOC row).
 */
export function buildToc(html: string): { html: string; toc: TocItem[] } {
	const used = new Map<string, number>();
	const toc: TocItem[] = [];
	const result = html.replace(
		/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
		(match, levelValue: string, attributes: string, inner: string) => {
			const level = Number(levelValue) === 3 ? 3 : 2;
			const text = stripHtml(inner).replace(/\s+/g, ' ').trim();
			if (!text) return match;
			const base = slugify(text) || `section-${toc.length + 1}`;
			const count = used.get(base) ?? 0;
			used.set(base, count + 1);
			const id = count === 0 ? base : `${base}-${count + 1}`;
			const cleanedAttributes = attributes.replace(/\s+id\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, '');
			toc.push({ id, text, level });
			return `<h${level}${cleanedAttributes} id="${id}">${inner}</h${level}>`;
		}
	);
	return { html: result, toc };
}

export function readMinutes(html: string): number {
	const text = stripHtml(html);
	if (!text) return 1;
	const words = text.split(' ').length;
	return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function formatPostDate(date: Date): string {
	return new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'UTC'
	}).format(date);
}
