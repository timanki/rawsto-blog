<!--
	Portable Rawsto header for blog.rawsto.co (Svelte 5 runes).
	- Same markup, labels, order and responsive behaviour as rawsto.co's Nav.svelte.
	- Guest mode: Sign In + "Start writing" CTA point at the main app on rawsto.co.
	- Main-app paths are absolute (appOrigin) so they work from the blog subdomain.
	- Requires: tokens.css + header.css, BrandDefs rendered once in the root layout,
	  and theme-boot.js inline in <head>.
-->
<script lang="ts">
	import Icon from './Icon.svelte';
	import Tip from './Tip.svelte';
	import { toggleTheme } from './theme-toggle.js';

	let {
		appOrigin = 'https://rawsto.co',
		brandHref = '/',
		brandLabel = 'Rawsto home',
		guideHref = '/guide',
		signInHref = `${appOrigin}/signin`,
		ctaHref = `${appOrigin}/n`
	}: {
		appOrigin?: string;
		brandHref?: string;
		brandLabel?: string;
		guideHref?: string;
		signInHref?: string;
		ctaHref?: string;
	} = $props();

	const origin = $derived(appOrigin.replace(/\/+$/, ''));
	const links = $derived([
		{ href: `${origin}/features`, label: 'Features' },
		{ href: `${origin}/pricing`, label: 'Pricing' },
		{ href: guideHref, label: 'Guides' },
		{ href: `${origin}/contact`, label: 'Contact' }
	]);
</script>

<header class="nav">
	<div class="wrap nav-inner">
		<a class="brand" href={brandHref} aria-label={brandLabel}>
			<span class="brand-mark" aria-hidden="true">
				<svg viewBox="0 0 29 28" xmlns="http://www.w3.org/2000/svg">
					<rect x="4.5" y="3" width="8" height="22" rx="4" fill="url(#rw-g1)" />
					<rect x="16.5" y="7" width="8" height="18" rx="4" fill="url(#rw-g2)" />
				</svg>
			</span>
			Rawsto
		</a>

		<nav class="nav-links" aria-label="Main">
			{#each links as link (link.label)}
				<a href={link.href}>{link.label}</a>
			{/each}
		</nav>

		<div class="nav-actions">
			<button class="icon-btn tool" type="button" aria-label="Switch theme" onclick={toggleTheme}>
				<Icon name="sun" class="i icon-sun" />
				<Icon name="moon-stars" class="i icon-moon" />
				<Tip label="Switch theme" />
			</button>
			<a class="btn btn-ghost btn-sm" href={signInHref}>
				<Icon name="sign-in" />
				Sign In
			</a>
			<a
				class="btn btn-primary btn-sm nav-cta"
				href={ctaHref}
				aria-label="Open the notepad and start writing"
			>
				<span class="nav-cta-long">Start writing</span>
				<span class="nav-cta-short" aria-hidden="true">Start</span>
				<Icon name="arrow-right" />
			</a>
		</div>
	</div>
</header>
