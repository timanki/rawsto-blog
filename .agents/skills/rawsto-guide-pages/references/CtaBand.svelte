<script lang="ts">
	import { reveal } from './reveal.js';
	import BrandMark from './BrandMark.svelte';
	import Icon from './Icon.svelte';
	import { APP_ORIGIN, notesCtaCopy, type CtaUser } from './site.js';

	// Upstream CtaBand uses OpenNotesCta (session-aware via $app/state). This portable version
	// accepts `user` so it works on the blog without coupling to the main app's auth state.
	let {
		user = null,
		ctaHref = `${APP_ORIGIN}/n`
	}: {
		user?: CtaUser;
		ctaHref?: string;
	} = $props();

	const copy = $derived(notesCtaCopy(user));
</script>

<section class="cta-band wrap">
	<div class="cta-card reveal" use:reveal>
		<span class="cta-stars" aria-hidden="true"></span>
		<div class="cta-inner">
			<BrandMark />
			<h2>Your next note is one click away.</h2>
			<p>No sign-up. No download. No cost. Just a clean notepad that is ready when you are.</p>
			<a class="btn btn-primary" href={ctaHref} aria-label={copy.ariaLabel}>
				{copy.label}
				<Icon name="arrow-right" />
			</a>
		</div>
	</div>
</section>
