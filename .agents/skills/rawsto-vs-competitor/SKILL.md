---
name: rawsto-vs-competitor
description: Rawsto comparison articles for blog.rawsto.co (category Comparisons) - high-intent "Rawsto vs {competitor}" structure modeled on a proven A vs B review, vector comparison hero covers in the Rawsto color system, strict no-outbound-link policy (only rawsto.co + published internal blog links), tables, verdicts, localization to en/es/hi/zh/id, and the CMS publishing workflow.
---

# Rawsto vs Competitor (blog.rawsto.co)

Use this skill whenever you write, review, localize or publish a comparison article on
**blog.rawsto.co** under the **Comparisons** category: `Rawsto vs Evernote`,
`Rawsto vs iLoveNote`, `Rawsto vs Hyper Notepad`, `Rawsto vs Memo Notepad`, or any future
competitor.

It combines:
1. the article architecture analyzed from a high-intent A vs B reference article
   (`ilovenote.net/tool/blog/ilovenote-vs-languagetool`, analyzed 29 Dec 2026),
2. the Rawsto design system / color tokens and the blog's post-detail prose rules,
3. verified Rawsto product facts (see `references/rawsto-facts.md`),
4. a strict link policy: **no outbound links to any other website; backlinks only to
   `https://rawsto.co` and to published posts on this blog**.

## Non-negotiables

1. **English source article** (then translated — see Localization). UI and prose follow Rawsto
   voice: plain words, short paragraphs, no hype, no emoji.
2. **No outbound links to competitors or any third-party site.** Competitor names are plain text
   only — never `<a href>` to a competitor, never a competitor logo, screenshot, favicon or
   brand-colored illustration in the hero or body. No URLs of other sites in visible text either.
3. **Only allowed link targets in article HTML:**
   - `https://rawsto.co/...` (absolute): `/`, `/features`, `/pricing`, `/about`, `/releases`,
     `/tools`, `/tools/{slug}`, `/guides`, `/guide/{slug}`, `/n`.
   - Internal blog post links **root-relative** `/{slug}` — only for posts that are already
     published in that locale (the renderer rewrites them to `/{lang}/{slug}` on non-English
     pages). The blog home is the posts index; post details live at `/{slug}`. Never write
     root-relative `/guide/...` for rawsto.co guides — those must be absolute
     `https://rawsto.co/guide/{slug}` (product guides live on rawsto.co, not on the blog).
   - Same-page anchors `#...` (not needed in practice; TOC is automatic).
4. **No fabricated tests, screenshots, metrics or quotes.** Only claim a hands-on result if it
   was actually performed and recorded. Otherwise write a feature/experience comparison and say
   so. Competitor facts must be current, verifiable and dated (“as of December 2026”).

   Rawsto vs Evernote (Dec 2026) facts used: Evernote Free = 50 notes, 1 notebook, 20 tags, 1
   connected device, 1 GB storage; Starter $14.99/mo or $99/yr; Advanced $24.99/mo or
   $249.99/yr; public note links via Restricted / Anyone with link can view / edit (no
   password/expiry/QR options documented); AI features enabled by default and individually
   disableable. Re-verify before reusing any Evernote number in a later update. The other three
   snapshots live under “Competitor fact snapshots” below.
5. **Fair verdict.** Rawsto should win the final verdict (it is our blog), but name where the
   competitor is genuinely stronger and who should pick it. No strawmen, no copying competitor
   marketing copy.
6. **Category:** post belongs to **Comparisons** (`post_categories`); `relation_key` and slug
   are `rawsto-vs-{competitor}` (lowercase, hyphenated). Slug is the same across locales; title,
   excerpt, body, meta and alt text are localized.
7. **Length & shape:** 1,800–2,700 English words including table copy (roughly 1,600–2,400
   words of prose; CJK locales are measured in characters, not spaces). H2/H3 headings only in
   the TOC (H4 allowed inside a section for sub-points; never skip levels). Tables use the
   blog's `.table-scroll` wrapper. No manual TOC, no related-posts block, no CTA band HTML
   (blog renders those).

## Competitor fact snapshots (checked December 2026)

Re-verify live sources before reusing any number or feature claim in a later update.

- **iLoveNote** (`ilovenote.net`, formerly Editpad): browser notepad + AI writing toolkit.
  Free $0 = 10,000 AI credits/month, basic notepad, Help me write, basic grammar and
  plagiarism checks (500 words/submission on its plans page), ads and captcha, no history.
  Basic $8/mo or $79/yr (150,000 credits/mo or 1,800,000/yr); Starter $13/mo or $129/yr
  (300,000/mo or 3,600,000/yr); Pro $25/mo or $249/yr (750,000/mo or 9,000,000/yr). Paid adds
  AI writing assistance, advanced grammar, advanced plagiarism (5K/10K/15K words), multi-image
  processing, AI humanizer, notepad history, no ads/captcha, 3x faster, 24/7 support. Notepad:
  mostly plain-text editor with basic formatting, TXT/DOC/DOCX/PDF upload, TXT/PDF/DOCX
  download, word/char counts, sidebar notes + search; Share Document gives copy link +
  Facebook/X/Gmail shortcuts (no documented password, expiry, edit-link or QR controls);
  cloud notes behind sign-in; iOS/Android/Windows/macOS apps; separate API plans exist.
- **Hyper Notepad** (`hypernotepad.com`): free browser notepad, Rawsto's design reference.
  Free $0: unlimited notes synced on signed-in devices, rich text, lists, checklists, code
  blocks with syntax highlighting, read-only link sharing (free account required), passwords,
  auto-expiry (1 hour, 1 day, 7 days, 14 days, 1 month), Markdown/HTML export, download/print,
  installable web app; device notes stay in the browser. Premium $1.99/week, $3.99/month or
  $39.99/year (≈$3.33/mo, 7-day trial on yearly; Christmas 25% yearly offer $29.99 until
  January 4 at the time of writing) adds folders, version history (30 days), images, tables,
  live calculations + unit conversions, on-device grammar & spelling, PDF export, Word/EPUB
  export, document import (≤20 MB: Word, OpenDocument, EPUB, RTF, Markdown, HTML, LaTeX),
  colour themes + theme builder. Shared notes are read-only (no edit links), readers can
  change reading font/size and Make a Copy; Recently Deleted 30 days, conflict copies,
  command palette/slash menu, passkeys/2FA, offline with an account; no calendar/backlinks
  documented; blog says no ads on either plan.
- **Memo Notepad** (`memonotepad.github.io` — the free browser memo pad; not the older
  `memonotepad.com` app): free forever, no account, no ads, no paid tier. Plain-text editor
  (single textarea) saved only in browser localStorage; multiple memos with colour labels,
  pinning, instant search, word/char counts, keyboard shortcuts, responsive layout; copy,
  save .txt, save PDF, print, export/import all as JSON (single memo .txt too); no link
  sharing, no cloud sync, no rich formatting, no passwords; clearing browser data wipes
  memos; practical limit is localStorage (~5–10 MB per its site); small separate utilities
  (diary, list maker, password generator, focus timer, etc.).

## Reference anatomy (what to copy and what not to)

The reference article (~1,775 words, 3-column layout, sticky TOC, related list, ads) is built as:

1. Vector hero banner (two circular emblems + big “VS” + title + sparkles) → H1 → date/author.
2. Intro: reader problem → two contenders → “we will compare features, accuracy, integrations,
   versatility”.
3. **Overview** — 2-column table (A | B): origin and focus/positioning of each tool.
4. **Feature area 1** (e.g. grammar checkers): H3 A's tool, H3 B's tool, H4 hands-on test, H3
   feature comparison table (Features | A | B, 8–9 rows, ✓/❌), H3 verdict (winner + who the
   other suits).
5. **Feature area 2** repeats the same pattern.
6. **Integrations** (who connects to what), **Additional Tools** (A's wider toolkit, with links),
   **Best For** (audiences for each), **Final verdict** (“A vs B: Which is Better for You?” with
   reasons A wins + acknowledgement of B's strengths).
7. Related blogs (automatic on our blog).

**Copy:** the repeating head-to-head pattern, overview table, per-area verdict, final verdict with
caveat, plain-spoken comparison tone, scanning-friendly tables.
**Do not copy:** the light-blue 3-column marketing layout, ads, competitor logos/links,
screenshots of competitor UIs, fabricated “we detected 22 errors” style claims, or its visual
style. Our hero is dark editorial vector art per `references/hero-brief.md`; our layout is the
existing blog post detail page (split hero, sticky aside TOC, prose).

## Article blueprint

Use `references/article-template.html` as the starting HTML. Fill placeholders, repeat the
feature-area block 2–4 times depending on the competitor. Recommended sections for note-taking
comparisons:

| # | Section (H2) | Purpose / blocks |
| --- | --- | --- |
| 1 | Intro (no heading) | 2–3 short paragraphs: writing problem → the two options → what the comparison covers. 1 link max (`https://rawsto.co/n` or `/pricing`). |
| 2 | `Overview of Rawsto and {{Competitor}}` | 2-column table: what each product is and where it focuses. |
| 3 | `Rawsto vs {{Competitor}}: {{Area}}` (×2–4) | H3 Rawsto, H3 competitor, optional H4 “Hands-on check” only if actually tested, H3 `{{Area}} comparison: Rawsto vs {{Competitor}}` table, H3 `Verdict: {{Area}}`. |
| 4 | `Integrations and ecosystem` | Short prose/checklist; be honest about where competitor has more integrations. |
| 5 | `More tools in Rawsto` (or `Additional tools`) | Link the relevant free tools at `https://rawsto.co/tools/{slug}` and 2–3 guides at `https://rawsto.co/guide/{slug}`. |
| 6 | `Best for: Rawsto vs {{Competitor}}` | Two short lists or paragraphs; who should choose each. |
| 7 | `Rawsto vs {{Competitor}}: Which is better for you?` | **Conclusion block (last element):** wrap this section in `<div class="post-conclusion">` with `<span class="post-conclusion-tag">Conclusion</span>` before the H2 (localize the chip: `Conclusión` / `निष्कर्ष` / `结论` / `Kesimpulan`). Summary bullets for Rawsto, final recommendation, explicit caveat on when to pick the competitor. Optional 3–5 question FAQ (H3) goes before the conclusion block. |

Good feature areas depend on the competitor. For note apps: **capturing a note quickly**,
**sharing and access** (links, passwords, expiry), **editing and formatting**, **organizing**
(folders, search, tags, backlinks), **privacy and accounts**, **pricing and free plan**.
For AI writing suites (iLoveNote): **notepad and live sharing** vs **AI writing toolkit**,
**pricing & free limits**, **ease & speed**. For Hyper Notepad: **free plan & pricing**,
**sharing**, **premium toolkit**, **editing & organizing**. For Memo Notepad:
**simplicity vs link sharing**, **formatting**, **sync & backup**, **pricing**.

### Tables

- Always wrap: `<div class="table-scroll"><table>…</table></div>`.
- Header row in `<thead>`; 3 columns for feature tables (`Features | Rawsto | Competitor`) or 2
  columns for the overview. 6–10 rows max per table; cells short.
- Use words with symbols, no emoji: `✓ Yes`, `— No`, `Partial`, or concise text (`Up to 1,000
  notes`). Never use ✔️/❌ emoji or icon fonts.
- Numbers/prices include currency and billing period, plus a “checked December 2026” note in the
  surrounding paragraph where relevant.

### Verdict blocks

Each area ends with an H3 `Verdict: {{Area}}` (1 short paragraph, 2–3 sentences): who wins this
area, why, and the honest exception for the other tool. The final H2 verdict has a bullet list of
4–6 reasons Rawsto wins plus one short paragraph acknowledging competitor strengths and who
should choose it.

### Voice

- Rawsto voice: direct, calm, concrete. Short sentences, plain words, no “revolutionary”,
  “game-changing”, “seamless”, no exclamation marks. Second person (“you”).
- Every claim about Rawsto must be traceable to `references/rawsto-facts.md` (or the live local
  app `http://localhost:5173/`). Do not invent features, limits or prices.
- Don’t insult the competitor. “Different job” beats “bad tool”.
- Headings use sentence case (`Overview of Rawsto and Evernote`, not Title Case), matching the
  blog’s post headings.

### Title, slug, excerpt, SEO

- **Title:** `Rawsto vs {Competitor}: {clear reader benefit or question}` (≤ 70 chars where
  possible), e.g. `Rawsto vs Evernote: Which Notes App Fits How You Write?` The H1 is the title;
  no brand suffix.
- **Slug:** `rawsto-vs-{competitor-slug}` (same in every locale; lowercase a–z, 0–9, hyphens).
- **Excerpt:** 1–2 sentences (≈ 140–180 chars) framing the comparison and what the reader gets.
  Used on cards, hero lead, related cards, meta description fallback.
- **Meta title / description:** optional overrides; default to title/excerpt. Description ≈
  150–160 chars, no clickbait.
- **Hero alt text:** `Rawsto vs {Competitor} comparison cover` (localized in translations).

## Link policy & allowed URLs

Quick policy reminder:

- Competitor: text only. No link, no logo, no screenshot, no “visit their site”.
- Rawsto links: absolute `https://rawsto.co/...`; choose 4–8 contextual links across the article
  (home or `/n` CTA in intro/conclusion, `/features`, `/pricing`, 2–3 tool pages, 2–3 guides).
- Internal blog links: only `/{slug}` of **published** blog posts in that locale. The blog home
  (`/` or `/{lang}`) is the posts index; there is no `/guide` route on the blog. Published set
  (all 5 locales, Dec 2026): 4 comparisons (`rawsto-vs-evernote`, `rawsto-vs-ilovenote`,
  `rawsto-vs-hyper-notepad`, `rawsto-vs-memo-notepad`) plus 17 editorial posts listed in
  `content/README.md` (e.g. `rawsto-ai-assistant`, `import-pdf-word-ocr-notes`,
  `code-blocks-syntax-highlighting`, `rawsto-free-vs-premium`). Add 1–3 relevant editorial
  backlinks in the same position/order across all 5 locales; only link to posts that are
  actually published in that language.
- The blog renderer automatically absolutizes root-relative `/n`, `/features`, `/pricing`,
  `/guides`, `/tools/...` to rawsto.co, but **write rawsto.co links as absolute URLs** in CMS
  content anyway (clearer and survives sanitization). Never write `https://blog.rawsto.co/...`
  inside article bodies.

The full catalog of verified Rawsto URLs lives in `references/rawsto-facts.md`.

## Competitor research rules

1. Research the competitor from live official sources with browser-act/Chrome (pricing page,
   help center, feature list) and record the **checked date**; pricing/plan names change often
   (for example Evernote replaced Personal/Professional with Starter/Advanced in late 2025).
2. Use only facts needed for the comparison (plan limits, key features, platforms, integrations,
   pricing). Paraphrase; do not copy marketing copy.
3. If a fact cannot be verified, omit it or phrase it as “as published at the time of writing”.
4. No screenshots or logo assets from the competitor anywhere (article, hero, media library).
5. Write the checked date into the article where numbers/prices appear: “Evernote’s prices as of
   December 2026”.
6. Rawsto side: verify in `http://localhost:5173/` if the app changed since
   `references/rawsto-facts.md` was written, and update that file.

## Hero / featured image (vector style, blog color system)

Full spec: `references/hero-brief.md`. Generator (in the blog repo):

```sh
node scripts/generate-comparison-cover.mjs \
  --slug rawsto-vs-evernote \
  --competitor "Evernote" \
  --initials "EV" \
  --subtitle "Two notepads, two very different ideas about notes."
```

- Output: `public/covers/<slug>.png` — 1280×800 PNG (16:10), darkened vector composition using blog
  tokens (`#0e0e13` background, `--surface` cards, violet `#8b5cf6` → pink `#ec4899` and orange
  `#f97316` → red `#f43f5e` brand bars, subtle grid + glows, `VS` gradient).
- Left card: Rawsto two-bar brand mark + “Rawsto”. Right card: neutral rounded-square emblem with
  competitor **initials only** (no real logo). Center `VS`. Bottom: kicker `COMPARISONS`, title
  `Rawsto vs {Competitor}`, one-line subtitle, footer `blog.rawsto.co` / `Rawsto Blog`.
- Safe zone for the 4:3 hero crop: keep all content inside `x=150..1130`; the same image is used
  on cards (16:10, grayscale) and in the post hero (4:3 crop).
- After generating: upload to the CMS Media library (`/admin/media` or `POST /api/admin/media`),
  set it as the featured image on every locale translation, and write the localized alt text per
  translation (`Rawsto vs Evernote comparison cover`, `Portada de la comparación Rawsto vs
  Evernote`, …). In the CMS this is the “Featured image alt text (this language)” field
  (`featuredAlt`); the media library alt is only the fallback for translations without one.

## Publishing workflow (blog CMS)

The blog is an Astro SSR CMS (see `README.md`): D1 tables `posts`, `post_translations`,
`categories`, `category_translations`, `post_categories`, `media`; admin at `/admin`; API under
`/api/admin/*` with session cookie + `_csrf`.

**Reproducible content path (recommended, used by the Dec 2026 refresh):** keep the post as
`content/posts/rawsto-vs-{competitor}.json` (schema + HTML rules in `content/README.md`; include
the localized `.post-conclusion` block, internal backlinks, `media` block and `tags:
["conclusion"]`), validate with `node scripts/validate-content.mjs --only
rawsto-vs-{competitor} --no-drafts --require-covers`, regenerate the cover with
`scripts/generate-comparison-cover.mjs` if needed, then run
`node scripts/import-content.mjs --local` (or `--remote`) — it upserts taxonomy, cover media in
R2, the post, all 5 translations, category/tag links and revisions. For targeted fact updates
on an existing comparison, add exact-string replacements to
`content/updates/rawsto-vs-{competitor}.patch.json` and run
`node scripts/patch-content.mjs --only rawsto-vs-{competitor}`, then validate + import. The
manual CMS steps below remain valid for edits made after import.

1. **Category (once):** ensure `Comparisons` exists with translations for the 5 UI locales:
   en `Comparisons`/`comparisons`, es `Comparativas`/`comparativas`, hi `तुलना`/`tulna`,
   zh `对比`/`duibi`, id `Perbandingan`/`perbandingan`. Use `/admin/categories` or
   `POST /api/admin/taxonomy` (`entity=category`, `intent=create` / `update` per language).
2. **Admin session:** `POST /api/admin/login` (email/password from `.dev.vars` locally) → cookie;
   read `_csrf` from any admin page.
3. **Hero:** generate PNG → upload `POST /api/admin/media` (multipart: `_csrf`, `_action=upload`,
   `file`, `altText`, `width=1280`, `height=800`) → note `mediaId` (from `/admin/media` HTML or
   database).
4. **Create post:** `POST /api/admin/posts` with first translation (language `lang_en`, title,
   slug `rawsto-vs-{competitor}`, excerpt, HTML content, status `draft` or `published`,
   `featuredMediaId`, `featuredAlt` = English alt text). Returns redirect to
   `/admin/posts/{postId}`.
5. **Other translations:** `POST /api/admin/translations` for `lang_es`, `lang_hi`, `lang_zh`,
   `lang_id` with the same `postId`, localized title/slug/excerpt/HTML/meta/`featuredAlt` and the
   same `featuredMediaId`; publish (`intent=publish`) each independently.
6. **Post settings:** `POST /api/admin/posts/{postId}` with `intent=meta`, `_csrf`, `authorId`,
   `relationKey=rawsto-vs-{competitor}`, `categoryIds[]` = Comparisons id (and `tagIds[]` if
   used).
7. **Verify:** public detail URL `/rawsto-vs-{competitor}` (English) and
   `/{lang}/rawsto-vs-{competitor}`; blog home `/` and `/{lang}` list the post with its chip;
   category archive `/category/comparisons` and `/{lang}/category/{localized-slug}` (also in the
   XML sitemap once it has ≥ 1 published post); localized hero `alt`; TOC; tables;
   hreflang/sitemap/RSS (`<category>`).

## Localization (en default + es, hi, zh, id)

- All 5 locales are published for every comparison. Source = English; translate title, excerpt,
  full HTML body, meta title/description and image alt. Keep slug identical across locales
  (`rawsto-vs-evernote`), keep brand/product names (`Rawsto`, `Evernote`, `iLoveNote`,
  `Hyper Notepad`, `Memo Notepad`) untranslated.
- Structure must stay 1:1 (same heading levels, tables, link targets). Translate table cells
  naturally; keep `✓ Yes` style translated with symbol (`✓ Sí`, `✓ हाँ`, `✓ 是`, `✓ Ya`) and
  `— No` (`— No`, `— नहीं`, `— 否`, `— Tidak`). Do not leave English headings in translated
  articles.
- Links: keep `https://rawsto.co/...` absolute and unchanged in every locale. Internal blog links
  stay root-relative `/{slug}` (renderer adds the `/{lang}` prefix). Check that linked blog posts
  exist in that locale.
- Do not translate code/commands; keep product UI labels in the competitor’s language generic
  (“a free plan”, not a copied English UI string).
- Hindi and Chinese copy uses natural script; avoid transliterating product names.

## QA checklist before publishing

- [ ] Title, slug `rawsto-vs-{competitor}`, excerpt, meta title/description set; slug matches
  `relation_key`.
- [ ] About 2,000–3,100 English words including tables; intro + overview + 2–4 feature areas each
  with table and verdict + integrations + additional tools + best for + **conclusion block last**
  (`.post-conclusion` + localized `.post-conclusion-tag` chip + H2 + CTA). Current Rawsto facts
  (31 Dec 2026 snapshot): free AI Assistant, editor blocks, syntax highlighting, free import +
  OCR, equations/embeds, pinned notes; Premium adds polls, small notes, tabs, folders/tabs,
  CSV/TSV + image import.
- [ ] 1–3 internal backlinks to published editorial posts (same hrefs/order in all 5 locales),
  Conclusion tag linked (`tagIds[]` / `tags: ["conclusion"]`), and the final conclusion block
  passes the validator.
- [ ] **Link audit:** every `<a href>` in every locale is `https://rawsto.co/...`, a published
  internal `/{slug}` (or `/{lang}/{slug}` after render), or `#...`. Zero links to
  competitor/third-party domains; zero competitor URLs in visible text; zero `blog.rawsto.co`
  self-links in the body.
- [ ] Competitor claims factual and dated; no fabricated tests/metrics; no competitor
  logos/screenshots; Rawsto claims match `references/rawsto-facts.md`.
- [ ] Hero PNG 1280×800 uploaded to Media library, featured image set on all 5 translations,
  localized alt text; readable in grayscale and 4:3 hero crop; no competitor logo.
- [ ] Tables wrapped in `.table-scroll`, no emoji icons, no inline styles/scripts; HTML passes
  the CMS sanitizer (TipTap allows headings, tables, lists, blockquote, code, links, images).
- [ ] Published in all 5 locales; category Comparisons assigned; category archive shows the post
  with chip; sitemap + RSS + hreflang include all locale URLs; inactive/missing translation
  fallback works.
- [ ] Visual check at 1440 / 390 / 320, dark + light; TOC scrollspy; prose list markers, links,
  blockquotes, tables, code blocks; card cover grayscale.

## Files in this skill

- `references/article-template.html` - copy-ready HTML skeleton with placeholders and comments
  (final section wrapped in the `.post-conclusion` block with the Conclusion tag chip).
- `content/README.md` in the blog repo - full content pipeline contract (`content/posts/*.json`,
  draft flow, patches, validator, import script, editorial post list).
- `references/rawsto-facts.md` — verified Rawsto product facts, pricing, tools/guides URL catalog.
- `references/hero-brief.md` — vector comparison cover brief + generator usage.
- Generator script in the blog repo: `scripts/generate-comparison-cover.mjs`.
- Blog implementation context: `README.md` (CMS/API, publishing) and `.agents/skills/rawsto-*`
  (design system, header/footer, guide pages).
