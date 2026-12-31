// Portable scroll-reveal (same pattern as rawsto.co).
// With JS (.js on <html>), .reveal starts hidden and animates in when observed.
// Fallback: reduced motion / no IntersectionObserver => visible immediately.
export function initReveal(): void {
	const nodes = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
	if (nodes.length === 0) return;

	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (reduce || !('IntersectionObserver' in window)) {
		nodes.forEach((node) => node.classList.add('in-view'));
		return;
	}

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				const target = entry.target as HTMLElement;
				const parent = target.parentElement;
				const siblings = parent
					? Array.from(parent.children).filter((child) => child.classList.contains('reveal'))
					: [];
				const index = siblings.indexOf(target);
				if (index > 0) {
					target.style.transitionDelay = `${Math.min(index, 6) * 70}ms`;
				}
				target.classList.add('in-view');
				observer.unobserve(target);
			}
		},
		{ rootMargin: '0px 0px -8% 0px', threshold: 0.1 }
	);

	nodes.forEach((node) => {
		if (node.classList.contains('in-view')) return;
		observer.observe(node);
	});
}
