<?php
/**
 * Title: Trust bar — delivery, returns, payment, support
 * Slug: supermart-premium/trust-bar
 * Categories: supermart, supermart-commerce
 * Description: Four benefit markers on a soft card, ideal directly under the hero.
 * Keywords: trust, benefits, delivery, returns, support
 * Viewport Width: 1400
 *
 * @package Supermart_Premium
 */

declare( strict_types=1 );
?>

<!-- wp:group {"className":"container-wide","layout":{"type":"default"}} -->
<div class="wp-block-group container-wide">

	<!-- wp:html -->
	<div class="card grid grid-cols-1 gap-6 p-6 sm:grid-cols-2 lg:grid-cols-4 lg:p-8">
		<div class="trust-item">
			<span class="trust-item__icon"><i data-lucide="truck"></i></span>
			<div>
				<p class="trust-item__title"><?php echo esc_html__( 'Next-day delivery', 'supermart-premium' ); ?></p>
				<p class="trust-item__text"><?php echo esc_html__( 'Order before 2pm for delivery tomorrow.', 'supermart-premium' ); ?></p>
			</div>
		</div>

		<div class="trust-item">
			<span class="trust-item__icon"><i data-lucide="rotate-ccw"></i></span>
			<div>
				<p class="trust-item__title"><?php echo esc_html__( 'Easy 7-day returns', 'supermart-premium' ); ?></p>
				<p class="trust-item__text"><?php echo esc_html__( 'Not happy? Send it back, no questions.', 'supermart-premium' ); ?></p>
			</div>
		</div>

		<div class="trust-item">
			<span class="trust-item__icon"><i data-lucide="shield-check"></i></span>
			<div>
				<p class="trust-item__title"><?php echo esc_html__( 'Secure checkout', 'supermart-premium' ); ?></p>
				<p class="trust-item__text"><?php echo esc_html__( 'Encrypted payments and buyer protection.', 'supermart-premium' ); ?></p>
			</div>
		</div>

		<div class="trust-item">
			<span class="trust-item__icon"><i data-lucide="phone"></i></span>
			<div>
				<p class="trust-item__title"><?php echo esc_html__( 'Real human support', 'supermart-premium' ); ?></p>
				<p class="trust-item__text"><?php echo esc_html__( 'Talk to our team seven days a week.', 'supermart-premium' ); ?></p>
			</div>
		</div>
	</div>
	<!-- /wp:html -->

</div>
<!-- /wp:group -->
