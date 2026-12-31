---
name: rawsto-blog-handover
description: Entry point for handing over rawsto.co design and public pages to another agent building blog.rawsto.co. Routes the agent through the Rawsto design system, header, footer, /guide listing and /guide/{slug} detail skills, cross-domain URL rules, known upstream gaps, and the final QA checklist.
---

# Rawsto Blog Handover (blog.rawsto.co)

Start here when building **blog.rawsto.co**. This pack transfers the visual language and
public-facing patterns of **rawsto.co** (main product) to the blog subdomain, which is built
as its own app. All UI copy is **English**; use the exact strings from the skills.

Snapshot date: **29 December 2026**. The skills are self-contained: component sources, plain
CSS and data contracts are copied into each skill's `references/` folder, so the receiving
agent does not need access to the rawsto.co repository.

## Read these skills in order

| Order | Skill | Load it for |
| --- | --- | --- |
| 1 | [`rawsto-design-system`](../rawsto-design-system/SKILL.md) | Tokens, fonts, dark/light theme, boot script, brand mark, buttons, tooltips, responsive + motion rules. Copy `tokens.css`, `font-imports.css`, `BrandMark`, `BrandDefs`, `theme-boot.js`. |
| 2 | [`rawsto-header`](../rawsto-header/SKILL.md) | Sticky header: brand, four links, theme toggle, Sign In, session-aware CTA, blog URL mapping, responsive rules. |
| 3 | [`rawsto-footer`](../rawsto-footer/SKILL.md) | Four-column footer, 28 tool links, noise texture, gradient wordmark, Privacy choices, blog URL mapping. |
| 4 | [`rawsto-guide-pages`](../rawsto-guide-pages/SKILL.md) | `/guide` listing (hero, instant search, cards, empty states, CTA) and `/guide/{slug}` article (split hero, sticky aside, TOC scrollspy, prose, related, SEO/JSON-LD). |

Repository root for this pack: `.agents/skills/rawsto-*/`. Copy the whole set to the blog repo's
`.agents/skills/` (or hand over the folder) so the relative links resolve.

## Scope

**In scope**

- Shared public chrome: header and footer on blog.rawsto.co.
- Guide index at `/guide` and detail at `/guide/{slug}`.
- Design-system primitives needed by those pages (tokens, typography, colors, brand mark,
  buttons, tooltips, reveal, prose typography).
- SEO metadata + JSON-LD for the guide pages, cross-domain linking to rawsto.co.

**Out of scope (not designed or specified here)**

- The blog landing page at `/` (hero/featured posts etc.) - use the same tokens/header/footer
  if product asks for one, or redirect `/` to `/guide`.
- CMS/admin authoring UI, database migrations, hosting/CDN, newsletter, comments, analytics,
  i18n, pagination, tags/categories, search backend, ads.
- The rawsto.co workspace, pricing, tools and auth internals.

If a requirement is not covered, build it from `rawsto-design-system` primitives and keep
copy in Rawsto's voice; do not import a generic template look.

## URL and link contract

Two origins exist; mixing them causes 404s and broken canonicals.

| Origin | Owns |
| --- | --- |
| `https://blog.rawsto.co` | `/`, `/guide`, `/guide/{slug}`, blog assets (`/og.png`, covers) |
| `https://rawsto.co` | `/features`, `/pricing`, `/guides` (product guides), `/contact`, `/about`, `/releases`, `/tools`, `/tools/{slug}`, `/terms`, `/privacy`, `/cookies`, `/signin`, `/n`, `/account`, `/admin` |

Rules:

- Keep blog-internal links relative: `/guide`, `/guide/{slug}`, `/`.
- Prefix every main-app path with `https://rawsto.co`; never emit `/features`, `/pricing`,
  `/contact`, `/signin`, `/n` or `/tools/...` as root-relative on the blog.
- Never link from the blog to `https://blog.rawsto.co` with `target="_blank"` (self-link).
- Make `appOrigin` a single config value; the components already accept it.

### Route contract

- **Blog:** `/guide` is the guide index; `/guide/{slug}` is the detail page. This follows the
  handover brief.
- **Rawsto.co parity:** upstream uses `/guides` for the index and `/guide/{slug}` for detail.
  The index path lives in one constant (`GUIDE_INDEX_PATH = '/guide'` in
  `rawsto-guide-pages/references/site.ts`). If the blog must also answer `/guides`, add a
  301 redirect to `/guide` and never duplicate content or split canonicals.
- Drafts and unknown slugs return **404**. Sitemap contains only published posts.

## Decisions already made by this pack (adjust only with product sign-off)

1. **Header (standalone blog, guest header):** Brand → `/`; nav = Features
   (`https://rawsto.co/features`), Pricing (`https://rawsto.co/pricing`), Guides (`/guide`),
   Contact (`https://rawsto.co/contact`); Sign In → `https://rawsto.co/signin`; CTA
   `Start writing` → `https://rawsto.co/n`. If the blog shares the main app session, port the
   upstream `Nav.upstream.svelte` + `UserMenu` behaviour instead and pass `user` to `CtaBand`
   so copy changes to `Open your notes` / `My notes`.
2. **Footer:** Product = Features, Pricing, Guides (`/guide`), Blog (`/`, internal), About,
   Releases; Support/Legal/Tools resolve against `https://rawsto.co`; all 28 tools stay in the
   footer. `Privacy choices` appears only when a consent manager is configured.
3. **No mobile hamburger:** matching rawsto.co, header links hide at `≤900px`; Sign In hides
   at `≤560px`; CTA shortens to `Start` at `≤380px`. Footer links remain available everywhere.
4. **Route naming:** blog guide index `/guide`; detail `/guide/{slug}`; main app guides stay
   at `https://rawsto.co/guides`.
5. **No ads:** upstream ad slots are omitted from the blog references.
6. **Prose fixes:** `prose.css` intentionally completes upstream article styling (ordered
   lists, links, strong, quotes, code, tables, figures, checklists). Keep these fixes.
7. **Empty blog:** listing shows `No guides yet` / `New guides are on the way. Check back
   soon.` instead of upstream's broken `Nothing matches “”.`.
8. **Canonical origin:** production canonical/OG/JSON-LD must use `https://blog.rawsto.co`
   (`siteOrigin` / `PUBLIC_SITE_URL`), never a preview host.

## Recommended build sequence

1. **Foundation**
   - Copy fonts (Fontsource packages or self-hosted files) and `font-imports.css`.
   - Load `tokens.css` (then Tailwind mapping only if you use Tailwind; keep
     `@import 'tailwindcss' source(none); @source '..';` so skills/docs don't pollute CSS).
   - `app.html`: `<html lang="en" data-theme="dark">`, inline `theme-boot.js` in `<head>`.
   - Root layout: `<BrandDefs />`, skip link, header, `<main id="main">`, footer, `<Toasts />`.
2. **Header** from `rawsto-header/references/BlogHeader.svelte` + `header.css` (or port the
   markup). Verify theme toggle, tooltip, 900/560/380px behavior.
3. **Footer** from `rawsto-footer/references/BlogFooter.svelte` + `footer.css`. Verify all
   links, 28 tools, wordmark, responsive columns.
4. **Data layer** implementing `rawsto-guide-pages/references/data-contract.md`:
   `listPublishedPosts`, `getPublishedPost`, `buildToc`, date/read-time formatting. Drafts
   excluded, published sorted `publishedAt DESC`.
5. **Routes** `/guide` and `/guide/[slug]` using the reference route files and components
   (`PageHero`, `PostCard`, `CtaBand`, `GuideToc`, `Seo`, `Toasts`). Load CSS in order:
   `font-imports.css` → `tokens.css` → `header.css` → `footer.css` → `guide-list.css` →
   `guide-detail.css` → `prose.css`.
6. **SEO** via `Seo.svelte` + `guide-seo.ts`, set `PUBLIC_SITE_URL=https://blog.rawsto.co`,
   add sitemap + robots entries for the canonical index and published posts.
7. **QA** using the checklist below in both themes at all breakpoints.

## Image and asset checklist

- `BrandMark` + `BrandDefs` rendered once; gradient IDs `rw-g1`, `rw-g2` present.
- `/logo.png` (512×512) used by Organization JSON-LD; `/og.png` (1200×630) default social
  image; favicon; `Caveat` optional unless small-note handwriting is used.
- Cover images 1280×800 (16:10), referenced with absolute URLs or root-relative blog assets.
  Cards use `width=640 height=420` attributes + lazy loading; detail hero uses 1280×800 eager
  + high fetch priority.
- No hotlinks to rawsto.co UI screenshots unless intentionally reused as content.

## Final QA checklist

**Visual / theme**

- [ ] First visit is dark (`data-theme="dark"`); toggling to light persists across reload with
      no flash; both themes look intentional (borders, glows, wordmark, code, tables).
- [ ] Bricolage Grotesque headings + Geist Sans body load; no Inter/system fallback.
- [ ] Brand mark colors and footer gradient wordmark match; no emoji/letter substitute.
- [ ] Layout matches rawsto.co proportions: wrap 1360, 68px header, 96px section rhythm,
      16-18px radii, 1px borders, restrained glows.

**Header / footer**

- [ ] Header links map correctly (main app absolute, `/guide` relative); Sign In and CTA
      target `rawsto.co`; no main-app relative links.
- [ ] Theme tooltip appears on hover and keyboard focus; sun/moon icon swaps.
- [ ] At ≤900 links hidden; ≤560 Sign In hidden; ≤380 CTA says `Start` (aria-label remains
      "Open the notepad and start writing"); 68px height holds at 320px.
- [ ] Footer columns, labels, order, 28 tools, "Made with ♥ in the browser", `© 2026 Rawsto`;
      Blog item internal; `Privacy choices` only with consent configured.
- [ ] Footer 4→2 columns at 1024, tools 2→1 at 560, wordmark scales, no overflow at 320px.

**Guide pages**

- [ ] `/guide`: hero copy, count (singular/plural), live search, clear button, no-match state
      with curly quotes, zero-post state `No guides yet`, 3/2/1 card grid, CTA band.
- [ ] Post cards: images grayscale + shimmer → loaded, hover lift, title links `/guide/{slug}`,
      missing cover hides media block.
- [ ] `/guide/{slug}`: draft/unknown slugs 404; cover hero or single-column `.no-media`; aside
      breadcrumb/author/meta/share/TOC; no horizontal page scroll at 320px.
- [ ] TOC: only h2/h3, unique IDs, active state updates on scroll, click scrolls heading below
      sticky header, hash updates, mobile `<details>` closes after jump, reduced motion jumps
      instantly.
- [ ] Copy link works on localhost/https with toast; native Share appears only when supported;
      tooltips have matching `aria-label`s.
- [ ] Article prose: ordered + unordered lists show markers; links visibly styled; headings
      spaced; blockquotes, code blocks, tables/captions, images/figures, checklists render
      cleanly; long code/table scrolls inside article only.
- [ ] Related shows curated hits first, fills to 3 newest others, omit section if none.
- [ ] Scroll reveal never leaves content permanently hidden (cards/CTA visible after scrolling,
      reduced motion shows instantly, no-JS content visible).

**SEO / a11y / robustness**

- [ ] Canonical/OG/Twitter URLs use `https://blog.rawsto.co`; article meta times correct.
- [ ] `CollectionPage`, `Article`, `BreadcrumbList` JSON-LD valid, use `/guide` index path and
      `https://rawsto.co` organization/author URLs; JSON-LD escapes `<`; no `/guides` leaks.
- [ ] Sitemap lists canonical index + published detail URLs with `lastmod`; no drafts.
- [ ] Article HTML sanitized; main-app paths inside article HTML absolutized; tables wrapped;
      images have alt text; external links safe.
- [ ] Keyboard order works (skip link → header → content → footer), focus ring visible, live
      count announces, landmarks/headings logical, decorative SVGs aria-hidden.

## When you finish

Report: routes implemented, files changed, `PUBLIC_SITE_URL`/origin config, how auth/CTA copy
is wired, deviations from this pack, and verification results at 1440/1024/900/720/560/390/320px
in both themes. If something in the pack was ambiguous, state the decision you made instead of
silently diverging.
