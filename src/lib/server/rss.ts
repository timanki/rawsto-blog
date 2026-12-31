import { getMessages } from '../../i18n';
import { DEFAULT_LOCALE, type LocaleCode } from '../../i18n/locales';
import { localeHome, localePostDetail, localeRssPath, SITE_ORIGIN } from '../blog/site';
import { listPublishedPosts } from './blog';

function escapeXml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

/** RSS 2.0 feed for one locale (published posts only, localized links + channel copy). */
export async function buildRssResponse(locale: LocaleCode = DEFAULT_LOCALE): Promise<Response> {
	const posts = await listPublishedPosts(locale);
	const t = getMessages(locale);
	const origin = SITE_ORIGIN;
	const indexUrl = `${origin}${localeHome(locale)}`;
	const feedUrl = `${origin}${localeRssPath(locale)}`;
	const latest = posts.reduce((max, post) => Math.max(max, post.updatedAt), Date.now());

	const items = posts
		.map((post) => {
			const url = `${origin}${localePostDetail(locale, post.slug)}`;
			const pubDate = new Date(post.publishedAt ?? post.updatedAt).toUTCString();
			const categories = post.categories
				.map((category) => `\n      <category>${escapeXml(category.name)}</category>`)
				.join('');
			return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${pubDate}</pubDate>${categories}
      <description>${escapeXml(post.body)}</description>
    </item>`;
		})
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(t.posts.seoBlogName)}</title>
    <link>${escapeXml(indexUrl)}</link>
    <description>${escapeXml(t.posts.seoBlogDescription)}</description>
    <language>${locale}</language>
    <lastBuildDate>${new Date(latest).toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
}
