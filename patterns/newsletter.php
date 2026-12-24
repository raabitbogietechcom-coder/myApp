<?php
/**
 * Title: Newsletter — weekly deals band
 * Slug: supermart-premium/newsletter
 * Categories: supermart, featured
 * Description: Full-width gradient band with an email capture form shell and privacy hint.
 * Keywords: newsletter, subscribe, email, cta, marketing
 * Viewport Width: 1400
 *
 * The form is intentionally provider-agnostic: point `action` at Mailchimp,
 * Klaviyo, FluentCRM (or a plugin shortcode) and it behaves normally. Without
 * an action it posts back to the current URL and changes nothing.
 *
 * @package Supermart_Premium
 */

declare( strict_types=1 );
?>

<!-- wp:group {"className":"container-wide","layout":{"type":"default"}} -->
<div class="wp-block-group container-wide">

	<!-- wp:group {"className":"newsletter","layout":{"type":"flex","flexWrap":"wrap","verticalAlignment":"center","justifyContent":"space-between"},"style":{"spacing":{"blockGap":"2rem"}}} -->
	<div class="wp-block-group newsletter">

		<!-- wp:group {"className":"basis-full lg:basis-[52%] grow","layout":{"type":"default"},"style":{"spacing":{"blockGap":"0.75rem"}}} -->
		<div class="wp-block-group basis-full lg:basis-[52%] grow">

			<!-- wp:heading {"level":2,"className":"text-3xl lg:text-4xl font-heading font-extrabold m-0"} -->
			<h2 class="wp-block-heading text-3xl lg:text-4xl font-heading font-extrabold m-0"><?php echo esc_html__( 'Get the week’s best prices first', 'supermart-premium' ); ?></h2>
			<!-- /wp:heading -->

			<!-- wp:paragraph {"className":"text-base leading-relaxed m-0 opacity-90"} -->
			<p class="text-base leading-relaxed m-0 opacity-90"><?php echo esc_html__( 'One email each Thursday with the new offers, seasonal picks and recipes worth cooking. No spam, ever.', 'supermart-premium' ); ?></p>
			<!-- /wp:paragraph -->

		</div>
		<!-- /wp:group -->

		<!-- wp:group {"className":"basis-full lg:basis-[38%] grow","layout":{"type":"default"}} -->
		<div class="wp-block-group basis-full lg:basis-[38%] grow">

			<!-- wp:html -->
			<form class="newsletter__form" method="post" action="#" data-newsletter>
				<label class="sr-only" for="supermart-newsletter-email"><?php echo esc_html__( 'Email address', 'supermart-premium' ); ?></label>
				<input
					id="supermart-newsletter-email"
					class="newsletter__input"
					type="email"
					name="email"
					autocomplete="email"
					required
					placeholder="<?php echo esc_attr__( 'you@example.com', 'supermart-premium' ); ?>"
				/>
				<button class="btn btn--dark" type="submit">
					<i data-lucide="mail"></i>
					<span><?php echo esc_html__( 'Subscribe', 'supermart-premium' ); ?></span>
				</button>
				<p class="newsletter__hint"><?php echo esc_html__( 'Unsubscribe any time. We never share your address.', 'supermart-premium' ); ?></p>
			</form>
			<!-- /wp:html -->

		</div>
		<!-- /wp:group -->

	</div>
	<!-- /wp:group -->

</div>
<!-- /wp:group -->
