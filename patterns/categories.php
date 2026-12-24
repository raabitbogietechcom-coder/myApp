<?php
/**
 * Title: Shop by category
 * Slug: supermart-premium/categories
 * Categories: supermart, supermart-commerce
 * Description: Six category tiles linking to WooCommerce product category archives.
 * Keywords: categories, departments, tiles, shop
 * Viewport Width: 1400
 *
 * @package Supermart_Premium
 */

declare( strict_types=1 );
?>

<!-- wp:group {"className":"section container-wide","layout":{"type":"default"}} -->
<div class="wp-block-group section container-wide">

	<!-- wp:group {"className":"mb-8","layout":{"type":"flex","flexWrap":"wrap","verticalAlignment":"bottom","justifyContent":"space-between"},"style":{"spacing":{"blockGap":"1rem"}}} -->
	<div class="wp-block-group mb-8">

		<!-- wp:group {"className":"section__head","layout":{"type":"default"},"style":{"spacing":{"blockGap":"0.5rem"}}} -->
		<div class="wp-block-group section__head">

			<!-- wp:paragraph {"className":"eyebrow m-0"} -->
			<p class="eyebrow m-0"><?php echo esc_html__( 'Departments', 'supermart-premium' ); ?></p>
			<!-- /wp:paragraph -->

			<!-- wp:heading {"level":2,"className":"text-3xl lg:text-4xl font-heading font-extrabold text-ink m-0"} -->
			<h2 class="wp-block-heading text-3xl lg:text-4xl font-heading font-extrabold text-ink m-0"><?php echo esc_html__( 'Shop by category', 'supermart-premium' ); ?></h2>
			<!-- /wp:heading -->

			<!-- wp:paragraph {"className":"text-body m-0"} -->
			<p class="text-body m-0"><?php echo esc_html__( 'Everything you need for the week, organised the way you shop.', 'supermart-premium' ); ?></p>
			<!-- /wp:paragraph -->

		</div>
		<!-- /wp:group -->

		<!-- wp:buttons -->
		<div class="wp-block-buttons">
			<!-- wp:button {"className":"btn btn--ghost btn--sm"} -->
			<div class="wp-block-button btn btn--ghost btn--sm"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( home_url( '/shop/' ) ); ?>"><?php echo esc_html__( 'All products', 'supermart-premium' ); ?></a></div>
			<!-- /wp:button -->
		</div>
		<!-- /wp:buttons -->

	</div>
	<!-- /wp:group -->

	<!-- wp:html -->
	<div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
		<a class="card card--hover category-tile" href="<?php echo esc_url( home_url( '/product-category/produce/' ) ); ?>">
			<span class="category-tile__icon"><i data-lucide="heart"></i></span>
			<span class="category-tile__label"><?php echo esc_html__( 'Fresh produce', 'supermart-premium' ); ?></span>
			<span class="category-tile__count"><?php echo esc_html__( 'Fruit & veg', 'supermart-premium' ); ?></span>
		</a>

		<a class="card card--hover category-tile" href="<?php echo esc_url( home_url( '/product-category/bakery/' ) ); ?>">
			<span class="category-tile__icon"><i data-lucide="gift"></i></span>
			<span class="category-tile__label"><?php echo esc_html__( 'Bakery', 'supermart-premium' ); ?></span>
			<span class="category-tile__count"><?php echo esc_html__( 'Baked daily', 'supermart-premium' ); ?></span>
		</a>

		<a class="card card--hover category-tile" href="<?php echo esc_url( home_url( '/product-category/dairy/' ) ); ?>">
			<span class="category-tile__icon"><i data-lucide="store"></i></span>
			<span class="category-tile__label"><?php echo esc_html__( 'Dairy & eggs', 'supermart-premium' ); ?></span>
			<span class="category-tile__count"><?php echo esc_html__( 'Chilled', 'supermart-premium' ); ?></span>
		</a>

		<a class="card card--hover category-tile" href="<?php echo esc_url( home_url( '/product-category/pantry/' ) ); ?>">
			<span class="category-tile__icon"><i data-lucide="package"></i></span>
			<span class="category-tile__label"><?php echo esc_html__( 'Pantry', 'supermart-premium' ); ?></span>
			<span class="category-tile__count"><?php echo esc_html__( 'Cupboard staples', 'supermart-premium' ); ?></span>
		</a>

		<a class="card card--hover category-tile" href="<?php echo esc_url( home_url( '/product-category/drinks/' ) ); ?>">
			<span class="category-tile__icon"><i data-lucide="badge-percent"></i></span>
			<span class="category-tile__label"><?php echo esc_html__( 'Drinks', 'supermart-premium' ); ?></span>
			<span class="category-tile__count"><?php echo esc_html__( 'Juice & coffee', 'supermart-premium' ); ?></span>
		</a>

		<a class="card card--hover category-tile" href="<?php echo esc_url( home_url( '/shop/?on_sale=1' ) ); ?>">
			<span class="category-tile__icon"><i data-lucide="clock"></i></span>
			<span class="category-tile__label"><?php echo esc_html__( 'Weekly offers', 'supermart-premium' ); ?></span>
			<span class="category-tile__count"><?php echo esc_html__( 'Save more', 'supermart-premium' ); ?></span>
		</a>
	</div>
	<!-- /wp:html -->

</div>
<!-- /wp:group -->
