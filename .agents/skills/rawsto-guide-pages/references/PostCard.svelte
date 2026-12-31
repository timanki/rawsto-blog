<script lang="ts">
	import { onMount } from 'svelte';
	import type { BlogPost } from './types.js';
	import { reveal } from './reveal.js';

	let {
		post,
		indexPath = '/guide'
	}: {
		post: BlogPost;
		/** Canonical guide index path; only used to build the title link. */
		indexPath?: string;
	} = $props();

	let loaded = $state(false);
	let image = $state<HTMLImageElement | null>(null);

	onMount(() => {
		if (image?.complete) loaded = true;
	});
</script>

<article class="post reveal" use:reveal>
	{#if post.img}
		<div class="media" class:is-loaded={loaded}>
			<img
				bind:this={image}
				src={post.img}
				alt={post.alt}
				width="640"
				height="420"
				loading="lazy"
				decoding="async"
				onload={() => (loaded = true)}
				onerror={() => (loaded = true)}
			/>
		</div>
	{/if}
	<div class="post-body">
		<div class="post-meta"><span>{post.date}</span><span>{post.read}</span></div>
		<h3><a href={`${indexPath}/${post.slug}`}>{post.title}</a></h3>
		<p>{post.body}</p>
	</div>
</article>
