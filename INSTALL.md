# Installing Supermart Premium (no Docker required)

You need **WordPress 6.6+**, **PHP 8.0+** and **WooCommerce 8.3+** (the cart,
checkout, shop and product templates use WooCommerce Blocks).

The archive is committed at `packages/supermart-premium-1.0.0.zip` in this
repository (open the file on GitHub → **Download raw file**). Rebuild it any time
with `npm run package`.

Pick whichever way you already run WordPress.

---

## Option A — LocalWP (easiest, free, no terminal)

1. Download **Local** from <https://localwp.com> and install it.
2. `+` → *Create a new site* → name it `supermart` → **Preferred** environment →
   *Create site*.
3. In Local, click **WP Admin** (user/pass are shown in the *Database* tab → you
   set them at creation).
4. In wp-admin: **Appearance → Themes → Add New → Upload Theme** →
   choose `supermart-premium-1.0.0.zip` → **Install Now** → **Activate**.
5. Continue with **After activation** below.

## Option B — XAMPP / WAMP / MAMP (manual)

1. Install XAMPP and start **Apache** + **MySQL**.
2. Put WordPress in `htdocs` (download from <https://wordpress.org/download/>),
   create a database in phpMyAdmin, run `http://localhost/wordpress/wp-admin/install.php`.
3. Unzip the theme archive and copy the **`supermart-premium`** folder into
   `htdocs/wordpress/wp-content/themes/`.
4. **Appearance → Themes → Activate** *Supermart Premium*.
5. Continue with **After activation** below.

## Option C — any live host

Upload the zip via **Appearance → Themes → Add New → Upload Theme**, or copy the
`supermart-premium` folder to `wp-content/themes/` over SFTP, then activate.

---

## After activation

### 1. Permalinks (required for the Store API and pretty shop URLs)

**Settings → Permalinks → Post name → Save Changes.**

### 2. WooCommerce

**Plugins → Add New** → search **WooCommerce** → *Install Now* → *Activate*.
Skip the onboarding wizard (or walk through it, it is harmless).

Then **WooCommerce → Settings → Advanced** and confirm:

| Page | Should be |
|---|---|
| Shop page | `Shop` |
| Cart page | `Cart` |
| Checkout page | `Checkout` |

If the pages are missing, WooCommerce offers a **Create default pages** button on
that screen, or create them yourself and put these blocks in the page body:
`Cart` → *Cart block*, `Checkout` → *Checkout block*.

### 3. Home page

**Settings → Reading → Your homepage displays → A static page** → Homepage:
`Home`. The theme's `front-page.html` template renders the hero, categories,
featured products, testimonials, FAQ and newsletter on that page.

### 4. Products

**Fastest — WooCommerce sample data (comes with images):**

**WooCommerce → Products → Import** → *Choose file* →
`wp-content/plugins/woocommerce/sample-data/sample_products.csv` →
*Continue* → *Run the importer*. Nine products with photos appear.

**Or add your own:** **Products → Add New** — title, price, short description,
featured image. Categories used by the theme's patterns:
`Fresh produce`, `Bakery`, `Dairy & eggs`, `Pantry`, `Drinks`.

The theme also ships six demo photos in `demo/img/` (inside the theme folder) that
you can drag into **Media → Add New** if you want product imagery immediately.

### 5. Logo (optional)

**Appearance → Customize → Site Identity → Logo**. Without a logo the header
shows the site title and tagline instead — both editable in the Site Editor.

### 6. Free-shipping threshold

The cart drawer's progress bar defaults to **75** in the shop currency. Match it
to your real shipping zone, either in the theme:

```php
add_filter( 'supermart_free_shipping_threshold', fn() => 100.0 );
```

…or leave it and set a free-shipping method with the same minimum in
**WooCommerce → Settings → Shipping**.

---

## Check that everything works

| Where | What to confirm |
|---|---|
| Front page | Hero, category tiles, product grid with photos |
| Shop page | Product grid, sorting dropdown, pagination |
| A product | Gallery, price, quantity, *Add to cart* |
| Click the cart icon | Drawer slides in, free-shipping bar fills, quantities update **without a page reload** |
| Cart page | Line items, totals, checkout button |
| Checkout | Fields render and the order can be placed |

If the cart icon shows nothing: open the browser console — the theme expects
`SupermartSettings.storeApiUrl` and a valid REST nonce, which WordPress prints for
logged-in and guest visitors alike. A failing request usually means
**permalinks are still on "Plain"** or a security plugin is stripping the
`X-WP-Nonce` header.

If the drawer works but the cart page is empty, the Cart page is missing the
**Cart block** — see step 2.

---

## Editing the design

- **Site Editor** (`Appearance → Editor`): templates, header/footer parts, and
  every pattern section (hero, categories, testimonials, FAQ, newsletter).
- **Colours / fonts / spacing**: `theme.json` in the theme folder.
- **Component styles** (cards, buttons, drawer, header): `assets/src/css/app.css`.
  After editing source files run `npm install && npm run build` on a machine with
  Node 20+ and re-upload `assets/dist/`.

## Updating the theme after a design change

Every redesign ships the same way — **no copy-pasting of files**.

1. The change is made in the theme's source (this repository), on a branch, and
   merged to `main`.
2. The archive is rebuilt with a **new version number**, so the file you
   download is named differently each time:

   ```bash
   npm run build
   npm run package -- --bump minor   # 1.0.0 → 1.1.0 → packages/supermart-premium-1.1.0.zip
   ```

3. You open the new `packages/supermart-premium-<version>.zip` on GitHub →
   **Download raw file**.
4. In wp-admin: **Appearance → Themes → Add New → Upload Theme** → choose the
   new zip → WordPress offers **“Replace current with uploaded”** → confirm.

That is the whole loop: two minutes, and it works for a colour change or a
completely new homepage.

### What survives the replace, and what does not

| | |
|---|---|
| **Survives** | Everything in the database: Site Editor customisations, products, categories, orders, customers, settings, menus, media. |
| **Replaced** | Every file inside `wp-content/themes/supermart-premium/` — templates, patterns, CSS, JS, PHP. |

So: customise through the **Site Editor**, not the Theme File Editor. Edits made
in `Appearance → Theme File Editor` are theme files, and the next zip replaces
them without warning.

### Rolling back

Older archives stay in the repository's git history: open `packages/` → **History**
→ pick the previous version → download that zip → *Replace current with uploaded*
again. Products and settings are untouched either way.

### When a file paste is still the right answer

| Situation | Delivery |
|---|---|
| Any visual or structural change | New zip → *Replace current with uploaded* (default) |
| A one-line tweak, and you have already edited theme files yourself | Exact file + line, so nothing of yours is lost |
| You want to review before applying | A diff/patch of just the changed files |
| A change to `theme.json` only | One-file paste, then re-save permalinks — no rebuild needed |

If you have been editing the theme's files directly, say so before the change is
made: the new zip would overwrite that work, and it is easier to fold your edits
into the source first.

## Troubleshooting

| Symptom | Fix |
|---|---|
| "The package could not be installed. No valid themes are included." | You zipped the *folder containing* the theme. Zip the `supermart-premium` folder itself (the archive must contain `supermart-premium/style.css`). |
| Theme installs but the page is unstyled | `assets/dist/` is missing — run `npm run build` and re-upload the theme. |
| Cart drawer never opens | Permalinks not set to *Post name*, or the REST API is blocked by a plugin. |
| Shop page shows the blog | WooCommerce inactive, or the Shop page isn't assigned in WooCommerce settings. |
