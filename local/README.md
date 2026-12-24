# Local WordPress sandbox

Runs the real thing — WordPress + WooCommerce with this theme activated and six
demo products (with images) created automatically.

```bash
cd local
docker compose up -d      # WordPress + MariaDB
./setup.sh                # core install, WooCommerce, theme, pages, products
```

Then open:

| URL | What |
|---|---|
| <http://localhost:8080> | Storefront (theme `front-page.html`) |
| <http://localhost:8080/shop/> | Product archive (`archive-product.html`) |
| <http://localhost:8080/wp-admin/site-editor.php> | Edit templates, parts, patterns |
| <http://localhost:8080/wp-admin/> | `admin` / `admin` |

## Working loop

The theme directory is bind-mounted from the repo root, so:

```bash
npm run build      # on the host, in the repo root
```

…is picked up immediately by the container. WordPress caches nothing that needs
clearing for CSS/JS because asset URLs are hashed from the Vite manifest.

## Notes

- Requires Docker Desktop (or any Docker Engine) — nothing else.
- `setup.sh` is idempotent; re-running it will not duplicate pages or products.
- The site is at `http://localhost:8080`; if you change that port, update
  `SITE_URL` in `setup.sh` and run `wp option update siteurl/home`.
- To wipe everything: `docker compose down -v`.
- Tested image: `wordpress:6.7-php8.2-apache` + WooCommerce (latest). The theme's
  WooCommerce templates need **WooCommerce ≥ 8.3** (Block templates).
