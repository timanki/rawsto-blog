// Minimal toast store for post share feedback (ported from toasts.svelte.ts + Toasts.svelte).
export type ToastKind = 'success' | 'info';

const ICONS: Record<ToastKind | 'close', string> = {
	success:
		'<path fill="currentColor" d="m229.66 77.66l-128 128a8 8 0 0 1-11.32 0l-56-56a8 8 0 0 1 11.32-11.32L96 188.69L218.34 66.34a8 8 0 0 1 11.32 11.32"/>',
	info: '<path fill="currentColor" d="M128 24a104 104 0 1 0 104 104A104.11 104.11 0 0 0 128 24m0 192a88 88 0 1 1 88-88a88.1 88.1 0 0 1-88 88m16-40a8 8 0 0 1-8 8a16 16 0 0 1-16-16v-40a8 8 0 0 1 0-16a16 16 0 0 1 16 16v40a8 8 0 0 1 8 8m-32-92a12 12 0 1 1 12 12a12 12 0 0 1-12-12"/>',
	close:
		'<path fill="currentColor" d="M205.66 194.34a8 8 0 0 1-11.32 11.32L128 139.31l-66.34 66.35a8 8 0 0 1-11.32-11.32L116.69 128L50.34 61.66a8 8 0 0 1 11.32-11.32L128 116.69l66.34-66.35a8 8 0 0 1 11.32 11.32L139.31 128Z"/>'
};

function makeIcon(path: string): SVGSVGElement {
	const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	svg.setAttribute('class', 'i');
	svg.setAttribute('viewBox', '0 0 256 256');
	svg.setAttribute('aria-hidden', 'true');
	svg.setAttribute('focusable', 'false');
	svg.innerHTML = path;
	return svg;
}

function getHost(): HTMLElement {
	let host = document.querySelector<HTMLElement>('[data-toasts]');
	if (!host) {
		host = document.createElement('div');
		host.className = 'toasts';
		host.setAttribute('aria-live', 'polite');
		host.setAttribute('data-toasts', '');
		document.body.appendChild(host);
	}
	return host;
}

function dismissToast(el: HTMLElement): void {
	el.remove();
}

function push(kind: ToastKind, title: string, message: string): void {
	const host = getHost();
	const toast = document.createElement('div');
	toast.className = `toast toast-${kind}`;

	const icon = document.createElement('span');
	icon.className = 'toast-icon';
	icon.appendChild(makeIcon(ICONS[kind]));

	const body = document.createElement('div');
	body.className = 'toast-body';
	const strong = document.createElement('strong');
	strong.textContent = title;
	const p = document.createElement('p');
	p.textContent = message;
	body.append(strong, p);

	const close = document.createElement('button');
	close.className = 'toast-close';
	close.type = 'button';
	close.setAttribute('aria-label', host.dataset.dismissLabel || 'Dismiss notification');
	close.appendChild(makeIcon(ICONS.close));
	close.addEventListener('click', () => dismissToast(toast));

	toast.append(icon, body, close);
	host.appendChild(toast);
	window.setTimeout(() => dismissToast(toast), 5200);
}

export function pushSuccess(title: string, message: string): void {
	push('success', title, message);
}

export function pushInfo(title: string, message: string): void {
	push('info', title, message);
}
