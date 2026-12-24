/**
 * WooCommerce Store API client.
 * -----------------------------------------------------------------------------
 * Thin, framework-agnostic fetch wrapper around `/wp-json/wc/store/v1`.
 * This is the theme's ONLY cart/product data channel — the legacy
 * jQuery-dependent `wc-cart-fragments` API is never used.
 *
 * Authentication:
 *  • `X-WP-Nonce` — standard WordPress REST cookie auth (logged-in customers).
 *  • `Nonce`      — WooCommerce Store API CSRF header (same wp_rest value).
 * Both are localized into `window.SupermartSettings` by `inc/enqueue.php`.
 *
 * Money convention: Store API amounts are integer strings in the currency's
 * MINOR unit (e.g. "123400" = ₨1,234.00 with `currency_minor_unit: 2`).
 * `formatMoney()` performs the division and formats via `Intl.NumberFormat`.
 */

/**
 * Runtime settings — localized by WordPress, with a dev fallback so
 * `npm run dev` can be inspected outside a WordPress request.
 *
 * @returns {Record<string, any>}
 */
export function getSettings() {
  if (window.SupermartSettings) {
    return window.SupermartSettings;
  }

  return {
    storeApiUrl: `${window.location.origin}/wp-json/wc/store/v1`,
    nonce: '',
    currency: 'USD',
    currencySymbol: '$',
    freeShippingThreshold: 0,
    wcActive: false,
    i18n: {},
  };
}

/**
 * Structured Store API failure.
 */
export class StoreApiError extends Error {
  constructor(message, { status = 0, code = '' } = {}) {
    super(message);
    this.name = 'StoreApiError';
    this.status = status;
    this.code = code;
  }
}

/**
 * Perform a Store API request.
 *
 * @param {string} path      Path below the Store API root, e.g. `/cart/add-item`.
 * @param {object} [options]
 * @param {string} [options.method] HTTP method.
 * @param {object} [options.body]   JSON-serializable payload.
 * @returns {Promise<object>} Parsed JSON response.
 * @throws {StoreApiError} On network failure or non-2xx response.
 */
async function request(path, { method = 'GET', body } = {}) {
  const settings = getSettings();
  const headers = {
    Accept: 'application/json',
  };

  if (settings.nonce) {
    // WordPress cookie auth + WooCommerce Store API CSRF protection.
    headers['X-WP-Nonce'] = settings.nonce;
    headers['Nonce'] = settings.nonce;
  }

  if (body) {
    headers['Content-Type'] = 'application/json';
  }

  let response;

  try {
    response = await fetch(`${settings.storeApiUrl}${path}`, {
      method,
      credentials: 'same-origin',
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new StoreApiError('Network request failed.', { code: 'network_error' });
  }

  if (!response.ok) {
    let payload = null;

    try {
      payload = await response.json();
    } catch {
      // Non-JSON error body — fall through to status message.
    }

    throw new StoreApiError(
      payload?.message || `Request failed with status ${response.status}.`,
      { status: response.status, code: payload?.code || '' },
    );
  }

  return response.json();
}

/* -------------------------------------------------------------------------- */
/* Cart endpoints                                                             */
/* -------------------------------------------------------------------------- */

/** @returns {Promise<object>} Current cart. */
export function getCart() {
  return request('/cart');
}

/**
 * Add a product to the cart.
 *
 * @param {number} id       Product (variation) ID.
 * @param {number} [quantity]
 * @returns {Promise<object>} Updated cart.
 */
export function addToCart(id, quantity = 1) {
  return request('/cart/add-item', {
    method: 'POST',
    body: { id: Number(id), quantity: Number(quantity) },
  });
}

/**
 * Update a cart line quantity.
 *
 * @param {string} key      Cart item key.
 * @param {number} quantity
 * @returns {Promise<object>} Updated cart.
 */
export function updateItem(key, quantity) {
  return request('/cart/update-item', {
    method: 'POST',
    body: { key, quantity: Number(quantity) },
  });
}

/**
 * Remove a cart line.
 *
 * @param {string} key Cart item key.
 * @returns {Promise<object>} Updated cart.
 */
export function removeItem(key) {
  return request('/cart/remove-item', { method: 'POST', body: { key } });
}

/* -------------------------------------------------------------------------- */
/* Product endpoints                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Fetch a single product (quick-view payload).
 *
 * @param {number|string} id Product ID.
 * @returns {Promise<object>} Store API product schema.
 */
export function getProduct(id) {
  return request(`/products/${encodeURIComponent(id)}`);
}

/* -------------------------------------------------------------------------- */
/* Money helpers                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Format an amount given in the currency's minor unit.
 *
 * @param {number|string} minorAmount e.g. "123400".
 * @param {object} [options]
 * @param {string} [options.code]      ISO currency code.
 * @param {number} [options.minorUnit] Decimals (2 for PKR/USD…).
 * @param {string} [options.symbol]    Fallback symbol.
 * @returns {string} Localized currency string, e.g. "₨1,234.00".
 */
export function formatMoney(minorAmount, { code, minorUnit = 2, symbol } = {}) {
  const unit = Number(minorUnit) || 2;
  const amount = Number(minorAmount || 0) / 10 ** unit;
  const currency = code || getSettings().currency || 'USD';

  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
    }).format(amount);
  } catch {
    const fixed = amount.toFixed(unit);
    return symbol ? `${symbol}${fixed}` : `${currency} ${fixed}`;
  }
}

/**
 * Format a Store API money object (`prices`, `totals` entries).
 *
 * @param {object|null} prices e.g. `{ price, currency_code, currency_minor_unit }`.
 * @returns {string} Formatted amount.
 */
export function formatPrices(prices) {
  if (!prices) {
    return formatMoney(0);
  }

  return formatMoney(prices.price, {
    code: prices.currency_code,
    minorUnit: prices.currency_minor_unit,
    symbol: prices.currency_symbol,
  });
}
