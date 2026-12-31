<script lang="ts">
	// Upstream PageHero.svelte uses Tailwind utilities (max-w-[18ch], mt-3.5); the equivalent
	// rules are included in guide-list.css so this component has no utility dependency.
	let { title, sub = '' }: { title: string; sub?: string } = $props();
</script>

<section class="page-hero">
	<div class="wrap">
		<h1>{title}</h1>
		{#if sub}<p class="lead">{sub}</p>{/if}
	</div>
</section>
