# Comparison hero / featured image brief

A vector-style “versus” cover in the Rawsto blog color system, used as the featured image
(Media library) for every comparison post. One cover per comparison, shared across all locales
(brand names stay in Latin script); alt text is localized per translation.

## Visual contract

- **Canvas:** 1280×800 PNG (16:10), same size as other post covers.
- **Safe zone:** keep every text/emblem inside `x=150..1130`; the post hero crops the image to
  4:3 (center crop removes ~107px per side) and cards render it grayscale (`grayscale(1)
  contrast(1.05)`), so contrast must work without color.
- **Color system (blog tokens):** background `#0e0e13`; cards `#14141a` with border
  `rgba(255,255,255,.14)`; inner well `#1a1a22`; text `#f4f4f6`; muted `#a9a9b6`; faint `#7b7b89`;
  accent `#a78bfa`; brand gradients: bar 1 `#8b5cf6 → #ec4899` (diagonal), bar 2
  `#f97316 → #f43f5e` (vertical); VS gradient `#a78bfa → #ec4899 → #f97316`; ambient radial glows
  violet/orange at low alpha; subtle 80px grid pattern; small four-point sparkles (decorative,
  low opacity).
- **Composition (left → right, top → bottom):**
  - `Rawsto` brand lockup top-left (two gradient bars + wordmark, as on existing covers).
  - `RAWSTO BLOG` micro-label top-right.
  - Left rounded card (`320×320`, radius 32): large Rawsto two-bar mark + label “Rawsto”.
  - Right rounded card: neutral rounded-square emblem with the competitor’s **initials** (e.g.
    `EV`, `IL`, `HN`, `MN`) and the competitor name — **never** the real logo, icon or brand
    colors.
  - Center: thin gradient ring with big `VS` in the gradient.
  - Bottom: accent kicker `COMPARISONS`, title `Rawsto vs {Competitor}` (auto-fit), one-line
    subtitle (English, short), divider, footer `blog.rawsto.co` · `Rawsto Blog`.
- **Do not:** use competitor logos/screenshots, real product UI, stock photos, emoji, off-brand
  colors, or outbound URLs/QR codes.

## Generator

Script in the blog repo: `scripts/generate-comparison-cover.mjs` (sharp SVG → PNG).

```sh
node scripts/generate-comparison-cover.mjs \
  --slug rawsto-vs-evernote \
  --competitor "Evernote" \
  --initials "EV" \
  --subtitle "Two notepads, two very different ideas about notes."
```

Options: `--slug` (required, output file name), `--competitor` (required), `--initials`
(optional; defaults to initials, min two letters), `--subtitle` (optional one-liner),
`--out` (optional output path; default `public/covers/<slug>.png`).

Suggested values for the Comparisons series:

| Article | `--slug` | `--competitor` | `--initials` | `--subtitle` |
| --- | --- | --- | --- | --- |
| Rawsto vs Evernote | `rawsto-vs-evernote` | `Evernote` | `EV` | Two notepads, two very different ideas about notes. |
| Rawsto vs iLoveNote | `rawsto-vs-ilovenote` | `iLoveNote` | `IL` | A fast notepad or an AI writing suite? |
| Rawsto vs Hyper Notepad | `rawsto-vs-hyper-notepad` | `Hyper Notepad` | `HN` | Two minimal notepads, side by side. |
| Rawsto vs Memo Notepad | `rawsto-vs-memo-notepad` | `Memo Notepad` | `MN` | Simple notes, with or without links. |

## After generating

1. Upload the PNG to the CMS Media library (`/admin/media` or `POST /api/admin/media` multipart
   with `_action=upload`), keep alt text e.g. `Rawsto vs Evernote comparison cover`.
2. Set it as the featured image for every locale translation of the post.
3. Confirm on `/{slug}` (or `/{lang}/{slug}`): hero shows the image cropped 4:3 with text fully
   visible; cards show it grayscale; `/og.png` fallback is not used.
4. Do not edit `public/covers/*` by hand; regenerate via the script if the title/subtitle changes.
