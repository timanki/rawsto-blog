<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import type { TocItem } from './blog-utils.js';

	let { headings }: { headings: TocItem[] } = $props();

	let active = $state(untrack(() => headings[0]?.id ?? ''));
	let tocOpen = $state(false);

	onMount(() => {
		const media = window.matchMedia('(min-width: 901px)');
		const sync = () => (tocOpen = media.matches);
		sync();
		media.addEventListener('change', sync);

		const observer = new IntersectionObserver(
			(entries) => {
				const visible = entries
					.filter((entry) => entry.isIntersecting)
					.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
				if (visible[0]) active = visible[0].target.id;
			},
			{ rootMargin: '-96px 0px -68% 0px' }
		);
		for (const heading of headings) {
			const element = document.getElementById(heading.id);
			if (element) observer.observe(element);
		}

		return () => {
			observer.disconnect();
			media.removeEventListener('change', sync);
		};
	});

	function jump(event: MouseEvent, id: string) {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		const element = document.getElementById(id);
		if (!element) return;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		element.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
		history.replaceState(null, '', `#${id}`);
		active = id;
		if (!window.matchMedia('(min-width: 901px)').matches) tocOpen = false;
	}
</script>

<span class="guide-aside-label guide-toc-label">On this page</span>
<details class="guide-toc" bind:open={tocOpen}>
	<summary>
		<span>On this page</span>
		<span class="guide-toc-count">{headings.length}</span>
	</summary>
	<nav aria-label="Table of contents">
		<ol>
			{#each headings as heading (heading.id)}
				<li class:level-3={heading.level === 3} class:is-active={active === heading.id}>
					<a
						href={`#${heading.id}`}
						aria-current={active === heading.id ? 'location' : undefined}
						onclick={(event) => jump(event, heading.id)}>{heading.text}</a
					>
				</li>
			{/each}
		</ol>
	</nav>
</details>
