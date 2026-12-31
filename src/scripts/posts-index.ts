// Instant client-side search for the posts index on the blog home (and /{lang}).
// Matches title + excerpt + author, case-insensitive trimmed substring, no debounce.
// Count templates are localized by the server via data-count-one / data-count-other.
// Zero-post empty state is rendered server-side and left untouched.
export function initPostsIndex(): void {
	const root = document.querySelector<HTMLElement>('[data-posts]');
	if (!root) return;

	const input = root.querySelector<HTMLInputElement>('[data-posts-search]');
	const count = root.querySelector<HTMLElement>('[data-posts-count]');
	const grid = root.querySelector<HTMLElement>('[data-posts-grid]');
	const empty = root.querySelector<HTMLElement>('[data-posts-empty]');
	const emptyQuery = root.querySelector<HTMLElement>('[data-posts-query]');
	if (!input || !count || !grid || !empty) return;

	const oneTemplate = root.dataset.countOne || '{n} post';
	const otherTemplate = root.dataset.countOther || '{n} posts';
	const cards = Array.from(grid.querySelectorAll<HTMLElement>('.post'));
	const clearButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-posts-clear]'));
	const clearIcon = root.querySelector<HTMLButtonElement>('.posts-search-clear');

	function apply(): void {
		const raw = input!.value;
		const needle = raw.trim().toLowerCase();
		let shown = 0;

		for (const card of cards) {
			const haystack = card.dataset.search ?? '';
			const match = needle === '' || haystack.includes(needle);
			card.hidden = !match;
			if (match) shown += 1;
		}

		const template = shown === 1 ? oneTemplate : otherTemplate;
		count!.textContent = template.replace(/\{n\}/g, String(shown));
		grid!.hidden = shown === 0;
		empty!.hidden = shown > 0;
		if (emptyQuery) emptyQuery.textContent = raw.trim();
		if (clearIcon) clearIcon.hidden = raw.length === 0;
	}

	input.addEventListener('input', apply);
	clearButtons.forEach((button) => {
		button.addEventListener('click', () => {
			input.value = '';
			apply();
			input.focus();
		});
	});

	apply();
}
