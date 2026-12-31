<!--
	Portable Rawsto footer for blog.rawsto.co (Svelte 5 runes).
	- Same columns, copy, order and visuals as rawsto.co Footer.svelte.
	- Main-app paths are prefixed with appOrigin (default https://rawsto.co).
	- Blog-specific mapping: Guides -> /guide (blog guide index), Blog -> / (internal home).
	- Requires tokens.css + footer.css.
-->
<script lang="ts">
	type FooterLink = { href: string; label: string; external?: boolean };
	type FooterColumn = { title: string; href?: string; links: FooterLink[] };

	let {
		appOrigin = 'https://rawsto.co',
		homeHref = '/',
		guideHref = '/guide',
		brandLabel = 'Rawsto home',
		consentConfigured = false,
		onPrivacyChoices
	}: {
		appOrigin?: string;
		homeHref?: string;
		guideHref?: string;
		brandLabel?: string;
		consentConfigured?: boolean;
		onPrivacyChoices?: () => void;
	} = $props();

	const origin = $derived(appOrigin.replace(/\/+$/, ''));

	const product: FooterColumn = $derived({
		title: 'Product',
		links: [
			{ href: `${origin}/features`, label: 'Features' },
			{ href: `${origin}/pricing`, label: 'Pricing' },
			{ href: guideHref, label: 'Guides' },
			{ href: homeHref, label: 'Blog' },
			{ href: `${origin}/about`, label: 'About' },
			{ href: `${origin}/releases`, label: 'Releases' }
		]
	});

	const support: FooterColumn = $derived({
		title: 'Support',
		links: [
			{ href: `${origin}/contact`, label: 'Contact' },
			{ href: `${origin}/contact`, label: 'Help & Support' },
			{ href: `${origin}/contact`, label: 'Report Abuse' }
		]
	});

	const legal: FooterColumn = $derived({
		title: 'Legal',
		links: [
			{ href: `${origin}/terms`, label: 'Terms of Service' },
			{ href: `${origin}/privacy`, label: 'Privacy Policy' },
			{ href: `${origin}/cookies`, label: 'Cookie Policy' }
		]
	});

	const tools: FooterColumn = $derived({
		title: 'Tools',
		href: `${origin}/tools`,
		links: [
			{ href: `${origin}/tools/word-counter`, label: 'Word Counter' },
			{ href: `${origin}/tools/character-counter`, label: 'Character Counter' },
			{ href: `${origin}/tools/paragraph-counter`, label: 'Paragraph Counter' },
			{ href: `${origin}/tools/sentence-counter`, label: 'Sentence Counter' },
			{ href: `${origin}/tools/syllable-counter`, label: 'Syllable Counter' },
			{ href: `${origin}/tools/case-converter`, label: 'Case Converter' },
			{ href: `${origin}/tools/remove-duplicate-lines`, label: 'Remove Duplicate Lines' },
			{ href: `${origin}/tools/sort-lines-alphabetically`, label: 'Sort Lines Alphabetically' },
			{ href: `${origin}/tools/find-and-replace-text`, label: 'Find and Replace Text' },
			{ href: `${origin}/tools/remove-extra-spaces`, label: 'Remove Extra Spaces' },
			{ href: `${origin}/tools/text-reverser`, label: 'Text Reverser' },
			{ href: `${origin}/tools/reading-time-calculator`, label: 'Reading Time Calculator' },
			{ href: `${origin}/tools/slug-generator`, label: 'Slug Generator' },
			{ href: `${origin}/tools/word-frequency-counter`, label: 'Word Frequency Counter' },
			{ href: `${origin}/tools/line-numbering`, label: 'Line Numbering' },
			{ href: `${origin}/tools/line-counter`, label: 'Line Counter' },
			{ href: `${origin}/tools/keyword-density-checker`, label: 'Keyword Density Checker' },
			{ href: `${origin}/tools/text-cleaner`, label: 'Text Cleaner' },
			{ href: `${origin}/tools/remove-empty-lines`, label: 'Remove Empty Lines' },
			{ href: `${origin}/tools/reverse-line-order`, label: 'Reverse Line Order' },
			{ href: `${origin}/tools/remove-line-breaks`, label: 'Remove Line Breaks' },
			{ href: `${origin}/tools/column-to-comma-separated-list`, label: 'Column to Comma List' },
			{ href: `${origin}/tools/comma-separated-list-to-column`, label: 'Comma List to Column' },
			{ href: `${origin}/tools/word-shuffler`, label: 'Word Shuffler' },
			{
				href: `${origin}/tools/html-entity-encoder-decoder`,
				label: 'HTML Entity Encoder/Decoder'
			},
			{ href: `${origin}/tools/random-word-picker`, label: 'Random Word Picker' },
			{ href: `${origin}/tools/text-compare`, label: 'Text Compare' },
			{ href: `${origin}/tools/fancy-text-generator`, label: 'Fancy Text Generator' }
		]
	});
</script>

{#snippet columnHeading(column: FooterColumn)}
	<h4 class="footer-heading">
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
			<div class="footer-brand">
				<a class="brand" href={homeHref} aria-label={brandLabel}>
					<span class="brand-mark" aria-hidden="true">
						<svg viewBox="0 0 29 28" xmlns="http://www.w3.org/2000/svg">
							<rect x="4.5" y="3" width="8" height="22" rx="4" fill="url(#rw-g1)" />
							<rect x="16.5" y="7" width="8" height="18" rx="4" fill="url(#rw-g2)" />
						</svg>
					</span>
					Rawsto
				</a>
				<span class="footer-made">
					Made with
					<svg class="i" viewBox="0 0 256 256" aria-hidden="true" focusable="false">
						<path
							fill="currentColor"
							d="M178 40c-20.65 0-38.73 8.88-50 23.89C116.73 48.88 98.65 40 78 40a62.07 62.07 0 0 0-62 62c0 70 103.79 126.66 108.21 129a8 8 0 0 0 7.58 0C136.21 228.66 240 172 240 102a62.07 62.07 0 0 0-62-62m-50 174.8c-18.26-10.64-96-59.11-96-112.8a46.06 46.06 0 0 1 46-46c19.45 0 35.78 10.36 42.6 27a8 8 0 0 0 14.8 0c6.82-16.67 23.15-27 42.6-27a46.06 46.06 0 0 1 46 46c0 53.61-77.76 102.15-96 112.8"
						/>
					</svg>
					<span class="sr-only">love</span>
					in the browser
				</span>
				<span class="footer-copy">&copy; 2026 Rawsto</span>
			</div>

			<div>
				{@render columnHeading(product)}
				{@render linkList(product.links, 'footer-list')}
			</div>

			<div class="footer-stack">
				<div>
					{@render columnHeading(support)}
					{@render linkList(support.links, 'footer-list')}
				</div>
				<div>
					{@render columnHeading(legal)}
					<ul class="footer-list">
						{#each legal.links as link (link.label)}
							<li><a href={link.href}>{link.label}</a></li>
						{/each}
						{#if consentConfigured}
							<li>
								<button
									class="footer-link-btn"
									type="button"
									onclick={() => onPrivacyChoices?.()}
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
