/**
 * Runtime smoke test — executes the REAL built bundle inside jsdom.
 *
 * Two suites:
 *
 *  1. `bundle`  — synthetic fixture covering every JS integration point:
 *                 Alpine stores/components, Lucide, Tom Select, Swiper, the
 *                 `data-quick-add` bridge, the Store API error path, Notyf.
 *  2. `markup`  — the REAL `parts/*.html` and `patterns/*.php` rendered into a
 *                 document, proving the Step 4 markup actually drives the
 *                 Step 3 JavaScript: cart drawer open/close, quick-view modal,
 *                 mobile menu, FAQ accordion, header scroll state, icons.
 *
 * No browser, no WordPress, no network — `fetch` is intentionally absent, so
 * every Store API call exercises the theme's error handling.
 *
 * Usage: npm run build && npm run smoke
 */
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';
import * as esbuild from 'esbuild';

/* -------------------------------------------------------------------------- */
/* Bundle                                                                     */
/* -------------------------------------------------------------------------- */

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

/* -------------------------------------------------------------------------- */
/* Harness                                                                    */
/* -------------------------------------------------------------------------- */

const SETTINGS = {
  storeApiUrl: 'https://supermart.test/wp-json/wc/store/v1',
  nonce: 'test-nonce',
  homeUrl: 'https://supermart.test/',
  cartUrl: 'https://supermart.test/cart/',
  checkoutUrl: 'https://supermart.test/checkout/',
  wcActive: true,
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

/**
 * Boot the bundle against a document and return the window plus captured errors.
 * @param {string} bodyHtml
 */
function createHarness(bodyHtml) {
  const errors = [];
  const virtualConsole = new VirtualConsole();

  virtualConsole.on('jsdomError', (err) => {
    if (/not implemented/i.test(err.message)) {
      return; // scrollTo/scrollIntoView noise, stubbed below
    }
    errors.push(`jsdomError: ${err.message}`);
  });

  virtualConsole.on('error', (...args) => {
    const message = args.map(String).join(' ');
    // The harness has no Store API behind it, so these are the EXPECTED paths.
    if (message.includes('[Supermart] Add to cart failed')) {
      return;
    }
    errors.push(`console.error: ${message}`);
  });

  const dom = new JSDOM(`<!doctype html><html><head></head><body>${bodyHtml}</body></html>`, {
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
    media: '',
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  });
  window.scrollTo = () => {};
  window.Element.prototype.scrollIntoView = () => {};
  window.SupermartSettings = structuredClone(SETTINGS);
  window.addEventListener('error', (event) => errors.push(`uncaught: ${event.message}`));

  try {
    window.eval(bundle);
  } catch (err) {
    errors.push(`bundle eval: ${err.stack || err.message}`);
  }

  return { window, errors };
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const click = (window, element) =>
  element?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

/* -------------------------------------------------------------------------- */
/* Suite 1 — synthetic fixture                                                */
/* -------------------------------------------------------------------------- */

const FIXTURE = `
  <div data-cart-root>
    <button id="cart-open" data-cart-open><i data-lucide="shopping-cart"></i>
      <span id="cart-count" x-text="$store.cart.count">0</span></button>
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
`;

async function runBundleSuite() {
  const { window, errors } = createHarness(FIXTURE);
  const checks = [];
  const assert = (name, condition) => checks.push({ name, ok: Boolean(condition) });
  const $ = (selector) => window.document.querySelector(selector);

  await wait(400);

  assert('Alpine booted with cart store', window.Alpine?.store?.('cart') && 'open' in window.Alpine.store('cart'));
  assert('quickView store registered', window.Alpine?.store?.('quickView'));
  assert('menu store registered', window.Alpine?.store?.('menu'));
  assert('config store registered', window.Alpine?.store?.('config')?.checkoutUrl === 'https://supermart.test/checkout/');

  click(window, $('#acc-btn'));
  await wait(50);
  assert('accordion component toggles (x-show panel visible)', $('#acc-panel')?.style.display !== 'none');

  assert('Lucide icons rendered', window.document.querySelectorAll('svg.lucide').length > 0);
  assert('Tom Select initialized', Boolean($('[data-tom-select]')?.tomselect));

  const swiperEl = $('[data-swiper]');
  assert('Swiper initialized', Boolean(swiperEl?.swiper));
  assert('Swiper nav bound to scoped buttons', swiperEl?.swiper?.params?.navigation?.nextEl instanceof window.Element);

  const cartStore = window.Alpine.store('cart');
  click(window, $('#quick-add'));
  await wait(200);
  assert('quick-add bridge reached cart store (loading resolved)', cartStore.loading === false);
  assert('Store API failure surfaced as Notyf toast', window.document.querySelector('.notyf__toast') !== null);
  assert('Alpine x-text bound to $store.cart.count', $('#cart-count')?.textContent === '0');

  return { label: 'bundle', checks, errors };
}

/* -------------------------------------------------------------------------- */
/* Suite 2 — real theme markup                                                */
/* -------------------------------------------------------------------------- */

const readPart = (name) => readFileSync(`parts/${name}.html`, 'utf8');
const readPattern = (name) =>
  readFileSync(`patterns/${name}.php`, 'utf8').replace(/<\?php[\s\S]*?\?>/g, '');

const THEME_BODY = [
  readPart('header'),
  readPart('cart-drawer'),
  readPart('quick-view'),
  `<main id="supermart-main">${readPattern('faq')}</main>`,
  readPart('footer'),
].join('\n');

async function runMarkupSuite() {
  const { window, errors } = createHarness(THEME_BODY);
  const checks = [];
  const assert = (name, condition) => checks.push({ name, ok: Boolean(condition) });
  const $ = (selector) => window.document.querySelector(selector);
  const $$ = (selector) => [...window.document.querySelectorAll(selector)];

  await wait(500);

  const header = $('.site-header');
  const drawer = $('#supermart-cart-drawer');
  const quickView = $('#supermart-quick-view');
  const mobileMenu = $('#supermart-mobile-menu');
  const cartStore = window.Alpine?.store?.('cart');

  /* Structure ------------------------------------------------------------- */
  assert('real header part renders (.site-header)', Boolean(header));
  assert('cart drawer part renders with [data-cart-root]', Boolean($('[data-cart-root]')));
  assert('quick-view part renders', Boolean(quickView));
  assert('footer part renders with 4 inline-SVG socials', $$('.footer-social a svg').length === 4);
  assert('no x-cloak left after Alpine boot', $$('[x-cloak]').length === 0);

  /* Skip link (Step 5 templates anchor <main> with id="supermart-main") ----- */
  const skipLink = $('.skip-link');
  assert('skip link is the first focusable element', skipLink === window.document.body.querySelector('a, button'));
  assert('skip link points at the main landmark', skipLink?.getAttribute('href') === '#supermart-main');
  assert('skip target is programmatically focusable', $('#supermart-main')?.getAttribute('tabindex') === '-1');

  /* Icons ---------------------------------------------------------------- */
  const renderedIcons = $$('svg.lucide').length;
  const leftoverPlaceholders = $$('i[data-lucide]').length;
  assert(
    `every static data-lucide placeholder rendered (${renderedIcons} icons)`,
    renderedIcons >= 39 && leftoverPlaceholders === 0,
  );

  /* Cart drawer ---------------------------------------------------------- */
  assert('cart drawer starts hidden', drawer?.style.display === 'none');

  const cartButton = $('[data-cart-open]');
  click(window, cartButton);
  await wait(80);

  assert('header cart button opens the drawer', drawer?.style.display !== 'none');
  assert('open state mirrored to aria-expanded', cartButton?.getAttribute('aria-expanded') === 'true');
  assert('scroll lock applied while drawer is open', window.document.documentElement.classList.contains('is-scroll-locked'));
  assert('empty state visible with no items', $('.cart-drawer__empty')?.style.display !== 'none');
  assert('cart badge hidden at zero items', $('.cart-count')?.style.display === 'none');

  /*
   * Feed a synthetic Store API cart payload straight into the store — this is
   * the exact shape `/wc/store/v1/cart` returns. It exercises the x-for row
   * template, the price formatter, the free-shipping maths, and the icon
   * re-render for cloned rows.
   */
  cartStore.apply({
    items: [
      {
        key: 'abc123',
        id: 42,
        name: 'Organic Avocados (3 pack)',
        permalink: 'https://supermart.test/product/avocados/',
        quantity: 2,
        variation: [],
        images: [{ thumbnail: 'https://supermart.test/a-72.jpg', src: 'https://supermart.test/a.jpg', alt: 'Avocados' }],
        prices: {
          price: '1000',
          currency_code: 'USD',
          currency_symbol: '$',
          currency_minor_unit: 2,
        },
      },
    ],
    items_count: 2,
    totals: {
      total_items: '1000',
      currency_code: 'USD',
      currency_symbol: '$',
      currency_minor_unit: 2,
    },
  });
  await wait(120);

  assert('cart line rendered from the x-for template', $$('.cart-line').length === 1);
  assert('line price formatted from minor units', $('.cart-line__price')?.textContent.trim() === '$10.00');
  assert('subtotal formatted from totals', $('.cart-total span:last-child')?.textContent.trim() === '$10.00');
  assert(
    'free-shipping progress reflects the threshold',
    $('.free-shipping__bar')?.style.width === '13%' &&
      /65\.00/.test($('.free-shipping p')?.textContent ?? ''),
  );
  assert('header badge shows the live count', $('.cart-count')?.style.display !== 'none' && $('.cart-count')?.textContent === '2');
  assert('cloned row icons rendered by the re-run', $$('.cart-line i[data-lucide]').length === 0 && $$('.cart-line svg.lucide').length >= 3);

  const closeButton = $('.cart-drawer__header .overlay__close');
  click(window, closeButton);
  await wait(120);
  assert(
    'close button dismisses the drawer + unlocks scroll',
    cartStore.open === false && !window.document.documentElement.classList.contains('is-scroll-locked'),
  );

  /* null-safe: the store must survive a failed init (no server) ----------- */
  assert('cart store exhausted its loading state', cartStore?.loading === false);

  /* Mobile menu ---------------------------------------------------------- */
  const menuButton = $('.site-header__menu-toggle');
  click(window, menuButton);
  await wait(80);
  assert('mobile menu opens from the header toggle', mobileMenu?.style.display !== 'none');

  window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await wait(80);
  assert('Escape closes the mobile menu', mobileMenu?.style.display === 'none' || window.Alpine.store('menu').open === false);

  /* Quick view ----------------------------------------------------------- */
  await window.Alpine.store('quickView').show(42);
  await wait(150);
  const quickViewStore = window.Alpine.store('quickView');

  assert('quick-view modal opens on show()', quickView?.style.display !== 'none');
  assert('quick-view surfaces the Store API error state', quickViewStore.loading === false && Boolean(quickViewStore.error));
  assert(
    'error state rendered with an accessible message',
    $$('.quick-view__state')[1]?.style.display !== 'none' &&
      $$('.quick-view__state')[1]?.textContent.includes('could not be loaded'),
  );

  click(window, $('.quick-view__close'));
  await wait(120);
  assert('quick view closes cleanly', quickViewStore.open === false);

  /* FAQ accordion (pattern markup) --------------------------------------- */
  const faqPanel = $('#faq-a1');
  assert('FAQ answers start collapsed', faqPanel?.style.display === 'none');

  click(window, $('#faq-q1'));
  await wait(60);
  assert('FAQ trigger opens its panel', faqPanel?.style.display !== 'none');
  assert('FAQ trigger mirrors aria-expanded', $('#faq-q1')?.getAttribute('aria-expanded') === 'true');

  /* Footer year ---------------------------------------------------------- */
  assert('[data-current-year] filled with the current year', $('[data-current-year]')?.textContent === String(new Date().getFullYear()));

  /* Sticky header state --------------------------------------------------- */
  Object.defineProperty(window, 'scrollY', { value: 400, configurable: true });
  window.dispatchEvent(new window.Event('scroll'));
  await wait(120);
  assert('header sets data-scrolled after scrolling', header?.dataset.scrolled === 'true' && header?.dataset.hidden === 'true');

  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
  window.dispatchEvent(new window.Event('scroll'));
  await wait(120);
  assert('header reveals again at the top', header?.dataset.scrolled === 'false' && header?.dataset.hidden === 'false');

  return { label: 'markup', checks, errors };
}

/* -------------------------------------------------------------------------- */
/* Runner                                                                     */
/* -------------------------------------------------------------------------- */

const suites = [await runBundleSuite(), await runMarkupSuite()];

let failed = 0;
let total = 0;
const allErrors = [];

for (const suite of suites) {
  console.log(`\n— ${suite.label} —`);
  for (const { name, ok } of suite.checks) {
    total += 1;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
    if (!ok) failed += 1;
  }
  allErrors.push(...suite.errors);
}

if (allErrors.length) {
  console.error('\nRuntime errors captured:');
  allErrors.forEach((entry) => console.error(' - ' + entry));
}

console.log(`\n${total - failed}/${total} assertions passed`);

process.exit(failed || allErrors.length ? 1 : 0);
