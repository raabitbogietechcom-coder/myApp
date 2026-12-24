/**
 * Builds a static 4-page demo of the theme using the REAL parts/patterns and
 * the compiled CSS/JS from assets/dist — plus demo photography.
 *
 * Output: demo/{index,shop,product,cart}.html  (gitignored; images are tracked)
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const strip = (src) =>
  src
    .replace(/esc_url\(\s*home_url\(\s*'([^']*)'\s*\)\s*\)/g, '$1')
    .replace(/esc_(?:html|attr)_(?:e|__)\(\s*'((?:[^'\\]|\\.)*)'\s*,\s*'supermart-premium'\s*\)/g, '$1')
    .replace(/<\?php[\s\S]*?\?>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '');

/* Demo routes: the theme's WP permalinks → static pages. */
const ROUTES = {
  '/shop/': 'shop.html',
  '/shop/?on_sale=1': 'shop.html',
  '/cart/': 'cart.html',
  '/checkout/': 'cart.html',
  '/my-account/': 'index.html',
  '/my-account/orders/': 'cart.html',
  '/shipping-returns/': 'index.html',
  '/contact/': 'index.html',
  '/product/avocados/': 'product.html',
};

const links = (html) =>
  html.replace(/href="(\/[^"]*)"/g, (_, url) => {
    if (ROUTES[url]) return `href="${ROUTES[url]}"`;
    if (url.startsWith('/product-category/')) return 'href="shop.html"';
    return 'href="index.html"';
  });

const layout = (parts) => links(parts);
const part = (n) => layout(strip(readFileSync(`parts/${n}.html`, 'utf8')));
const pattern = (n) => layout(strip(readFileSync(`patterns/${n}.php`, 'utf8')));

/* -------------------------------------------------------------------------- */
/* Catalogue                                                                  */
/* -------------------------------------------------------------------------- */

const PRODUCTS = [
  { id: 1, name: 'Organic Avocados', meta: '3 pack · Hass', price: 490, img: 'avocado', cat: 'Fresh produce', sale: true, rating: '5.0', reviews: 42 },
  { id: 2, name: 'Sourdough Loaf', meta: 'Baked at 6am', price: 550, img: 'bread', cat: 'Bakery', sale: false, rating: '4.8', reviews: 31 },
  { id: 3, name: 'Free-range Eggs', meta: 'Dozen · large', price: 620, img: 'eggs', cat: 'Dairy & eggs', sale: false, rating: '4.9', reviews: 58 },
  { id: 4, name: 'Cold-pressed Juice', meta: 'Orange · 1L', price: 780, img: 'juice', cat: 'Drinks', sale: true, rating: '4.7', reviews: 19 },
  { id: 5, name: 'Greek Yoghurt', meta: '500g · thick', price: 340, img: 'yoghurt', cat: 'Dairy & eggs', sale: false, rating: '4.6', reviews: 24 },
  { id: 6, name: 'Cherry Tomatoes', meta: '250g punnet', price: 260, img: 'tomatoes', cat: 'Fresh produce', sale: false, rating: '4.9', reviews: 37 },
];

const money = (cents) => `$${(cents / 100).toFixed(2)}`;

const card = (p) => `
      <div class="wp-block-post">
        <div class="wp-block-woocommerce-product-image">
          <img src="img/${p.img}.jpg" alt="${p.name}" width="1024" height="1024" loading="lazy" />
          ${p.sale ? '<div class="wc-block-components-product-sale-badge">Sale</div>' : ''}
          <button type="button" class="quick-view-trigger" onclick="demoQuickView(${p.id})" aria-label="Quick view ${p.name}"></button>
        </div>
        <h3 class="wp-block-post-title"><a href="product.html">${p.name}</a></h3>
        <p class="text-xs text-muted m-0">${p.meta}</p>
        <div class="wp-block-woocommerce-product-price">${money(p.price)}</div>
        <div class="wp-block-woocommerce-product-button">
          <button type="button" class="wp-element-button" onclick="demoAdd(${p.id})">Add to cart</button>
        </div>
      </div>`;

const grid = (list) =>
  `<div class="wp-block-woocommerce-product-collection grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">${list
    .map(card)
    .join('')}
  </div>`;

/* -------------------------------------------------------------------------- */
/* Shared shell                                                               */
/* -------------------------------------------------------------------------- */

const dist = readdirSync('assets/dist/assets');
const css = dist.filter((f) => /^app-.*\.css$/.test(f)).sort().pop();
const js = dist.filter((f) => /^app-.*\.js$/.test(f)).sort().pop();

const DEMO_CSS = `<style>
  .quick-view-trigger{position:absolute;inset:0;background:transparent;border:0;cursor:zoom-in;border-radius:inherit}
  .quick-view-trigger:focus-visible{outline:2px solid var(--color-primary);outline-offset:-2px}
  .demo-nav{position:fixed;left:50%;transform:translateX(-50%);bottom:1rem;z-index:80;display:flex;gap:.25rem;padding:.375rem;border-radius:999px;background:rgba(15,23,42,.92);backdrop-filter:blur(10px);box-shadow:0 16px 40px rgb(15 23 42/.35)}
  .demo-nav a{color:#e2e8f0;font-size:.8125rem;font-weight:600;text-decoration:none;padding:.5rem .875rem;border-radius:999px}
  .demo-nav a:hover{background:rgba(255,255,255,.12);color:#fff}
  .demo-nav a[aria-current="page"]{background:var(--color-primary);color:#fff}
  .demo-badge{position:fixed;top:.75rem;right:.75rem;z-index:90;font:600 11px/1 var(--font-sans);letter-spacing:.06em;text-transform:uppercase;color:#fff;background:rgba(15,23,42,.85);padding:.5rem .75rem;border-radius:999px;backdrop-filter:blur(6px)}
</style>`;

const DEMO_JS = `<script type="module">
const CATALOGUE = ${JSON.stringify(
  Object.fromEntries(PRODUCTS.map((p) => [p.id, { name: p.name, price: p.price, img: p.img, meta: p.meta, cat: p.cat, rating: p.rating, reviews: p.reviews }])),
)};
const waitFor = (fn, tries = 60) => new Promise((resolve) => {
  const tick = () => { const value = fn(); if (value || tries-- <= 0) return resolve(value); setTimeout(tick, 50); };
  tick();
});

const plain = { currency_code: 'USD', currency_symbol: '$', currency_minor_unit: 2 };
const line = (p, qty) => ({ ...plain, price: String(p.price * qty) });

let itemSeq = 0;
function pushCart(store, lines) {
  const items = lines.map(({ id, qty }) => {
    const p = CATALOGUE[id];
    return {
      key: 'demo-' + id,
      id,
      name: p.name,
      permalink: 'product.html',
      quantity: qty,
      variation: [],
      images: [{ thumbnail: 'img/' + p.img + '.jpg', src: 'img/' + p.img + '.jpg', alt: p.name }],
      prices: line(p, qty),
    };
  });
  const total = items.reduce((sum, i) => sum + Number(i.prices.price), 0);
  store.apply({ items, items_count: items.reduce((sum, i) => sum + i.quantity, 0), totals: { ...plain, total_items: String(total) } });
}

const state = [{ id: 1, qty: 2 }, { id: 2, qty: 1 }];

const store = await waitFor(() => window.Alpine?.store('cart'));
if (store) {
  store.add = async (id, qty = 1) => {
    const existing = state.find((row) => row.id === Number(id));
    if (existing) existing.qty += qty; else state.push({ id: Number(id), qty });
    pushCart(store, state);
    store.open = true;
  };
  store.setQuantity = async (key, qty) => {
    const id = Number(String(key).replace('demo-', ''));
    const row = state.find((entry) => entry.id === id);
    if (!row) return;
    if (qty < 1) return store.remove(key);
    row.qty = qty;
    pushCart(store, state);
  };
  store.remove = async (key) => {
    const id = Number(String(key).replace('demo-', ''));
    const index = state.findIndex((entry) => entry.id === id);
    if (index > -1) state.splice(index, 1);
    pushCart(store, state);
  };
  pushCart(store, state);
}

window.demoAdd = (id, qty = 1) => window.Alpine?.store('cart')?.add(id, qty);
window.demoQuickView = (id) => {
  const quick = window.Alpine?.store('quickView');
  const p = CATALOGUE[id];
  if (!quick || !p) return;
  quick.error = null;
  quick.loading = false;
  quick.product = {
    id, name: p.name, permalink: 'product.html',
    shortDescription: 'Picked this morning from our partner growers. ' + p.meta + ' — delivered chilled and ready to use.',
    prices: { ...plain, price: String(p.price), regular_price: String(p.price + 200), sale_price: String(p.price) },
    images: [{ src: 'img/' + p.img + '.jpg', alt: p.name }],
    categories: [{ name: p.cat }],
    averageRating: p.rating, reviewCount: p.reviews,
    inStock: true, purchasable: true, quantityMinimum: 1, addToCartText: 'Add to cart',
  };
  quick.open = true;
};
</script>`;

const nav = (current) => `
<nav class="demo-nav" aria-label="Demo pages">
  <a href="index.html"${current === 'home' ? ' aria-current="page"' : ''}>Home</a>
  <a href="shop.html"${current === 'shop' ? ' aria-current="page"' : ''}>Shop</a>
  <a href="product.html"${current === 'product' ? ' aria-current="page"' : ''}>Product</a>
  <a href="cart.html"${current === 'cart' ? ' aria-current="page"' : ''}>Cart</a>
</nav>
<span class="demo-badge">Static demo · theme CSS</span>`;

/* -------------------------------------------------------------------------- */
/* Sections                                                                   */
/* -------------------------------------------------------------------------- */

const hero = `
<section class="section container-wide">
  <div class="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.02fr_1fr]">
    <div class="flex flex-col items-start gap-5">
      <p class="eyebrow m-0"><i data-lucide="truck"></i><span>Same-day delivery</span></p>
      <h1 class="m-0 font-heading text-4xl font-extrabold leading-[1.05] tracking-tight text-ink lg:text-display">Groceries worth the trip — without the trip.</h1>
      <p class="m-0 max-w-xl text-lg leading-relaxed text-body">Market-fresh produce, bakery staples and pantry essentials, picked the same morning and at your door before dinner. Free next-day delivery on qualifying orders.</p>
      <div class="flex flex-wrap items-center gap-3">
        <a class="btn btn--primary" href="shop.html">Shop the market</a>
        <a class="btn btn--ghost" href="shop.html">See weekly offers</a>
      </div>
      <div class="mt-1 flex flex-wrap items-center gap-5 text-sm font-semibold text-ink">
        <span class="inline-flex items-center gap-2"><i data-lucide="check" class="text-primary"></i>Free returns within 7 days</span>
        <span class="inline-flex items-center gap-2"><i data-lucide="clock" class="text-primary"></i>2-hour delivery slots</span>
      </div>
    </div>

    <div class="relative">
      <img src="img/hero.jpg" alt="Fresh groceries: sourdough, milk, herbs, tomatoes and eggs" width="1376" height="768" class="w-full rounded-xl shadow-lift" />
      <div class="absolute -bottom-5 -left-4 hidden items-center gap-3 rounded-lg bg-white p-3 pr-5 shadow-lift sm:flex">
        <span class="inline-flex h-10 w-10 items-center justify-center rounded-md bg-primary-soft text-primary-dark"><i data-lucide="truck" class="h-5 w-5"></i></span>
        <span class="flex flex-col"><strong class="text-sm font-bold text-ink">Free delivery</strong><span class="text-xs text-muted">on orders over $75</span></span>
      </div>
    </div>
  </div>
</section>`;

const pageShell = (title, current, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title} — Supermart Premium</title>
<link rel="stylesheet" href="/assets/dist/assets/${css}" />
${DEMO_CSS}
</head>
<body class="wp-site-blocks">
${part('header')}
${body}
${part('footer')}
${part('cart-drawer')}
${part('quick-view')}
${nav(current)}
<script type="module" src="/assets/dist/assets/${js}"></script>
${DEMO_JS}
</body>
</html>`;

/* -------------------------------------------------------------------------- */
/* Pages                                                                      */
/* -------------------------------------------------------------------------- */

writeFileSync(
  'demo/index.html',
  pageShell(
    'Home',
    'home',
    `<main id="supermart-main" class="site-main">
${hero}
${pattern('trust-bar')}
${pattern('categories')}
<section class="section container-wide supermart-products">
  <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div class="section__head">
      <p class="eyebrow m-0">Customer favourites</p>
      <h2 class="mt-3 mb-2 font-heading text-3xl font-extrabold text-ink lg:text-4xl">Flying off the shelves</h2>
      <p class="m-0 text-body">The products our neighbours reorder the most.</p>
    </div>
    <a class="btn btn--ghost btn--sm" href="shop.html">Browse all</a>
  </div>
  ${grid(PRODUCTS)}
</section>
${pattern('testimonials')}
${pattern('faq')}
${pattern('newsletter')}
</main>`,
  ),
);

writeFileSync(
  'demo/shop.html',
  pageShell(
    'Shop',
    'shop',
    `<main id="supermart-main" class="site-main container-wide py-10">
  <p class="mb-4 text-sm text-muted"><a class="text-muted no-underline hover:underline" href="index.html">Home</a> &nbsp;/&nbsp; Shop</p>
  <div class="mb-8">
    <h1 class="m-0 font-heading text-3xl font-extrabold text-ink lg:text-4xl">Shop</h1>
    <p class="m-0 mt-2 max-w-2xl text-body">Everything you need for the week, price-matched against the big chains.</p>
  </div>
  <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
    <p class="m-0 text-sm text-muted">Showing 1–6 of 6 results</p>
    <select class="rounded-md border border-border bg-white px-3 py-2 text-sm text-ink" aria-label="Sort products">
      <option>Default sorting</option><option>Sort by popularity</option><option>Sort by price: low to high</option><option>Sort by price: high to low</option>
    </select>
  </div>
  ${grid(PRODUCTS)}
  <nav class="mt-10 flex justify-center gap-2" aria-label="Pagination">
    <span class="btn btn--primary btn--sm">1</span>
    <a class="btn btn--ghost btn--sm" href="shop.html">2</a>
    <a class="btn btn--ghost btn--sm" href="shop.html">Next</a>
  </nav>
</main>`,
  ),
);

const feature = PRODUCTS[0];

writeFileSync(
  'demo/product.html',
  pageShell(
    feature.name,
    'product',
    `<main id="supermart-main" class="site-main container-wide py-10">
  <p class="mb-6 text-sm text-muted"><a class="text-muted no-underline hover:underline" href="index.html">Home</a> &nbsp;/&nbsp; <a class="text-muted no-underline hover:underline" href="shop.html">Shop</a> &nbsp;/&nbsp; ${feature.cat}</p>

  <div class="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_1fr]">
    <div class="product-gallery">
      <img class="w-full rounded-xl border border-border bg-white" src="img/${feature.img}.jpg" alt="${feature.name}" width="1024" height="1024" />
      <div class="mt-3 grid grid-cols-4 gap-3">
        ${['avocado', 'bread', 'tomatoes', 'juice']
          .map(
            (img, i) =>
              `<img class="w-full rounded-md border ${i === 0 ? 'border-primary' : 'border-border'} bg-white" src="img/${img}.jpg" alt="" width="200" height="200" />`,
          )
          .join('')}
      </div>
    </div>

    <div class="flex flex-col gap-3">
      <p class="m-0 text-xs font-bold uppercase tracking-widest text-primary-dark">${feature.cat}</p>
      <h1 class="m-0 font-heading text-3xl font-extrabold leading-tight text-ink lg:text-4xl">${feature.name}</h1>
      <p class="stars m-0" aria-label="Rated 5 out of 5">
        <i data-lucide="star"></i><i data-lucide="star"></i><i data-lucide="star"></i><i data-lucide="star"></i><i data-lucide="star"></i>
        <span class="stars__label">${feature.rating} (${feature.reviews} reviews)</span>
      </p>
      <div class="price-row">
        <span class="price-row__current">${money(feature.price)}</span>
        <span class="price-row__regular">${money(feature.price + 200)}</span>
        <span class="badge-sale">Sale</span>
      </div>
      <p class="m-0 text-body leading-relaxed">Picked this morning from our partner growers. ${feature.meta} — delivered chilled and ready to use. A customer favourite for good reason.</p>

      <div class="mt-2 flex flex-wrap items-center gap-3">
        <div class="qty-stepper">
          <button type="button" aria-label="Decrease quantity"><i data-lucide="minus"></i></button>
          <span class="qty-stepper__value">1</span>
          <button type="button" aria-label="Increase quantity"><i data-lucide="plus"></i></button>
        </div>
        <button type="button" class="btn btn--primary grow" onclick="demoAdd(${feature.id})">
          <i data-lucide="shopping-cart"></i><span>Add to cart</span>
        </button>
      </div>

      <div class="card mt-2 bg-surface-alt p-4">
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-body">
          <span class="inline-flex items-center gap-2"><i data-lucide="truck"></i>Next-day delivery</span>
          <span class="inline-flex items-center gap-2"><i data-lucide="rotate-ccw"></i>7-day returns</span>
          <span class="inline-flex items-center gap-2"><i data-lucide="shield-check"></i>Secure payment</span>
        </div>
      </div>

      <p class="m-0 text-sm text-muted">SKU: AVO-003 &nbsp;·&nbsp; Category: <a class="text-primary-dark no-underline hover:underline" href="shop.html">${feature.cat}</a></p>
    </div>
  </div>

  <div class="mt-14">
    <div class="flex flex-wrap gap-2 border-b border-border">
      <span class="rounded-t-md bg-primary-soft px-4 py-2.5 text-sm font-semibold text-primary-dark">Description</span>
      <span class="px-4 py-2.5 text-sm font-semibold text-body">Additional information</span>
      <span class="px-4 py-2.5 text-sm font-semibold text-body">Reviews (${feature.reviews})</span>
    </div>
    <div class="pt-5 text-body leading-relaxed">
      <p class="m-0 max-w-3xl">Hass avocados, ripened to order and packed in a recyclable tray. Rich, creamy flesh that holds its shape — perfect for toast, salads and guacamole. Store at room temperature until ripe, then move to the fridge for two extra days.</p>
    </div>
  </div>

  <section class="section mt-6">
    <h2 class="m-0 mb-5 font-heading text-2xl font-extrabold text-ink lg:text-3xl">You may also like</h2>
    ${grid(PRODUCTS.slice(1, 4))}
  </section>
</main>`,
  ),
);

writeFileSync(
  'demo/cart.html',
  pageShell(
    'Cart',
    'cart',
    `<main id="supermart-main" class="site-main container-wide py-10">
  <h1 class="m-0 mb-6 font-heading text-3xl font-extrabold text-ink lg:text-4xl">Cart</h1>

  <div class="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.6fr_1fr]" x-data>
    <div class="card p-5 lg:p-6">
      <div class="free-shipping mb-5" x-show="$store.cart.threshold > 0">
        <p class="m-0 flex items-start gap-2" x-text="$store.cart.freeShippingMessage()"></p>
        <div class="free-shipping__track" role="progressbar" aria-label="Progress towards free shipping" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="$store.cart.progress()">
          <div class="free-shipping__bar" :style="'width: ' + $store.cart.progress() + '%'"></div>
        </div>
      </div>

      <div class="cart-drawer__empty" x-show="$store.cart.items.length === 0">
        <i data-lucide="shopping-bag"></i>
        <p class="font-semibold text-ink m-0">Your cart is empty</p>
        <a class="btn btn--primary btn--sm mt-2" href="shop.html">Start shopping</a>
      </div>

      <ul class="m-0 list-none p-0" x-show="$store.cart.items.length > 0">
        <template x-for="item in $store.cart.items" :key="item.key">
          <li class="cart-line">
            <div class="cart-line__media"><img :src="item.images?.[0]?.thumbnail" :alt="item.name" width="72" height="72" /></div>
            <div class="min-w-0">
              <a class="cart-line__name" :href="item.permalink" x-text="item.name"></a>
              <div class="mt-2 flex items-center gap-2">
                <div class="qty-stepper">
                  <button type="button" @click="$store.cart.setQuantity(item.key, item.quantity - 1)" :aria-label="'Decrease quantity of ' + item.name"><i data-lucide="minus"></i></button>
                  <span class="qty-stepper__value" x-text="item.quantity"></span>
                  <button type="button" @click="$store.cart.setQuantity(item.key, item.quantity + 1)" :aria-label="'Increase quantity of ' + item.name"><i data-lucide="plus"></i></button>
                </div>
                <button type="button" class="cart-line__remove" @click="$store.cart.remove(item.key)" :aria-label="'Remove ' + item.name"><i data-lucide="trash-2"></i><span>Remove</span></button>
              </div>
            </div>
            <p class="cart-line__price m-0" x-text="$store.cart.itemPrice(item)"></p>
          </li>
        </template>
      </ul>
    </div>

    <aside class="card p-5 lg:p-6">
      <h2 class="m-0 mb-4 font-heading text-lg font-bold text-ink">Order summary</h2>
      <div class="flex items-center justify-between border-b border-border py-2 text-sm text-body"><span>Subtotal</span><span class="font-semibold text-ink" x-text="$store.cart.subtotal()"></span></div>
      <div class="flex items-center justify-between border-b border-border py-2 text-sm text-body"><span>Delivery</span><span class="font-semibold text-primary-dark">Free over $75</span></div>
      <div class="cart-total py-3"><span>Total</span><span x-text="$store.cart.subtotal()"></span></div>
      <a class="btn btn--primary btn--block" href="cart.html"><i data-lucide="lock"></i><span>Proceed to checkout</span></a>
      <a class="btn btn--ghost btn--block mt-2" href="shop.html">Continue shopping</a>
      <p class="cart-note mt-3">Shipping and taxes are calculated at checkout.</p>
    </aside>
  </div>

  <div class="section">${pattern('trust-bar')}</div>
</main>`,
  ),
);

console.log('demo pages written:', ['index', 'shop', 'product', 'cart'].map((p) => `demo/${p}.html`).join(', '));
console.log('assets:', css, js);
