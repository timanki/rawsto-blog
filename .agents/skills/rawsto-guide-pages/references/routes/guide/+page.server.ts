import { listPublishedPosts } from '#lib/server/blog.js';

// Route: /guide (canonical guide index on blog.rawsto.co).
// Upstream rawsto.co parity route is /guides - see SKILL.md "Route contract".
export async function load() {
	return { posts: await listPublishedPosts() };
}
