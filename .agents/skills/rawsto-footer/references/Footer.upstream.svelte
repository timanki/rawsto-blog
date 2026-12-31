<!--
	Exact upstream source: src/lib/components/Footer.svelte (rawsto.co, 29 Dec 2026).
	Kept verbatim for parity checks. Depends on #lib aliases, consent.svelte.js, BrandMark,
	Icon and Tailwind utilities. For the portable blog version use BlogFooter.svelte.
-->
<script lang="ts">
	import { openConsentPreferences } from '#lib/consent.svelte.js';
	import BrandMark from './BrandMark.svelte';
	import Icon from './Icon.svelte';

	let { consentConfigured = false }: { consentConfigured?: boolean } = $props();

	type FooterLink = { href: string; label: string; external?: boolean };
	type FooterColumn = { title: string; href?: string; links: FooterLink[] };

	const product: FooterColumn = {
		title: 'Product',
		links: [
			{ href: '/features', label: 'Features' },
			{ href: '/pricing', label: 'Pricing' },
			{ href: '/guides', label: 'Guides' },
			{ href: 'https://blog.rawsto.co', label: 'Blog', external: true },
			{ href: '/about', label: 'About' },
			{ href: '/releases', label: 'Releases' }
		]
	};

	const support: FooterColumn = {
		title: 'Support',
		links: [
			{ href: '/contact', label: 'Contact' },
			{ href: '/contact', label: 'Help & Support' },
			{ href: '/contact', label: 'Report Abuse' }
		]
	};

	const legal: FooterColumn = {
		title: 'Legal',
		links: [
			{ href: '/terms', label: 'Terms of Service' },
			{ href: '/privacy', label: 'Privacy Policy' },
			{ href: '/cookies', label: 'Cookie Policy' }
		]
	};

	const tools: FooterColumn = {
		title: 'Tools',
		href: '/tools',
		links: [
			{ href: '/tools/word-counter', label: 'Word Counter' },
			{ href: '/tools/character-counter', label: 'Character Counter' },
			{ href: '/tools/paragraph-counter', label: 'Paragraph Counter' },
			{ href: '/tools/sentence-counter', label: 'Sentence Counter' },
			{ href: '/tools/syllable-counter', label: 'Syllable Counter' },
			{ href: '/tools/case-converter', label: 'Case Converter' },
			{ href: '/tools/remove-duplicate-lines', label: 'Remove Duplicate Lines' },
			{ href: '/tools/sort-lines-alphabetically', label: 'Sort Lines Alphabetically' },
			{ href: '/tools/find-and-replace-text', label: 'Find and Replace Text' },
			{ href: '/tools/remove-extra-spaces', label: 'Remove Extra Spaces' },
			{ href: '/tools/text-reverser', label: 'Text Reverser' },
			{ href: '/tools/reading-time-calculator', label: 'Reading Time Calculator' },
			{ href: '/tools/slug-generator', label: 'Slug Generator' },
			{ href: '/tools/word-frequency-counter', label: 'Word Frequency Counter' },
			{ href: '/tools/line-numbering', label: 'Line Numbering' },
			{ href: '/tools/line-counter', label: 'Line Counter' },
			{ href: '/tools/keyword-density-checker', label: 'Keyword Density Checker' },
			{ href: '/tools/text-cleaner', label: 'Text Cleaner' },
			{ href: '/tools/remove-empty-lines', label: 'Remove Empty Lines' },
			{ href: '/tools/reverse-line-order', label: 'Reverse Line Order' },
			{ href: '/tools/remove-line-breaks', label: 'Remove Line Breaks' },
			{ href: '/tools/column-to-comma-separated-list', label: 'Column to Comma List' },
			{ href: '/tools/comma-separated-list-to-column', label: 'Comma List to Column' },
			{ href: '/tools/word-shuffler', label: 'Word Shuffler' },
			{ href: '/tools/html-entity-encoder-decoder', label: 'HTML Entity Encoder/Decoder' },
			{ href: '/tools/random-word-picker', label: 'Random Word Picker' },
			{ href: '/tools/text-compare', label: 'Text Compare' },
			{ href: '/tools/fancy-text-generator', label: 'Fancy Text Generator' }
		]
	};
</script>

{#snippet columnHeading(column: FooterColumn)}
	<h4 class="mb-3.5">
		{#if column.href}
			<a href={column.href}>{column.title}</a>
		{:else}
			{column.title}
		{/if}
	</h4>
{/snippet}

{#snippet linkList(links: FooterLink[], listClass: string)}
	<ul class={listClass}>
		{#each links as link (link.label)}
			<li>
				<a
					href={link.href}
					target={link.external ? '_blank' : undefined}
					rel={link.external ? 'noreferrer' : undefined}
				>
					{link.label}
				</a>
			</li>
		{/each}
	</ul>
{/snippet}

<footer class="footer">
	<div class="wrap">
		<div class="footer-grid">
			<div class="footer-brand flex flex-col gap-3.5">
				<a class="brand" href="/" aria-label="Rawsto home">
					<BrandMark />
					Rawsto
				</a>
				<span class="footer-made flex items-center gap-1.5">
					Made with
					<Icon name="heart" />
					<span class="sr-only">love</span>
					in the browser
				</span>
				<span class="footer-copy">&copy; 2026 Rawsto</span>
			</div>
			<div>
				{@render columnHeading(product)}
				{@render linkList(product.links, 'flex flex-col gap-2.25')}
			</div>
			<div class="footer-stack">
				<div>
					{@render columnHeading(support)}
					{@render linkList(support.links, 'flex flex-col gap-2.25')}
				</div>
				<div>
					{@render columnHeading(legal)}
					<ul class="flex flex-col gap-2.25">
						{#each legal.links as link (link.label)}
							<li>
								<a href={link.href}>{link.label}</a>
							</li>
						{/each}
						{#if consentConfigured}
							<li>
								<button
									class="footer-link-btn"
									type="button"
									onclick={() => openConsentPreferences()}
								>
									Privacy choices
								</button>
							</li>
						{/if}
					</ul>
				</div>
			</div>
			<div class="footer-tools">
				{@render columnHeading(tools)}
				{@render linkList(tools.links, 'footer-tools-list')}
			</div>
		</div>
		<div class="footer-wordmark" aria-hidden="true">Rawsto</div>
	</div>
</footer>
