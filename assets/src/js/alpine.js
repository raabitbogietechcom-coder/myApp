/**
 * Alpine.js application: stores, components, and declarative bridges.
 *
 * Stores
 *  • `$store.cart`      — Store API slide-out cart drawer (live quantities,
 *                         removal, free-shipping progress, toasts).
 *  • `$store.quickView` — AJAX product quick-view modal.
 *  • `$store.menu`      — mobile menu open state.
 *
 * Components (Alpine.data)
 *  • `tabs`      — accessible tab groups (arrow/Home/End keys).
 *  • `accordion` — single disclosure item (aria-expanded via markup).
 *
 * Focus management uses `@alpinejs/focus` (`x-trap`) in the Step 4 markup.
 * Escape closes whichever overlay is active; `[data-quick-add]`,
 * `[data-quick-view]`, `[data-cart-open]` and `[data-cart-close]` work from
 * any markup — Alpine directive or plain attribute.
 */

import Alpine from 'alpinejs';
import focus from '@alpinejs/focus';
import * as api from './store-api.js';
import { notify, renderIcons } from './ui.js';
import { lockScroll, unlockScroll } from './animations.js';

/**
 * Boot Alpine with all theme plugins/stores, then start it.
 * Called once from app.js on DOM ready.
 */
export function bootAlpine() {
  const settings = window.SupermartSettings || {};

  Alpine.plugin(focus);

  Alpine.store('cart', createCartStore(settings));
  Alpine.store('quickView', createQuickViewStore(settings));
  /**
   * Read-only endpoint/context object so markup never reaches into the
   * `window.SupermartSettings` global directly (safer + testable).
   */
  Alpine.store('config', {
    wcActive: Boolean(settings.wcActive),
    homeUrl: settings.homeUrl || '/',
    cartUrl: settings.cartUrl || '/cart/',
    checkoutUrl: settings.checkoutUrl || '/checkout/',
    storeApiUrl: settings.storeApiUrl || '',
    freeShippingThreshold: Number(settings.freeShippingThreshold || 0),
  });

  Alpine.store('menu', {
    open: false,
    toggle() {
      this.open = !this.open;
    },
    close() {
      this.open = false;
    },
  });

  Alpine.data('tabs', tabsComponent);
  Alpine.data('accordion', accordionComponent);

  // Expose the Alpine instance for debugging and third-party integration.
  window.Alpine = Alpine;

  Alpine.start();

  // One effect drives background scroll-lock for every overlay.
  Alpine.effect(() => {
    const locked =
      Alpine.store('cart').open ||
      Alpine.store('quickView').open ||
      Alpine.store('menu').open;

    if (locked) {
      lockScroll();
    } else {
      unlockScroll();
    }
  });

  bindBridges();
}

/* -------------------------------------------------------------------------- */
/* Cart store                                                                 */
/* -------------------------------------------------------------------------- */

function createCartStore(settings) {
  return {
    open: false,
    loading: false,
    items: [],
    totals: {},
    count: 0,
    needsShipping: false,
    threshold: Number(settings.freeShippingThreshold || 0),
    _unlockedNotified: false,

    /**
     * Alpine calls init() automatically on start. Only fetch when the page
     * actually renders cart UI and WooCommerce is active.
     */
    async init() {
      if (!settings.wcActive || !document.querySelector('[data-cart-root]')) {
        return;
      }
      await this.refresh();
    },

    async refresh() {
      try {
        this.apply(await api.getCart());
      } catch (error) {
        console.warn('[Supermart] Cart refresh failed:', error.message);
      }
    },

    /**
     * Apply a Store API cart payload to reactive state.
     * @param {object} cart
     */
    apply(cart) {
      const previousProgress = this.progress();

      this.items = Array.isArray(cart.items) ? cart.items : [];
      this.totals = cart.totals || {};
      this.count = Number(
        cart.items_count ?? this.items.reduce((sum, item) => sum + item.quantity, 0),
      );
      this.needsShipping = Boolean(cart.needs_shipping);

      // One-shot celebration the moment free shipping unlocks.
      if (this.threshold > 0 && previousProgress < 100 && this.progress() >= 100) {
        if (!this._unlockedNotified) {
          this._unlockedNotified = true;
          notify.success(settings.i18n?.freeShippingUnlocked || 'Free shipping unlocked!');
        }
      } else if (this.progress() < 100) {
        this._unlockedNotified = false;
      }

      /*
       * Cart lines are cloned from an `x-for` <template>, which Lucide's
       * document scan cannot reach at boot. Re-render once Alpine has flushed
       * the new nodes so cloned rows get their icons.
       */
      window.setTimeout(() => renderIcons(), 0);
    },

    /** @returns {{code: string, minorUnit: number, symbol: string}} */
    currencyInfo() {
      return {
        code: this.totals.currency_code || settings.currency || 'USD',
        minorUnit: Number(this.totals.currency_minor_unit ?? 2),
        symbol: this.totals.currency_symbol || settings.currencySymbol || '',
      };
    },

    /** Cart subtotal in minor units. */
    subtotalMinor() {
      return Number(this.totals.total_items || 0);
    },

    /** Formatted cart subtotal, e.g. "₨1,250.00". */
    subtotal() {
      return api.formatMoney(this.subtotalMinor(), this.currencyInfo());
    },

    /** Free-shipping progress 0–100 (100 when no threshold configured). */
    progress() {
      if (this.threshold <= 0) {
        return 100;
      }

      const info = this.currencyInfo();
      const subtotalMajor = this.subtotalMinor() / 10 ** info.minorUnit;

      return Math.min(100, Math.round((subtotalMajor / this.threshold) * 100));
    },

    /** Progress-bar caption: remaining amount, or unlocked message. */
    freeShippingMessage() {
      if (this.threshold <= 0) {
        return '';
      }

      if (this.progress() >= 100) {
        return settings.i18n?.freeShippingUnlocked || '';
      }

      const info = this.currencyInfo();
      const subtotalMajor = this.subtotalMinor() / 10 ** info.minorUnit;
      const remainingMinor = (this.threshold - subtotalMajor) * 10 ** info.minorUnit;
      const remaining = api.formatMoney(remainingMinor, info);
      const template =
        settings.i18n?.freeShippingRemaining || 'Spend %s more to unlock free shipping';

      return template.replace('%s', remaining);
    },

    /**
     * Formatted unit price for a cart line.
     * @param {object} item Store API cart item.
     */
    itemPrice(item) {
      return api.formatPrices(item.prices);
    },

    /**
     * Add to cart + open drawer + toast.
     * @param {number} id Product ID.
     * @param {number} [quantity]
     */
    async add(id, quantity = 1) {
      if (this.loading || !id) {
        return;
      }

      this.loading = true;

      try {
        this.apply(await api.addToCart(id, quantity));
        notify.success(settings.i18n?.addedToCart || 'Added to cart');
        this.open = true;
      } catch (error) {
        console.error('[Supermart] Add to cart failed:', error);
        notify.error(error.message || settings.i18n?.error || 'Something went wrong.');
      } finally {
        this.loading = false;
      }
    },

    /**
     * Set line quantity (values < 1 remove the line).
     * @param {string} key Cart item key.
     * @param {number} quantity
     */
    async setQuantity(key, quantity) {
      if (this.loading) {
        return;
      }

      if (quantity < 1) {
        return this.remove(key);
      }

      this.loading = true;

      try {
        this.apply(await api.updateItem(key, quantity));
      } catch (error) {
        console.error('[Supermart] Quantity update failed:', error);
        notify.error(error.message || settings.i18n?.error || 'Something went wrong.');
      } finally {
        this.loading = false;
      }
    },

    /**
     * Remove a line + toast.
     * @param {string} key Cart item key.
     */
    async remove(key) {
      if (this.loading) {
        return;
      }

      this.loading = true;

      try {
        this.apply(await api.removeItem(key));
        notify.info(settings.i18n?.removedFromCart || 'Item removed from cart');
      } catch (error) {
        console.error('[Supermart] Remove failed:', error);
        notify.error(error.message || settings.i18n?.error || 'Something went wrong.');
      } finally {
        this.loading = false;
      }
    },
  };
}

/* -------------------------------------------------------------------------- */
/* Quick-view store                                                           */
/* -------------------------------------------------------------------------- */

function createQuickViewStore(settings) {
  return {
    open: false,
    loading: false,
    error: null,
    product: null,

    /**
     * Fetch product data and open the modal.
     * @param {number|string} id Product ID.
     */
    async show(id) {
      if (!id) {
        return;
      }

      this.open = true;
      this.loading = true;
      this.error = null;
      this.product = null;

      try {
        this.product = normalizeProduct(await api.getProduct(id));
      } catch (error) {
        this.error = error.message;
        notify.error(error.message || settings.i18n?.error || 'Something went wrong.');
      } finally {
        this.loading = false;
      }
    },

    close() {
      this.open = false;
    },

    /**
     * Whether the error panel should render.
     *
     * Both flags are read unconditionally on purpose: inside an Alpine effect
     * `a && b` short-circuits, so an expression like
     * `!loading && error` never registers a dependency on `error`
     * while loading is true and the panel can stay stale.
     *
     * @returns {boolean}
     */
    hasError() {
      const failed = Boolean(this.error);
      const busy = Boolean(this.loading);

      return failed && !busy;
    },

    /**
     * Whether the product panel should render (same dependency reasoning).
     *
     * @returns {boolean}
     */
    hasProduct() {
      const product = this.product;
      const failed = Boolean(this.error);
      const busy = Boolean(this.loading);

      return Boolean(product) && !failed && !busy;
    },


    /** @returns {boolean} True when a sale price is active. */
    onSale() {
      const prices = this.product?.prices;
      if (!prices?.regular_price || !prices?.sale_price) {
        return false;
      }
      return Number(prices.sale_price) < Number(prices.regular_price);
    },

    /** Formatted (sale) price. */
    price() {
      if (!this.product) {
        return '';
      }
      return api.formatPrices(this.product.prices);
    },

    /** Formatted regular price — shown struck-through during sales. */
    regularPrice() {
      if (!this.product?.prices?.regular_price) {
        return '';
      }
      return api.formatMoney(this.product.prices.regular_price, {
        code: this.product.prices.currency_code,
        minorUnit: this.product.prices.currency_minor_unit,
        symbol: this.product.prices.currency_symbol,
      });
    },
  };
}

/**
 * Shape a Store API product into the quick-view view-model.
 * @param {object} raw
 */
function normalizeProduct(raw) {
  const atc = raw.add_to_cart || {};

  return {
    id: raw.id,
    name: raw.name || '',
    permalink: raw.permalink || '',
    description: raw.description || '',
    shortDescription: raw.short_description || '',
    prices: raw.prices || null,
    images: Array.isArray(raw.images) ? raw.images : [],
    categories: Array.isArray(raw.categories) ? raw.categories : [],
    averageRating: String(raw.average_rating || '0'),
    reviewCount: Number(raw.review_count || 0),
    inStock: raw.is_in_stock ?? raw.in_stock ?? atc.is_in_stock ?? true,
    purchasable: Boolean(atc.is_purchasable ?? raw.is_purchasable ?? false),
    quantityMinimum: Number(atc.quantity_minimum || 1),
    addToCartText: atc.text || 'Add to cart',
  };
}

/* -------------------------------------------------------------------------- */
/* Components                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Tabs: `x-data="tabs"` on the group; `@click="select(i)"` + `:aria-selected`
 * on triggers; `x-show="active === i"` on panels. Keyboard: arrows/Home/End.
 *
 * @param {number} [initial] Initially selected index.
 */
function tabsComponent(initial = 0) {
  return {
    active: initial,
    select(index) {
      this.active = index;
    },
    onKeydown(event, count) {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        this.active = (this.active + 1) % count;
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        this.active = (this.active - 1 + count) % count;
      } else if (event.key === 'Home') {
        event.preventDefault();
        this.active = 0;
      } else if (event.key === 'End') {
        event.preventDefault();
        this.active = count - 1;
      }
    },
  };
}

/**
 * Accordion disclosure: `x-data="accordion"` on each item,
 * `@click="toggle()"` on the trigger, `x-show="open"` on the panel.
 */
function accordionComponent() {
  return {
    open: false,
    toggle() {
      this.open = !this.open;
    },
  };
}

/* -------------------------------------------------------------------------- */
/* Declarative bridges + global shortcuts                                     */
/* -------------------------------------------------------------------------- */

function bindBridges() {
  // Plain-attribute add-to-cart / quick-view (works with any markup).
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const quickAdd = target.closest('[data-quick-add]');
    if (quickAdd) {
      event.preventDefault();
      Alpine.store('cart').add(
        Number(quickAdd.getAttribute('data-quick-add')),
        Number(quickAdd.getAttribute('data-qty') || 1),
      );
      return;
    }

    const quickView = target.closest('[data-quick-view]');
    if (quickView) {
      event.preventDefault();
      Alpine.store('quickView').show(Number(quickView.getAttribute('data-quick-view')));
      return;
    }

    if (target.closest('[data-cart-open]')) {
      event.preventDefault();
      Alpine.store('cart').open = true;
      return;
    }

    if (target.closest('[data-cart-close]')) {
      event.preventDefault();
      Alpine.store('cart').open = false;
    }
  });

  // Escape closes the topmost overlay.
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') {
      return;
    }

    const cart = Alpine.store('cart');
    const quickView = Alpine.store('quickView');
    const menu = Alpine.store('menu');

    if (cart.open) {
      cart.open = false;
    } else if (quickView.open) {
      quickView.close();
    } else if (menu.open) {
      menu.close();
    }
  });
}
