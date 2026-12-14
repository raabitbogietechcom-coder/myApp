<?php
/**
 * Vite asset pipeline and WooCommerce Store API configuration.
 *
 * Reads `assets/dist/.vite/manifest.json` emitted by `npm run build`,
 * enqueues the compiled bundle as a deferred ES module, and localizes the
 * Store API endpoint + REST nonce consumed by the Alpine.js cart drawer,
 * quick-view modal, and product filters (Step 3) — completely bypassing
 * legacy `wc-cart-fragments` and frontend jQuery.
 *
 * @package Supermart_Premium
 */

declare( strict_types=1 );

if ( ! defined( 'ABSPATH' ) ) {
	exit; // No direct access.
}

/**
 * Return the parsed Vite build manifest (static-cached per request).
 *
 * Vite ≥ 5 writes the manifest to `.vite/manifest.json` inside outDir;
 * the root `manifest.json` path is kept as a fallback for older builds.
 *
 * @return array<string, array<string, mixed>> Manifest entries keyed by source path.
 */
function supermart_get_vite_manifest(): array {
	static $manifest = null;

	if ( null !== $manifest ) {
		return $manifest;
	}

	$manifest = array();

	$candidates = array(
		SUPERMART_PATH . '/assets/dist/.vite/manifest.json',
		SUPERMART_PATH . '/assets/dist/manifest.json',
	);

	foreach ( $candidates as $path ) {
		if ( ! is_readable( $path ) ) {
			continue;
		}

		$decoded = json_decode( (string) file_get_contents( $path ), true );

		if ( is_array( $decoded ) && $decoded ) {
			$manifest = $decoded;
			break;
		}
	}

	return $manifest;
}

/**
 * Derive a cache-busting version string from a hashed Vite asset filename.
 *
 * `assets/app-PaZGtnVp.css` → `PaZGtnVp`; falls back to the theme version
 * when no hash is present (e.g. `--watch` builds without hashing).
 *
 * @param string $file Manifest-relative asset path.
 * @return string Version string for `wp_enqueue_*`.
 */
function supermart_manifest_asset_version( string $file ): string {
	if ( preg_match( '/-([A-Za-z0-9_-]{8,})\.(?:js|css)$/', $file, $matches ) ) {
		return $matches[1];
	}

	return SUPERMART_VERSION;
}

/**
 * Build the configuration object localized to the front-end bundle.
 *
 * The `nonce` is the standard `wp_rest` nonce. It is sent as `X-WP-Nonce`
 * (WordPress cookie authentication for logged-in customers) and mirrored
 * as `Nonce` for WooCommerce Store API CSRF protection.
 *
 * @return array<string, mixed>
 */
function supermart_store_api_settings(): array {
	$wc_active = supermart_is_woocommerce_active();

	return array(
		'storeApiUrl'         => supermart_get_store_api_url(),
		'nonce'               => wp_create_nonce( 'wp_rest' ),
		'homeUrl'             => esc_url_raw( home_url( '/' ) ),
		'cartUrl'             => esc_url_raw( function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/cart/' ) ),
		'checkoutUrl'         => esc_url_raw( function_exists( 'wc_get_checkout_url' ) ? wc_get_checkout_url() : home_url( '/checkout/' ) ),
		'wcActive'            => $wc_active,
		'currency'            => $wc_active && function_exists( 'get_woocommerce_currency' ) ? get_woocommerce_currency() : 'USD',
		'currencySymbol'      => $wc_active && function_exists( 'get_woocommerce_currency_symbol' ) ? get_woocommerce_currency_symbol() : '$',
		'decimalSeparator'    => $wc_active && function_exists( 'wc_get_price_decimal_separator' ) ? wc_get_price_decimal_separator() : '.',
		'thousandSeparator'   => $wc_active && function_exists( 'wc_get_price_thousand_separator' ) ? wc_get_price_thousand_separator() : ',',
		'freeShippingThreshold' => supermart_free_shipping_threshold(),
		'cartCount'           => supermart_get_cart_count(),
		'i18n'                => array(
			'addedToCart'            => __( 'Added to cart', 'supermart-premium' ),
			'quantityUpdated'        => __( 'Cart updated', 'supermart-premium' ),
			'removedFromCart'        => __( 'Item removed from cart', 'supermart-premium' ),
			'freeShippingUnlocked'   => __( 'You have unlocked free shipping!', 'supermart-premium' ),
			/* translators: %s: formatted amount remaining for free shipping. */
			'freeShippingRemaining'  => __( 'Spend %s more to unlock free shipping', 'supermart-premium' ),
			'error'                  => __( 'Something went wrong. Please try again.', 'supermart-premium' ),
			'loading'                => __( 'Loading…', 'supermart-premium' ),
		),
	);
}

/**
 * Enqueue the compiled front-end bundle and theme stylesheet.
 */
function supermart_enqueue_assets(): void {
	// Required theme stylesheet (header-only carrier — see style.css).
	wp_enqueue_style(
		'supermart-style',
		get_stylesheet_uri(),
		array(),
		SUPERMART_VERSION
	);

	$manifest = supermart_get_vite_manifest();
	$entry    = $manifest['assets/src/js/app.js'] ?? null;

	if ( ! is_array( $entry ) || empty( $entry['file'] ) ) {
		if ( defined( 'WP_DEBUG' ) && WP_DEBUG ) {
			add_action( 'admin_notices', 'supermart_manifest_missing_notice' );
		}

		return;
	}

	// CSS assets declared for the entry (app.css + any vendor CSS imported by JS).
	foreach ( array_values( $entry['css'] ?? array() ) as $index => $css_file ) {
		wp_enqueue_style(
			'supermart-app' . ( $index > 0 ? '-' . $index : '' ),
			SUPERMART_URI . '/assets/dist/' . $css_file,
			array( 'supermart-style' ),
			supermart_manifest_asset_version( $css_file )
		);
	}

	/*
	 * JS entry.
	 *
	 * Vite emits ES modules, so `script_loader_tag` (below) adds
	 * `type="module"`; module scripts are deferred by spec, and the
	 * explicit `strategy` covers WP's loader metadata as well.
	 */
	wp_enqueue_script(
		'supermart-app',
		SUPERMART_URI . '/assets/dist/' . $entry['file'],
		array(),
		supermart_manifest_asset_version( $entry['file'] ),
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);

	wp_localize_script( 'supermart-app', 'SupermartSettings', supermart_store_api_settings() );
}
add_action( 'wp_enqueue_scripts', 'supermart_enqueue_assets' );

/**
 * Mark the Vite bundle as an ES module.
 *
 * @param string $tag    Script tag HTML.
 * @param string $handle Script handle.
 * @return string Filtered script tag.
 */
function supermart_script_module_type( string $tag, string $handle ): string {
	if ( 'supermart-app' !== $handle ) {
		return $tag;
	}

	if ( ! str_contains( $tag, 'type=' ) ) {
		$tag = str_replace( '<script ', '<script type="module" ', $tag );
	}

	return $tag;
}
add_filter( 'script_loader_tag', 'supermart_script_module_type', 10, 2 );

/**
 * Admin notice shown when the Vite manifest is missing (unbuilt assets).
 */
function supermart_manifest_missing_notice(): void {
	printf(
		'<div class="notice notice-error"><p>%s</p></div>',
		esc_html__(
			'Supermart Premium: Vite build manifest not found. Run "npm install && npm run build" in the theme directory to compile front-end assets.',
			'supermart-premium'
		)
	);
}
