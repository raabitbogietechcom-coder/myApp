<?php
/**
 * Theme supports, internationalization, and block pattern categories.
 *
 * @package Supermart_Premium
 */

declare( strict_types=1 );

if ( ! defined( 'ABSPATH' ) ) {
	exit; // No direct access.
}

/**
 * Register core theme supports and WooCommerce features.
 *
 * Hooked to `after_setup_theme` so WooCommerce detection is reliable.
 */
function supermart_setup(): void {
	/*
	 * Internationalization.
	 * Text domain 'supermart-premium' matches style.css / theme.json usage.
	 */
	load_theme_textdomain( 'supermart-premium', SUPERMART_PATH . '/languages' );

	/*
	 * Block theme essentials.
	 *
	 * Block themes enable most of these natively; they are declared
	 * explicitly so the contract survives plugin/theme deactivations and
	 * documents what this theme relies on.
	 */
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );

	/*
	 * WooCommerce.
	 *
	 * `woocommerce` support switches WC onto block templates (the
	 * `templates/archive-product.html`, `single-product.html`, cart and
	 * checkout templates added in Step 5) instead of legacy PHP templates.
	 */
	if ( supermart_is_woocommerce_active() ) {
		add_theme_support( 'woocommerce' );
		add_theme_support( 'wc-product-gallery-zoom' );
		add_theme_support( 'wc-product-gallery-lightbox' );
		add_theme_support( 'wc-product-gallery-slider' );
	}
}
add_action( 'after_setup_theme', 'supermart_setup' );

/**
 * Register block pattern categories used by theme patterns (Step 4).
 *
 * Individual patterns in `/patterns` are auto-registered by WordPress for
 * block themes with the `supermart-premium/<pattern>` prefix.
 */
function supermart_register_pattern_categories(): void {
	register_block_pattern_category(
		'supermart',
		array(
			'label' => __( 'Supermart Premium', 'supermart-premium' ),
		)
	);

	register_block_pattern_category(
		'supermart-commerce',
		array(
			'label' => __( 'Commerce', 'supermart-premium' ),
		)
	);
}
add_action( 'init', 'supermart_register_pattern_categories' );
