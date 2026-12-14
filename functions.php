<?php
/**
 * Supermart Premium — theme bootstrap.
 *
 * Loads the modular theme internals. Every front-end asset is authored in
 * `assets/src/`, compiled by Vite into `assets/dist/`, and enqueued from the
 * build manifest by `inc/enqueue.php`.
 *
 * @package Supermart_Premium
 */

declare( strict_types=1 );

if ( ! defined( 'ABSPATH' ) ) {
	exit; // No direct access.
}

define( 'SUPERMART_VERSION', '1.0.0' );
define( 'SUPERMART_PATH', get_template_directory() );
define( 'SUPERMART_URI', get_template_directory_uri() );

require_once SUPERMART_PATH . '/inc/setup.php';
require_once SUPERMART_PATH . '/inc/enqueue.php';
require_once SUPERMART_PATH . '/inc/helpers.php';
