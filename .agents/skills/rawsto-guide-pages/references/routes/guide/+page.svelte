<script lang="ts">
	import type { PageProps } from './$types';
	// Imports use rawsto's #lib alias; rename to $lib/@/relative for other SvelteKit setups.
	import { reveal } from '#lib/blog/reveal.js';
	import CtaBand from '#lib/blog/CtaBand.svelte';
	import Icon from '#lib/blog/Icon.svelte';
	import PageHero from '#lib/blog/PageHero.svelte';
	import PostCard from '#lib/blog/PostCard.svelte';
	import Seo from '#lib/blog/Seo.svelte';
	import { collectionPageJsonLd } from '#lib/blog/guide-seo.js';
	import { GUIDE_INDEX_PATH } from '#lib/blog/site.js';

	let { data }: PageProps = $props();
	let query = $state('');

	const filteredPosts = $derived.by(() => {
		const needle = query.trim().toLowerCase();
		if (!needle) return data.posts;
		return data.posts.filter((post) =>
			[post.title, post.body, post.author].join(' ').toLowerCase().includes(needle)
		);
	});
</script>

<Seo
	title="Rawsto Guides: Take, Organize, and Share Notes"
	description="Practical guides for using Rawsto: capture notes fast, organize them, share links, protect notes, and get more from the editor."
	jsonLd={(origin) =>
		collectionPageJsonLd(origin, data.posts, { guideIndexPath: GUIDE_INDEX_PATH })}
/>

<PageHero title="Rawsto Guides" sub="Practical ways to take, organize, and share notes." />

<section class="section wrap">
	<div class="guides-toolbar">
		<p class="guides-count" aria-live="polite">
			{filteredPosts.length}
			{filteredPosts.length === 1 ? 'guide' : 'guides'}
		</p>
		<div class="guides-search">
			<Icon name="magnifying-glass" />
			<label class="sr-only" for="guides-search">Search guides</label>
			<input
				id="guides-search"
				type="text"
				bind:value={query}
				placeholder="Search guides"
				autocomplete="off"
				spellcheck="false"
			/>
			{#if query}
				<button
					class="guides-search-clear"
					type="button"
					aria-label="Clear search"
					onclick={() => (query = '')}
				>
					<Icon name="x" />
				</button>
			{/if}
		</div>
	</div>

	{#if filteredPosts.length > 0}
		<div class="blog-cards reveal" use:reveal>
			{#each filteredPosts as post (post.slug)}
				<PostCard {post} indexPath={GUIDE_INDEX_PATH} />
			{/each}
		</div>
	{:else if data.posts.length === 0}
		<!-- Blog-grade fix: upstream shows "Nothing matches “”." when no posts exist at all. -->
		<div class="guides-empty">
			<Icon name="magnifying-glass" />
			<h2>No guides yet</h2>
			<p>New guides are on the way. Check back soon.</p>
		</div>
	{:else}
		<div class="guides-empty">
			<Icon name="magnifying-glass" />
			<h2>No guides found</h2>
			<p>Nothing matches “{query}”. Try a different keyword.</p>
			<button class="btn btn-ghost btn-sm" type="button" onclick={() => (query = '')}>
				Clear search
			</button>
		</div>
	{/if}
</section>

<!-- Pass user={data.user} if the root layout exposes the main-app session. -->
<CtaBand />
