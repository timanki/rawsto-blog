// Admin "Translate with AI" modal for the post edit page.
// The browser sends the current post text to /api/admin/ai/translate (server-side OpenRouter
// proxy), renders each target language as a collapsible review card, and applies the reviewed
// results through /api/admin/translations/bulk. The OpenRouter key never reaches this script.

type LanguageConfig = { id: string; code: string; name: string; nativeName: string };
type ExistingConfig = { translationId: string; status: string; mediaAlt: string };
type ModelConfig = { id: string; label: string; note?: string };
type TranslateConfig = {
	csrfToken: string;
	postId: string;
	languages: LanguageConfig[];
	existing: Record<string, ExistingConfig>;
	models: ModelConfig[];
	defaultModel: string;
	configured: boolean;
};

type SourceFields = {
	title: string;
	slug: string;
	excerpt: string;
	content: string;
	metaTitle: string;
	metaDescription: string;
	alt: string;
};

type TranslationFields = {
	title: string;
	slug: string;
	excerpt: string;
	content: string;
	metaTitle: string;
	metaDescription: string;
	alt: string;
};

type LangStatus = 'idle' | 'queued' | 'translating' | 'done' | 'error';

type InputNodes = {
	title: HTMLInputElement;
	slug: HTMLInputElement;
	excerpt: HTMLTextAreaElement;
	metaTitle: HTMLInputElement;
	metaDescription: HTMLTextAreaElement;
	alt: HTMLInputElement;
	content: HTMLTextAreaElement;
};

type LangNodes = {
	card: HTMLElement;
	head: HTMLButtonElement;
	statusEl: HTMLSpanElement;
	body: HTMLElement;
	loading: HTMLElement;
	loadingText: HTMLElement;
	idle: HTMLElement;
	errorBox: HTMLElement;
	errorText: HTMLElement;
	retryBtn: HTMLButtonElement;
	result: HTMLElement;
	include: HTMLInputElement;
	meta: HTMLElement;
	retranslateBtn: HTMLButtonElement;
	warnings: HTMLElement;
	saveError: HTMLElement;
	publishedNote: HTMLElement;
	inputs: InputNodes;
	preview: HTMLIFrameElement;
	previewBtn: HTMLButtonElement;
	htmlBtn: HTMLButtonElement;
};

type LangState = {
	lang: LanguageConfig;
	existing: ExistingConfig | undefined;
	status: LangStatus;
	expanded: boolean;
	included: boolean;
	view: 'preview' | 'html';
	fields: TranslationFields;
	warnings: string[];
	error: string;
	saveError: string;
	durationMs: number | null;
	tokenLabel: string;
	nodes: LangNodes;
};

type SourceSnapshot = { code: string; fields: SourceFields };
type AlertTone = 'error' | 'info';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function el<K extends keyof HTMLElementTagNameMap>(
	tag: K,
	className = '',
	text = ''
): HTMLElementTagNameMap[K] {
	const node = document.createElement(tag);
	if (className) node.className = className;
	if (text) node.textContent = text;
	return node;
}

function slugify(value: string): string {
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

function wordCount(html: string): number {
	const text = html
		.replace(/<[^>]+>/g, ' ')
		.replace(/&[a-z#0-9]+;/gi, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	return text ? text.split(' ').length : 0;
}

function readCardFields(code: string): (SourceFields & { translationId: string }) | null {
	const card = document.getElementById(`translation-${code}`);
	if (!card) return null;
	const input = (name: string) => card.querySelector<HTMLInputElement>(`input[name="${name}"]`);
	const textarea = (name: string) => card.querySelector<HTMLTextAreaElement>(`textarea[name="${name}"]`);
	return {
		title: input('title')?.value ?? '',
		slug: input('slug')?.value ?? '',
		excerpt: textarea('excerpt')?.value ?? '',
		content: textarea('content')?.value ?? '',
		metaTitle: input('metaTitle')?.value ?? '',
		metaDescription: textarea('metaDescription')?.value ?? '',
		alt: input('featuredAlt')?.value ?? '',
		translationId: input('translationId')?.value ?? ''
	};
}

function buildPreviewSrcdoc(html: string): string {
	const cs = getComputedStyle(document.documentElement);
	const v = (name: string, fallback: string) => (cs.getPropertyValue(name).trim() || fallback);
	const bg = v('--surface', '#14141a');
	const surface2 = v('--surface-2', '#1a1a22');
	const text = v('--text', '#f4f4f6');
	const muted = v('--muted', '#a9a9b6');
	const border = v('--border', 'rgba(255,255,255,.12)');
	const accent = v('--accent', '#a78bfa');
	return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
		:root { color-scheme: dark; }
		html,body { margin:0; background:${bg}; color:${text}; }
		body { padding:14px 16px; font-family: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif; font-size:14px; line-height:1.65; overflow-wrap:break-word; }
		* { box-sizing:border-box; }
		h2 { font-size:1.3rem; line-height:1.25; margin:1.25em 0 .5em; letter-spacing:-.01em; }
		h3 { font-size:1.08rem; line-height:1.3; margin:1.1em 0 .4em; }
		h4 { font-size:.98rem; margin:1em 0 .35em; }
		h2:first-child, h3:first-child, p:first-child { margin-top:0; }
		p { margin:0 0 .85em; }
		a { color:${accent}; text-decoration:underline; text-underline-offset:2px; }
		ul, ol { margin:0 0 .9em; padding-inline-start:1.35em; }
		li { margin:0 0 .3em; }
		li[data-checked] { list-style:none; margin-inline-start:-1.2em; }
		li[data-checked]::before { content:'☐ '; color:${muted}; }
		li[data-checked="true"]::before { content:'☑ '; color:${accent}; }
		blockquote { margin:0 0 .9em; padding:4px 0 4px 12px; border-inline-start:3px solid ${accent}; color:${muted}; }
		code { font-family: ui-monospace, Menlo, Consolas, monospace; font-size:.88em; background:${surface2}; border:1px solid ${border}; border-radius:4px; padding:1px 4px; }
		pre { background:${surface2}; border:1px solid ${border}; border-radius:8px; padding:10px 12px; overflow:auto; }
		pre code { background:none; border:0; padding:0; }
		img { max-width:100%; height:auto; border-radius:8px; }
		hr { border:0; border-top:1px solid ${border}; margin:1.2em 0; }
		.table-scroll { overflow-x:auto; margin:0 0 .9em; }
		table { width:100%; border-collapse:collapse; font-size:.88em; }
		th, td { text-align:start; vertical-align:top; padding:7px 9px; border:1px solid ${border}; }
		th { background:${surface2}; color:${text}; font-weight:600; }
		td { color:${muted}; }
		strong { color:${text}; }
	</style></head><body>${html}</body></html>`;
}

type TranslateApiResponse = {
	ok?: boolean;
	error?: string;
	fields?: Partial<TranslationFields>;
	warnings?: unknown;
	durationMs?: number;
	usage?: { completionTokens?: number | null };
};

type BulkApiResponse = {
	ok?: boolean;
	error?: string;
	fieldErrors?: Record<string, string>;
};

export function initAdminTranslate(): void {
	const openBtn = document.querySelector<HTMLButtonElement>('[data-ai-translate-open]');
	const dialog = document.querySelector<HTMLDialogElement>('[data-ai-dialog]');
	const configEl = document.getElementById('ai-translate-config');
	if (!openBtn || !dialog || !configEl) return;

	let config: TranslateConfig;
	try {
		config = JSON.parse(configEl.textContent || '') as TranslateConfig;
	} catch {
		return;
	}

	const openButton: HTMLButtonElement = openBtn;
	const dialogEl: HTMLDialogElement = dialog;
	const must = <T extends Element>(selector: string): T => {
		const node = dialogEl.querySelector<T>(selector);
		if (!node) throw new Error(`Missing AI translate UI element: ${selector}`);
		return node;
	};
	const closeButtons = Array.from(dialogEl.querySelectorAll<HTMLButtonElement>('[data-ai-close]'));
	const sourceSelect = must<HTMLSelectElement>('[data-ai-source]');
	const modelSelect = must<HTMLSelectElement>('[data-ai-model]');
	const runBtn = must<HTMLButtonElement>('[data-ai-run]');
	const alertEl = must<HTMLElement>('[data-ai-alert]');
	const langsEl = must<HTMLElement>('[data-ai-langs]');
	const statusEl = must<HTMLElement>('[data-ai-status]');
	const applyBtn = must<HTMLButtonElement>('[data-ai-apply]');
	if (config.models.length > 0) {
		modelSelect.replaceChildren();
		for (const model of config.models) {
			const option = el('option');
			option.value = model.id;
			option.textContent = model.note ? `${model.label} — ${model.note}` : model.label;
			option.selected = model.id === config.defaultModel;
			modelSelect.append(option);
		}
	}
	let activeModel = modelSelect.value || config.defaultModel;
	let sourceCode = '';
	let running = false;
	let applying = false;
	let applied = false;
	let runToken = 0;
	let controllers: AbortController[] = [];
	let states: LangState[] = [];

	const modelLabel = (): string => {
		const found = config.models.find((model) => model.id === activeModel);
		return found ? found.label : activeModel;
	};

	const showAlert = (message: string, tone: AlertTone = 'error') => {
		alertEl.classList.toggle('is-error', tone === 'error');
		alertEl.classList.toggle('is-info', tone === 'info');
		alertEl.textContent = message;
		alertEl.hidden = false;
	};
	const hideAlert = () => {
		alertEl.hidden = true;
		alertEl.textContent = '';
		alertEl.classList.remove('is-error', 'is-info');
	};

	const abortActive = () => {
		runToken += 1;
		for (const controller of controllers) {
			try {
				controller.abort();
			} catch {
				/* ignore */
			}
		}
		controllers = [];
		running = false;
	};

	const getSourceSnapshot = (): SourceSnapshot | null => {
		if (!sourceCode) return null;
		const data = readCardFields(sourceCode);
		if (!data || !data.title.trim() || !data.content.trim()) return null;
		const existing = config.existing[sourceCode];
		const alt = data.alt.trim() || existing?.mediaAlt || '';
		return {
			code: sourceCode,
			fields: {
				title: data.title.trim(),
				slug: data.slug.trim(),
				excerpt: data.excerpt.trim(),
				content: data.content,
				metaTitle: data.metaTitle.trim(),
				metaDescription: data.metaDescription.trim(),
				alt
			}
		};
	};

	function updateFooter(): void {
		const ready = states.filter((state) => state.included && state.status === 'done');
		const busy = running || applying;
		applyBtn.textContent =
			ready.length > 0 && ready.every((state) => state.existing)
				? 'Update Content'
				: 'Use All Translation';
		applyBtn.disabled = busy || !config.configured || ready.length === 0;
		runBtn.disabled = busy || !config.configured || !sourceCode || states.length === 0;
		runBtn.textContent = running
			? 'Translating…'
			: states.some((state) => state.status === 'done' || state.status === 'error')
				? 'Retranslate all'
				: 'Translate';
		sourceSelect.disabled = busy || !config.configured;
		modelSelect.disabled = busy || !config.configured;
		for (const state of states) {
			state.nodes.retranslateBtn.disabled = busy;
			state.nodes.retryBtn.disabled = busy;
			state.nodes.include.disabled = busy;
		}
		if (running) {
			const finished = states.filter(
				(state) => state.status === 'done' || state.status === 'error'
			).length;
			statusEl.textContent = `${finished} of ${states.length} finished · translating with ${modelLabel()}…`;
		} else if (applying) {
			statusEl.textContent = 'Saving translations…';
		} else if (ready.length > 0) {
			const failed = states.filter((state) => state.status === 'error').length;
			statusEl.textContent = `${ready.length} of ${states.length} ready · Review each language, then apply.${failed > 0 ? ` ${failed} failed.` : ''}`;
		} else if (states.length === 0) {
			statusEl.textContent = 'Choose a source language with content.';
		} else if (states.some((state) => state.status === 'error')) {
			const failed = states.filter((state) => state.status === 'error').length;
			statusEl.textContent = `${failed} of ${states.length} failed. Retry a language or choose another model.`;
		} else if (states.every((state) => state.status === 'idle')) {
			statusEl.textContent = 'Click Translate to start.';
		}
	}

	function renderState(state: LangState): void {
		const { nodes } = state;
		const loading = state.status === 'queued' || state.status === 'translating';
		nodes.card.classList.toggle('is-open', state.expanded);
		nodes.card.classList.toggle('is-loading', loading);
		nodes.card.classList.toggle('is-done', state.status === 'done');
		nodes.card.classList.toggle('is-error', state.status === 'error');
		nodes.head.setAttribute('aria-expanded', String(state.expanded));
		nodes.body.hidden = !state.expanded;

		nodes.statusEl.replaceChildren();
		if (state.status === 'queued') {
			nodes.statusEl.textContent = 'Queued';
		} else if (state.status === 'translating') {
			const spinner = el('span', 'ai-spinner');
			spinner.setAttribute('aria-hidden', 'true');
			nodes.statusEl.append(spinner, document.createTextNode('Translating…'));
		} else if (state.status === 'done') {
			nodes.statusEl.textContent = 'Ready to review';
		} else if (state.status === 'error') {
			nodes.statusEl.textContent = 'Failed';
		} else {
			nodes.statusEl.textContent = 'Not started';
		}

		nodes.loading.hidden = !(state.expanded && loading);
		nodes.idle.hidden = !(state.expanded && state.status === 'idle');
		nodes.errorBox.hidden = !(state.expanded && state.status === 'error');
		nodes.result.hidden = !(state.expanded && state.status === 'done');

		if (state.expanded && loading) {
			nodes.loadingText.textContent =
				state.status === 'queued'
					? `Queued for ${state.lang.nativeName}…`
					: `Translating into ${state.lang.nativeName} with ${modelLabel()}…`;
		}
		if (state.expanded && state.status === 'error') {
			nodes.errorText.textContent = state.error || 'Translation failed.';
		}
		if (state.expanded && state.status === 'done') {
			const inputs = nodes.inputs;
			inputs.title.value = state.fields.title;
			inputs.slug.value = state.fields.slug;
			inputs.excerpt.value = state.fields.excerpt;
			inputs.metaTitle.value = state.fields.metaTitle;
			inputs.metaDescription.value = state.fields.metaDescription;
			inputs.alt.value = state.fields.alt;
			inputs.content.value = state.fields.content;
			nodes.include.checked = state.included;
			const bits: string[] = [];
			if (state.durationMs !== null) bits.push(`${(state.durationMs / 1000).toFixed(0)}s`);
			if (state.tokenLabel) bits.push(state.tokenLabel);
			bits.push(`~${wordCount(state.fields.content).toLocaleString()} words`);
			nodes.meta.textContent = bits.join(' · ');
			nodes.warnings.hidden = state.warnings.length === 0;
			nodes.warnings.textContent = state.warnings.join(' ');
			nodes.saveError.hidden = !state.saveError;
			nodes.saveError.textContent = state.saveError;
			const previewMode = state.view === 'preview';
			nodes.preview.hidden = !previewMode;
			nodes.previewBtn.classList.toggle('is-active', previewMode);
			nodes.previewBtn.setAttribute('aria-pressed', String(previewMode));
			nodes.htmlBtn.classList.toggle('is-active', !previewMode);
			nodes.htmlBtn.setAttribute('aria-pressed', String(!previewMode));
			inputs.content.hidden = previewMode;
			if (previewMode) {
				const doc = buildPreviewSrcdoc(state.fields.content);
				if (nodes.preview.getAttribute('srcdoc') !== doc) nodes.preview.srcdoc = doc;
			}
		}
	}

	function createLangCard(lang: LanguageConfig, existing: ExistingConfig | undefined): LangState {
		const card = el('section', 'ai-lang-card');
		card.dataset.code = lang.code;
		const head = el('button', 'ai-lang-head');
		head.type = 'button';
		head.id = `ai-head-${lang.code}`;
		head.setAttribute('aria-expanded', 'false');
		const bodyId = `ai-panel-${lang.code}`;
		head.setAttribute('aria-controls', bodyId);

		head.append(
			el('span', 'badge badge-lang', lang.code),
			el('span', 'ai-lang-title', `${lang.nativeName} · ${lang.name}`)
		);
		const existingBadge = el(
			'span',
			`badge ${existing ? (existing.status === 'published' ? 'badge-published' : 'badge-draft') : 'ai-badge-new'}`,
			existing
				? existing.status === 'published'
					? 'Existing · published'
					: existing.status === 'draft'
						? 'Existing · draft'
						: `Existing · ${existing.status}`
				: 'New · saved as draft'
		);
		head.append(existingBadge);
		const statusEl = el('span', 'ai-lang-status');
		const chevron = el('span', 'ai-chevron');
		chevron.setAttribute('aria-hidden', 'true');
		const progress = el('span', 'ai-progress');
		progress.setAttribute('aria-hidden', 'true');
		head.append(statusEl, chevron, progress);

		const body = el('div', 'ai-lang-body');
		body.id = bodyId;
		body.setAttribute('role', 'region');
		body.setAttribute('aria-labelledby', head.id);
		body.hidden = true;

		// Loading skeleton
		const loading = el('div', 'ai-lang-loading');
		loading.hidden = true;
		const loadingText = el('p', 'ai-loading-text');
		const skeleton = el('div', 'ai-skeleton');
		skeleton.setAttribute('aria-hidden', 'true');
		skeleton.append(
			el('div', 'ai-skel-line ai-skel-title'),
			el('div', 'ai-skel-line'),
			el('div', 'ai-skel-line short'),
			el('div', 'ai-skel-line'),
			el('div', 'ai-skel-block'),
			el('div', 'ai-skel-line'),
			el('div', 'ai-skel-line short')
		);
		loading.append(loadingText, skeleton);

		const idle = el('p', 'ai-lang-idle', 'Not translated yet. Click Translate to start.');
		idle.hidden = true;

		// Error block
		const errorBox = el('div', 'ai-lang-error admin-alert is-error');
		errorBox.hidden = true;
		const errorText = el('span');
		const retryBtn = el('button', 'btn btn-ghost btn-sm', 'Retry');
		retryBtn.type = 'button';
		errorBox.append(errorText, retryBtn);

		// Result / review
		const result = el('div', 'ai-lang-result');
		result.hidden = true;
		const resultTop = el('div', 'ai-result-top');
		const includeLabel = el('label', 'check');
		const include = el('input');
		include.type = 'checkbox';
		includeLabel.append(include, el('span', '', 'Use this translation'));
		const meta = el('span', 'ai-result-meta');
		const retranslateBtn = el('button', 'btn btn-ghost btn-sm', 'Retranslate');
		retranslateBtn.type = 'button';
		resultTop.append(includeLabel, meta, retranslateBtn);

		const publishedNote = el(
			'p',
			'ai-published-note',
			'This translation is published — updating it changes the live public page immediately.'
		);
		publishedNote.hidden = existing?.status !== 'published';
		const warnings = el('div', 'ai-warnings admin-alert');
		warnings.hidden = true;
		const saveError = el('div', 'ai-save-error admin-alert is-error');
		saveError.hidden = true;

		const inputs: InputNodes = {
			title: el('input'),
			slug: el('input'),
			excerpt: el('textarea'),
			metaTitle: el('input'),
			metaDescription: el('textarea'),
			alt: el('input'),
			content: el('textarea')
		};
		const setupInput = <T extends HTMLInputElement | HTMLTextAreaElement>(
			input: T,
			key: keyof TranslationFields,
			id: string
		): T => {
			input.id = id;
			input.name = `ai-${lang.code}-${key}`;
			input.autocomplete = 'off';
			input.spellcheck = false;
			return input;
		};
		setupInput(inputs.title, 'title', `ai-${lang.code}-title`).type = 'text';
		inputs.title.maxLength = 200;
		setupInput(inputs.slug, 'slug', `ai-${lang.code}-slug`).type = 'text';
		inputs.slug.maxLength = 80;
		setupInput(inputs.excerpt, 'excerpt', `ai-${lang.code}-excerpt`).rows = 2;
		inputs.excerpt.maxLength = 600;
		setupInput(inputs.metaTitle, 'metaTitle', `ai-${lang.code}-meta-title`).type = 'text';
		inputs.metaTitle.maxLength = 200;
		setupInput(inputs.metaDescription, 'metaDescription', `ai-${lang.code}-meta-description`).rows = 2;
		inputs.metaDescription.maxLength = 500;
		setupInput(inputs.alt, 'alt', `ai-${lang.code}-alt`).type = 'text';
		inputs.alt.maxLength = 300;

		const makeField = (
			labelText: string,
			input: HTMLInputElement | HTMLTextAreaElement,
			hint = ''
		): HTMLElement => {
			const wrap = el('div', 'field');
			const label = el('label', '', labelText);
			label.htmlFor = input.id;
			wrap.append(label, input);
			if (hint) wrap.append(el('span', 'hint', hint));
			return wrap;
		};

		const row1 = el('div', 'admin-form-row');
		row1.append(
			makeField('Title', inputs.title),
			makeField(
				'Slug',
				inputs.slug,
				'Unique per language. Defaults to the source slug.'
			)
		);
		const row2 = el('div', 'admin-form-row');
		row2.append(
			makeField('Excerpt', inputs.excerpt),
			makeField('Featured image alt text', inputs.alt)
		);
		const row3 = el('div', 'admin-form-row');
		row3.append(
			makeField('Meta title', inputs.metaTitle),
			makeField('Meta description', inputs.metaDescription)
		);

		// Content: Preview (sandboxed iframe) / Edit HTML textarea.
		const contentWrap = el('div', 'ai-content');
		const contentHead = el('div', 'ai-content-head');
		contentHead.append(el('span', 'field-label', 'Content'));
		const toggle = el('div', 'ai-view-toggle');
		const previewBtn = el('button', 'is-active', 'Preview');
		previewBtn.type = 'button';
		const htmlBtn = el('button', '', 'Edit HTML');
		htmlBtn.type = 'button';
		toggle.append(previewBtn, htmlBtn);
		contentHead.append(toggle);
		const preview = el('iframe', 'ai-preview-frame');
		preview.setAttribute('sandbox', '');
		preview.title = `Preview: ${lang.nativeName}`;
		const contentTextarea = setupInput(inputs.content, 'content', `ai-${lang.code}-content`);
		contentTextarea.className = 'ai-html';
		contentTextarea.rows = 14;
		contentTextarea.spellcheck = false;
		contentTextarea.hidden = true;
		contentWrap.append(contentHead, preview, contentTextarea);

		result.append(resultTop, publishedNote, warnings, saveError, row1, row2, row3, contentWrap);
		body.append(loading, idle, errorBox, result);
		card.append(head, body);

		const state: LangState = {
			lang,
			existing,
			status: 'idle',
			expanded: false,
			included: false,
			view: 'preview',
			fields: {
				title: '',
				slug: '',
				excerpt: '',
				content: '',
				metaTitle: '',
				metaDescription: '',
				alt: ''
			},
			warnings: [],
			error: '',
			saveError: '',
			durationMs: null,
			tokenLabel: '',
			nodes: {
				card,
				head,
				statusEl,
				body,
				loading,
				loadingText,
				idle,
				errorBox,
				errorText,
				retryBtn,
				result,
				include,
				meta,
				retranslateBtn,
				warnings,
				saveError,
				publishedNote,
				inputs,
				preview,
				previewBtn,
				htmlBtn
			}
		};

		// Event wiring
		head.addEventListener('click', () => {
			state.expanded = !state.expanded;
			renderState(state);
		});
		for (const key of [
			'title',
			'slug',
			'excerpt',
			'metaTitle',
			'metaDescription',
			'alt',
			'content'
		] as const) {
			inputs[key].addEventListener('input', () => {
				state.fields[key] = inputs[key].value;
				if (state.saveError) {
					state.saveError = '';
					saveError.hidden = true;
				}
			});
		}
		include.addEventListener('change', () => {
			state.included = include.checked;
			updateFooter();
		});
		const setView = (view: 'preview' | 'html') => {
			state.view = view;
			renderState(state);
		};
		previewBtn.addEventListener('click', () => setView('preview'));
		htmlBtn.addEventListener('click', () => setView('html'));
		retryBtn.addEventListener('click', () => {
			void runStates([state], { keepExpanded: true });
		});
		retranslateBtn.addEventListener('click', () => {
			void runStates([state], { keepExpanded: true });
		});

		return state;
	}

	function populateSourceSelect(): void {
		const candidates = config.languages.filter((lang) => {
			const data = readCardFields(lang.code);
			return Boolean(data && data.title.trim() && data.content.trim());
		});
		sourceSelect!.replaceChildren();
		if (candidates.length === 0) {
			sourceCode = '';
			const option = el('option', '', 'No translation with content');
			option.value = '';
			sourceSelect!.append(option);
			return;
		}
		if (!candidates.some((lang) => lang.code === sourceCode)) {
			sourceCode = (candidates.find((lang) => lang.code === 'en') ?? candidates[0]).code;
		}
		for (const lang of candidates) {
			const option = el('option', '', `${lang.nativeName} (${lang.code})`);
			option.value = lang.code;
			option.selected = lang.code === sourceCode;
			sourceSelect!.append(option);
		}
	}

	function buildCards(): void {
		langsEl!.replaceChildren();
		states = [];
		const targets = config.languages.filter((lang) => lang.code !== sourceCode);
		for (const lang of targets) {
			const state = createLangCard(lang, config.existing[lang.code]);
			states.push(state);
			langsEl!.append(state.nodes.card);
			renderState(state);
		}
		updateFooter();
	}

	async function translateOne(
		state: LangState,
		source: SourceSnapshot,
		token: number
	): Promise<void> {
		state.status = 'translating';
		state.error = '';
		state.saveError = '';
		renderState(state);
		const controller = new AbortController();
		controllers.push(controller);
		try {
			const response = await fetch('/api/admin/ai/translate', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'X-CSRF-Token': config.csrfToken
				},
				body: JSON.stringify({
					sourceLocale: source.code,
					targetLocale: state.lang.code,
					model: activeModel,
					post: {
						title: source.fields.title,
						excerpt: source.fields.excerpt,
						content: source.fields.content,
						metaTitle: source.fields.metaTitle,
						metaDescription: source.fields.metaDescription,
						alt: source.fields.alt
					}
				}),
				signal: controller.signal
			});
			let data: TranslateApiResponse | null = null;
			try {
				data = (await response.json()) as TranslateApiResponse;
			} catch {
				data = null;
			}
			if (token !== runToken) return;
			if (!response.ok || !data?.ok || !data.fields) {
				const fallback =
					response.status === 401
						? 'Your session has expired. Reload the page and sign in again.'
						: response.status === 403
							? 'Security token expired. Reload the page and try again.'
							: `Translation failed (HTTP ${response.status}).`;
				throw new Error(data?.error || fallback);
			}
			const fields = data.fields;
			state.fields = {
				title: fields.title ?? '',
				slug: source.fields.slug || slugify(fields.title ?? ''),
				excerpt: fields.excerpt ?? '',
				content: fields.content ?? '',
				metaTitle: fields.metaTitle ?? '',
				metaDescription: fields.metaDescription ?? '',
				alt: fields.alt ?? ''
			};
			state.warnings = Array.isArray(data.warnings) ? data.warnings.map(String) : [];
			state.durationMs = typeof data.durationMs === 'number' ? data.durationMs : null;
			state.tokenLabel =
				typeof data.usage?.completionTokens === 'number'
					? `${data.usage.completionTokens.toLocaleString()} tokens`
					: '';
			state.status = 'done';
			state.included = true;
			state.error = '';
			renderState(state);
		} catch (error) {
			if (token !== runToken) return;
			if (error instanceof DOMException && error.name === 'AbortError') return;
			state.status = 'error';
			state.included = false;
			state.error = error instanceof Error ? error.message : 'Translation failed.';
			state.expanded = true;
			renderState(state);
		} finally {
			controllers = controllers.filter((item) => item !== controller);
		}
	}

	async function runStates(
		targets: LangState[],
		options: { keepExpanded?: boolean } = {}
	): Promise<void> {
		if (!config.configured || running || applying || targets.length === 0) return;
		const source = getSourceSnapshot();
		if (!source) {
			showAlert(
				'Add a title and content to the source translation before using AI translation.',
				'error'
			);
			return;
		}
		hideAlert();
		const token = ++runToken;
		running = true;
		for (const state of targets) {
			state.status = 'queued';
			state.error = '';
			state.saveError = '';
			state.warnings = [];
			state.included = false;
			state.durationMs = null;
			state.tokenLabel = '';
			if (!options.keepExpanded) state.expanded = false;
			renderState(state);
		}
		updateFooter();
		const queue = targets.slice();
		let cursor = 0;
		const worker = async () => {
			while (cursor < queue.length) {
				if (token !== runToken) return;
				const state = queue[cursor];
				cursor += 1;
				if (!state) return;
				await translateOne(state, source, token);
				if (token !== runToken) return;
				updateFooter();
			}
		};
		await Promise.all([worker(), worker()]);
		if (token !== runToken) return;
		running = false;
		updateFooter();
	}

	async function applyAll(): Promise<void> {
		if (running || applying || !config.configured) return;
		const included = states.filter((state) => state.included && state.status === 'done');
		if (included.length === 0) return;
		for (const state of included) {
			const fields = state.fields;
			let message = '';
			if (!fields.title.trim()) message = 'Title is required.';
			else if (!SLUG_PATTERN.test(fields.slug.trim()))
				message = 'Slug must use lowercase letters, numbers and single hyphens.';
			else if (!fields.content.trim()) message = 'Content is required.';
			if (message) {
				state.expanded = true;
				state.saveError = message;
				renderState(state);
				showAlert(`Cannot apply ${state.lang.nativeName}: ${message}`, 'error');
				return;
			}
		}
		applying = true;
		hideAlert();
		updateFooter();
		try {
			const sourceLanguageId =
				config.languages.find((lang) => lang.code === sourceCode)?.id ?? '';
			const response = await fetch('/api/admin/translations/bulk', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'X-CSRF-Token': config.csrfToken
				},
				body: JSON.stringify({
					postId: config.postId,
					sourceLanguageId,
					translations: included.map((state) => ({
						languageId: state.lang.id,
						translationId: state.existing?.translationId ?? '',
						title: state.fields.title.trim(),
						slug: state.fields.slug.trim(),
						excerpt: state.fields.excerpt.trim(),
						content: state.fields.content,
						metaTitle: state.fields.metaTitle.trim(),
						metaDescription: state.fields.metaDescription.trim(),
						featuredAlt: state.fields.alt.trim()
					}))
				})
			});
			let data: BulkApiResponse | null = null;
			try {
				data = (await response.json()) as BulkApiResponse;
			} catch {
				data = null;
			}
			if (!response.ok || !data?.ok) {
				if (data?.fieldErrors && typeof data.fieldErrors === 'object') {
					for (const [languageId, message] of Object.entries(data.fieldErrors)) {
						const state = states.find((item) => item.lang.id === languageId);
						if (state) {
							state.saveError = String(message);
							state.expanded = true;
							renderState(state);
						}
					}
				}
				const fallback =
					response.status === 401
						? 'Your session has expired. Reload the page and sign in again.'
						: response.status === 403
							? 'Security token expired. Reload the page and try again.'
							: 'Unable to save the translations. Try again.';
				showAlert(data?.error || fallback, 'error');
				applying = false;
				updateFooter();
				return;
			}
			applied = true;
			const first = included[0];
			const hasNew = included.some((state) => !state.existing);
			const notice = hasNew
				? 'AI translations saved. New translations were created as drafts; review and publish them when ready.'
				: 'AI translations updated.';
			const url = `/admin/posts/${encodeURIComponent(config.postId)}?notice=${encodeURIComponent(notice)}&lang=${encodeURIComponent(first.lang.code)}#translation-${encodeURIComponent(first.lang.code)}`;
			window.location.href = url;
		} catch {
			showAlert('Network error while saving the translations. Check your connection and try again.', 'error');
			applying = false;
			updateFooter();
		}
	}

	function requestClose(): void {
		if (applying) return;
		if (!applied && states.some((state) => state.status === 'done' || state.status === 'error')) {
			if (!window.confirm('Close and discard the AI translation results?')) return;
		}
		abortActive();
		dialogEl.close();
	}

	async function openDialog(): Promise<void> {
		if (!config.configured) {
			populateSourceSelect();
			buildCards();
			showAlert(
				'AI translation is not configured on the server. Add the OpenRouter API key to the server environment and restart.',
				'error'
			);
			if (!dialogEl.open) dialogEl.showModal();
			return;
		}
		hideAlert();
		populateSourceSelect();
		buildCards();
		if (!dialogEl.open) dialogEl.showModal();
		if (states.length === 0) {
			showAlert('Add another active language in Settings before translating this post.', 'error');
			return;
		}
		if (!sourceCode) {
			showAlert(
				'Add a title and content to at least one translation before using AI translation.',
				'error'
			);
			return;
		}
		await runStates(states);
	}

	openButton.addEventListener('click', () => {
		void openDialog();
	});
	for (const button of closeButtons) {
		button.addEventListener('click', requestClose);
	}
	dialogEl.addEventListener('cancel', (event) => {
		event.preventDefault();
		requestClose();
	});
	dialogEl.addEventListener('click', (event) => {
		if (event.target === dialogEl) requestClose();
	});
	dialogEl.addEventListener('close', () => {
		abortActive();
		running = false;
		applying = false;
	});

	sourceSelect.addEventListener('change', () => {
		if (running || applying) return;
		sourceCode = sourceSelect.value;
		hideAlert();
		buildCards();
		updateFooter();
	});
	modelSelect.addEventListener('change', () => {
		activeModel = modelSelect.value || config.defaultModel;
		if (!running && !applying) {
			updateFooter();
			if (states.some((state) => state.status === 'done' || state.status === 'error')) {
				statusEl.textContent = `Model changed to ${modelLabel()} · click Retranslate all or Retry a failed language to refresh.`;
			}
		}
	});
	runBtn.addEventListener('click', () => {
		if (states.length === 0) buildCards();
		if (states.length > 0) void runStates(states);
	});
	applyBtn.addEventListener('click', () => {
		void applyAll();
	});

	// Reflect the initial state in the footer even before the dialog is opened.
	updateFooter();
}
