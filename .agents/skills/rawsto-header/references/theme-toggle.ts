// Standalone blog theme toggle, extracted from src/lib/theme.ts (without account persistence).
// Flips html[data-theme], adds .theme-anim for 420ms, stores preference in localStorage.
let animTimer: ReturnType<typeof setTimeout> | undefined;

export type Theme = 'dark' | 'light';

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
