# Guide pages data, route and SEO contract

This is the implementation contract behind `rawsto-guide-pages`. The upstream source is
rawsto.co, 29 Dec 2026 (`blog_posts` table, `src/lib/server/blog.ts`, `src/lib/blog-utils.ts`,
`src/lib/seo.ts`, `src/routes/(marketing)/guides`, `src/routes/(marketing)/guide/[slug]`).

## 1. Route contract

| Page | blog.rawsto.co (this handover) | rawsto.co (upstream parity) |
| --- | --- | --- |
| Guide index | `/guide` | `/guides` |
| Guide detail | `/guide/{slug}` | `/guide/{slug}` |
| Admin/CMS (not in scope) | any | `/admin/guides` |

- The handover brief asks for **`/guide` and `/guide/{slug}`**. `GUIDE_INDEX_PATH` in
  `site.ts` is the single switch (`'/guide'`). Every link, breadcrumb, canonical, JSON-LD
  `isPartOf`/`CollectionPage.url`, "All guides" link, sitemap URL and search result must use
  that constant.
- Detail URLs are always `/guide/{slug}` on both sites.
- If `/guides` must also resolve on the blog, make it a permanent (`301`) redirect to
  `/guide` (or the reverse); never render duplicate content on both paths.
- SvelteKit files: `src/routes/guide/+page.server.ts`, `src/routes/guide/+page.svelte`,
  `src/routes/guide/[slug]/+page.server.ts`, `src/routes/guide/[slug]/+page.svelte`.
- Unknown or draft slug → **404** (`error(404, 'Post not found')`). Unknown path under
  `/guide/...` inherits the site 404 page.
- Upstream routes live in a `(marketing)` group; on the blog the header/footer layout can be
  a shared `+layout.svelte` around `/guide` and `/guide/[slug]`.

## 2. Post record

Database table `blog_posts` (PostgreSQL/Drizzle; upstream migration `0011`):

| Column | Type | Notes |
| --- | --- | --- |
| `id` | text PK | 8-char random id upstream |
| `slug` | text unique not null | generated with `slugify`, unique suffix `-2`, `-3`, ... |
| `title` | text not null | required |
| `excerpt` | text not null default `''` | shown on cards, hero lead, related, meta description |
| `html` | text not null default `''` | rich HTML from CMS; sanitize on write |
| `cover_url` | text nullable | external URL or `/guides/...png`; `null` → no cover |
| `cover_alt` | text not null default `''` | alt text for cover |
| `author` | text not null default `''` | empty → "Rawsto Team" |
| `status` | text not null default `'draft'` | only `'published'` is public |
| `published_at` | timestamptz nullable | set on first publish; clearing status keeps it upstream |
| `created_at` / `updated_at` | timestamptz not null | `updated_at` bumps on every save |

UI/loader type (`BlogPost`, see `types.ts`):

```ts
type BlogPost = {
	id: string;
	slug: string;
	title: string;
	body: string; // mapped from excerpt
	html: string; // full article HTML
	img: string; // mapped from cover_url ?? '' (empty string = no cover)
	alt: string; // cover_alt
	author: string;
	status: 'draft' | 'published';
	date: string; // e.g. "Oct 24, 2026" (publishedAt, fallback updatedAt)
	read: string; // e.g. "2 min read"
	publishedAt: number | null; // epoch ms
	createdAt: number;
	updatedAt: number;
};
```

Derived formatting (use `blog-utils.ts`, exact upstream algorithms):

- `slugify(value)`: NFKD normalize, strip diacritics, lowercase, non-alphanumerics → `-`,
  collapse/trim hyphens, max 80 chars, trim trailing hyphen.
- `readMinutes(html)`: strip tags/scripts/styles and decode basic entities, split on spaces,
  `max(1, round(words / 200))`. Label `${minutes} min read`.
- `formatPostDate(date)`: `Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric',
  year: 'numeric', timeZone: 'UTC' })` → `Oct 24, 2026`.
- `date` uses `publishedAt` if present, else `updatedAt`.
- Detail "Updated" meta shows only when `!publishedAt || updatedAt - publishedAt >
  86_400_000` (more than 24h after publish), formatted with `formatPostDate`.
- `buildToc(html)` adds IDs to `<h2>`/`<h3>` (existing `id` stripped, duplicates `-2`, `-3`,
  empty slug → `section-N`), returns `{ id, text, level: 2 | 3 }[]`. `<h4>` headings stay in
  the article but do not appear in the TOC. Entries with empty text are skipped.

## 3. Data access

```ts
listPublishedPosts(limit?: number): Promise<BlogPost[]>
// where status = 'published' order by published_at desc (null last in Postgres DESC)

getPublishedPost(slug: string): Promise<BlogPost | null>
// where slug = $slug and status = 'published' limit 1
```

- Index list loads **all** published posts (no pagination upstream); search filters in the
  browser.
- Detail loads the post and all published posts in parallel (for related). If the list is
  huge, replace `listPublishedPosts()` with a small related query, but keep the same output.
- The reference route files use rawsto's `#lib/*` package-imports alias: place copies under
  `src/lib/blog/` so `#lib/blog/*` resolves, and adapt `#lib/server/blog.js` to the blog's
  data layer (or rename to `$lib`/relative imports if the blog app defines that alias). Do
  not copy the Drizzle schema unless the blog shares the main database.

## 4. Listing page (`/guide`)

1. **SEO**: title `Rawsto Guides: Take, Organize, and Share Notes`; description
   `Practical guides for using Rawsto: capture notes fast, organize them, share links, protect notes, and get more from the editor.`;
   JSON-LD `CollectionPage` with `ItemList` (all published posts, in order). Do not emit
   ItemList items for drafts.
2. **Hero** (`PageHero`): title `Rawsto Guides`, sub `Practical ways to take, organize, and share notes.`
3. **Section** `.section.wrap`:
   - Toolbar: count `{N} guide` / `{N} guides` (`aria-live="polite"`) on the start; search
     field on the end (`width: min(100%, 340px)`; full width ≤560px).
   - Search: label `Search guides` (`sr-only`), placeholder `Search guides`,
     `autocomplete="off"`, `spellcheck="false"`, leading magnifying-glass icon, clear button
     (`aria-label="Clear search"`) only while query is non-empty. Match is case-insensitive
     trimmed substring over `[title, body, author].join(' ')`. No debounce needed; filtering
     is synchronous and instant.
   - Cards: `.blog-cards` 3 columns (>1024px), 2 columns (721-1024px), 1 column (≤720px),
     20px gap. Each card is `<article class="post reveal">` with optional cover (16:10 media
     well, shimmer until load, grayscale + contrast image, zoom 1.03 on hover), meta row
     (`date` + `read`), `<h3>` title link to `/guide/{slug}`, excerpt paragraph.
   - Query empty state: dashed card with magnifying-glass icon, h2 `No guides found`,
     `Nothing matches “{query}”. Try a different keyword.` (curly quotes), ghost button
     `Clear search` that resets the query.
   - **Blog-grade fix:** when there are zero published posts at all, show `No guides yet` /
     `New guides are on the way. Check back soon.` (no clear button). Upstream would show
     `Nothing matches “”.` in that case.
4. **CTA band** (`CtaBand`) after the section: brand mark 34px, h2 `Your next note is one
   click away.`, paragraph `No sign-up. No download. No cost. Just a clean notepad that is
   ready when you are.`, primary button `Start writing` → `https://rawsto.co/n`
   (`Open your notes` if session passed). Do not put the CTA inside `.wrap` twice: the
   component itself has `.wrap`.
5. **No pagination, no categories, no tag filters upstream.** Do not invent them unless
   product asks; the search field is the only refinement.

## 5. Detail page (`/guide/{slug}`)

Load output: `{ post, articleHtml, toc, related }`.

- `articleHtml` = HTML after `buildToc` id injection; `toc` = h2/h3 entries; `related`:
  1. Start with `guideRelations[post.slug]` slugs that exist in published posts (preserve
     order).
  2. Append every other published post (list order, i.e. newest first).
  3. De-duplicate by slug (keep first occurrence), remove the current post, take first 3.
  4. If fewer than 3 published posts exist, show fewer. If 0, omit the related section.

Layout order:

1. **SEO / meta** (see §6).
2. **Hero** `.guide-hero` (`.guide-hero-inner`, `.no-media` when no cover):
   - Left: badge (`article` icon + `Guide`), `<h1>{post.title}</h1>`, optional lead
     `{post.body}`.
   - Right: cover `<img width="1280" height="800" loading="eager" fetchpriority="high"
     decoding="async" alt={post.alt}>` inside 4:3 media frame (16:10 ≤900px), radius 18px,
     border strong, 0 24px 70px rgba(0,0,0,.26) shadow.
   - Without cover: single column `minmax(0, 860px)`; no media frame.
3. **Two-column body** `.wrap.guide-layout`: aside 240px + article max 760px, centred,
   gap `clamp(32px, 6vw, 72px)`; padding 56 top / 96 bottom.
   - Aside (sticky top 96px, max-height `calc(100vh - 120px)`, thin scrollbar ≥901px):
     - Breadcrumb: `Home` → `/`; `Guides` → `GUIDE_INDEX_PATH`; current title truncated
       (`aria-current="page"`).
     - Author link → `https://rawsto.co/about` (`aria-label="About the Rawsto team"`):
       38px avatar circle with BrandMark 22px; name `post.author || 'Rawsto Team'`; sub
       `Rawsto Guides`.
     - Meta: date (`calendar-dots`), optional `Updated {date}` (`clock`), read time
       (`clock`).
     - Divider; Share: label `Share`, 28px icon buttons `.mini-btn.tool` for Copy link
       (always) and native Share (`navigator.share` exists, client-only after mount);
       tooltips `Copy link` / `Share guide`; `aria-label`s match.
     - Divider + TOC when `toc.length > 0`: desktop label `On this page` above list; mobile
       `<details>` summary with count pill. Active item accent + 2px bar; click smooth-scrolls
       (or instant under reduced motion), updates hash with `history.replaceState`, closes
       `<details>` on mobile; modified clicks (ctrl/meta/shift/alt) are not intercepted.
     - On ≤900px the aside becomes a static card (`--surface`, border, radius 16px, padding
       18px, 2-column grid; 1 column ≤560px); dividers hidden; TOC is collapsed by default.
   - Article: `<article class="guide-article"><div class="prose article-prose guide-prose">
     {@html articleHtml}</div></article>`. Article column `min-width: 0`. Do **not** add
     `.wrap` again.
4. **Related** `.section.wrap.guide-related` (top padding 0, bottom 96; omitted when empty):
   - Head: eyebrow `Keep reading`, h2 `More guides from Rawsto`, arrow link `All guides` →
     `GUIDE_INDEX_PATH`.
   - 3-column card grid (1 column ≤900px), cards are whole `<a class="guide-related-card">`
     containing meta `{date} · {read}`, bold title, excerpt.
5. **No CTA band on detail** (upstream has none); footer follows directly.

Share feedback: copy success `pushSuccess('Link copied', 'The guide link is ready to share.')`;
failure `pushInfo('Could not copy', 'Copy the URL from your address bar instead.')`. Native
share cancellation is ignored (no error toast). `<Toasts />` must be mounted once in the root
layout (toast auto-dismisses after 5.2s). URL copied is `origin + pathname` (no hash/query).

## 6. SEO, canonical, OG and structured data

`Seo.svelte` renders in `<svelte:head>`:

- `<title>` exact prop (no automatic brand suffix upstream).
- `<meta name="description">`; `<link rel="canonical">` = `origin + pathname` (query/hash
  stripped).
- Open Graph: `og:type` (`website` list / `article` detail), `og:site_name Rawsto`,
  `og:locale en_US`, title, description, url, image, image:alt, image:width/height when known.
- Twitter: `summary_large_image`, title, description, image, image:alt.
- Article times on detail: `article:published_time` (when published) and
  `article:modified_time`, ISO-8601.
- JSON-LD escaped (`<` → `\u003c`), one `<script type="application/ld+json">` per page.

Origin resolution: `siteOrigin` prop → `page.data.siteUrl` (root layout load from
`PUBLIC_SITE_URL`) → `page.url.origin`; trailing slashes stripped. In production on
blog.rawsto.co set `PUBLIC_SITE_URL=https://blog.rawsto.co` so canonical/OG/JSON-LD never use
a preview host.

Image dimensions:

- Detail with cover: `image = post.img`, width 1280, height 800, alt `post.alt || post.title`.
- Detail without cover: `image = /og.png`, 1200×630, alt falls back to the title (`Seo.svelte` default dimensions for `/og.png`).
- List: default `/og.png` 1200×630 (alt falls back to page title).

JSON-LD:

- Listing: `CollectionPage` (`name Rawsto Guides`, description "Guides for taking,
  organizing, and sharing notes in Rawsto.", `url = origin + GUIDE_INDEX_PATH`, `mainEntity`
  `ItemList` with positions, post URLs `origin + /guide/{slug}`, names).
- Detail: array of `Article` + `BreadcrumbList`:
  - `Article`: `headline`, `description` excerpt, `image`, `url` (`origin/guide/{slug}`),
    `datePublished` ISO or omitted (undefined is dropped by JSON.stringify), `dateModified`
    ISO, `author` Organization `{ name: post.author || 'Rawsto Team', url: appOrigin + '/about' }`,
    `publisher` Organization `{ name Rawsto, url: appOrigin, logo: { url: appOrigin + '/logo.png',
    width 512, height 512 } }`, `mainEntityOfPage` WebPage `@id` = article URL,
    `inLanguage: 'en'`, `isPartOf` Blog `{ name: 'Rawsto Guides', url: origin +
    GUIDE_INDEX_PATH }`.
  - `BreadcrumbList`: Home `/`, Guides `GUIDE_INDEX_PATH`, post title `/guide/{slug}`.
- `guide-seo.ts` takes `{ guideIndexPath, appOrigin }` so the blog identity points to
  `https://rawsto.co` while page URLs stay on the blog origin. Upstream `src/lib/seo.ts`
  hardcodes `/guides` and uses request origin for everything.

Sitemap / robots (outside the page components but part of handover):

- `sitemap.xml` includes `${SITE_ORIGIN}${GUIDE_INDEX_PATH}` and every published
  `${SITE_ORIGIN}/guide/${slug}` with `lastmod = updatedAt` (W3C date). No drafts, no 404s.
- `robots.txt` allows crawling and points `Sitemap:` at the blog sitemap.
- If both `/guide` and `/guides` exist, only the canonical one appears in sitemap/canonical.

## 7. CMS HTML rules

- `{@html}` is only safe for trusted/sanitized CMS content. Sanitize HTML when an admin saves
  (allow headings, paragraphs, lists, links, images, figures, tables, code/pre, blockquote,
  hr, details/summary, allowed class names for `.checklist`, `.note-image`, `.note-columns`,
  `.note-collapsible`; strip scripts, event handlers, `javascript:` URLs, iframes unless
  explicitly whitelisted).
- `buildToc` rewrites h2/h3 IDs after sanitization; TOC text is derived from the same HTML
  so IDs always match headings.
- Links in article HTML pointing to the main app (`/n`, `/pricing`, `/guides`, `/tools/...`)
  must be rewritten to `https://rawsto.co/...` unless the blog owns that path, otherwise they
  404 on the blog subdomain. Internal blog guide links stay `/guide/{slug}`.
- Wrap wide `<table>` elements in `<div class="table-scroll">` during sanitize/render; style
  fallback for bare tables exists, but the wrapper keeps rounded borders + scroll clean.
- External links in articles: add `rel="noopener noreferrer"` and decide `target` policy
  (upstream keeps same tab by default).
- Cover images: 1280×800 (16:10) recommended; card media frame is 16:10, hero crops to 4:3
  desktop / 16:10 mobile with `object-fit: cover`. Provide descriptive `cover_alt`.
- `post.img` empty string hides the card media block and switches the detail hero to
  `.no-media`.

## 8. Upstream → blog integration map

| Upstream (rawsto.co) | Blog reference | Note |
| --- | --- | --- |
| `src/routes/(marketing)/guides/+page.*` | `references/routes/guide/+page.*` | Index path `/guides` → `/guide`; zero-post fix |
| `src/routes/(marketing)/guide/[slug]/+page.*` | `references/routes/guide/[slug]/+page.*` | Author link + origin constants for blog; ads omitted |
| `src/lib/blog-utils.ts` | `references/blog-utils.ts` | Exact copy |
| `src/lib/seo.ts` (`articleJsonLd`, `breadcrumbJsonLd`, `collectionPageJsonLd`) | `references/guide-seo.ts` | Parametrized index path + app origin |
| `src/lib/components/Seo.svelte` | `references/Seo.svelte` | Optional `siteOrigin` prop |
| `PostCard`, `GuideToc`, `PageHero`, `CtaBand`, `Toasts` | same names under `references/` | Portable Svelte 5; no `#lib` aliases or Tailwind dependency |
| `src/lib/actions/reveal.ts` | `references/reveal.ts` | No skeleton `boot:done` dependency |
| `src/lib/workspace/toasts.svelte.ts` | `references/toasts.svelte.ts` | Only success/info kinds |
| `layout.css` guide sections | `guide-list.css`, `guide-detail.css`, `prose.css` | Prose adds blog-grade completion rules |

Upstream ad slots (`AdSlot` top/bottom in detail, bottom overlay on list) are intentionally
omitted from the blog references; add them only if the blog sells ads and a consent setup
exists.

## 9. `Seo.svelte` canonical origin setup (SvelteKit example)

`src/routes/+layout.server.ts`:

```ts
export const load = async ({ url }) => ({
	siteUrl: process.env.PUBLIC_SITE_URL?.replace(/\/+$/, '') || ''
});
```

Or pass `siteOrigin={SITE_ORIGIN}` to `<Seo>` if the blog only ever serves one origin. Never
let a preview domain leak into canonical URLs in production.
