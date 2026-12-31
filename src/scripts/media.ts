// Marks post-card media wells as loaded once their image has decoded (stops the shimmer).
export function initMedia(): void {
	document.querySelectorAll<HTMLElement>('.media').forEach((media) => {
		const img = media.querySelector<HTMLImageElement>('img');
		if (!img) return;
		const done = () => media.classList.add('is-loaded');
		if (img.complete) {
			done();
			return;
		}
		img.addEventListener('load', done, { once: true });
		img.addEventListener('error', done, { once: true });
	});
}
