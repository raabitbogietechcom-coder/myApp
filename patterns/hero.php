<?php
/**
 * Title: Hero — fresh groceries headline
 * Slug: supermart-premium/hero
 * Categories: supermart, featured
 * Description: Split hero with eyebrow badge, headline, dual call to action and trust markers.
 * Keywords: hero, banner, headline, cta, home
 * Viewport Width: 1400
 *
 * @package Supermart_Premium
 */

declare( strict_types=1 );
?>

<!-- wp:group {"className":"section container-wide","layout":{"type":"default"}} -->
<div class="wp-block-group section container-wide">

	<!-- wp:group {"className":"items-center","layout":{"type":"flex","flexWrap":"wrap","verticalAlignment":"center"},"style":{"spacing":{"blockGap":"3rem"}}} -->
	<div class="wp-block-group items-center">

		<!-- wp:group {"className":"basis-full lg:basis-[52%] grow","layout":{"type":"default"},"style":{"spacing":{"blockGap":"1.5rem"}}} -->
		<div class="wp-block-group basis-full lg:basis-[52%] grow">

			<!-- wp:html -->
			<p class="eyebrow">
				<i data-lucide="truck"></i>
				<span><?php echo esc_html__( 'Same-day delivery', 'supermart-premium' ); ?></span>
			</p>
			<!-- /wp:html -->

			<!-- wp:heading {"level":1,"className":"text-4xl lg:text-display font-heading font-extrabold text-ink leading-[1.05] tracking-tight m-0"} -->
			<h1 class="wp-block-heading text-4xl lg:text-display font-heading font-extrabold text-ink leading-[1.05] tracking-tight m-0"><?php echo esc_html__( 'Groceries worth the trip — without the trip.', 'supermart-premium' ); ?></h1>
			<!-- /wp:heading -->

			<!-- wp:paragraph {"className":"text-lg text-body leading-relaxed max-w-xl m-0"} -->
			<p class="text-lg text-body leading-relaxed max-w-xl m-0"><?php echo esc_html__( 'Market-fresh produce, bakery staples and pantry essentials, picked the same morning and at your door before dinner. Free next-day delivery on qualifying orders.', 'supermart-premium' ); ?></p>
			<!-- /wp:paragraph -->

			<!-- wp:buttons {"className":"mt-2","layout":{"type":"flex","flexWrap":"wrap"}} -->
			<div class="wp-block-buttons mt-2">
				<!-- wp:button {"className":"btn btn--primary","style":{"typography":{"fontSize":"1rem"}}} -->
				<div class="wp-block-button btn btn--primary"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( home_url( '/shop/' ) ); ?>"><?php echo esc_html__( 'Shop the market', 'supermart-premium' ); ?></a></div>
				<!-- /wp:button -->

				<!-- wp:button {"className":"btn btn--ghost","style":{"typography":{"fontSize":"1rem"}}} -->
				<div class="wp-block-button btn btn--ghost"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( home_url( '/shop/?on_sale=1' ) ); ?>"><?php echo esc_html__( 'See weekly offers', 'supermart-premium' ); ?></a></div>
				<!-- /wp:button -->
			</div>
			<!-- /wp:buttons -->

			<!-- wp:group {"className":"mt-4","layout":{"type":"flex","flexWrap":"wrap"},"style":{"spacing":{"blockGap":"1.5rem"}}} -->
			<div class="wp-block-group mt-4">

				<!-- wp:html -->
				<div class="flex items-center gap-2 text-sm font-semibold text-ink">
					<i data-lucide="check" class="text-primary"></i>
					<span><?php echo esc_html__( 'Free returns within 7 days', 'supermart-premium' ); ?></span>
				</div>
				<div class="flex items-center gap-2 text-sm font-semibold text-ink">
					<i data-lucide="clock" class="text-primary"></i>
					<span><?php echo esc_html__( '2-hour delivery slots', 'supermart-premium' ); ?></span>
				</div>
				<!-- /wp:html -->

			</div>
			<!-- /wp:group -->

		</div>
		<!-- /wp:group -->

		<!-- Visual panel -->
		<!-- wp:group {"className":"basis-full lg:basis-[38%] grow","layout":{"type":"default"}} -->
		<div class="wp-block-group basis-full lg:basis-[38%] grow">

			<!-- wp:html -->
			<div class="relative rounded-xl bg-linear-to-br from-primary-soft to-surface-alt p-8 shadow-lift">
				<div class="flex flex-col items-center gap-4 text-center">
					<span class="inline-flex h-24 w-24 items-center justify-center rounded-full bg-white text-primary shadow-soft">
						<i data-lucide="shopping-bag" class="h-10 w-10"></i>
					</span>
					<p class="m-0 font-heading text-xl font-bold text-ink"><?php echo esc_html__( 'Basket full of value', 'supermart-premium' ); ?></p>
					<p class="m-0 max-w-xs text-sm text-muted"><?php echo esc_html__( 'Over 2,400 products, price-matched weekly against the big chains.', 'supermart-premium' ); ?></p>
				</div>

				<div class="mt-6 flex flex-wrap justify-center gap-2">
					<span class="rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-body"><?php echo esc_html__( 'Fresh', 'supermart-premium' ); ?></span>
					<span class="rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-body"><?php echo esc_html__( 'Local', 'supermart-premium' ); ?></span>
					<span class="rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-body"><?php echo esc_html__( 'Organic', 'supermart-premium' ); ?></span>
				</div>

				<div class="absolute -bottom-4 -left-4 hidden items-center gap-3 rounded-lg bg-white p-3 pr-5 shadow-lift sm:flex">
					<span class="inline-flex h-10 w-10 items-center justify-center rounded-md bg-primary-soft text-primary-dark">
						<i data-lucide="truck" class="h-5 w-5"></i>
					</span>
					<span class="flex flex-col">
						<strong class="text-sm font-bold text-ink"><?php echo esc_html__( 'Free delivery', 'supermart-premium' ); ?></strong>
						<span class="text-xs text-muted"><?php echo esc_html__( 'on qualifying orders', 'supermart-premium' ); ?></span>
					</span>
				</div>
			</div>
			<!-- /wp:html -->

		</div>
		<!-- /wp:group -->

	</div>
	<!-- /wp:group -->

</div>
<!-- /wp:group -->
