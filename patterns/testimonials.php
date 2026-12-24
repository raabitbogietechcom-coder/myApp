<?php
/**
 * Title: Testimonials — what neighbours say
 * Slug: supermart-premium/testimonials
 * Categories: supermart, featured
 * Description: Three review cards with a five-star rating row and author initials.
 * Keywords: testimonials, reviews, social proof, rating
 * Viewport Width: 1400
 *
 * @package Supermart_Premium
 */

declare( strict_types=1 );
?>

<!-- wp:group {"className":"section container-wide","layout":{"type":"default"},"style":{"spacing":{"blockGap":"2rem"}}} -->
<div class="wp-block-group section container-wide">

	<!-- wp:group {"className":"section__head","layout":{"type":"default"},"style":{"spacing":{"blockGap":"0.5rem"}}} -->
	<div class="wp-block-group section__head">

		<!-- wp:paragraph {"className":"eyebrow m-0"} -->
		<p class="eyebrow m-0"><?php echo esc_html__( 'Reviews', 'supermart-premium' ); ?></p>
		<!-- /wp:paragraph -->

		<!-- wp:heading {"level":2,"className":"text-3xl lg:text-4xl font-heading font-extrabold text-ink m-0"} -->
		<h2 class="wp-block-heading text-3xl lg:text-4xl font-heading font-extrabold text-ink m-0"><?php echo esc_html__( 'Loved by the whole street', 'supermart-premium' ); ?></h2>
		<!-- /wp:heading -->

	</div>
	<!-- /wp:group -->

	<!-- wp:html -->
	<div class="grid grid-cols-1 gap-6 md:grid-cols-3">

		<article class="card card--hover testimonial-card">
			<p class="stars" aria-label="<?php echo esc_attr__( 'Rated 5 out of 5', 'supermart-premium' ); ?>">
				<i data-lucide="star"></i>
				<i data-lucide="star"></i>
				<i data-lucide="star"></i>
				<i data-lucide="star"></i>
				<i data-lucide="star"></i>
			</p>
			<p class="testimonial-card__quote">&ldquo;<?php echo esc_html__( 'The produce actually tastes like it was picked this morning. My weekly order arrives before I have finished my coffee.', 'supermart-premium' ); ?>&rdquo;</p>
			<div class="testimonial-card__author">
				<span class="testimonial-card__avatar" aria-hidden="true">AR</span>
				<div>
					<p class="testimonial-card__name"><?php echo esc_html__( 'Ayesha R.', 'supermart-premium' ); ?></p>
					<p class="testimonial-card__meta"><?php echo esc_html__( 'Verified buyer · 2 years', 'supermart-premium' ); ?></p>
				</div>
			</div>
		</article>

		<article class="card card--hover testimonial-card">
			<p class="stars" aria-label="<?php echo esc_attr__( 'Rated 5 out of 5', 'supermart-premium' ); ?>">
				<i data-lucide="star"></i>
				<i data-lucide="star"></i>
				<i data-lucide="star"></i>
				<i data-lucide="star"></i>
				<i data-lucide="star"></i>
			</p>
			<p class="testimonial-card__quote">&ldquo;<?php echo esc_html__( 'Ordered at noon, delivered at four. The cart and checkout never made me guess what the total would be.', 'supermart-premium' ); ?>&rdquo;</p>
			<div class="testimonial-card__author">
				<span class="testimonial-card__avatar" aria-hidden="true">MK</span>
				<div>
					<p class="testimonial-card__name"><?php echo esc_html__( 'Muhammad K.', 'supermart-premium' ); ?></p>
					<p class="testimonial-card__meta"><?php echo esc_html__( 'Verified buyer · 8 months', 'supermart-premium' ); ?></p>
				</div>
			</div>
		</article>

		<article class="card card--hover testimonial-card">
			<p class="stars" aria-label="<?php echo esc_attr__( 'Rated 4 out of 5', 'supermart-premium' ); ?>">
				<i data-lucide="star"></i>
				<i data-lucide="star"></i>
				<i data-lucide="star"></i>
				<i data-lucide="star"></i>
				<i data-lucide="star"></i>
			</p>
			<p class="testimonial-card__quote">&ldquo;<?php echo esc_html__( 'Prices beat the supermarket down the road and the returns process took about thirty seconds.', 'supermart-premium' ); ?>&rdquo;</p>
			<div class="testimonial-card__author">
				<span class="testimonial-card__avatar" aria-hidden="true">SL</span>
				<div>
					<p class="testimonial-card__name"><?php echo esc_html__( 'Sana L.', 'supermart-premium' ); ?></p>
					<p class="testimonial-card__meta"><?php echo esc_html__( 'Verified buyer · 1 year', 'supermart-premium' ); ?></p>
				</div>
			</div>
		</article>

	</div>
	<!-- /wp:html -->

</div>
<!-- /wp:group -->
