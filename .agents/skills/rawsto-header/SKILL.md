---
name: rawsto-header
description: Rawsto site header for blog.rawsto.co - sticky blurred nav, two-bar brand, primary links, theme toggle with tooltip, Sign In, and session-aware primary CTA, including responsive rules and link mapping to rawsto.co. Use when building or reviewing the blog header.
---

# Rawsto Header

The header is the shared top chrome of rawsto.co and must look and behave the same on
**blog.rawsto.co**, with links pointed at the correct origin. Source snapshot:
`src/lib/components/Nav.svelte`, `BrandMark.svelte`, `OpenNotesCta.svelte`, `UserMenu.svelte`,
`Tip.svelte`, `src/lib/theme.ts`, and the `/* Nav */` block of `src/routes/layout.css`
(29 Dec 2026).

Read `rawsto-design-system` first (or load its `tokens.css` + `BrandMark.svelte` +
`BrandDefs.svelte`). This skill adds the header structure, behaviour and blog URL mapping.

## Files in this skill

| File | What it is |
| --- | --- |
| [references/BlogHeader.svelte](references/BlogHeader.svelte) | Portable, standalone header for blog.rawsto.co (guest mode, configurable URLs) |
| [references/header.css](references/header.css) | Header-only CSS; assumes `tokens.css` is loaded first |
| [references/Icon.svelte](references/Icon.svelte) | Minimal Phosphor icon set used by the header (`sun`, `moon-stars`, `sign-in`, `arrow-right`) |
| [references/Tip.svelte](references/Tip.svelte) + [references/tipPosition.ts](references/tipPosition.ts) | Exact tooltip component/action (fixed-position, viewport clamped) |
| [references/theme-toggle.ts](references/theme-toggle.ts) | Standalone theme toggle (flip, `.theme-anim`, persist `rawsto-theme`) |
| [references/Nav.upstream.svelte](references/Nav.upstream.svelte) | Exact upstream source for parity checks (uses Tailwind utilities + `#lib` aliases + auth props) |

## Anatomy (exact)

```
<header class="nav">                               sticky, z-40, blurred, 1px bottom border
  <div class="wrap nav-inner">                     68px tall, brand | links | actions
    <a class="brand" href="..." aria-label="Rawsto home">
      <BrandMark /> Rawsto                         30px mark, gap 9px, Bricolage 700 1.14rem
    </a>
    <nav class="nav-links" aria-label="Main">
      Features · Pricing · Guides · Contact        12px/8px padding, 0.9rem/500, muted
    </nav>
    <div class="nav-actions">
      <button class="icon-btn tool" aria-label="Switch theme">sun | moon-stars + Tip</button>
      <a class="btn btn-ghost btn-sm" href=".../signin">sign-in icon Sign In</a>
      <a class="btn btn-primary btn-sm nav-cta" href=".../n">Start writing →</a>
    </div>
  </div>
</header>
```

### Styling contract

- `.nav`: `position: sticky; top: 0; z-index: 40; background: color-mix(in srgb, var(--bg) 78%, transparent); backdrop-filter: blur(14px); border-bottom: 1px solid var(--border)`.
- `.nav-inner`: flex, vertically centred, `justify-content: space-between`, `gap: 20px` (12px at
  ≤380px), `height: 68px`. `.wrap` supplies max-width 1360px + inline padding.
- `.brand`: `.brand` + `.brand-mark` primitives from the design system. The wordmark text is
  literal `Rawsto`. `aria-label="Rawsto home"` (or `Rawsto blog home` if brand links to `/`).
- `.nav-links a`: padding `8px 12px`, radius 8px, `0.9rem/500`, muted; hover text becomes
  `--text` and background `--ghost-hover`. Gap between links is 4px. There is **no active
  state** and no `aria-current` in the current source - do not invent pill highlights.
- Theme toggle: `.icon-btn.tool` 36×36, border `--border`, muted icon; hover text + ghost wash,
  active scale 0.96. Two 1em icons are stacked in the button and CSS shows only the relevant
  one: `.icon-sun { display: none }`, `[data-theme='light'] .icon-sun { display: inline-block }`,
  `[data-theme='light'] .icon-moon { display: none }`.
- Sign In: `.btn .btn-ghost .btn-sm` with a 0.95em sign-in icon before the label.
- CTA: `.btn .btn-primary .btn-sm .nav-cta`. Guest copy is **Start writing** (label) with a
  trailing arrow-right icon; at ≤380px the label swaps to **Start** (`.nav-cta-short`,
  `aria-hidden="true"`), while the anchor keeps the full `aria-label`
  "Open the notepad and start writing". If the session is known and signed in, copy becomes
  **Open your notes** / short **My notes**, `aria-label="Open your notes workspace"` (upstream
  `notes-cta.ts`). There is no arrow-less variant.

Exact CSS lives in [references/header.css](references/header.css).

## Behaviour

- **Theme toggle**: calls `toggleTheme()`. It flips `html[data-theme]` dark ⇄ light, adds
  `.theme-anim` for 420ms, and saves `rawsto-theme` in `localStorage`. The pre-paint boot
  script in `rawsto-design-system/references/theme-boot.js` restores it before paint. On the
  standalone blog there is no server settings sync; do not call the main app's
  `persistSettings`.
- **Tooltip**: label "Switch theme", shown on hover/focus-visible through `.tool` + `Tip.svelte`
  (`tipPosition` clamps to the viewport, 8px margin). The button still has `aria-label`.
- **Sticky offset**: `html { scroll-padding-block-start: 84px; }` (from `tokens.css`) keeps
  anchors clear of the 68px header + border. Do not set a different header height without
  updating it.
- **Auth mode**: on the main app, `Nav` takes `{ user, premium }`; when `user` exists the
  Sign In button is replaced by `UserMenu`: a 36px-high pill chip (`.user-chip`, radius 999px,
  border `--border`, 26px avatar/initial + truncated name max 150px) that opens a context menu
  with `Dashboard` (admin) / `Subscription` (premium) / `Get Premium` (free), `Help & Support`,
  and `Sign Out` (danger). On blog.rawsto.co, unless the blog shares the main app session,
  render the guest header: **Sign In** links to `https://rawsto.co/signin`, CTA links to
  `https://rawsto.co/n`.

## Blog URL mapping

`BlogHeader.svelte` defaults to these links (all overridable via props):

| Item | Label | Href on blog.rawsto.co | Notes |
| --- | --- | --- | --- |
| Brand | `Rawsto` | `/` (`brandHref`) | Blog home. Set to `https://rawsto.co` if the brand should return to the product. `brandLabel` defaults to `Rawsto home`. |
| Main link | Features | `https://rawsto.co/features` | Main app page |
| Main link | Pricing | `https://rawsto.co/pricing` | Main app page |
| Main link | Guides | `/guide` (`guideHref`) | The blog's guide listing |
| Main link | Contact | `https://rawsto.co/contact` | Main app page (Contact = Help & Support) |
| Theme | - | - | Local toggle, no navigation |
| Sign In | Sign In | `https://rawsto.co/signin` (`signInHref`) | Hidden at ≤560 by `.nav-actions .btn-ghost` |
| CTA | Start writing / Start | `https://rawsto.co/n` (`ctaHref`) | Primary conversion action |

- Never hardcode relative `/features`, `/pricing`, `/contact`, `/signin`, `/n` on the blog
  subdomain; they would 404 there. Resolve every main-app path against `appOrigin`
  (`https://rawsto.co`).
- Only the blog's own guide pages (`/guide`, `/guide/{slug}`) stay relative.
- If the product changes the header IA (for example adds a `Blog` nav item), keep the order
  brand → links → actions, keep 4-6 concise links, and update this table + the component
  together.

## Responsive contract

| Width | Result |
| --- | --- |
| `> 900px` | Full header: brand, four nav links, theme toggle, Sign In, CTA with long label |
| `901px` and below (`≤900px`) | `.nav-links { display: none }` - links are intentionally hidden; footer carries site links. **Do not add a hamburger menu unless product explicitly asks**; current rawsto.co has none. |
| `≤560px` | `.nav-actions .btn-ghost { display: none }` hides Sign In; theme toggle + CTA remain. `.btn` padding becomes 11px 15px. |
| `≤380px` | `.nav-cta-long` hides, `.nav-cta-short` shows (`Start`), `.nav-inner` gap narrows to 12px. |
| `320px` | Brand + theme + short CTA fit on one line without wrapping or horizontal scroll. |

Header stays 68px tall at all widths; the mobile CTA is still the inverted primary button and
the page must keep `scroll-padding-block-start: 84px`.

## Accessibility

- `<header>` landmark containing `<nav aria-label="Main">`.
- Brand link has an explicit `aria-label`; icon-only theme button has `aria-label="Switch theme"`
  and a tooltip. Decorative icons are `aria-hidden="true"` / `focusable="false"`.
- `<a class="skip-link" href="#main">Skip to content</a>` must be the first focusable element
  in the page layout, before the header; `<main id="main">` wraps page content.
- Keep `:focus-visible` outlines from `tokens.css` (2px `--ring`, 2px offset).
- CTA short label is `aria-hidden="true"`; accessible name comes from the link's `aria-label`
  so it stays "Start writing" even when visually shortened.
- On the main app, skip link CSS `.skip-link` is in `tokens.css`.

## Root layout integration checklist

```svelte
<!-- app.html: <html lang="en" data-theme="dark"> + inline theme-boot.js in <head> -->
<BrandDefs />
<a class="skip-link" href="#main">Skip to content</a>
<BlogHeader appOrigin="https://rawsto.co" guideHref="/guide" />
<main id="main">{@render children()}</main>
<BlogFooter ... />
```

- [ ] `BrandDefs` is rendered once, before any `BrandMark` usage.
- [ ] `Theme boot` script is inline in `<head>` before CSS/body (no theme flash on reload).
- [ ] Links resolve to `https://rawsto.co/...` on the blog subdomain; Guides → `/guide`.
- [ ] Theme toggle flips `data-theme`, shows the right sun/moon icon, persists `rawsto-theme`,
      and the tooltip is keyboard reachable.
- [ ] At 900, 560, 380 and 320px the header matches the table above; no Sign In at ≤560 and
      CTA reads "Start" at ≤380.
- [ ] Keyboard focus order: skip link → brand → nav links → theme → Sign In → CTA.
- [ ] Header works in both themes: background blur, border, muted links, primary button
      contrast.
