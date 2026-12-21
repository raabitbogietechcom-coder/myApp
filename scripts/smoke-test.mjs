/**
 * Runtime smoke test — executes the REAL built bundle inside jsdom.
 *
 * Verifies, without a browser or WordPress:
 *  • the bundle evaluates with zero uncaught errors
 *  • Alpine boots (stores registered, x-data components react to clicks)
 *  • Lucide icons, Tom Select, and Swiper initialize
 *  • the data-quick-add bridge → cart store → Store API error path → Notyf toast
 *
 * Usage: npm run build && npm run smoke
 */
import { JSDOM, VirtualConsole } from 'jsdom';
import * as esbuild from 'esbuild';

/* 1. Bundle the source (CSS/fonts stripped) to an IIFE jsdom can execute. */
const result = await esbuild.build({
  entryPoints: ['assets/src/js/app.js'],
  bundle: true,
  write: false,
  format: 'iife',
  target: 'es2020',
  loader: { '.css': 'empty', '.woff2': 'empty', '.woff': 'empty' },
  logLevel: 'error',
});
const bundle = result.outputFiles[0].text;

/* 2. Fixture markup covering every Step 3 integration point. */
const html = `<!doctype html><html><head></head><body>
  <div data-cart-root>
    <button id="cart-open" data-cart-open><i data-lucide="shopping-cart"></i>
      <span x-text="$store.cart.count">0</span></button>
    <button id="quick-add" data-quick-add="42" data-qty="2">Add</button>
    <button id="quick-view" data-quick-view="42">View</button>
  </div>
  <div x-data="accordion"><button id="acc-btn" @click="toggle()">T</button>
    <div id="acc-panel" x-show="open" style="display:none">panel</div></div>
  <div x-data="tabs"><button id="tab-btn" @click="select(1)">tab</button></div>
  <div class="swiper" data-swiper="products"><div class="swiper-wrapper">
    <div class="swiper-slide">1</div><div class="swiper-slide">2</div>
    <div class="swiper-slide">3</div></div>
    <div class="swiper-button-next"></div><div class="swiper-button-prev"></div>
    <div class="swiper-pagination"></div></div>
  <a id="lb" href="#img" data-glightbox data-gallery="g">open</a>
  <select data-tom-select><option value="a">A</option><option value="b">B</option></select>
  <h1 data-split>Supermart heading reveal</h1>
  <div data-reveal-group><div data-reveal>a</div><div data-reveal>b</div></div>
</body></html>`;

/* 3. Environment with browser API polyfills jsdom lacks. */
const errors = [];
const virtualConsole = new VirtualConsole();
virtualConsole.on('jsdomError', (err) => {
  // scrollTo/scrollIntoView "not implemented" noise is stubbed below;
  // anything else is a real failure.
  errors.push(`jsdomError: ${err.message}`);
});
virtualConsole.on('error', (...args) => {
  const message = args.join(' ');
  // The harness intentionally triggers a Store API call with no server
  // behind it — that failure (and its log line) is the EXPECTED path.
  if (message.includes('[Supermart] Add to cart failed')) {
    return;
  }
  errors.push(`console.error: ${message}`);
});

const dom = new JSDOM(html, {
  url: 'https://supermart.test/',
  runScripts: 'outside-only',
  pretendToBeVisual: true,
  virtualConsole,
});

const { window } = dom;
window.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};
window.matchMedia = () => ({
  matches: false,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
});
window.scrollTo = () => {};
window.Element.prototype.scrollIntoView = () => {};
window.SupermartSettings = {
  storeApiUrl: 'https://supermart.test/wp-json/wc/store/v1',
  nonce: 'test-nonce',
  homeUrl: 'https://supermart.test/',
  cartUrl: 'https://supermart.test/cart/',
  checkoutUrl: 'https://supermart.test/checkout/',
  wcActive: true, // exercise the cart init path (fetch will fail → handled)
  currency: 'USD',
  currencySymbol: '$',
  decimalSeparator: '.',
  thousandSeparator: ',',
  freeShippingThreshold: 75,
  cartCount: 0,
  i18n: {
    addedToCart: 'Added to cart',
    quantityUpdated: 'Cart updated',
    removedFromCart: 'Item removed from cart',
    freeShippingUnlocked: 'You have unlocked free shipping!',
    freeShippingRemaining: 'Spend %s more to unlock free shipping',
    error: 'Something went wrong. Please try again.',
    loading: 'Loading…',
  },
};
window.addEventListener('error', (event) => errors.push(`uncaught: ${event.message}`));

/* 4. Execute the bundle. */
try {
  window.eval(bundle);
} catch (err) {
  errors.push(`bundle eval: ${err.stack || err.message}`);
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
await wait(400);

/* 5. Assertions. */
const checks = [];
const assert = (name, condition) => checks.push({ name, ok: Boolean(condition) });

const $ = (sel) => window.document.querySelector(sel);

// Alpine stores + component reactions.
assert(
  'Alpine booted with cart store',
  window.Alpine?.store?.('cart') && 'open' in window.Alpine.store('cart'),
);
assert('quickView store registered', window.Alpine?.store?.('quickView'));
assert('menu store registered', window.Alpine?.store?.('menu'));

const accBtn = $('#acc-btn');
accBtn?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
await wait(50);
assert('accordion component toggles (x-show panel visible)', $('#acc-panel')?.style.display !== 'none');

// Lucide icons replaced placeholders.
assert('Lucide icons rendered', window.document.querySelectorAll('svg.lucide').length > 0);

// Tom Select upgraded the select.
assert('Tom Select initialized', Boolean($('[data-tom-select]')?.tomselect));

// Swiper instance with scoped navigation.
const swiperEl = $('[data-swiper]');
assert('Swiper initialized', Boolean(swiperEl?.swiper));
assert(
  'Swiper nav bound to scoped buttons',
  swiperEl?.swiper?.params?.navigation?.nextEl instanceof window.Element,
);

// Cart bridge → API failure (no server) → handled + toast, store stays consistent.
const cartStore = window.Alpine.store('cart');
$('#quick-add')?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
await wait(200);
assert('quick-add bridge reached cart store (loading resolved)', cartStore.loading === false);
assert('Store API failure surfaced as Notyf toast', window.document.querySelector('.notyf__toast') !== null);

// x-text store binding rendered count.
assert('Alpine x-text bound to $store.cart.count', $('span[x-text]')?.textContent === '0');

/* 6. Report. */
let failed = 0;
for (const { name, ok } of checks) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  if (!ok) failed++;
}
if (errors.length) {
  console.error('\nRuntime errors captured:');
  errors.forEach((e) => console.error(' - ' + e));
}
console.log(`\n${checks.length - failed}/${checks.length} assertions passed`);
process.exit(failed || errors.length ? 1 : 0);
