// Portable scroll-reveal action (from rawsto src/lib/actions/reveal.ts).
// Differences from upstream: no dependency on the route skeleton's "boot:done" event, so it
// works in a standalone blog. Fallback: reduced motion / no IntersectionObserver => visible.
export function reveal(node: HTMLElement) {
	if (typeof window === 'undefined') return;

	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (reduce || !('IntersectionObserver' in window)) {
		node.classList.add('in-view');
		return;
	}

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				const parent = entry.target.parentElement;
				const siblings = parent
					? Array.from(parent.children).filter((child) => child.classList.contains('reveal'))
					: [];
				const index = siblings.indexOf(entry.target);
				if (index > 0) {
					(entry.target as HTMLElement).style.transitionDelay = Math.min(index, 6) * 70 + 'ms';
				}
				node.classList.add('in-view');
				observer.unobserve(entry.target);
			}
		},
		{ rootMargin: '0px 0px -8% 0px', threshold: 0.1 }
	);

	observer.observe(node);

	return {
		destroy() {
			observer.disconnect();
		}
	};
}
