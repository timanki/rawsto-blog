<!--
	Exact upstream source: src/lib/components/Nav.svelte (rawsto.co, 29 Dec 2026).
	Kept verbatim for parity checks. It depends on the main app's #lib aliases, Icon.svelte,
	UserMenu, OpenNotesCta, Tip and Tailwind utilities. For the portable blog version use
	BlogHeader.svelte in this folder.
-->
<script lang="ts">
	import { toggleTheme } from '#lib/theme.js';
	import type { AuthUser } from '#lib/types.js';
	import BrandMark from './BrandMark.svelte';
	import Icon from './Icon.svelte';
	import OpenNotesCta from './OpenNotesCta.svelte';
	import Tip from './Tip.svelte';
	import UserMenu from './UserMenu.svelte';

	let { user = null, premium = false }: { user?: AuthUser | null; premium?: boolean } = $props();

	const links = [
		{ href: '/features', label: 'Features' },
		{ href: '/pricing', label: 'Pricing' },
		{ href: '/guides', label: 'Guides' },
		{ href: '/contact', label: 'Contact' }
	];
</script>

<header class="nav">
	<div class="wrap nav-inner flex h-17 items-center justify-between gap-5">
		<a class="brand" href="/" aria-label="Rawsto home">
			<BrandMark />
			Rawsto
		</a>
		<nav class="nav-links" aria-label="Main">
			{#each links as link (link.label)}
				<a href={link.href}>{link.label}</a>
			{/each}
		</nav>
		<div class="nav-actions flex items-center gap-2.5">
			<button class="icon-btn tool" type="button" aria-label="Switch theme" onclick={toggleTheme}>
				<Icon name="sun" class="i icon-sun" />
				<Icon name="moon-stars" class="i icon-moon" />
				<Tip label="Switch theme" />
			</button>
			{#if user}
				<UserMenu {user} {premium} />
			{:else}
				<a class="btn btn-ghost btn-sm" href="/signin"><Icon name="sign-in" /> Sign In</a>
			{/if}
			<OpenNotesCta class="btn btn-primary btn-sm nav-cta" compact />
		</div>
	</div>
</header>
