// Curated related-post map keyed by relation_key (post slugs). Slugs that do not exist among
// published posts are ignored by the detail loader and remaining slots fall back to the latest
// published posts.
export const postRelations: Record<string, string[]> = {
	// Comparisons
	'rawsto-vs-evernote': [
		'rawsto-vs-hyper-notepad',
		'rawsto-vs-memo-notepad',
		'what-stays-in-your-browser-and-what-syncs'
	],
	'rawsto-vs-ilovenote': [
		'rawsto-vs-evernote',
		'rawsto-vs-hyper-notepad',
		'rawsto-ai-assistant'
	],
	'rawsto-vs-hyper-notepad': [
		'rawsto-vs-evernote',
		'rawsto-vs-ilovenote',
		'code-blocks-syntax-highlighting'
	],
	'rawsto-vs-memo-notepad': [
		'rawsto-vs-evernote',
		'rawsto-vs-hyper-notepad',
		'what-you-can-do-before-signing-up'
	],
	// Product
	'rawsto-ai-assistant': [
		'drafting-workflow-for-writers',
		'new-in-rawsto-ai-polls-editor-blocks',
		'rawsto-free-vs-premium'
	],
	'code-blocks-syntax-highlighting': [
		'developer-notes-in-the-browser',
		'equations-and-embeds-in-notes',
		'structure-long-notes-editor-blocks'
	],
	'equations-and-embeds-in-notes': [
		'code-blocks-syntax-highlighting',
		'developer-notes-in-the-browser',
		'lecture-notes-student-workflow'
	],
	'themes-and-theme-builder': [
		'tabs-pinned-notes-folders',
		'drafting-workflow-for-writers',
		'rawsto-free-vs-premium'
	],
	'what-stays-in-your-browser-and-what-syncs': [
		'rawsto-ai-assistant',
		'what-you-can-do-before-signing-up',
		'rawsto-free-vs-premium'
	],
	'rawsto-free-vs-premium': [
		'what-you-can-do-before-signing-up',
		'rawsto-ai-assistant',
		'tabs-pinned-notes-folders'
	],
	'what-you-can-do-before-signing-up': [
		'rawsto-free-vs-premium',
		'what-stays-in-your-browser-and-what-syncs',
		'meeting-notes-that-end-with-a-link'
	],
	'new-in-rawsto-ai-polls-editor-blocks': [
		'rawsto-ai-assistant',
		'polls-in-shared-notes',
		'structure-long-notes-editor-blocks'
	],
	// Workflows
	'polls-in-shared-notes': [
		'meeting-notes-that-end-with-a-link',
		'lesson-plans-without-student-accounts',
		'new-in-rawsto-ai-polls-editor-blocks'
	],
	'meeting-notes-that-end-with-a-link': [
		'polls-in-shared-notes',
		'lecture-notes-student-workflow',
		'what-you-can-do-before-signing-up'
	],
	'lecture-notes-student-workflow': [
		'import-pdf-word-ocr-notes',
		'meeting-notes-that-end-with-a-link',
		'equations-and-embeds-in-notes'
	],
	'lesson-plans-without-student-accounts': [
		'polls-in-shared-notes',
		'import-pdf-word-ocr-notes',
		'meeting-notes-that-end-with-a-link'
	],
	'drafting-workflow-for-writers': [
		'rawsto-ai-assistant',
		'themes-and-theme-builder',
		'what-stays-in-your-browser-and-what-syncs'
	],
	'developer-notes-in-the-browser': [
		'code-blocks-syntax-highlighting',
		'equations-and-embeds-in-notes',
		'structure-long-notes-editor-blocks'
	],
	// How-to
	'structure-long-notes-editor-blocks': [
		'tabs-pinned-notes-folders',
		'code-blocks-syntax-highlighting',
		'developer-notes-in-the-browser'
	],
	'import-pdf-word-ocr-notes': [
		'lecture-notes-student-workflow',
		'lesson-plans-without-student-accounts',
		'structure-long-notes-editor-blocks'
	],
	'tabs-pinned-notes-folders': [
		'structure-long-notes-editor-blocks',
		'themes-and-theme-builder',
		'rawsto-free-vs-premium'
	]
};
