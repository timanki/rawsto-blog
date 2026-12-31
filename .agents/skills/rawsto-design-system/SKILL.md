---
name: rawsto-design-system
description: Rawsto visual language for blog.rawsto.co - design tokens, dark/light theme, typography, spacing, brand mark, buttons, tooltips, motion, accessibility, and responsive rules. Use when creating or reviewing any UI on blog.rawsto.co so it matches rawsto.co.
---

# Rawsto Design System

This skill is the visual contract for **blog.rawsto.co**. It is extracted from the production
rawsto.co app (`src/routes/layout.css`, `BrandMark.svelte`, `BrandDefs.svelte`, `app.html`) as
of **29 December 2026**. If a value here conflicts with memory or with a generic template,
the value here wins.

Companion skills in this handover pack:

- `rawsto-header` - sticky site header (brand, links, theme toggle, Sign In, primary CTA)
- `rawsto-footer` - footer columns, tool links, noise texture, giant gradient wordmark
- `rawsto-guide-pages` - the `/guide` listing and `/guide/{slug}` editorial detail page
- `rawsto-blog-handover` - entry point, URL rules, and adaptation checklist for the blog

## Non-negotiables

1. **Blog surfaces are English UI.** No Indonesian copy in the interface.
2. **Dark is the default theme.** `<html lang="en" data-theme="dark">`. Light is opt-in via the
   header toggle and persisted in `localStorage` under `rawsto-theme`.
3. **Use tokens, not literal colours.** Surfaces, text, borders, accent, buttons and glows
   must come from the custom properties in [references/tokens.css](references/tokens.css).
   Decorative brand glows are the only documented exceptions (kept inside component CSS).
4. **Typography is Bricolage Grotesque + Geist Sans.** Do not substitute Inter, Poppins, or
   system display fonts. Body copy is Geist Sans 16px; display headings are Bricolage.
5. **The brand mark is two rounded gradient bars** (violet-to-rose + orange-to-red) inside
   `viewBox="0 0 29 28"`. Never redraw it as a letter, emoji, or single-colour icon.
6. **Semantic CSS first, utilities second.** Big visuals stay semantic classes; micro-layout
   utilities are allowed. Do not rebuild the look from a generic Tailwind template.
7. **Every colour pair must work in both themes.** Check dark and light before finishing.
8. **Reduced motion is respected**, and focus rings use the global `--ring` token.

## Files to copy

| File | Purpose |
| --- | --- |
| [references/tokens.css](references/tokens.css) | Copy-ready tokens, base layer, buttons, eyebrow, brand, tooltip, reveal, theme fade, reduced motion |
| [references/font-imports.css](references/font-imports.css) | Self-hosted fontsource imports (Geist Sans, Bricolage Grotesque, Caveat) |
| [references/design-tokens.md](references/design-tokens.md) | Token tables, type scale, radii, z-index, motion, Tailwind v4 mapping |
| [references/BrandMark.svelte](references/BrandMark.svelte) | Exact two-bar logo component |
| [references/BrandDefs.svelte](references/BrandDefs.svelte) | Gradient sprite that must be rendered once in the root layout |
| [references/theme-boot.js](references/theme-boot.js) | Pre-paint inline script for theme + `.js` flag |

## Theme and boot

- `app.html` ships `<html lang="en" data-theme="dark">`.
- A tiny inline script runs in `<head>` **before** CSS paint. It reads `rawsto-theme` and
  resolves `system` through `prefers-color-scheme: light`, then sets `data-theme` to `light`
  or `dark`. It also adds the `js` class used by scroll-reveal (do **not** add `booting`
  unless you also dispatch the `boot:done` event).
- Use [references/theme-boot.js](references/theme-boot.js) and load the font imports in the
  root layout or stylesheet entry.
- Toggle: `document.documentElement.dataset.theme` flips between `dark` and `light`; add
  `.theme-anim` for 420 ms so colours cross-fade, then save `rawsto-theme`. The header skill
  ships `theme-toggle.ts`.
- `[data-theme='light']` sets `color-scheme: light`; `:root` sets `color-scheme: dark`.

## Typography

| Role | Font | Size | Weight | Line-height | Tracking |
| --- | --- | --- | --- | --- | --- |
| `h1` | Bricolage Grotesque | `clamp(2.1rem, 4.6vw, 3.4rem)` | 650 | 1.06 | -0.03em |
| `h2` | Bricolage Grotesque | `clamp(1.65rem, 3.1vw, 2.5rem)` | 640 | 1.12 | -0.022em |
| `h3` | Bricolage Grotesque | `1rem` | 600 | inherited | -0.01em |
| `h4` | Bricolage Grotesque | inherited | 600 | inherited | -0.025em |
| body / `p` | Geist Sans | 16px | 400 | 1.55 | normal |
| `.lead` | Geist Sans | 1.03rem | 400 | 1.6, `max-width: 58ch` | normal |
| `.eyebrow` | Geist Sans | 0.79rem | 500 | inherited | normal |
| `.btn` | Geist Sans | 0.9rem | 600 | 1 | normal |
| `.btn-sm` | Geist Sans | 0.85rem | 600 | 1 | normal |
| post meta / captions | Geist Sans | 0.72-0.78rem | 400-600 | 1.4-1.55 | normal, `tabular-nums` on metadata |

Rules: headings are `text-wrap: balance`; paragraphs are `text-wrap: pretty`. Body `p` is
muted by default (`--muted`); inside cards and article prose the same rule holds. Uppercase
micro-labels use `0.64-0.78rem`, weight 700, tracking `0.04-0.08em` (guide badge, TOC label,
footer column headings). Handwriting (`Caveat Variable`) is only for small-note annotations;
blog pages do not need it.

## Layout, shape and depth

- **Container `.wrap`**: `max-width: 1360px`, centred, inline padding
  `clamp(20px, 4vw, 40px)`. At 1440px the content box is 1280px (x = 80 to 1360).
- **Section `.section`**: block padding `96px`; `76px` at `<=900px`.
  Guide index sections use `.section.wrap`; guide detail related uses top 0 / bottom 96.
- **Radii**: surface 18px, card 16px, control 10px, pill 999px. Small icon controls use
  8px (nav links, mini buttons) or 10px (`.icon-btn`).
- **Borders**: 1px `--border` for resting panels/cards, 1px `--border-strong` for hover,
  inputs and feature surfaces. Never heavy borders.
- **Surfaces**: page `--bg`, alternating bands/footer/hero `--bg-soft`, cards `--surface`,
  inset wells/images `--surface-2`.
- **Depth**: cards rely on border + slight lift (`translateY(-2px)`), not heavy shadows.
  Only hero media and toasts carry a large shadow. Decorative ambient glows use the
  gradient colours (violet `#8b5cf6`, orange `#f97316`, rose `#ec4899`) at low alpha and
  are scaled by `--glow-opacity` (`0.6` dark / `0.32` light).
- **Sticky header height**: 68px + 1px border. Global `scroll-padding-block-start: 84px`.
  In-page guide headings use `scroll-margin-top: 100px`.
- **Blur**: sticky nav uses `color-mix(in srgb, var(--bg) 78%, transparent)` plus
  `backdrop-filter: blur(14px)`.

## Key colour tokens

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| `--bg` | `#0a0a0d` | `#f7f7f9` | Page background |
| `--bg-soft` | `#0e0e13` | `#f1f1f4` | Hero band, CTA/footer background, alternating sections |
| `--surface` | `#14141a` | `#ffffff` | Cards, inputs, aside panel |
| `--surface-2` | `#1a1a22` | `#f4f4f6` | Media wells, pills, code surfaces |
| `--text` | `#f4f4f6` | `#17171c` | Headings, primary text |
| `--muted` | `#a9a9b6` | `#5b5b68` | Paragraphs, secondary links, nav links |
| `--faint` | `#7b7b89` | `#8a8a96` | Meta, captions, labels, icons |
| `--accent` | `#a78bfa` | `#6d28d9` | Active states, badges, focus accents |
| `--accent-soft` | `rgba(139,92,246,.14)` | `rgba(124,58,237,.09)` | Badge/pill tinted background |
| `--border` | `rgba(255,255,255,.075)` | `rgba(20,20,30,.09)` | Resting borders/dividers |
| `--border-strong` | `rgba(255,255,255,.14)` | `rgba(20,20,30,.16)` | Hover borders, inputs, badges |
| `--btn-bg` / `--btn-text` | `#fafafa` / `#131317` | `#17171c` / `#fafafa` | Primary button (inverts theme) |
| `--ghost-hover` | `rgba(255,255,255,.06)` | `rgba(20,20,30,.06)` | Hover wash for ghost/icon/nav |

Full table, tint palette and extras: [references/design-tokens.md](references/design-tokens.md).

## Core primitives

All primitives below live in [references/tokens.css](references/tokens.css). Keep the class
names when porting; they are the shared vocabulary across header, footer and guide pages.

- **Icons `.i`**: inline Phosphor icons, `1em` square, `fill: currentColor`, aligned with
  `vertical-align: -0.14em`. Icon components set `aria-hidden="true"` and `focusable="false"`.
  Sizes are set by the parent (`font-size`), never by changing the SVG drawing.
- **Buttons**:
  - `.btn.btn-primary` - inverted ink pill-ish control (10px radius). Rest/hover: `--btn-bg` →
    `--btn-hover`; active scales to `0.97`.
  - `.btn.btn-ghost` - transparent with `--border-strong`, hover `--ghost-hover`.
  - `.btn.btn-sm` - compact padding `9px 14px`, font `0.85rem` (used in header + empty state).
  - On `<=560px`, `.btn` padding shrinks to `11px 15px`.
  - Buttons always pair text with an optional trailing icon; icon-only actions use
    `.icon-btn` (36px) or `.mini-btn` (28px) and require an `aria-label` + tooltip.
- **Tooltip** (`.tool` wrapper + `Tip.svelte`): fixed-position pill, white background
  `#f7f7f8`, ink `#18181c`, 0.72rem/600, padding 6px 10px, radius 999px, z-index 60. Shown on
  `:hover` and `:focus-visible`; hidden while context menus/popovers are open via
  `body.ctx-open` / `body.popover-open`. Position with `tipPosition` so it stays inside the
  viewport. The trigger must still have an `aria-label`; the tooltip label alone is not
  accessible name.
- **Eyebrow pill** `.eyebrow`: inline-flex pill, 6px 13px, 1px `--border-strong`, 0.79rem/500,
  muted text, optional accent icon. On light theme the background is `rgba(255,255,255,.7)`.
- **Text arrow link** `.link-arrow`: inline-flex gap 6px, 0.9rem/500, arrow translates 3px on
  hover. On mobile it gains 6px 8px padding with -8px inline-start margin (larger hit area).
- **Brand** `.brand` + `.brand-mark`: `BrandMark.svelte` (30px) beside "Rawsto" in Bricolage
  700, 1.14rem, tracking -0.02em, gap 9px. Render `<BrandDefs />` once in the root layout so
  `url(#rw-g1)` / `url(#rw-g2)` resolve. Small marks scale to 22px inside 38px avatar circles
  and 34px in the CTA band.
- **Scroll reveal** `.reveal`: with JS, starts at `opacity: 0; translateY(26px)` and moves to
  visible over 0.7s `cubic-bezier(0.16, 1, 0.3, 1)` when observed; siblings stagger 70ms
  (max 6 steps). Requires `.js` on `<html>` (set by the boot script) so no-JS users see all
  content. Above-the-fold content must not stay hidden if the observer fails - copy the
  fallback in `rawsto-guide-pages/references/reveal.ts`.
- **Focus**: global `:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px;
  border-radius: 4px; }`. Do not remove outlines; custom controls should use `--ring`.
- **Selection**: `rgba(139, 92, 246, 0.35)`.

## Motion

- Standard ease: `cubic-bezier(0.16, 1, 0.3, 1)`; durations: 0.15s controls, 0.16-0.2s
  arrow nudges / small icons, 0.22s toasts, 0.35s theme colour fade, 0.6s image zoom,
  0.7s scroll reveal. Ambient shimmer: 1.6s linear.
- Hover patterns: cards lift -2px and strengthen border; primary text links open to accent;
  images in post cards are grayscale by default and zoom 1.03px on card hover (never colour
  on hover - the covers are intentionally monochrome to keep the editorial tone).
- `@media (prefers-reduced-motion: reduce)` kills animations, transitions and smooth scroll
  globally. Any new JS scrolling must check the same media query.

## Responsive contract

Use these breakpoints (also mapped to Tailwind variants in the rawsto app):

| Width | Name | What happens on blog surfaces |
| --- | --- | --- |
| `<=1024px` | desk | Guide cards 3 → 2 columns; footer 4 → 2 columns (brand + tools span both); guide aside 240 → 220px |
| `<=900px` | mid | Header nav links hide; `.section` padding 96 → 76; guide detail becomes single column and aside becomes a card; TOC becomes `<details>`; related 3 → 1 |
| `<=720px` | tablet | Guide cards 2 → 1 column |
| `<=560px` | phone | Header Sign In hides; `.btn` padding reduces; `.page-hero` padding 92/64 → 72/48; guide hero paddings shrink; search becomes full width; footer tools 2 → 1 column; footer links get 4px block padding |
| `<=380px` | narrow | Header CTA long label ("Start writing") swaps to short label ("Start") |

Design at 320px minimum: no horizontal scroll, no clipped CTA labels, sticky header still 68px.

## Tailwind v4 mapping (only if the blog app uses Tailwind)

The rawsto app imports Tailwind with `source(none)` and scans only `src/` so docs/skills do not
leak utilities into the bundle:

```css
@import 'tailwindcss' source(none);
@source '..';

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

Because the tokens reference runtime CSS variables, utilities follow both themes. Do not
replace them with literal `slate-*`/`zinc-*` scales. If the blog app does not use Tailwind,
copy `tokens.css` and the component CSS references as plain CSS - they are complete without
Tailwind.

## Do not

- Do not use pure black `#000`, pure white pages, blue-purple SaaS gradients as backgrounds,
  glassmorphism panels, or neon glow borders. Rawsto is a warm-dark editorial tool with a
  single multicolour brand mark and restrained ambient glows.
- Do not add extra font families, rounded-3xl oversized cards, drop-shadow stacks, or 2px+
  borders.
- Do not animate looping elements except the tiny image-loading shimmer.
- Do not use physical `left`/`right` for logical layout where `inset-inline-*` is intended;
  the source mostly uses logical properties, and new layout should follow.
- Do not put raw literal colours in new component CSS without a token unless it is a
  documented decorative brand glow.

## Pre-flight checklist

- [ ] `data-theme` is `dark` on first visit and the toggle persists `rawsto-theme` without a
      flash on reload.
- [ ] Bricolage headings and Geist body render (no fallback system font visible).
- [ ] Brand mark gradients resolve (`BrandDefs` rendered once, `rw-g1`/`rw-g2` IDs unique).
- [ ] All interactive elements have hover, `:focus-visible`, and active states; icon-only
      controls have accessible names and tooltips.
- [ ] Layout checked at 1440, 1024, 900, 720, 560, 390 and 320px in **both** themes.
- [ ] No horizontal scroll at 320px; reduced-motion mode shows content instantly.
- [ ] Skills scanner rule kept if Tailwind is used (`source(none)`), so skill docs do not
      affect CSS output.
