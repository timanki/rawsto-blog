// Footer language dropdown: navigate to the equivalent URL in the selected language.
// Option values are computed server-side (including the home fallback when a
// translation is not available), so this script only handles the change event.
export function initLangSwitch(): void {
	document.querySelectorAll<HTMLSelectElement>('[data-lang-select]').forEach((select) => {
		select.addEventListener('change', () => {
			const value = select.value;
			if (!value) return;
			window.location.assign(value);
		});
	});
}
