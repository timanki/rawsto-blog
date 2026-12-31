// Single source of truth for blog.rawsto.co cross-domain URLs and guide route names.
// Change GUIDE_INDEX_PATH to '/guides' only if product chooses rawsto.co parity instead of
// the blog brief (/guide + /guide/{slug}); every link, breadcrumb, JSON-LD, sitemap entry and
// canonical must use the same constant.

export const APP_ORIGIN = 'https://rawsto.co';
export const SITE_ORIGIN = 'https://blog.rawsto.co';

/** Canonical guide index path for blog.rawsto.co. Upstream rawsto.co uses '/guides'. */
export const GUIDE_INDEX_PATH = '/guide';
/** Detail path is always /guide/{slug} on both sites. */
export const GUIDE_DETAIL_BASE = '/guide';
export const GUIDE_INDEX_LABEL = 'Guides';

export type CtaUser = { name?: string | null } | null | undefined;

/** Mirrors rawsto src/lib/notes-cta.ts. */
export function notesCtaCopy(user?: CtaUser) {
	if (user) {
		return {
			label: 'Open your notes',
			shortLabel: 'My notes',
			ariaLabel: 'Open your notes workspace'
		};
	}
	return {
		label: 'Start writing',
		shortLabel: 'Start',
		ariaLabel: 'Open the notepad and start writing'
	};
}
