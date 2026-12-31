// @ts-check
import cloudflare from '@astrojs/cloudflare';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	// Canonical blog origin. Keep in sync with PUBLIC_SITE_URL in production.
	site: 'https://blog.rawsto.co',
	// Canonical routes: blog home/posts index at / and /{lang}, posts at /{slug} and
	// /{lang}/{slug}, category archives at /category/{slug}; no /guide routes on the blog.
	trailingSlash: 'never',
	// SSR on Cloudflare Workers: public pages read D1 per request, admin/API are dynamic.
	output: 'server',
	// Astro sessions are unused (admin sessions are D1-backed), so no unused SESSION KV binding
	// is generated in the Worker config and no KV namespace/permission is needed to deploy.
	session: false,
	// Images are plain <img> tags (no astro:assets transforms), so skip the Cloudflare Images binding.
	adapter: cloudflare({ imageService: 'passthrough' })
});
