/*
 * Rawsto theme boot - paste inline in <head> BEFORE stylesheets/body so the
 * saved theme is applied before first paint.
 *
 * HTML contract: <html lang="en" data-theme="dark">
 * Storage key:   rawsto-theme = "dark" | "light" | "system"
 * Default:       dark (system is only used when explicitly saved).
 *
 * The upstream app.html also adds "booting" here; omit that on the blog unless
 * you dispatch a matching "boot:done" event (it is only used by the app's
 * route skeleton). We keep "js" so scroll-reveal content is only hidden while
 * JavaScript is actually running.
 */
(function () {
	var root = document.documentElement;
	root.classList.add('js');
	try {
		var theme = localStorage.getItem('rawsto-theme');
		if (theme === 'system') {
			theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
		}
		if (theme === 'light' || theme === 'dark') root.setAttribute('data-theme', theme);
	} catch (error) {
		/* storage unavailable - keep the default dark theme */
	}
})();
