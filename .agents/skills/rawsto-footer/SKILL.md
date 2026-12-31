---
name: rawsto-footer
description: Rawsto site footer for blog.rawsto.co - four-column link grid (Product, Support, Legal, Tools), noise texture, "Made with love in the browser", Privacy choices button, and the oversized gradient Rawsto wordmark, with cross-domain link mapping and responsive rules. Use when building or reviewing the blog footer.
---

# Rawsto Footer

The footer closes every rawsto.co marketing and guide page. On **blog.rawsto.co** it must keep
the exact columns, copy, texture, spacing and wordmark while pointing main-app links back to
`https://rawsto.co`. Source snapshot: `src/lib/components/Footer.svelte` and the `/* Footer */`
block of `src/routes/layout.css` (29 Dec 2026).

Load `rawsto-design-system` first (`tokens.css`, `BrandMark`, `BrandDefs`). This skill adds
footer structure, copy, link data, CSS and blog URL mapping.

## Files in this skill

| File | What it is |
| --- | --- |
| [references/BlogFooter.svelte](references/BlogFooter.svelte) | Portable Svelte 5 footer for blog.rawsto.co with configurable origin and inline data |
| [references/footer.css](references/footer.css) | Complete footer CSS (noise, grid, links, wordmark, responsive) |
| [references/Footer.upstream.svelte](references/Footer.upstream.svelte) | Exact upstream component for parity checks (uses `#lib` alias + consent module) |
| [references/footer-links.md](references/footer-links.md) | Human-readable link table + blog href mapping |

## Anatomy

```
<footer class="footer">                       bg-soft, top border, noise overlay, overflow hidden
  <div class="wrap">                          relative, z-index 1
    <div class="footer-grid">                 1.5fr | 1fr | 1fr | 2fr, gap 36px
      <div class="footer-brand">              brand · "Made with ♥ in the browser" · © 2026 Rawsto
      <div> Product                           Features, Pricing, Guides, Blog, About, Releases
      <div class="footer-stack">              Support (Contact, Help & Support, Report Abuse)
                                              Legal (Terms of Service, Privacy Policy, Cookie Policy [+ Privacy choices])
      <div class="footer-tools">              Tools heading link + 28 tool links in 2 columns
    </div>
    <div class="footer-wordmark" aria-hidden="true">Rawsto</div>
  </div>
</footer>
```

### Visual contract

- `.footer`: `position: relative; isolation: isolate; overflow: hidden;` top border 1px
  `--border`, background `--bg-soft`, padding `64px 0 14px`. CSS variables
  `--footer-wordmark-opacity: 0.18` (dark) / `0.16` (light).
- **Noise overlay** `.footer::before`: inline SVG `feTurbulence` fractal noise
  (`baseFrequency='0.82' numOctaves='4' stitchTiles='stitch'`), tiled `160px × 160px`,
  `mix-blend-mode: soft-light; opacity: 0.55` on dark; `mix-blend-mode: multiply; opacity: 0.28`
  on light. It sits at `z-index: 0`; `.footer > .wrap` is `position: relative; z-index: 1`.
  Use the exact data URI in `footer.css`.
- **Grid** `.footer-grid`: `grid-template-columns: 1.5fr 1fr 1fr 2fr; gap: 36px;`.
  - Brand block: flex column, gap 14px. `BrandMark` + "Rawsto" (30px mark, 1.14rem Bricolage
    700). `.footer-made` is `0.82rem`, `--faint`, flex gap 6px with a 0.85em accent heart
    icon and visually hidden "love" (`sr-only`) so screen readers read "Made with love in the
    browser". `.footer-copy` is `0.8rem`, `--faint`, literal `© 2026 Rawsto`.
  - Column headings: `<h4>` in Geist Sans `0.78rem/600`, tracking `0.04em`, `--text`, with
    `margin-bottom: 14px`. The Tools heading is a link (`/tools`) that turns accent on hover.
  - Links: 0.84rem, `--muted`, hover `--text`, 15ms colour transition. Vertical lists use
    9px gaps (`gap-2.25` in upstream markup); the Support and Legal lists are stacked inside
    `.footer-stack` with 36px between groups.
  - Tools list `.footer-tools-list`: 2-column grid, `minmax(0, 1fr)`, `gap: 9px 24px`.
- **Wordmark** `.footer-wordmark`: literal `Rawsto`, `aria-hidden="true"`, margin-top 56px,
  font Bricolage 700, `font-size: clamp(5rem, 22vw, 20rem)`, `line-height: 0.78`,
  `letter-spacing: -0.06em`, centred, nowrap, `user-select: none`. Text is filled with
  `linear-gradient(100deg, var(--accent) 0%, #ec4899 48%, #f97316 100%)`, clipped to text, at
  `opacity: var(--footer-wordmark-opacity)`. The footer's `overflow: hidden` crops any
  overshoot; the wordmark is decorative, never a link.

## Link data (exact labels, order, hrefs)

Upstream rawsto.co (also in [references/footer-links.md](references/footer-links.md)):

| Column | Label | Upstream href | On blog.rawsto.co |
| --- | --- | --- | --- |
| Product | Features | `/features` | `https://rawsto.co/features` |
| Product | Pricing | `/pricing` | `https://rawsto.co/pricing` |
| Product | Guides | `/guides` | `/guide` (blog guide index) |
| Product | Blog | `https://blog.rawsto.co` (`external: true`, new tab) | `/` (internal, current blog; **no** `target="_blank"`) |
| Product | About | `/about` | `https://rawsto.co/about` |
| Product | Releases | `/releases` | `https://rawsto.co/releases` |
| Support | Contact | `/contact` | `https://rawsto.co/contact` |
| Support | Help & Support | `/contact` | `https://rawsto.co/contact` |
| Support | Report Abuse | `/contact` | `https://rawsto.co/contact` |
| Legal | Terms of Service | `/terms` | `https://rawsto.co/terms` |
| Legal | Privacy Policy | `/privacy` | `https://rawsto.co/privacy` |
| Legal | Cookie Policy | `/cookies` | `https://rawsto.co/cookies` |
| Tools (heading) | Tools | `/tools` | `https://rawsto.co/tools` |
| Tools | 28 tool links | `/tools/{slug}` | `https://rawsto.co/tools/{slug}` |

All 28 tools (same order as upstream, rendered row-major in two columns):

1. Word Counter - `/tools/word-counter`
2. Character Counter - `/tools/character-counter`
3. Paragraph Counter - `/tools/paragraph-counter`
4. Sentence Counter - `/tools/sentence-counter`
5. Syllable Counter - `/tools/syllable-counter`
6. Case Converter - `/tools/case-converter`
7. Remove Duplicate Lines - `/tools/remove-duplicate-lines`
8. Sort Lines Alphabetically - `/tools/sort-lines-alphabetically`
9. Find and Replace Text - `/tools/find-and-replace-text`
10. Remove Extra Spaces - `/tools/remove-extra-spaces`
11. Text Reverser - `/tools/text-reverser`
12. Reading Time Calculator - `/tools/reading-time-calculator`
13. Slug Generator - `/tools/slug-generator`
14. Word Frequency Counter - `/tools/word-frequency-counter`
15. Line Numbering - `/tools/line-numbering`
16. Line Counter - `/tools/line-counter`
17. Keyword Density Checker - `/tools/keyword-density-checker`
18. Text Cleaner - `/tools/text-cleaner`
19. Remove Empty Lines - `/tools/remove-empty-lines`
20. Reverse Line Order - `/tools/reverse-line-order`
21. Remove Line Breaks - `/tools/remove-line-breaks`
22. Column to Comma List - `/tools/column-to-comma-separated-list`
23. Comma List to Column - `/tools/comma-separated-list-to-column`
24. Word Shuffler - `/tools/word-shuffler`
25. HTML Entity Encoder/Decoder - `/tools/html-entity-encoder-decoder`
26. Random Word Picker - `/tools/random-word-picker`
27. Text Compare - `/tools/text-compare`
28. Fancy Text Generator - `/tools/fancy-text-generator`

Notes for the blog implementation:

- Use **exactly** "Help & Support", "Report Abuse", "Column to Comma List", "Comma List to
  Column", "HTML Entity Encoder/Decoder", "Fancy Text Generator" etc. Do not rename, shorten
  or reorder links. Keep all 28 tools in the blog footer for consistent site-wide navigation
  and internal-link equity; they resolve to the main app.
- `target="_blank" rel="noreferrer"` is only for links flagged `external` (upstream: Blog).
  On the blog itself no footer link should target `blog.rawsto.co`; the Blog item becomes an
  internal link to `/` (or `/guide` if the blog root is just a landing page).
- **Privacy choices**: rendered as the last Legal list item only when consent management is
  configured (`consentConfigured`). It is a `<button type="button" class="footer-link-btn">`
  that opens cookie/consent preferences (`onPrivacyChoices` callback). Label is case-sensitive:
  `Privacy choices`. Omit it if the blog has no CMP/consent preferences.
- Cross-domain links open in the same tab (upstream only marks Blog as external). Keep it that
  way unless product asks for new-tab exits.

## Responsive contract

| Width | Layout |
| --- | --- |
| `> 1024px` | 4 columns `1.5fr 1fr 1fr 2fr`, 36px gap; tools 2 columns |
| `≤ 1024px` | `.footer-grid` becomes `repeat(2, 1fr)`; `.footer-brand` and `.footer-tools` span both columns (`grid-column: 1 / -1`); Product and the stacked Support+Legal share the second row; tools remain 2 columns |
| `≤ 700px` | Grid remains 2 columns (no extra collapse); `.post` rule elsewhere changes, not footer |
| `≤ 560px` | `.footer-tools-list` becomes 1 column; `.footer ul a` become `inline-block` with `padding-block: 4px` for larger touch targets |
| `320px` | Two columns still fit; long tool names wrap; wordmark scales with 22vw; no horizontal overflow |

The footer has no hamburger or accordion - all columns stay visible at every width.

## Accessibility

- `<footer>` is a contentinfo landmark; headings use `<h4>` for parity with upstream (or
  `<h2 class="footer-heading">` with the same `.footer h4`-equivalent styling if your page
  heading outline allows it - do not skip from `h1` to `h4` without reason).
- Brand link has `aria-label="Rawsto home"`; wordmark is `aria-hidden="true"`; heart icon
  is `aria-hidden="true"` with an `.sr-only` "love" so the phrase reads naturally.
- Tooltips/consent button: `.footer-link-btn` resets padding/border/background, inherits font
  at 0.84rem, uses `text-align: start`, hover `--text`, and receives the global focus ring.
- External links flagged `external` include `rel="noreferrer"` (add `noopener` if desired;
  modern browsers imply it for `target="_blank"`).
- Do not make the whole wordmark clickable; it is purely decorative.

## Verification checklist

- [ ] Four columns in the exact order: brand, Product, Support+Legal stack, Tools; 36px gap.
- [ ] Noise overlay is visible subtly (dark: soft-light 0.55; light: multiply 0.28) and
      content sits above it (`.footer > .wrap` z-index 1).
- [ ] "Made with ♥ in the browser" and "© 2026 Rawsto" copy exact.
- [ ] All 28 tools present, 2 columns desktop, 1 column ≤560, hrefs resolve to rawsto.co.
- [ ] Blog item is internal on the blog; no link targets `blog.rawsto.co` from the blog.
- [ ] Wordmark is `aria-hidden`, gradient clipped, opacity 0.18/0.16, fits at 320px.
- [ ] `Privacy choices` only appears with consent configured and invokes the callback.
- [ ] 1024/900/700/560/390/320px checked in both dark and light themes; keyboard focus
      visible on every link and the consent button.
