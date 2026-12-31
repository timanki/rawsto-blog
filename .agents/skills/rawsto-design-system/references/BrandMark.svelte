<script lang="ts">
	let { class: className = 'brand-mark' }: { class?: string } = $props();
</script>

<span class={className} aria-hidden="true">
	<svg viewBox="0 0 29 28" xmlns="http://www.w3.org/2000/svg">
		<rect x="4.5" y="3" width="8" height="22" rx="4" fill="url(#rw-g1)" />
		<rect x="16.5" y="7" width="8" height="18" rx="4" fill="url(#rw-g2)" />
	</svg>
</span>
