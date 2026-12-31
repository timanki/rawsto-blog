// Standalone blog theme toggle (ported from rawsto-header/references/theme-toggle.ts).
// Flips html[data-theme], adds .theme-anim for 420ms, stores preference in localStorage.
type Theme = 'dark' | 'light';

let animTimer: ReturnType<typeof setTimeout> | undefined;

export function toggleTheme(): void {
	if (typeof document === 'undefined') return;
	const root = document.documentElement;
	const next: Theme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
	root.setAttribute('data-theme', next);
	root.classList.add('theme-anim');
	clearTimeout(animTimer);
	animTimer = setTimeout(() => root.classList.remove('theme-anim'), 420);
	try {
		localStorage.setItem('rawsto-theme', next);
	} catch {
		/* storage unavailable */
	}
}

export function initTheme(): void {
	document.querySelectorAll<HTMLElement>('[data-theme-toggle]').forEach((button) => {
		button.addEventListener('click', toggleTheme);
	});
}
