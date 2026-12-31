import { pushInfo, pushSuccess } from './toasts';

const FALLBACK_TOASTS = {
	successTitle: 'Link copied',
	successMessage: 'The post link is ready to share.',
	failTitle: 'Could not copy',
	failMessage: 'Copy the URL from your address bar instead.'
};

function currentUrl(): string {
	return `${window.location.origin}${window.location.pathname}`;
}

function initShare(): void {
	const copyButton = document.querySelector<HTMLButtonElement>('[data-copy-link]');
	copyButton?.addEventListener('click', async () => {
		// Server-rendered localized toast copy (English fallbacks for safety).
		const data = copyButton.dataset;
		const copy = {
			successTitle: data.toastSuccessTitle || FALLBACK_TOASTS.successTitle,
			successMessage: data.toastSuccessMessage || FALLBACK_TOASTS.successMessage,
			failTitle: data.toastFailTitle || FALLBACK_TOASTS.failTitle,
			failMessage: data.toastFailMessage || FALLBACK_TOASTS.failMessage
		};
		try {
			await navigator.clipboard.writeText(currentUrl());
			pushSuccess(copy.successTitle, copy.successMessage);
		} catch {
			pushInfo(copy.failTitle, copy.failMessage);
		}
	});

	const shareButton = document.querySelector<HTMLButtonElement>('[data-native-share]');
	if (shareButton && typeof navigator !== 'undefined' && 'share' in navigator) {
		shareButton.hidden = false;
		shareButton.addEventListener('click', async () => {
			const title = shareButton.dataset.shareTitle || document.title;
			try {
				await navigator.share({ title, url: currentUrl() });
			} catch {
				/* share cancelled or unavailable — silent */
			}
		});
	}
}

function initToc(): void {
	const details = document.querySelector<HTMLDetailsElement>('[data-post-toc]');
	if (!details) return;

	const media = window.matchMedia('(min-width: 901px)');
	const sync = () => {
		details.open = media.matches;
	};
	sync();
	media.addEventListener('change', sync);

	const items = Array.from(details.querySelectorAll<HTMLElement>('[data-toc-item]'));
	const links = Array.from(details.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'));
	if (items.length === 0) return;

	function setActive(id: string): void {
		for (const item of items) {
			const on = item.dataset.tocItem === id;
			item.classList.toggle('is-active', on);
			const anchor = item.querySelector('a');
			if (!anchor) continue;
			if (on) anchor.setAttribute('aria-current', 'location');
			else anchor.removeAttribute('aria-current');
		}
	}

	const headings = items
		.map((item) => (item.dataset.tocItem ? document.getElementById(item.dataset.tocItem) : null))
		.filter((el): el is HTMLElement => el !== null);

	if ('IntersectionObserver' in window && headings.length > 0) {
		const observer = new IntersectionObserver(
			(entries) => {
				const visible = entries
					.filter((entry) => entry.isIntersecting)
					.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
				if (visible[0]) setActive(visible[0].target.id);
			},
			{ rootMargin: '-96px 0px -68% 0px' }
		);
		for (const heading of headings) observer.observe(heading);
	}

	links.forEach((link) => {
		link.addEventListener('click', (event) => {
			if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
			event.preventDefault();
			const id = link.dataset.tocLink;
			if (!id) return;
			const element = document.getElementById(id);
			if (!element) return;
			const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			// Close the mobile TOC card before measuring the scroll target so the collapsed
			// details height does not shift the heading under the sticky header after the jump.
			if (!window.matchMedia('(min-width: 901px)').matches) details.open = false;
			element.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
			history.replaceState(null, '', `#${id}`);
			setActive(id);
		});
	});
}

export function initPostDetail(): void {
	if (!document.querySelector('[data-post-toc]') && !document.querySelector('[data-copy-link]')) {
		return;
	}
	initShare();
	initToc();
}
