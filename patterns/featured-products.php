<?php
/**
 * Title: Featured products — popular picks
 * Slug: supermart-premium/featured-products
 * Categories: supermart, supermart-commerce
 * Description: Section heading plus the eight best-selling WooCommerce products in a responsive grid.
 * Keywords: products, featured, bestsellers, shop, woocommerce
 * Viewport Width: 1400
 *
 * Note: the shortcode requires WooCommerce. Swap it for a Product Collection
 * or Query Loop block if you prefer no shortcodes on the page.
 *
 * @package Supermart_Premium
 */

declare( strict_types=1 );
?>

<!-- wp:group {"className":"section container-wide supermart-products","layout":{"type":"default"},"style":{"spacing":{"blockGap":"2rem"}}} -->
<div class="wp-block-group section container-wide supermart-products">

	<!-- wp:group {"layout":{"type":"flex","flexWrap":"wrap","verticalAlignment":"bottom","justifyContent":"space-between"},"style":{"spacing":{"blockGap":"1rem"}}} -->
	<div class="wp-block-group">

		<!-- wp:group {"className":"section__head","layout":{"type":"default"},"style":{"spacing":{"blockGap":"0.5rem"}}} -->
		<div class="wp-block-group section__head">

			<!-- wp:paragraph {"className":"eyebrow m-0"} -->
			<p class="eyebrow m-0"><?php echo esc_html__( 'Customer favourites', 'supermart-premium' ); ?></p>
			<!-- /wp:paragraph -->

			<!-- wp:heading {"level":2,"className":"text-3xl lg:text-4xl font-heading font-extrabold text-ink m-0"} -->
			<h2 class="wp-block-heading text-3xl lg:text-4xl font-heading font-extrabold text-ink m-0"><?php echo esc_html__( 'Flying off the shelves', 'supermart-premium' ); ?></h2>
			<!-- /wp:heading -->

			<!-- wp:paragraph {"className":"text-body m-0"} -->
			<p class="text-body m-0"><?php echo esc_html__( 'The eight products our neighbours reorder the most.', 'supermart-premium' ); ?></p>
			<!-- /wp:paragraph -->

		</div>
		<!-- /wp:group -->

		<!-- wp:buttons -->
		<div class="wp-block-buttons">
			<!-- wp:button {"className":"btn btn--ghost btn--sm"} -->
			<div class="wp-block-button btn btn--ghost btn--sm"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( home_url( '/shop/' ) ); ?>"><?php echo esc_html__( 'Browse all', 'supermart-premium' ); ?></a></div>
			<!-- /wp:button -->
		</div>
		<!-- /wp:buttons -->

	</div>
	<!-- /wp:group -->

	<!-- wp:shortcode -->
	[products limit="8" columns="4" orderby="popularity" order="DESC"]
	<!-- /wp:shortcode -->

</div>
<!-- /wp:group -->
