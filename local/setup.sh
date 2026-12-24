#!/usr/bin/env bash
#
# One-shot WordPress + WooCommerce provisioning for the Supermart Premium theme.
# Idempotent: safe to re-run (it skips anything that already exists).
#
#   cd local && ./setup.sh
#
set -euo pipefail
cd "$(dirname "$0")"

SITE_URL="http://localhost:8080"
THEME="supermart-premium"
THEME_PATH="/var/www/html/wp-content/themes/${THEME}"
ADMIN_USER="admin"
ADMIN_PASS="admin"
ADMIN_EMAIL="admin@example.com"

wp() { docker compose run --rm --no-deps cli "$@"; }
step() { printf '\n\033[1;32m▸ %s\033[0m\n' "$1"; }

step "Waiting for WordPress at ${SITE_URL}"
for _ in $(seq 1 90); do
  curl -fsS "${SITE_URL}/wp-login.php" >/dev/null 2>&1 && break
  sleep 2
done
curl -fsS "${SITE_URL}/wp-login.php" >/dev/null || { echo "WordPress did not start. Check: docker compose logs wordpress"; exit 1; }

step "Core install"
if ! wp core is-installed >/dev/null 2>&1; then
  wp core install \
    --url="${SITE_URL}" \
    --title="Supermart Premium" \
    --admin_user="${ADMIN_USER}" \
    --admin_password="${ADMIN_PASS}" \
    --admin_email="${ADMIN_EMAIL}" \
    --skip-email
else
  echo "  already installed"
fi

step "Pretty permalinks"
wp rewrite structure '/%postname%/' --hard
wp rewrite flush --hard

step "WooCommerce"
if ! wp plugin is-installed woocommerce >/dev/null 2>&1; then
  wp plugin install woocommerce --activate
else
  wp plugin activate woocommerce
fi

step "Theme"
wp theme activate "${THEME}"
wp theme list --status=active

step "Pages (Home / Shop / Cart / Checkout)"
ensure_page() { # title slug content_var
  local title="$1" slug="$2" content="$3" id
  id=$(wp post list --post_type=page --name="${slug}" --field=ID --format=ids)
  if [ -z "${id}" ]; then
    id=$(wp post create --post_type=page --post_title="${title}" --post_name="${slug}" --post_status=publish --post_content="${content}" --porcelain)
  fi
  echo "${id}"
}

HOME_ID=$(ensure_page "Home" "home" "")
SHOP_ID=$(ensure_page "Shop" "shop" "")
CART_ID=$(ensure_page "Cart" "cart" '<!-- wp:woocommerce/cart /-->')
CHECKOUT_ID=$(ensure_page "Checkout" "checkout" '<!-- wp:woocommerce/checkout /-->')

wp option update show_on_front page
wp option update page_on_front "${HOME_ID}"
wp option update woocommerce_shop_page_id "${SHOP_ID}"
wp option update woocommerce_cart_page_id "${CART_ID}"
wp option update woocommerce_checkout_page_id "${CHECKOUT_ID}"
wp option update woocommerce_coming_soon no 2>/dev/null || true

step "Demo products (with images from demo/img)"
add_product() { # name regular sale image
  local name="$1" regular="$2" sale="$3" image="$4" id existing
  existing=$(wp post list --post_type=product --title="${name}" --field=ID --format=ids)
  if [ -n "${existing}" ]; then
    echo "  = ${name} exists"
    return
  fi
  id=$(wp wc product create --name="${name}" --type=simple --regular_price="${regular}" \
        ${sale:+--sale_price="${sale}"} --status=publish --user="${ADMIN_USER}" --porcelain)
  local attachment
  attachment=$(wp media import "${THEME_PATH}/demo/img/${image}.jpg" --title="${name}" --porcelain)
  wp post meta update "${id}" _thumbnail_id "${attachment}" >/dev/null
  echo "  + ${name} (#${id})"
}

add_product "Organic Avocados"     "4.90" "3.90" avocado
add_product "Sourdough Loaf"       "5.50" ""     bread
add_product "Free-range Eggs"      "6.20" ""     eggs
add_product "Cold-pressed Juice"   "7.80" "6.50" juice
add_product "Greek Yoghurt"        "3.40" ""     yoghurt
add_product "Cherry Tomatoes"      "2.60" ""     tomatoes

step "Product categories"
for cat in "Fresh produce" "Bakery" "Dairy & eggs" "Drinks"; do
  wp term create product_cat "${cat}" --slug="$(echo "${cat}" | tr '[:upper:]& ' '[:lower:]-')" >/dev/null 2>&1 || true
done

step "Done"
printf '\n  Site      : %s\n  Admin     : %s/wp-admin  (%s / %s)\n  Editor    : %s/wp-admin/site-editor.php\n  Theme     : %s\n' \
  "${SITE_URL}" "${SITE_URL}" "${ADMIN_USER}" "${ADMIN_PASS}" "${SITE_URL}" "${THEME}"
