# Rawsto design tokens - reference tables

Snapshot of rawsto.co (`src/routes/layout.css`), 29 Dec 2026. `tokens.css` is the executable
version of this document; if the two disagree, fix `tokens.css` and this table together.

## 1. Colour tokens

| Variable | Dark (`:root`) | Light (`[data-theme='light']`) |
| --- | --- | --- |
| `--bg` | `#0a0a0d` | `#f7f7f9` |
| `--bg-soft` | `#0e0e13` | `#f1f1f4` |
| `--surface` | `#14141a` | `#ffffff` |
| `--surface-2` | `#1a1a22` | `#f4f4f6` |
| `--border` | `rgba(255,255,255,0.075)` | `rgba(20,20,30,0.09)` |
| `--border-strong` | `rgba(255,255,255,0.14)` | `rgba(20,20,30,0.16)` |
| `--text` | `#f4f4f6` | `#17171c` |
| `--muted` | `#a9a9b6` | `#5b5b68` |
| `--faint` | `#7b7b89` | `#8a8a96` |
| `--accent` | `#a78bfa` | `#6d28d9` |
| `--accent-deep` | `#8b5cf6` | `#7c3aed` |
| `--accent-soft` | `rgba(139,92,246,0.14)` | `rgba(124,58,237,0.09)` |
| `--ring` | `rgba(167,139,250,0.7)` | `rgba(109,40,217,0.6)` |
| `--btn-bg` | `#fafafa` | `#17171c` |
| `--btn-text` | `#131317` | `#fafafa` |
| `--btn-hover` | `#ffffff` | `#000000` |
| `--ghost-hover` | `rgba(255,255,255,0.06)` | `rgba(20,20,30,0.06)` |
| `--glow-opacity` | `0.6` | `0.32` |
| `--star-opacity` | `0.5` | `0.25` |

### Accent ink + tint pairs

Tints are RGB triplets used with `rgba(var(--tint-x), alpha)`; inks are the readable text/icon
colour in that hue.

| Hue | Ink dark / light | Tint dark / light |
| --- | --- | --- |
| violet | `#a78bfa` / `#6d28d9` | `139, 92, 246` / `124, 58, 237` |
| sky | `#7dd3fc` / `#0369a1` | `56, 189, 248` / `2, 132, 199` |
| rose | `#fda4af` / `#be123c` | `244, 63, 94` / `225, 29, 72` |
| amber | `#fcd34d` / `#b45309` | `245, 158, 11` / `217, 119, 6` |
| emerald | `#6ee7b7` / `#047857` | `16, 185, 129` / `5, 150, 105` |
| orange | `#fdba74` / `#c2410c` | `249, 115, 22` / `234, 88, 12` |
| pink | `#f9a8d4` / `#be185d` | `236, 72, 153` / `219, 39, 119` |
| cyan | `#67e8f9` / `#0e7490` | `34, 211, 238` / `8, 145, 178` |

### Fixed brand colours (not theme-dependent)

| Token / use | Value |
| --- | --- |
| `--grad-a` | `#8b5cf6` (violet) |
| `--grad-b` | `#ec4899` (rose) |
| `--grad-c` | `#f97316` (orange) |
| `--grad-d` | `#38bdf8` (sky) |
| BrandMark bar 1 gradient `#rw-g1` | `#8b5cf6` → `#ec4899` (x1 0 y1 0 → x2 1 y2 1) |
| BrandMark bar 2 gradient `#rw-g2` | `#f97316` → `#f43f5e` (top → bottom) |
| Footer wordmark gradient | `linear-gradient(100deg, var(--accent) 0%, #ec4899 48%, #f97316 100%)` |
| Tooltip pill | bg `#f7f7f8`, text `#18181c`, shadow `0 8px 24px rgba(0,0,0,.4)` |
| Selection | `rgba(139, 92, 246, 0.35)` |
| Toast success icon (dark value fixed) | bg `rgba(16,185,129,.16)`, icon `#6ee7b7` |
| Toast premium icon | bg `rgba(236,72,153,.18)`, icon `#f9a8d4` |

### Decorative glow recipes (fixed rgba, scaled by `--glow-opacity`)

- Page hero bottom glow: `radial-gradient(55% 100% at 28% 100%, rgba(139,92,246,.35), transparent 70%)` + `radial-gradient(45% 100% at 72% 100%, rgba(249,115,22,.22), transparent 70%)`, blur 46px.
- Guide hero backdrop: `radial-gradient(55% 110% at 12% 0%, rgba(139,92,246,.22), transparent 68%)` + `radial-gradient(48% 90% at 88% 100%, rgba(249,115,22,.12), transparent 72%)`, opacity `--glow-opacity`.
- CTA card: `radial-gradient(60% 120% at 50% -20%, rgba(139,92,246,.28), transparent 70%)` + `radial-gradient(50% 100% at 85% 110%, rgba(249,115,22,.18), transparent 70%)` over `--bg-soft`.

## 2. Typography

Font stacks:

- `--font`: `'Geist Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`
- `--font-display`: `'Bricolage Grotesque Variable', var(--font)`
- `--font-hand`: `'Caveat Variable', 'Caveat', cursive` (small-note annotations only)
- `--mono`: `ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace`

Loaded weights: Geist Sans 400 / 500 / 600 / 700; Bricolage Grotesque Variable; Caveat
Variable.

| Selector | Family | Size | Weight | Line-height | Letter-spacing | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `h1` | display | `clamp(2.1rem, 4.6vw, 3.4rem)` | 650 | 1.06 | -0.03em | balance |
| `.page-hero h1` | display | `clamp(2.2rem, 4.6vw, 3.3rem)` | 650 | 1.06 | -0.03em | max 18ch |
| `.guide-hero h1` | display | `clamp(2.2rem, 5vw, 4.1rem)` | 650 | 1.02 | -0.04em | max 16ch; ≤560: `clamp(2rem, 10vw, 2.7rem)` |
| `h2` | display | `clamp(1.65rem, 3.1vw, 2.5rem)` | 640 | 1.12 | -0.022em | balance |
| `h3` | display | `1rem` | 600 | 1.55 (inherit) | -0.01em | post card title overrides to 1.02rem / 1.35 |
| `h4` | display | inherit | 600 | inherit | -0.025em | footer headings override |
| body | sans | 16px | 400 | 1.55 | normal | antialiased |
| `p` | sans | 16px | 400 | 1.55 | normal | colour `--muted`, `text-wrap: pretty` |
| `.lead` | sans | 1.03rem | 400 | 1.6 | normal | max 58ch |
| `.eyebrow` | sans | 0.79rem | 500 | inherit | normal | pill, 6×13 padding |
| `.btn` | sans | 0.9rem | 600 | 1 | normal | 12×18 padding |
| `.btn-sm` | sans | 0.85rem | 600 | 1 | normal | 9×14 padding |
| `.guide-badge` | sans | 0.7rem | 700 | inherit | 0.06em | uppercase, accent text |
| `.guide-hero-lead` | sans | 1.02rem | 400 | 1.7 | normal | max 62ch |
| `.post-meta` | sans | 0.74rem | 400 | inherit | normal | `--faint`, `tabular-nums` |
| `.footer h4` | sans | 0.78rem | 600 | inherit | 0.04em | text colour, no uppercase |
| `.footer ul a` | sans | 0.84rem | 400 | inherit | normal | `--muted` |
| `.guide-aside-label` | sans | 0.64rem | 700 | inherit | 0.08em | uppercase, `--faint` |
| `.guide-toc a` | sans | 0.76rem | 400 (600 active) | 1.4 | normal | active accent |
| `.prose p` / `li` | sans | 0.95rem | 400 | 1.72 (`li` 1.6) | normal | article body |

## 3. Spacing, shape, layout

| Token / value | Value |
| --- | --- |
| `.wrap` max width | `1360px` |
| `.wrap` inline padding | `clamp(20px, 4vw, 40px)` |
| `.section` block padding | `96px` (≤900px: `76px`) |
| `.page-hero` padding | `92px 0 64px` (≤560px: `72px 0 48px`) |
| `.guide-hero` padding | `72px 0 58px` (≤900px: `52px 0 42px`) |
| Guide layout padding | `56px` top, `96px` bottom (≤900px: `36px` / `72px`) |
| Nav / header height | `68px` + 1px border; inner flex gap `20px`; actions gap `10px` |
| Footer padding | `64px 0 14px`; grid gap `36px`; wordmark margin-top `56px` |
| Radius surface / card / control / pill | `18px` / `16px` / `10px` / `999px` |
| Base border | `1px solid var(--border)`; strong `var(--border-strong)` |
| Large shadows | Guide hero media `0 24px 70px rgba(0,0,0,.26)`; toast `0 20px 60px rgba(0,0,0,.5)`; tooltip `0 8px 24px rgba(0,0,0,.4)` |
| `html` scroll padding | `84px` (sticky header 68px + breathing room) |
| Guide heading scroll margin | `100px` |
| Guide sticky aside top | `96px`; max-height `calc(100vh - 120px)` at ≥901px |

## 4. Breakpoints

| Raw width | Tailwind variant in rawsto | Typical effect |
| --- | --- | --- |
| `1024px` | `2xl:` (max) | blog cards 3→2, footer grid 4→2, guide layout 240→220px aside |
| `900px` | `xl:` | header links hidden, section padding 96→76, guide detail stacks, TOC switches to `<details>` |
| `820px` | `lg:` | workspace drawer (not used on blog) |
| `720px` | `md:` | blog cards 2→1, prose columns stack |
| `560px` | `sm:` | Sign In hides, button padding shrinks, page hero shrinks, guide aside 1 column, footer tools 1 column |
| `380px` | raw | header CTA long label → short label |
| `700px` | raw | `.post` horizontal layout stacks (the card grid already forces 1 column; `.media` 180px fallback for non-grid posts) |

> Rawsto's Tailwind breakpoints are **not** Tailwind defaults. They are remapped in
> `@theme { --breakpoint-sm: 560px; --breakpoint-md: 720px; --breakpoint-lg: 820px;
> --breakpoint-xl: 900px; --breakpoint-2xl: 1024px; }`. CSS files use raw `max-width` queries.

## 5. Z-index scale

| Layer | z-index |
| --- | --- |
| Sticky site header `.nav` | 40 |
| Skip link, tooltip `.tip` | 60 |
| Toasts `.toasts` | 90 |

(Dialogs/context menus/skeleton overlays exist in the main app at 65-85; blog pages only need
the layers above unless new overlays are added.)

## 6. Motion

| Token / use | Value |
| --- | --- |
| Standard ease | `cubic-bezier(0.16, 1, 0.3, 1)` |
| Control hover / active | `0.15s`; active scale `0.97` (buttons) / `0.96` (icon buttons) |
| Arrow nudge / link arrow icon | `0.16s`, translateX `3px` |
| Card lift | `0.15s`, translateY `-2px` |
| Post image zoom | `0.6s`, scale `1.03`; resting image `filter: grayscale(1) contrast(1.05)` |
| Scroll reveal | `0.7s` opacity + translateY(26px→0); sibling stagger `min(index, 6) × 70ms`; rootMargin `0 0 -8% 0`, threshold `0.1` |
| Theme fade | `.theme-anim` for `420ms`, 0.35s colour transitions |
| Toast in | `0.22s cubic-bezier(.16,1,.3,1)` from translateX(18px), opacity 0 |
| Shimmer | `1.6s linear infinite` |
| Reduced motion | all animations/transitions disabled, scroll-behavior auto |

## 7. Tailwind v4 theme mapping

```css
@theme inline {
	--color-bg: var(--bg);
	--color-bg-soft: var(--bg-soft);
	--color-surface: var(--surface);
	--color-surface-2: var(--surface-2);
	--color-border: var(--border);
	--color-border-strong: var(--border-strong);
	--color-ink: var(--text);
	--color-muted: var(--muted);
	--color-faint: var(--faint);
	--color-accent: var(--accent);
	--color-accent-soft: var(--accent-soft);
	--color-btn: var(--btn-bg);
	--font-sans: var(--font);
	--font-display: var(--font-display);
	--font-mono: var(--mono);
	--radius-surface: var(--radius-surface);
	--radius-card: var(--radius-card);
	--radius-control: var(--radius-control);
	--radius-pill: var(--radius-pill);
}
@theme {
	--breakpoint-sm: 560px;
	--breakpoint-md: 720px;
	--breakpoint-lg: 820px;
	--breakpoint-xl: 900px;
	--breakpoint-2xl: 1024px;
}
```

Scanner rule from `src/routes/layout.css`:

```css
@import 'tailwindcss' source(none);
@source '..';
```

Scanning is restricted to app source so docs, skills and design references never contribute
classes to the production CSS bundle.
