import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { buildToc } from '#lib/blog/blog-utils.js';
import { guideRelations } from '#lib/blog/guide-relations.js';
import { getPublishedPost, listPublishedPosts } from '#lib/server/blog.js';

// Route: /guide/[slug] (canonical detail page on both blog.rawsto.co and rawsto.co).
// Drafts and unknown slugs return 404 because getPublishedPost filters status = 'published'.
export const load: PageServerLoad = async ({ params }) => {
	const [post, posts] = await Promise.all([getPublishedPost(params.slug), listPublishedPosts()]);
	if (!post) error(404, 'Post not found');
	const article = buildToc(post.html);

	const preferred = (guideRelations[post.slug] ?? []).flatMap((slug) => {
		const match = posts.find((item) => item.slug === slug);
		return match ? [match] : [];
	});
	const related = [...preferred, ...posts.filter((item) => item.slug !== post.slug)]
		.filter((item, index, list) => list.findIndex((entry) => entry.slug === item.slug) === index)
		.slice(0, 3);

	return { post, articleHtml: article.html, toc: article.toc, related };
};
