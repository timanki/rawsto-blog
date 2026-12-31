import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import { TaskList } from '@tiptap/extension-task-list';
import { TaskItem } from '@tiptap/extension-task-item';

/** Mounts a TipTap editor for every [data-editor] wrapper on the page. */
export function initAdminEditors(): void {
	document.querySelectorAll<HTMLElement>('[data-editor]').forEach((root) => {
		const mount = root.querySelector<HTMLElement>('[data-editor-mount]');
		const input = root.querySelector<HTMLTextAreaElement>('[data-editor-input]');
		const blockSelect = root.querySelector<HTMLSelectElement>('[data-editor-block]');
		if (!mount || !input) return;
		const placeholder = root.dataset.placeholder || '';

		let editor: Editor;

		const updateToolbar = () => {
			if (!editor) return;
			if (blockSelect) {
				blockSelect.value = editor.isActive('heading', { level: 2 })
					? 'h2'
					: editor.isActive('heading', { level: 3 })
						? 'h3'
						: editor.isActive('heading', { level: 4 })
							? 'h4'
							: 'paragraph';
			}
			root.querySelectorAll<HTMLButtonElement>('[data-editor-cmd]').forEach((button) => {
				const cmd = button.dataset.editorCmd;
				if (!cmd) return;
				let active = false;
				try {
					active = editor.isActive(cmd);
				} catch {
					active = false;
				}
				button.classList.toggle('is-active', active);
				button.setAttribute('aria-pressed', active ? 'true' : 'false');
			});
		};

		editor = new Editor({
			element: mount,
			extensions: [
				StarterKit.configure({
					heading: { levels: [2, 3, 4] },
					link: { openOnClick: false, autolink: true, defaultProtocol: 'https' }
				}),
				Image.configure({ HTMLAttributes: { loading: 'lazy', decoding: 'async' } }),
				Table.configure({ resizable: false }),
				TableRow,
				TableHeader,
				TableCell,
				TaskList,
				TaskItem.configure({ nested: true })
			],
			content: input.value || '',
			editorProps: {
				attributes: {
					'aria-label': 'Article content',
					'data-placeholder': placeholder
				}
			},
			onCreate: ({ editor: instance }) => {
				input.value = instance.isEmpty ? '' : instance.getHTML();
				updateToolbar();
			},
			onUpdate: ({ editor: instance }) => {
				input.value = instance.isEmpty ? '' : instance.getHTML();
				updateToolbar();
			},
			onSelectionUpdate: updateToolbar
		});

		root.querySelectorAll<HTMLButtonElement>('[data-editor-cmd]').forEach((button) => {
			button.addEventListener('click', () => {
				const cmd = button.dataset.editorCmd;
				if (!cmd) return;
				const chain = editor.chain().focus();
				switch (cmd) {
					case 'bold':
						chain.toggleBold().run();
						break;
					case 'italic':
						chain.toggleItalic().run();
						break;
					case 'strike':
						chain.toggleStrike().run();
						break;
					case 'code':
						chain.toggleCode().run();
						break;
					case 'bulletList':
						chain.toggleBulletList().run();
						break;
					case 'orderedList':
						chain.toggleOrderedList().run();
						break;
					case 'taskList':
						chain.toggleTaskList().run();
						break;
					case 'blockquote':
						chain.toggleBlockquote().run();
						break;
					case 'codeBlock':
						chain.toggleCodeBlock().run();
						break;
					case 'horizontalRule':
						chain.setHorizontalRule().run();
						break;
					case 'undo':
						chain.undo().run();
						break;
					case 'redo':
						chain.redo().run();
						break;
				}
			});
		});

		root.querySelectorAll<HTMLButtonElement>('[data-editor-action]').forEach((button) => {
			button.addEventListener('click', () => {
				const action = button.dataset.editorAction;
				if (action === 'link') {
					const previous = (editor.getAttributes('link').href as string | undefined) ?? '';
					const url = window.prompt('Link URL (leave empty to remove the link)', previous || 'https://');
					if (url === null) return;
					if (url.trim() === '') {
						editor.chain().focus().extendMarkRange('link').unsetLink().run();
					} else {
						editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
					}
				} else if (action === 'image') {
					const src = window.prompt('Image URL (use /media/... from the Media library)');
					if (!src) return;
					const alt = window.prompt('Image alt text (describe the image)', '') ?? '';
					editor
						.chain()
						.focus()
						.setImage({ src: src.trim(), alt: alt.trim(), title: alt.trim() || undefined })
						.run();
				} else if (action === 'table') {
					editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
				}
			});
		});

		blockSelect?.addEventListener('change', () => {
			const value = blockSelect.value;
			if (value === 'h2') editor.chain().focus().toggleHeading({ level: 2 }).run();
			else if (value === 'h3') editor.chain().focus().toggleHeading({ level: 3 }).run();
			else if (value === 'h4') editor.chain().focus().toggleHeading({ level: 4 }).run();
			else editor.chain().focus().setParagraph().run();
		});

		const form = root.closest('form');
		form?.addEventListener('submit', () => {
			input.value = editor.isEmpty ? '' : editor.getHTML();
		});
	});
}
