// Vanilla port of rawsto-header/references/tipPosition.ts + Tip.svelte.
// Clamps the fixed-position tooltip pill inside the viewport (8px margin) on hover/focus.
function placeTip(parent: HTMLElement, tip: HTMLElement): void {
	const isTop = tip.classList.contains('tip-top');
	const rect = parent.getBoundingClientRect();
	const tipWidth = tip.offsetWidth || 0;
	const tipHeight = tip.offsetHeight || 0;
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

	tip.style.setProperty('--tip-x', `${x}px`);
	tip.style.setProperty('--tip-y', `${y}px`);
}

export function initTips(): void {
	document.querySelectorAll<HTMLElement>('.tool').forEach((parent) => {
		const tip = parent.querySelector<HTMLElement>('.tip');
		if (!tip) return;
		const place = () => placeTip(parent, tip);
		parent.addEventListener('mouseenter', place);
		parent.addEventListener('focusin', place);
	});
}
