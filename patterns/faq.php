<?php
/**
 * Title: FAQ accordion — delivery & returns
 * Slug: supermart-premium/faq
 * Categories: supermart
 * Description: Four-question disclosure list wired to the theme's accessible Alpine accordion component.
 * Keywords: faq, questions, accordion, help, support
 * Viewport Width: 1000
 *
 * The accordion is the `accordion` Alpine component registered in
 * assets/src/js/alpine.js — buttons own `aria-expanded`/`aria-controls`, the
 * panel owns `role="region"` + `aria-labelledby`. A `<noscript>` stylesheet
 * keeps every answer visible when JavaScript is unavailable.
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
		<p class="eyebrow m-0"><?php echo esc_html__( 'Good to know', 'supermart-premium' ); ?></p>
		<!-- /wp:paragraph -->

		<!-- wp:heading {"level":2,"className":"text-3xl lg:text-4xl font-heading font-extrabold text-ink m-0"} -->
		<h2 class="wp-block-heading text-3xl lg:text-4xl font-heading font-extrabold text-ink m-0"><?php echo esc_html__( 'Delivery & returns', 'supermart-premium' ); ?></h2>
		<!-- /wp:heading -->

	</div>
	<!-- /wp:group -->

	<!-- wp:html -->
	<noscript>
		<style>.faq-panel{display:block !important}</style>
	</noscript>

	<div class="max-w-3xl">

		<div class="faq-item" x-data="accordion">
			<h3 class="m-0">
				<button
					type="button"
					class="faq-trigger"
					id="faq-q1"
					aria-controls="faq-a1"
					:aria-expanded="open ? 'true' : 'false'"
					@click="toggle()"
				>
					<span><?php echo esc_html__( 'When will my order arrive?', 'supermart-premium' ); ?></span>
					<i data-lucide="plus"></i>
				</button>
			</h3>
			<div class="faq-panel" id="faq-a1" role="region" aria-labelledby="faq-q1" x-show="open" x-cloak>
				<p><?php echo esc_html__( 'Orders placed before 2pm are delivered the next day in a two-hour slot you choose at checkout. Live tracking is available from your account page.', 'supermart-premium' ); ?></p>
			</div>
		</div>

		<div class="faq-item" x-data="accordion">
			<h3 class="m-0">
				<button
					type="button"
					class="faq-trigger"
					id="faq-q2"
					aria-controls="faq-a2"
					:aria-expanded="open ? 'true' : 'false'"
					@click="toggle()"
				>
					<span><?php echo esc_html__( 'How much is delivery?', 'supermart-premium' ); ?></span>
					<i data-lucide="plus"></i>
				</button>
			</h3>
			<div class="faq-panel" id="faq-a2" role="region" aria-labelledby="faq-q2" x-show="open" x-cloak>
				<p><?php echo esc_html__( 'Delivery is free once your basket passes the free-shipping threshold shown in the cart drawer. Below that a flat fee is added at checkout — no surprises after payment.', 'supermart-premium' ); ?></p>
			</div>
		</div>

		<div class="faq-item" x-data="accordion">
			<h3 class="m-0">
				<button
					type="button"
					class="faq-trigger"
					id="faq-q3"
					aria-controls="faq-a3"
					:aria-expanded="open ? 'true' : 'false'"
					@click="toggle()"
				>
					<span><?php echo esc_html__( 'Can I return fresh items?', 'supermart-premium' ); ?></span>
					<i data-lucide="plus"></i>
				</button>
			</h3>
			<div class="faq-panel" id="faq-a3" role="region" aria-labelledby="faq-q3" x-show="open" x-cloak>
				<p><?php echo esc_html__( 'Yes. If anything arrives below standard, report it within 48 hours with a photo and we refund or replace it immediately — no return trip needed.', 'supermart-premium' ); ?></p>
			</div>
		</div>

		<div class="faq-item" x-data="accordion">
			<h3 class="m-0">
				<button
					type="button"
					class="faq-trigger"
					id="faq-q4"
					aria-controls="faq-a4"
					:aria-expanded="open ? 'true' : 'false'"
					@click="toggle()"
				>
					<span><?php echo esc_html__( 'Which payment methods do you accept?', 'supermart-premium' ); ?></span>
					<i data-lucide="plus"></i>
				</button>
			</h3>
			<div class="faq-panel" id="faq-a4" role="region" aria-labelledby="faq-q4" x-show="open" x-cloak>
				<p><?php echo esc_html__( 'All major cards, digital wallets and cash on delivery. Checkout is encrypted end to end and handled entirely by WooCommerce.', 'supermart-premium' ); ?></p>
			</div>
		</div>

	</div>
	<!-- /wp:html -->

</div>
<!-- /wp:group -->
