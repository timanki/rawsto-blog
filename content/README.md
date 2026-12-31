# Rawsto Blog content pipeline

Everything published on the blog is stored as JSON under `content/posts/<slug>.json`, imported
into D1/R2 by `scripts/import-content.mjs`, and generated from the same files. This directory is
the reproducible source for a fresh local or production database.

```
content/
  taxonomy.json          categories (comparisons, product, workflows, how-to) + conclusion tag
  posts/<slug>.json      one file per post with all 5 locales (en, es, hi, zh, id)
  drafts/<slug>/         temporary authoring folder: meta.json + <locale>.html (assembled then removed)
  updates/*.patch.json   exact-string patches applied to existing post JSON (comparison refresh)
  README.md              this guide
```

## Commands

```bash
node scripts/build-content.mjs        # assemble content/drafts/* into content/posts/*.json
node scripts/patch-content.mjs        # apply content/updates/*.patch.json to content/posts/*.json
node scripts/validate-content.mjs     # validate structure, facts links, metadata and HTML rules
node scripts/generate-covers.mjs      # regenerate all editorial covers from post JSON cover blocks
node scripts/generate-editorial-graphics.mjs   # regenerate inline supporting graphics
node scripts/import-content.mjs --local        # upsert taxonomy, posts, tags, covers into local D1/R2
node scripts/import-content.mjs --remote       # same for production (after migrations + seed)
```

## Post JSON shape

```jsonc
{
  "slug": "rawsto-ai-assistant",          // same in every locale; also relationKey
  "relationKey": "rawsto-ai-assistant",
  "categories": ["product"],              // keys from taxonomy.json
  "tags": ["conclusion"],
  "publishedAt": "2026-12-31T08:00:00Z",
  "cover": {                              // editorial cover generator input (not needed for comparisons)
    "style": "editorial",
    "category": "Product",                // Product | Workflows | How-to
    "kicker": "Product",
    "title": "English cover title",
    "subtitle": "Short English cover subtitle",
    "motif": "ai"                         // ai polls blocks code import math tabs themes meeting lecture lesson writing dev privacy pricing guest update
  },
  "locales": {
    "en": {
      "title": "...", "excerpt": "...", "metaTitle": "...", "metaDescription": "...",
      "featuredAlt": "...", "content": "<p>...</p>"
    },
    "es": {}, "hi": {}, "zh": {}, "id": {}
  }
}
```

Comparison posts also carry explicit `postId`, per-locale `id`, and a `media` object so their
existing local R2 covers and database rows stay stable. New posts get deterministic UUIDs from
`relationKey`/locale at import time.

## Draft authoring format

`content/drafts/<slug>/meta.json` holds everything except HTML:

```jsonc
{
  "slug": "...", "relationKey": "...", "categories": ["product"], "tags": ["conclusion"],
  "publishedAt": "2026-12-31T08:00:00Z",
  "cover": { "style": "editorial", "category": "Product", "kicker": "Product", "title": "...", "subtitle": "...", "motif": "ai" },
  "locales": {
    "en": { "title": "...", "excerpt": "...", "metaTitle": "...", "metaDescription": "...", "featuredAlt": "..." },
    "es": {}, "hi": {}, "zh": {}, "id": {}
  }
}
```

plus `en.html`, `es.html`, `hi.html`, `zh.html`, `id.html` with raw article HTML. The build script
merges them, validates, writes `content/posts/<slug>.json`, and removes the draft folder.

## The 2026-12 content batch (17 new posts)

| # | slug | category | motif | supporting image | English title |
| --- | --- | --- | --- | --- | --- |
| 1 | `rawsto-ai-assistant` | product | ai | `ai-assistant-steps.png` | AI Assistant in Rawsto: Draft, Rewrite, and Refine in Place |
| 2 | `polls-in-shared-notes` | workflows | polls | `poll-live-results.png` | Polls in Shared Notes: Make Decisions Without Another App |
| 3 | `structure-long-notes-editor-blocks` | how-to | blocks | `editor-blocks-layout.png` | Columns, Collapsible Sections, and Page Breaks for Long Notes |
| 4 | `code-blocks-syntax-highlighting` | product | code | `code-math-embed.png` | Code Blocks With Syntax Highlighting: Notes That Stay Readable |
| 5 | `import-pdf-word-ocr-notes` | how-to | import | `import-flow.png` | From PDF or Word to Editable Note: Import, OCR, and Limits |
| 6 | `equations-and-embeds-in-notes` | product | math | `code-math-embed.png` | Equations and Embeds: Math, YouTube, and X Posts in a Note |
| 7 | `tabs-pinned-notes-folders` | how-to | tabs | `folders-tabs-pins.png` | Tabs, Pinned Notes, and Folders: Organizing a Busy Workspace |
| 8 | `themes-and-theme-builder` | product | themes | `themes-palette.png` | Themes and the Theme Builder: Make Rawsto Feel Like Yours |
| 9 | `meeting-notes-that-end-with-a-link` | workflows | meeting | `share-link-controls.png` | Meeting Notes That End With a Link, Not a Thread |
| 10 | `lecture-notes-student-workflow` | workflows | lecture | `import-flow.png` | Lecture Notes You Can Share Before the Exam |
| 11 | `lesson-plans-without-student-accounts` | workflows | lesson | `share-link-controls.png` | Lesson Plans and Class Resources Without Student Accounts |
| 12 | `drafting-workflow-for-writers` | workflows | writing | `themes-palette.png` | A Calmer Drafting Workflow for Writers in One Browser Tab |
| 13 | `developer-notes-in-the-browser` | workflows | dev | `code-math-embed.png` | Developer Notes in the Browser: Code, Math, Backlinks, Markdown |
| 14 | `what-stays-in-your-browser-and-what-syncs` | product | privacy | `local-to-cloud.png` | What Stays in Your Browser and What Syncs: How Rawsto Keeps Notes Private |
| 15 | `rawsto-free-vs-premium` | product | pricing | `free-premium-split.png` | Free vs Premium in Rawsto: Which Features Do You Need? |
| 16 | `what-you-can-do-before-signing-up` | product | guest | `share-link-controls.png` | No Account, No Download: What Rawsto Can Do Before You Sign Up |
| 17 | `new-in-rawsto-ai-polls-editor-blocks` | product | update | `ai-assistant-steps.png` | New in Rawsto: AI Assistant, Polls, and Editor Blocks |

Published comparisons (category `comparisons`): `rawsto-vs-evernote`, `rawsto-vs-ilovenote`,
`rawsto-vs-hyper-notepad`, `rawsto-vs-memo-notepad`.

## Article rules

### Shape (English source)

- Target **900–1,200 words** of real substance (not counting HTML), 6–9 `<h2>` sections including
  the final conclusion. No `<h1>` — the page renders the title.
- Open with two short paragraphs that name the reader's situation and link naturally to Rawsto.
- Use `<h3>` inside sections when it helps scanning. Keep headings specific and free of hype.
- **At least 1 table** (`<div class="table-scroll"><table>…</table></div>` with `<thead>` + `<tbody>`).
  2–4 tables/cards are welcome when they add real reference value.
- **Exactly one or more `.post-cards` blocks** with 2–4 `.post-card` items (quick steps, options, or
  use cases). **Optional `.post-callout`** for one practical tip or limit.
- **At least 1 supporting image** from the assigned `public/images/blog/` file using the figure
  pattern below, with localized `alt` and `figcaption`. Never use any other image URL.
- **Backlinks:** at least 2 root-relative links to other blog posts (`/{slug}`) and at least 2 links
  to verified `https://rawsto.co/...` pages. 4–7 links total is a good range. Weave them into
  sentences; never dump a link list.
- **End with the conclusion block** (`.post-conclusion`) as the LAST element of the article, with
  the localized tag chip (`Conclusion`, `Conclusión`, `निष्कर्ष`, `结论`, `Kesimpulan`), an `<h2>`,
  1–3 short paragraphs, and one natural CTA link. The conclusion H2 appears in the table of contents.
- No competitor names or third-party tools are needed in this batch. If you mention other apps
  generically, do not name or link them. No invented statistics, quotes, testimonials, or features.

### Facts

Only use facts from `.agents/skills/rawsto-vs-competitor/references/rawsto-facts.md` (31 Dec 2026
snapshot). Key points that are easy to get wrong:

- **Free plan:** unlimited notes and shares; full rich text editor; editor blocks (columns,
  collapsible sections, page breaks, dates); **AI Assistant is free**; syntax-highlighted code
  blocks; file import + OCR (TXT, Markdown, HTML as code block, DOCX, DOC, PDF text up to 5 MB;
  scanned PDFs via OCR; PDF up to 50 pages, OCR up to 20 pages); equations (KaTeX) and embeds
  (YouTube, X); pinned notes, wiki-links (`[[Note title]]`), backlinks; autosave + Save; share
  links (view-only or Allow Editing) with QR code, password and auto-expiry; export HTML/Markdown
  and print/PDF; no account required.
- **Premium ($1.99/week, $3.99/month, $39.99/year):** 100% ad-free, unlimited folders + tabs,
  image uploads, tables, live calculations + unit conversions, themes + custom theme builder,
  calendar tasks + recurring tasks/reminders, polls (2–10 options, live results on shared links),
  small notes (inline annotations), CSV/TSV import (up to 2,000 rows / 100 columns), image files,
  images kept from DOCX/PDF (up to 20 image pages). Cancelling keeps notes; Premium-only features
  become read-only.
- **AI Assistant:** optional and user-triggered; nothing runs unless the writer asks. Draft,
  rewrite, or refine a section, then insert the result into the note. Generate + refine modes,
  model and output-language choice (including Auto); rate-limited. Do not claim it is Premium.
- **Privacy:** guest workspace lives in the browser (cookie); clearing browser data removes access
  to guest notes; signing in moves the guest workspace into the account and syncs notes, folders
  and settings; cloud notes are encrypted at rest; local notes stay on device.
- **Sharing:** Share dialog has copy link, QR code, download QR, regenerate/stop sharing; links are
  view-only by default with optional editing.
- **Pricing page wording:** Free $0 forever; Premium billed weekly, monthly or annually via PayPal;
  cancel anytime. Do not invent a free trial or money-back guarantee.

### Links (strict allowlist)

Allowed `href` values only:

- `https://rawsto.co/...` URLs from the verified list in `rawsto-facts.md`: `/`, `/n`, `/features`,
  `/pricing`, `/guides`, `/tools`, `/about`, `/releases`, `/signin`, the 12
  `/guide/{slug}` pages, and the 28 `/tools/{slug}` pages.
- Published internal blog posts as root-relative `/{slug}`: the 4 comparison slugs and the 17 new
  slugs listed above (all publish together in this batch). Use exactly `/{slug}`; the renderer adds
  `/es`, `/hi`, `/zh` or `/id` automatically on localized pages.
- Nothing else. No http:// links, no competitor or third-party URLs, no bare domains in text
  (write "rawsto.co" only as plain text if needed, never as a clickable non-https link), no
  `mailto:` unless needed (not needed here).

External links use `<a href="https://rawsto.co/n" rel="noopener noreferrer">…</a>`. Internal links
use `<a href="/rawsto-free-vs-premium">…</a>`.

### Allowed HTML (sanitize-html allowlist)

Tags: `h2 h3 h4 p br hr strong b em i u s mark del code pre kbd blockquote ul ol li a img figure
figcaption table thead tbody tfoot tr th td div span details summary`.
No `<style>`, `<script>`, `<iframe>`, inline `style` attributes, or classes outside the list below.

Allowed classes: `table-scroll`, `note-columns`, `note-column`, `note-collapsible`,
`note-collapsible-body`, `post-cards`, `post-card`, `post-callout`, `post-conclusion`,
`post-card-kicker`, `post-card-title`, `post-conclusion-tag`, `post-card-link`, `checklist`,
`note-image`.

Patterns:

```html
<!-- Table -->
<div class="table-scroll">
<table>
	<thead>
		<tr><th>Criterion</th><th>What it means</th></tr>
	</thead>
	<tbody>
		<tr><td>…</td><td>…</td></tr>
	</tbody>
</table>
</div>

<!-- Cards (grid of 2–4) -->
<div class="post-cards">
	<div class="post-card">
		<span class="post-card-kicker">Step 1</span>
		<strong class="post-card-title">Open a note and pick AI Assistant</strong>
		<p>Describe what you want in plain language.</p>
		<a class="post-card-link" href="https://rawsto.co/n">Open Rawsto</a>
	</div>
	<div class="post-card">…</div>
</div>

<!-- Optional callout -->
<div class="post-callout">
	<p><strong>Good to know:</strong> …</p>
</div>

<!-- Supporting image -->
<figure class="note-image" data-size="wide">
	<img src="/images/blog/ai-assistant-steps.png" alt="Three-step diagram: prompt, refine, insert into a note" width="1200" height="600" loading="lazy" decoding="async">
	<figcaption>A short localized caption explaining the diagram.</figcaption>
</figure>

<!-- Conclusion block: MUST be the last element -->
<div class="post-conclusion">
	<span class="post-conclusion-tag">Conclusion</span>
	<h2>A clear, localized conclusion heading</h2>
	<p>…</p>
	<p><a href="https://rawsto.co/n" rel="noopener noreferrer">Start writing in Rawsto</a> …</p>
</div>
```

The article starts directly with `<p>` (no wrapper div). Do not add a table of contents, related
posts, CTA banners, or a second conclusion block.

### Localization

- Locales: `en` (source), `es` (neutral Spanish), `hi` (Hindi, Devanagari), `zh` (Simplified
  Chinese), `id` (Indonesian). Write natural, fluent copy; do not translate word-for-word if the
  target language prefers a different sentence order.
- Keep HTML structure and attributes identical across locales: same headings count, tables, cards,
  figures, `src` values, and `href` values. Only text content changes (including `alt`, figcaption,
  card kicker, callout, conclusion tag, CTA text).
- Conclusion tag per locale: `en` Conclusion · `es` Conclusión · `hi` निष्कर्ष · `zh` 结论 ·
  `id` Kesimpulan.
- Keep product names `Rawsto` and `Premium`; localize `Free` naturally (Gratis / Gratuito / मुफ़्त /
  免费 / Gratis). Keep feature names consistent across posts within a locale: e.g. Indonesian
  "AI Assistant", "editor blok", "sorotan sintaks", "impor", "OCR", "tautan berbagi", "kode QR",
  "kedaluwarsa otomatis", "enkripsi saat disimpan", "papan klip"? Use natural terms; existing
  comparison posts use "notepad browser", "tautan", "kata sandi", "paket Gratis", "Premium".
- Metadata: `title` concise; `excerpt` 120–200 characters (one or two sentences, no HTML);
  `metaTitle` ~45–65 characters including `Rawsto`; `metaDescription` 130–165 characters with the
  main keyword and benefit; `featuredAlt` describes the cover (localized, sentence case).
- Numbers/prices stay as digits (`$1.99`, `$39.99`, `5 MB`, `2–10`, `50`, `20`, `2,000`). Spanish
  decimals can stay with dot for prices to match the product page (`$39.99`).
- No emoji icons. Typographic punctuation (—, ’, “ ”) is welcome.

### Quality checklist for every post

1. Facts match `rawsto-facts.md`; Premium-only features are labelled Premium.
2. EN body 900–1,200 words; every locale is a complete translation (no omitted sections).
3. At least 1 table, 1 cards block, 1 figure from `public/images/blog/`, 2 internal blog links,
   2 rawsto.co links; all links allowlisted; links and image `src` identical across locales.
4. Conclusion block last, tag chip present and localized, H2 inside.
5. `title`, `excerpt`, `metaTitle`, `metaDescription`, `featuredAlt` filled in all 5 locales.
6. JSON/HTML valid (the build script rejects malformed files).
