<script lang="ts">
	import { page } from '$app/state';
	import type { JsonLdObject } from './guide-seo.js';

	// Upstream Seo.svelte + optional siteOrigin prop (explicit canonical origin). Resolution
	// order: siteOrigin prop -> page.data.siteUrl (root layout load) -> page.url.origin.
	// In production set PUBLIC_SITE_URL=https://blog.rawsto.co so canonical/OG never use a
	// preview hostname.
	let {
		title,
		description,
		image = '/og.png',
		imageAlt = '',
		imageWidth = null,
		imageHeight = null,
		type = 'website',
		publishedTime = null,
		modifiedTime = null,
		jsonLd = null,
		siteOrigin = ''
	}: {
		title: string;
		description: string;
		image?: string;
		imageAlt?: string;
		imageWidth?: number | null;
		imageHeight?: number | null;
		type?: 'website' | 'article';
		publishedTime?: string | null;
		modifiedTime?: string | null;
		jsonLd?:
			JsonLdObject | JsonLdObject[] | ((origin: string) => JsonLdObject | JsonLdObject[]) | null;
		siteOrigin?: string;
	} = $props();

	const dataOrigin = $derived((page.data as { siteUrl?: string }).siteUrl || '');
	const origin = $derived((siteOrigin || dataOrigin || page.url.origin).replace(/\/+$/, ''));
	const canonical = $derived(`${origin}${page.url.pathname}`);
	const imageUrl = $derived(image.startsWith('http') ? image : `${origin}${image}`);
	const altText = $derived(imageAlt || title);
	const resolvedImageWidth = $derived(imageWidth ?? (image === '/og.png' ? 1200 : null));
	const resolvedImageHeight = $derived(imageHeight ?? (image === '/og.png' ? 630 : null));
	const jsonLdString = $derived.by(() => {
		if (!jsonLd) return '';
		const value = typeof jsonLd === 'function' ? jsonLd(origin) : jsonLd;
		return JSON.stringify(value).replace(/</g, '\\u003c');
	});
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />

	<meta property="og:type" content={type} />
	<meta property="og:site_name" content="Rawsto" />
	<meta property="og:locale" content="en_US" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:alt" content={altText} />
	{#if resolvedImageWidth && resolvedImageHeight}
		<meta property="og:image:width" content={String(resolvedImageWidth)} />
		<meta property="og:image:height" content={String(resolvedImageHeight)} />
	{/if}

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={imageUrl} />
	<meta name="twitter:image:alt" content={altText} />

	{#if type === 'article' && publishedTime}
		<meta property="article:published_time" content={publishedTime} />
	{/if}
	{#if type === 'article' && modifiedTime}
		<meta property="article:modified_time" content={modifiedTime} />
	{/if}

	{#if jsonLdString}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html `<script type="application/ld+json">${jsonLdString}</scr` + `ipt>`}
	{/if}
</svelte:head>
