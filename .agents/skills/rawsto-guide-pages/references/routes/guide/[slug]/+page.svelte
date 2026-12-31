<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageProps } from './$types';
	import BrandMark from '#lib/blog/BrandMark.svelte';
	import GuideToc from '#lib/blog/GuideToc.svelte';
	import Icon from '#lib/blog/Icon.svelte';
	import Seo from '#lib/blog/Seo.svelte';
	import Tip from '#lib/blog/Tip.svelte';
	import { articleJsonLd, breadcrumbJsonLd } from '#lib/blog/guide-seo.js';
	import { formatPostDate } from '#lib/blog/blog-utils.js';
	import { APP_ORIGIN, GUIDE_INDEX_LABEL, GUIDE_INDEX_PATH } from '#lib/blog/site.js';
	import { pushInfo, pushSuccess } from '#lib/blog/toasts.svelte.js';

	let { data }: PageProps = $props();
	const post = $derived(data.post);
	const updatedDate = $derived(formatPostDate(new Date(post.updatedAt)));
	const showUpdated = $derived(
		!post.publishedAt || post.updatedAt - post.publishedAt > 86400000
	);
	let canShare = $state(false);

	onMount(() => {
		canShare = typeof navigator !== 'undefined' && 'share' in navigator;
	});

	function currentUrl() {
		return `${window.location.origin}${window.location.pathname}`;
	}

	async function copyLink() {
		try {
			await navigator.clipboard.writeText(currentUrl());
			pushSuccess('Link copied', 'The guide link is ready to share.');
		} catch {
			pushInfo('Could not copy', 'Copy the URL from your address bar instead.');
		}
	}

	async function share() {
		try {
			await navigator.share({ title: post.title, url: currentUrl() });
		} catch {
			return;
		}
	}
</script>

<Seo
	title={post.title}
	description={post.body}
	image={post.img || '/og.png'}
	imageAlt={post.alt}
	imageWidth={post.img ? 1280 : null}
	imageHeight={post.img ? 800 : null}
	type="article"
	publishedTime={post.publishedAt ? new Date(post.publishedAt).toISOString() : null}
	modifiedTime={new Date(post.updatedAt).toISOString()}
	jsonLd={(origin) => [
		articleJsonLd(post, origin, { guideIndexPath: GUIDE_INDEX_PATH, appOrigin: APP_ORIGIN }),
		breadcrumbJsonLd(origin, [
			{ name: 'Home', path: '/' },
			{ name: GUIDE_INDEX_LABEL, path: GUIDE_INDEX_PATH },
			{ name: post.title, path: `/guide/${post.slug}` }
		])
	]}
/>

<section class="guide-hero">
	<div class="wrap guide-hero-inner" class:no-media={!post.img}>
		<div class="guide-hero-copy">
			<span class="guide-badge"><Icon name="article" /> Guide</span>
			<h1>{post.title}</h1>
			{#if post.body}
				<p class="guide-hero-lead">{post.body}</p>
			{/if}
		</div>
		{#if post.img}
			<div class="guide-hero-media">
				<img
					src={post.img}
					alt={post.alt}
					width="1280"
					height="800"
					loading="eager"
					fetchpriority="high"
					decoding="async"
				/>
			</div>
		{/if}
	</div>
</section>

<div class="wrap guide-layout">
	<aside class="guide-aside" aria-label="Guide details">
		<nav class="guide-breadcrumb" aria-label="Breadcrumb">
			<a href="/">Home</a>
			<span aria-hidden="true">/</span>
			<a href={GUIDE_INDEX_PATH}>{GUIDE_INDEX_LABEL}</a>
			<span aria-hidden="true">/</span>
			<span aria-current="page">{post.title}</span>
		</nav>

		<a class="guide-author" href={`${APP_ORIGIN}/about`} aria-label="About the Rawsto team">
			<span class="guide-avatar"><BrandMark /></span>
			<span class="guide-author-copy">
				<strong>{post.author || 'Rawsto Team'}</strong>
				<span>Rawsto Guides</span>
			</span>
		</a>

		<div class="guide-meta-list">
			<span><Icon name="calendar-dots" /> {post.date}</span>
			{#if showUpdated}
				<span><Icon name="clock" /> Updated {updatedDate}</span>
			{/if}
			<span><Icon name="clock" /> {post.read}</span>
		</div>

		<div class="guide-aside-divider"></div>

		<div class="guide-share">
			<span class="guide-aside-label">Share</span>
			<div class="guide-share-actions">
				<button class="mini-btn tool" type="button" aria-label="Copy link" onclick={copyLink}>
					<Icon name="link" />
					<Tip label="Copy link" />
				</button>
				{#if canShare}
					<button class="mini-btn tool" type="button" aria-label="Share guide" onclick={share}>
						<Icon name="share-network" />
						<Tip label="Share guide" />
					</button>
				{/if}
			</div>
		</div>

		{#if data.toc.length > 0}
			<div class="guide-aside-divider"></div>
			<GuideToc headings={data.toc} />
		{/if}
	</aside>

	<article class="guide-article">
		<!-- articleHtml comes from buildToc(post.html). Sanitize CMS HTML on write. -->
		<div class="prose article-prose guide-prose">
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- admin-authored CMS content -->
			{@html data.articleHtml}
		</div>
	</article>
</div>

{#if data.related.length > 0}
	<section class="section wrap guide-related" aria-labelledby="related-guides">
		<div class="guide-related-head">
			<div>
				<p class="eyebrow">Keep reading</p>
				<h2 id="related-guides">More guides from Rawsto</h2>
			</div>
			<a class="link-arrow" href={GUIDE_INDEX_PATH}>
				All guides <Icon name="arrow-right" class="i" />
			</a>
		</div>
		<div class="guide-related-grid">
			{#each data.related as item (item.slug)}
				<a class="guide-related-card" href={`/guide/${item.slug}`}>
					<span class="guide-related-meta">{item.date} · {item.read}</span>
					<strong>{item.title}</strong>
					<p>{item.body}</p>
				</a>
			{/each}
		</div>
	</section>
{/if}
