# Customising Supermart Premium

The theme is built so a custom design is *configured*, not bolted on. There are
four levels — most changes never touch a component file.

| Level | Changes | Skill | Survives theme update |
|---|---|---|---|
| **0 · Site Editor** | colours, fonts, spacing, section order, copy, images | none | yes (stored in the database) |
| **1 · Tokens** | brand palette, type scale, radii, shadows, widths | `theme.json` | no — re-upload needed |
| **2 · Components** | a card, button, header, drawer look | CSS | no — re-upload needed |
| **3 · Structure** | new section, new page template, new block markup | PHP/HTML + CSS | no — re-upload needed |

---

## Level 0 — Site Editor (no code)

`Appearance → Editor`.

- **Styles** (the half-filled circle icon, top right) → *Colors*, *Typography*,
  *Layout*: every preset from `theme.json` appears here. Change `Primary` once and
  buttons, links, badges, the free-shipping bar and the price colour all follow.
- **Templates**: pick `Front Page`, `Product Archive`, `Single Product`,
  `Page – Cart`, `Page – Checkout` and edit blocks in place.
- **Patterns**: `+` → *Patterns* → category **Supermart** — hero, trust bar,
  categories, featured products, testimonials, FAQ, newsletter. Insert,
  duplicate, reorder or delete whole sections.
- **Header / Footer / Cart drawer / Quick view** are *template parts*, edited the
  same way (`+` → *Template parts*).

Edits here are saved in the database as *customised templates*. Re-uploading the
theme zip does **not** overwrite them; the three-dot menu → *Clear customisations*
reverts to the shipped design.

---

## Level 1 — Tokens (`theme.json`)

One edit propagates through every template, pattern and WooCommerce block.

| To change | Edit |
|---|---|
| Brand colours (16 presets) | `settings.color.palette` — `primary`, `primary-dark`, `primary-soft`, `accent`, `ink`, `body`, `muted`, `surface`, `surface-alt`, `border`, `sale`, `warning`, `info` |
| Fonts | `settings.typography.fontFamilies` — `body`, `heading`, `mono` (self-hosted woff2 in `assets/src/fonts/`) |
| Type scale | `settings.typography.fontSizes` — `xs … display` (10 steps) |
| Corner radius | `settings.custom.radius` — `sm` 6 · `md` 10 · `lg` 16 · `xl` 24 (+ pill utilities) |
| Elevation | `settings.custom.shadow` — `soft`, `lift` |
| Glassmorphism | `settings.custom.glass` — `background`, `border`, `blur` |
| Header height | `settings.custom.spacing` — `header-height`, `topbar-height` |
| Content width | `settings.layout` — `contentSize` 80rem / `wideSize` 90rem |
| Free-shipping goal | PHP filter `supermart_free_shipping_threshold` (default `75.0`) |

```php
add_filter( 'supermart_free_shipping_threshold', fn() => 120.0 );
```

After editing: `npm run build` → re-upload the zip (`npm run package` builds it).

---

## Level 2 — Components (`assets/src/css/app.css`)

Single stylesheet, three layers — **`theme < base < components`** — with
WooCommerce/core overrides deliberately unlayered so they always win. Put new
component rules inside `@layer components`; put one-off utilities unlayered.

| Area | Classes |
|---|---|
| Buttons | `.btn` + `--primary` `--accent` `--dark` `--ghost` `--sm` `--block` |
| Cards / sections | `.card` `.card--hover` `.section` `.section--tight` `.section__head` `.eyebrow` |
| Header | `.site-header` `__inner` `__bar` `__brand` `__logo` `__title` `__tagline` `__nav` `__search` `__actions` `__menu-toggle`, `.header-icon-btn`, `.cart-count`, `.supermart-nav`, `.supermart-announcement` |
| Mobile menu | `.mobile-menu` `__panel` `__body` `__link` `__footer` |
| Cart drawer | `.cart-drawer` `__panel` `__header` `__body` `__title` `__empty` `__footer`, `.cart-line` `__media` `__name` `__price` `__remove`, `.cart-total`, `.free-shipping` `__track` `__bar`, `.qty-stepper`, `.overlay__backdrop` `__close` |
| Quick view | `.quick-view` `__panel` `__grid` `__media` `__body` `__title` `__desc` `__state` `__spinner` |
| Commerce | `.price-row` `__current` `__regular`, `.badge-sale`, `.badge-stock`, `.stars`, `.product-gallery`, `.product-summary`, `.supermart-products` |
| Home sections | `.category-tile` `__icon` `__label` `__count`, `.trust-item`, `.testimonial-card`, `.faq-item` `.faq-trigger` `.faq-panel`, `.newsletter` `__form` `__input` `__hint` |
| Footer | `.site-footer`, `.footer-grid` `.footer-title` `.footer-links` `.footer-social` `.footer-payments` `.footer-bottom` `.payment-badge` |
| Motion / state | `.split-line` `.split-word`, `.is-loading`, `.is-scroll-locked`, `.notyf__toast` |

Product grids are the WooCommerce **Product Collection** block — style them via
`.supermart-products` rather than rebuilding markup.

---

## Level 3 — New sections, templates, behaviour

**A new homepage section** = one file in `patterns/`:

```php
<?php
/**
 * Title: Gift boxes — three across
 * Slug: supermart-premium/gift-boxes
 * Categories: supermart, featured
 * Description: What the client sees in the pattern inserter.
 * Keywords: gifts, boxes
 * Viewport Width: 1400
 */
?>
<!-- wp:group {"tagName":"section","className":"section"} -->
  … block markup, classes from Level 2 …
<!-- /wp:group -->
```

Then insert it from the Site Editor, or hard-code it into
`templates/front-page.html`. Keep `theme` out of `wp:template-part` and keep
markup inside the shared container classes or `scripts/check-markup.mjs` fails.

**A new page template** = a file in `templates/` (`page-about.html`,
`single-post.html`, …) following the WordPress template hierarchy.

**New interaction** hooks already exist in `assets/src/js/ui.js`:
`data-swiper`, `data-glightbox`, `data-lucide`, `data-quick-add`,
`data-quick-view`, and the Alpine stores `$store.cart`, `$store.quickView`,
`$store.menu`, `$store.config`. Cart mutations go through the WooCommerce
**Store API** (`/wp-json/wc/store/v1/…`) with the nonce — never jQuery, never
`wc-cart-fragments`.

**After any structural change:** `npm run verify` (PHP lint, theme.json
contract, markup gate, 47 smoke assertions) → `npm run package` → upload the new
zip.

---

## What not to do

- Don't edit theme files through `Appearance → Theme File Editor` — the next
  zip upload overwrites them. Change the source, rebuild, re-upload.
- Don't add jQuery or `wc-cart-fragments` back in; the drawer, quick view and
  cart page all read the same Store API state, and a second source of truth
  desynchronises quantities.
- Don't hard-code hex colours in patterns — use the presets (`has-primary-color`
  etc.) so a palette change (or dark mode) still works.

---

## Requesting a custom design

Say these five things and the change lands in the right layer:

1. **Where** — page + section ("homepage hero", "product card", "footer").
2. **Reference** — a screenshot, Figma link, or "like *this site* but …".
3. **What stays** — e.g. "keep the cart drawer and quick view exactly as is".
4. **Devices** — desktop-first, mobile-first, or both equally.
5. **Copy + images** — real text now, or placeholder to fill later.

Typical turnarounds at this codebase's size:

| Request | Touches |
|---|---|
| New brand palette / fonts | `theme.json` only |
| Different hero layout (centred, full-bleed, video) | `patterns/hero.php` + a few classes |
| New section (gift boxes, blog teasers, countdown) | one new pattern |
| Product card redesign | `.supermart-products` rules |
| New page (About, Contact, FAQ) | one template + patterns |
| Dark mode | palette scale + glass/shadow tokens |
