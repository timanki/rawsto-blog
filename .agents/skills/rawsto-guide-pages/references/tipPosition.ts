// Exact upstream action (src/lib/actions/tipPosition.ts).
// Clamps the fixed-position tooltip pill inside the viewport (8px margin) on hover/focus.
export function tipPosition(node: HTMLElement) {
	const parent = node.closest('.tool') as HTMLElement | null;
	if (!parent) return;

	const isTop = node.classList.contains('tip-top');

	function place() {
		const rect = parent!.getBoundingClientRect();
		const tipWidth = node.offsetWidth || 0;
		const tipHeight = node.offsetHeight || 0;
		const margin = 8;

		const half = tipWidth / 2;
		const minX = half + margin;
		const maxX = window.innerWidth - half - margin;
		const x = Math.min(Math.max(rect.left + rect.width / 2, minX), maxX);

		let y: number;
		if (isTop) {
			y = Math.max(rect.top - 9, tipHeight + margin);
		} else {
			y = Math.min(rect.bottom + 9, window.innerHeight - tipHeight - margin);
		}

		node.style.setProperty('--tip-x', `${x}px`);
		node.style.setProperty('--tip-y', `${y}px`);
	}

	parent.addEventListener('mouseenter', place);
	parent.addEventListener('focusin', place);

	return {
		destroy() {
			parent.removeEventListener('mouseenter', place);
			parent.removeEventListener('focusin', place);
		}
	};
}
