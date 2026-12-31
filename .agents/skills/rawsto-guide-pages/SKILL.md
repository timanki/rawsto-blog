---
name: rawsto-guide-pages
description: Rawsto guide/blog pages for blog.rawsto.co - the /guide listing (hero, instant search, post cards, empty states, CTA) and /guide/{slug} article page (split hero, sticky aside, author/meta/share, TOC with scrollspy, prose typography, related guides, SEO/JSON-LD). Use when building or reviewing the guide index or detail pages.
---

# Rawsto Guide Pages (`/guide` and `/guide/{slug}`)

This skill carries the complete implementation contract for the blog's two public content
pages. Source snapshot: rawsto.co `(marketing)/guides`, `(marketing)/guide/[slug]`, `PostCard`,
`GuideToc`, `PageHero`, `CtaBand`, `Seo`, `blog-utils.ts`, `seo.ts`, and guide CSS in
`src/routes/layout.css` (29 Dec 2026).

**Route contract for this handover:** the blog uses **`/guide`** as the guide index and
**`/guide/{slug}`** as the detail page. Upstream rawsto.co uses `/guides` + `/guide/{slug}`;
the index path is a single constant (`GUIDE_INDEX_PATH` in `site.ts`). Everything - links,
breadcrumbs, canonical, JSON-LD, sitemap, related "All guides" - must use that one constant.
If `/guides` must also resolve, 301-redirect it to `/guide`; never duplicate content.

Load `rawsto-design-system` first (`tokens.css` and `BrandMark`/`BrandDefs`). Header and footer
are separate skills; guide pages sit between them inside `<main id="main">`.

## Files in this skill

| File | Purpose |
| --- | --- |
| [references/data-contract.md](references/data-contract.md) | **Read before coding.** Routes, DB fields, formatting, load algorithms, TOC, related, SEO/JSON-LD, CMS HTML rules, upstream→blog map |
| [references/guide-list.css](references/guide-list.css) | Page hero, CTA band, blog cards/posts, toolbar/search/empty, responsive |
| [references/guide-detail.css](references/guide-detail.css) | Guide hero, two-column layout, sticky aside, breadcrumb/author/meta/share, TOC, related cards, toasts, responsive |
| [references/prose.css](references/prose.css) | Article typography: upstream base + blog-grade completion (lists, links, blockquote, code, tables, figures, checklists, columns/collapsible) |
| [references/blog-utils.ts](references/blog-utils.ts) | Exact `slugify`, `stripHtml`, `buildToc`, `readMinutes`, `formatPostDate` |
| [references/guide-seo.ts](references/guide-seo.ts) | JSON-LD builders (`articleJsonLd`, `breadcrumbJsonLd`, `collectionPageJsonLd`, `organizationJsonLd`) with index path + app origin params |
| [references/site.ts](references/site.ts) | `APP_ORIGIN`, `SITE_ORIGIN`, `GUIDE_INDEX_PATH`, labels, `notesCtaCopy` |
| [references/types.ts](references/types.ts) | `BlogPost`, `BlogPostInput`, `BlogPostStatus` |
| [references/guide-relations.ts](references/guide-relations.ts) | Optional curated related slugs (unknown slugs are ignored by the loader) |
| [references/reveal.ts](references/reveal.ts) | Portable reveal action (no skeleton dependency; reduced-motion/no-IO fallback) |
| [references/toasts.svelte.ts](references/toasts.svelte.ts) + [references/Toasts.svelte](references/Toasts.svelte) | Share feedback toasts (mount `<Toasts />` once in the root layout) |
| [references/Icon.svelte](references/Icon.svelte), [BrandMark.svelte](references/BrandMark.svelte), [Tip.svelte](references/Tip.svelte), [tipPosition.ts](references/tipPosition.ts) | Local shared components (self-contained Phosphor subset) |
| [references/PageHero.svelte](references/PageHero.svelte), [PostCard.svelte](references/PostCard.svelte), [CtaBand.svelte](references/CtaBand.svelte), [GuideToc.svelte](references/GuideToc.svelte), [Seo.svelte](references/Seo.svelte) | Page components (Svelte 5 runes) |
| [references/routes/guide/...](references/routes/guide/+page.svelte) | Working route examples for the listing + detail (`+page.server.ts`, `+page.svelte`) |

The route examples import `#lib/blog/...` and `#lib/server/blog.js`, matching rawsto's
`package.json` `imports` alias (`"#lib/*": "./src/lib/*"`). Copy references to `src/lib/blog/`
and routes to `src/routes/guide/`; if the blog app uses another alias (`$lib`, `@/`), rename
imports there. The components themselves only use relative imports. If the blog uses another
framework, port the markup + CSS + data contract 1:1.

## Page 1 - Guide index (`/guide`)

Top-to-bottom composition inside the shared layout:

1. **`<Seo>`**
   - `title`: `Rawsto Guides: Take, Organize, and Share Notes`
   - `description`: `Practical guides for using Rawsto: capture notes fast, organize them, share links, protect notes, and get more from the editor.`
   - `jsonLd`: `(origin) => collectionPageJsonLd(origin, posts, { guideIndexPath: GUIDE_INDEX_PATH })`
2. **`<PageHero title="Rawsto Guides" sub="Practical ways to take, organize, and share notes." />`**
   - `.page-hero`: padding `92px 0 64px` (≤560: `72px 0 48px`), bottom border, blurred
     violet/orange glow bar (`::after`, 150px tall at bottom -70px, blur 46px, opacity
     `--glow-opacity`). `h1` max 18ch, `clamp(2.2rem, 4.6vw, 3.3rem)`; lead margin-top 14px.
3. **`<section class="section wrap">`**
   - **Toolbar** `.guides-toolbar`: flex wrap, space-between, gap 16, margin-bottom 24.
     - Count `<p class="guides-count" aria-live="polite">{N} guide(s)</p>` - 0 uses `guides`,
       1 uses `guide`. Colour `--faint`, 0.78rem.
     - Search `.guides-search` (340px max, full width ≤560): magnifying-glass icon, sr-only
       label `Search guides`, input placeholder `Search guides`, `autocomplete="off"`,
       `spellcheck="false"`, clear `<button class="guides-search-clear" aria-label="Clear search">`
       with x icon only when query non-empty.
     - Filter: trim + lowercase query; keep posts where `[title, body, author].join(' ')`
       includes the needle. Synchronous, no debounce, count updates live.
   - **Card grid** `.blog-cards.reveal` with `use:reveal`: 3 columns, gap 20 (2 cols ≤1024,
     1 col ≤720). Each `<PostCard>` is a `<article class="post reveal">` with optional
     cover (`post.img`): `.media` 16:10 well, shimmer until load/error, cover
     `640×420` lazy/async with alt; meta row `{date}` + `{read}` (`0.74rem`, `--faint`,
     tabular nums); `h3` 1.02rem/1.35 with title link `/guide/{slug}`; excerpt 0.84rem/1.55.
     Hover: border strong + translateY(-2px); image is `grayscale(1) contrast(1.05)` and
     zooms to 1.03 over 0.6s. Only the title is linked (not the whole card).
   - **Empty states**
     - Query has no matches: `.guides-empty` dashed card, magnifying-glass icon, h2
       `No guides found`, `Nothing matches “{query}”. Try a different keyword.`, ghost small
       button `Clear search` (resets query).
     - No published posts at all (blog-grade fix): h2 `No guides yet`, `New guides are on the
       way. Check back soon.`, no button.
4. **`<CtaBand />`** (outside `.section.wrap`; it renders its own `.cta-band.wrap`):
   - `.cta-band` block padding 96; `.cta-card` radius 18, border strong, text-center, padding
     `clamp(52px, 8vw, 84px) 24px`, ambient violet/orange radial glows over `--bg-soft`,
     subtle inset highlight, star field `.cta-stars` at `--star-opacity`.
   - Inner flex column centered gap 18: BrandMark 34px, h2 `Your next note is one click away.`,
     paragraph `No sign-up. No download. No cost. Just a clean notepad that is ready when you
     are.`, primary button `Start writing` + arrow-right → `https://rawsto.co/n`
     (`aria-label="Open the notepad and start writing"`; if a session user is passed, copy
     becomes `Open your notes` / `Open your notes workspace`). Button padding 12×18, `.btn`.
   - The whole card has `.reveal use:reveal`.

## Page 2 - Guide detail (`/guide/{slug}`)

Server load (see `references/routes/guide/[slug]/+page.server.ts` and data-contract §5):

```ts
const [post, posts] = await Promise.all([getPublishedPost(params.slug), listPublishedPosts()]);
if (!post) error(404, 'Post not found');
const article = buildToc(post.html);
// related = curated guideRelations hits (existing only) + other posts newest-first,
// deduped, current post removed, sliced to 3.
return { post, articleHtml: article.html, toc: article.toc, related };
```

Composition:

1. **`<Seo>`** - `title={post.title}` (no brand suffix upstream), `description={post.body}`,
   `image={post.img || '/og.png'}`, `imageAlt={post.alt}`, `imageWidth={post.img ? 1280 : null}`,
   `imageHeight={post.img ? 800 : null}`, `type="article"`,
   `publishedTime` ISO or null, `modifiedTime` ISO, JSON-LD `[articleJsonLd, breadcrumbJsonLd]`
   with `Home → /`, `Guides → GUIDE_INDEX_PATH`, `{post.title} → /guide/{slug}` and
   `{ guideIndexPath: GUIDE_INDEX_PATH, appOrigin: APP_ORIGIN }`.
2. **Hero `.guide-hero`**:
   - `.wrap.guide-hero-inner` (`class:no-media={!post.img}`): grid `minmax(0, 1.15fr)
     minmax(280px, .85fr)`, align center, gap `clamp(28px, 5vw, 64px)`; no-media single column
     `minmax(0, 860px)`.
   - Background `--bg-soft`, bottom border, violet top-left + orange bottom-right radial glows
     (`::before`, opacity `--glow-opacity`), padding `72px 0 58px`.
   - Copy: `.guide-badge` (`article` icon + `Guide`, 0.7rem/700 uppercase, accent on
     `--accent-soft`, pill), `h1` max 16ch, `clamp(2.2rem, 5vw, 4.1rem)`, line-height 1.02,
     letter-spacing -0.04em, margin 16px 0 14px; optional `.guide-hero-lead` 1.02rem/1.7 max
     62ch.
   - Media: 4:3 frame, radius 18, border strong, `--surface` bg, shadow
     `0 24px 70px rgba(0,0,0,.26)`; cover `1280×800`, `loading="eager"`,
     `fetchpriority="high"`, `decoding="async"`, `object-fit: cover`. ≤900px: single column,
     media `min(100%, 640px)`, aspect 16:10. ≤560px: h1 `clamp(2rem, 10vw, 2.7rem)`, hero
     padding 52/42.
3. **Body `.wrap.guide-layout`**:
   - Grid `240px minmax(0, 760px)`, justify-content center, align-items start, gap
     `clamp(32px, 6vw, 72px)`, padding `56px [wrap pad] 96px`. ≤1024: `220px minmax(0, 1fr)`,
     gap 36. ≤900: single column, gap 28, padding `36px ... 72px`.
   - **Aside `.guide-aside`** (`aria-label="Guide details"`), sticky `top: 96px`, flex column
     gap 20px, max-height `calc(100vh - 120px)` + `overflow-y: auto; scrollbar-width: thin`
     at ≥901px:
     - Breadcrumb `.guide-breadcrumb` (`nav aria-label="Breadcrumb"`): `Home` → `/`, `/`,
       `Guides` → `GUIDE_INDEX_PATH`, `/`, current title (`aria-current="page"`, single-line
       ellipsis). 0.72rem, faint, links muted → text on hover.
     - Author `.guide-author` → `https://rawsto.co/about` (`aria-label="About the Rawsto
       team"`): 38px circle avatar (`--surface`, border) with 22px BrandMark; name
       `{post.author || 'Rawsto Team'}` (0.86rem strong) + `Rawsto Guides` (0.72rem faint);
       name turns accent on hover.
     - Meta `.guide-meta-list` (0.78rem muted, gap 8): date with `calendar-dots`; if
       `!post.publishedAt || post.updatedAt - post.publishedAt > 86_400_000`, `Updated
       {formatPostDate(updatedAt)}` with `clock`; read time with `clock`.
     - Divider `.guide-aside-divider` (1px `--border`).
     - Share `.guide-share`: label `Share` + two 28px `.mini-btn.tool` buttons - `Copy link`
       (link icon; always) and native share (share-network icon; only after mount when
       `'share' in navigator`). Both have `aria-label` and `<Tip>` (`Copy link`, `Share
       guide`). Copy writes `origin + pathname`; success toast `Link copied` / `The guide link
       is ready to share.`; failure toast `Could not copy` / `Copy the URL from your address
       bar instead.`. `navigator.share({ title, url })` cancellation is silent.
     - Divider + **TOC** when `toc.length > 0`: desktop `<span class="guide-aside-label
       guide-toc-label">On this page</span>` + always-open `<details class="guide-toc"
       open>` (summary hidden). Mobile: label hidden, `<details>` summary shows `On this page`
       + count pill, closed by default; `onMount` syncs `open` to `min-width: 901px` and
       listens for breakpoint changes.
       - List items from `toc`: h2 normal, h3 `level-3` indented 12px; left border rail on
         the `<ol>`; active item accent/600 + 2px bar (`left: -13px`), `aria-current="location"`.
       - Scrollspy `IntersectionObserver` with `rootMargin: '-96px 0px -68% 0px'`; among
         intersecting entries pick the top-most.
       - Click: passive if ctrl/meta/shift/alt; otherwise preventDefault, scrollIntoView
         (`smooth`, or `auto` for reduced motion), `history.replaceState` hash, set active,
         close `<details>` below 901px.
       - Keep `scroll-padding-block-start: 84px` on `html` and `scroll-margin-top: 100px` on
         guide headings. Chromium adds both, so a jumped heading lands ~184px below the
         viewport top (comfortably clear of the 68px header). For a tighter jump, drop the
         heading `scroll-margin-top` or lower the global scroll padding, never below the
         header height.
     - ≤900px: aside becomes static card (`--surface`, border, radius 16, padding 18, grid 2
       columns, gap 16/20); breadcrumb + TOC span both columns; dividers hidden; ≤560px
       single column.
   - **Article `.guide-article`** (`min-width: 0`): `<div class="prose article-prose
     guide-prose">{@html articleHtml}</div>`. Typography from `prose.css`:
     - `.prose`: flex column gap 16, max-width 72ch; `.guide-prose` removes max-width, h2
       1.55rem margin-top 20, h3 1.15rem margin-top 16, h2/h3 scroll-margin-top 100px; body
       p 0.95rem/1.72 muted.
     - Blog-grade completion: `ol` decimal with markers (upstream had none!), links accent +
       underline, strong text colour 700, nested lists, blockquote with 2px accent rail and
       display font, inline code/kbd, code blocks (`--surface-2`, 18×20 padding, radius 16),
       images/figures with 16px radius + captions, `.table-scroll` tables, `figure.note-image`
       alignment/size, `ul.checklist` boxes/checks, `.note-columns` / `.note-collapsible`
       blocks. Do not skip `prose.css`; guide pages look broken without it.
4. **Related `.section.wrap.guide-related`** (`aria-labelledby="related-guides"`, only if
   `related.length > 0`): top padding 0; head flex wrap space-between align end gap 18,
   margin-bottom 22: eyebrow `Keep reading`, `h2#related-guides` `More guides from Rawsto`
   (`clamp(1.5rem, 3vw, 2rem)`); `.link-arrow` `All guides` → `GUIDE_INDEX_PATH` with arrow
   icon. Grid 3 columns gap 14 (1 column ≤900); each `<a class="guide-related-card"
   href="/guide/{slug}">` with meta `{date} · {read}`, strong title 0.98rem/1.35, excerpt
   0.82rem/1.55; padding 20, radius 16, surface, border; hover border strong + translateY(-2).
   No CTA band after related; footer follows.

## Responsive summary

| Width | Listing | Detail |
| --- | --- | --- |
| `> 1024px` | 3 cards / row; search 340px | aside 240px + 760px article, sticky aside, open TOC |
| `≤ 1024px` | 2 cards / row | aside 220px + fluid article, gap 36 |
| `≤ 900px` | cards unchanged (2 cols); section padding 76 | single column; hero stacks, media 16:10 max 640; aside card 2 cols; TOC in closed `<details>`; related 1 col |
| `≤ 720px` | 1 card / row | prose columns stack |
| `≤ 560px` | page hero 72/48; search full width | hero 52/42 + smaller h1; aside 1 col; toasts inset 12px |
| `320px` | no horizontal scroll, text wraps | long titles/code/tables scroll inside containers, no page overflow |

## Exact copy / punctuation

- Hero list: `Rawsto Guides` / `Practical ways to take, organize, and share notes.`
- Badge: `Guide`; aside author subtitle: `Rawsto Guides`; fallback author: `Rawsto Team`.
- Share labels: `Share`, tooltips `Copy link` / `Share guide`, toasts `Link copied`,
  `The guide link is ready to share.`, `Could not copy`, `Copy the URL from your address bar instead.`
- Empty states: `No guides found`, `Nothing matches “{query}”. Try a different keyword.`,
  `Clear search`; zero posts: `No guides yet`, `New guides are on the way. Check back soon.`
- Related: `Keep reading`, `More guides from Rawsto`, `All guides`.
- CTA: `Your next note is one click away.`, `No sign-up. No download. No cost. Just a clean
  notepad that is ready when you are.`, `Start writing` (signed in: `Open your notes`).
- Meta: `min read` suffix (`{n} min read`), `Updated {Mon D, YYYY}`, `Home`, `Guides`,
  `On this page`.

## Known upstream gaps fixed in these references (do not copy the bugs)

1. **Ordered lists lost markers** and **article links had no styling** in upstream
   `layout.css`; `prose.css` adds `<ol>`, link underline/colour, strong text colour, blockquote,
   code, tables, figures, checklists and editor block styles.
2. **Zero-post listing** showed `Nothing matches “”. Try a different keyword.`; the reference
   route branches to `No guides yet`.
3. **Guide index route name**: upstream `/guides`; blog contract is `/guide`. Keep one
   canonical path and redirect the other if needed.
4. **Cross-domain links**: upstream assumes one origin; blog references prefix main-app links
   with `https://rawsto.co` (author `/about`, CTA `/n`, breadcrumb Home stays on the blog).
5. **Canonical origin**: hardcoding request origin can leak preview hosts; use `siteOrigin`
   / `PUBLIC_SITE_URL` (`https://blog.rawsto.co`).
6. Upstream ad slots (top/bottom inline ads, overlay on listing) are omitted; add only with
   a real consent setup.

## Verification checklist

- [ ] `/guide` renders hero, count `N guides`, search, 3/2/1-column cards, CTA band, footer.
- [ ] Typing in search filters cards + count immediately; clear button resets; no-match state
      shows the query and `Clear search`; empty DB shows `No guides yet` (never `“”`).
- [ ] `/guide/{known-slug}` renders hero (cover or `.no-media`), aside, article and 3 related
      cards (or fewer); `/guide/unknown` and drafts return HTTP 404.
- [ ] TOC lists only h2/h3, IDs match heading anchors, active state follows scroll, clicking
      scrolls with heading visible below sticky header, updates hash, mobile collapses the
      list after a jump; works with keyboard and reduced motion.
- [ ] Copy link writes `origin + pathname`, shows toast; native share button only appears when
      `navigator.share` exists (not in SSR HTML); tooltips clamp inside viewport.
- [ ] Canonical, OG/Twitter tags, `article:published_time` / `modified_time`, Article +
      BreadcrumbList + CollectionPage JSON-LD all present with `https://blog.rawsto.co` URLs
      and no `/guides` leaks; JSON-LD has no raw `<`.
- [ ] Article prose: ordered and unordered lists show markers, links are visibly links, long
      code/tables scroll inside the article without page overflow, images/captions align.
- [ ] Checked in dark + light at 1440, 1024, 900, 720, 560, 390, 320px; no horizontal scroll;
      reveal animations never leave off-screen cards permanently invisible (and no-JS shows
      all content because `.reveal` hiding is gated on `.js`).
- [ ] Final pages match rawsto.co voice: no placeholder lorem, no generic template blocks,
      English UI copy, Bricolage headings + Geist body.
