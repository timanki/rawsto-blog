// Optional curated related-guide map (upstream src/lib/data/guide-relations.ts).
// On blog.rawsto.co, slugs that do not exist in the blog database are ignored by the detail
// loader and remaining slots fall back to the latest published posts. Replace the values with
// the blog's own curated pairs, or keep the fallback behavior.
export const guideRelations: Record<string, string[]> = {
	'getting-started-with-rawsto': [
		'share-a-note-with-a-link',
		'autosave-vs-manual-save',
		'organize-notes-with-folders-search-sorting'
	],
	'autosave-vs-manual-save': [
		'getting-started-with-rawsto',
		'share-a-note-with-a-link',
		'password-protection-and-auto-expire'
	],
	'share-a-note-with-a-link': [
		'password-protection-and-auto-expire',
		'getting-started-with-rawsto',
		'import-export-print-pdf'
	],
	'password-protection-and-auto-expire': [
		'share-a-note-with-a-link',
		'getting-started-with-rawsto',
		'organize-notes-with-folders-search-sorting'
	],
	'organize-notes-with-folders-search-sorting': [
		'getting-started-with-rawsto',
		'backlinks-and-wiki-links',
		'share-a-note-with-a-link'
	],
	'calendar-task-manager': [
		'recurring-tasks-and-reminders',
		'getting-started-with-rawsto',
		'organize-notes-with-folders-search-sorting'
	],
	'recurring-tasks-and-reminders': [
		'calendar-task-manager',
		'getting-started-with-rawsto',
		'organize-notes-with-folders-search-sorting'
	],
	'format-notes-tables-images-checklists-code': [
		'small-notes-inline-annotations',
		'live-calculations-in-notes',
		'import-export-print-pdf'
	],
	'small-notes-inline-annotations': [
		'format-notes-tables-images-checklists-code',
		'live-calculations-in-notes',
		'backlinks-and-wiki-links'
	],
	'live-calculations-in-notes': [
		'format-notes-tables-images-checklists-code',
		'small-notes-inline-annotations',
		'backlinks-and-wiki-links'
	],
	'backlinks-and-wiki-links': [
		'organize-notes-with-folders-search-sorting',
		'format-notes-tables-images-checklists-code',
		'getting-started-with-rawsto'
	],
	'import-export-print-pdf': [
		'format-notes-tables-images-checklists-code',
		'share-a-note-with-a-link',
		'getting-started-with-rawsto'
	]
};
