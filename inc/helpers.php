<?php
/**
 * Shared helpers — feature detection, Store API access, and formatting.
 *
 * @package Supermart_Premium
 */

declare( strict_types=1 );

if ( ! defined( 'ABSPATH' ) ) {
	exit; // No direct access.
}

/**
 * Whether WooCommerce is active.
 *
 * @return bool
 */
function supermart_is_woocommerce_active(): bool {
	return class_exists( 'WooCommerce' );
}

/**
 * Free-shipping threshold used by the cart drawer progress bar.
 *
 * The amount is expressed in the shop currency. Filter it to match the
 * WooCommerce free-shipping method configured under Shipping Zones, e.g.
 *
 *     add_filter( 'supermart_free_shipping_threshold', fn() => 100.0 );
 *
 * @return float Threshold in shop currency.
 */
function supermart_free_shipping_threshold(): float {
	/**
	 * Filters the free-shipping threshold rendered by the cart drawer.
	 *
	 * @param float $threshold Threshold in shop currency.
	 */
	return (float) apply_filters( 'supermart_free_shipping_threshold', 75.0 );
}

/**
 * Store API root URL (`/wp-json/wc/store/v1`).
 *
 * @return string Sanitized URL.
 */
function supermart_get_store_api_url(): string {
	return esc_url_raw( rest_url( 'wc/store/v1' ) );
}

/**
 * Current cart contents count (0 when WooCommerce or the cart is unavailable).
 *
 * Used to render the server-side fallback badge on the header cart button;
 * live counts are refreshed client-side via the Store API (Step 3).
 *
 * @return int
 */
function supermart_get_cart_count(): int {
	if ( ! supermart_is_woocommerce_active() || ! function_exists( 'WC' ) || ! WC()->cart ) {
		return 0;
	}

	return (int) WC()->cart->get_cart_contents_count();
}

/**
 * Format a money amount as a plain (tag-free, entity-decoded) string.
 *
 * @param float $amount Amount in shop currency.
 * @return string Formatted amount, e.g. "₨1,234.00".
 */
function supermart_format_price( float $amount ): string {
	if ( function_exists( 'wc_price' ) ) {
		return html_entity_decode(
			wp_strip_all_tags( (string) wc_price( $amount ) ),
			ENT_QUOTES,
			'UTF-8'
		);
	}

	return (string) number_format_i18n( $amount, 2 );
}
