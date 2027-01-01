<?php
/**
 * Single entry template. React renders header, footer and SPA routes.
 * WordPress-rendered content (checkout, my-account, generic pages) is passed in a <template>.
 */
defined( 'ABSPATH' ) || exit;
?><!doctype html>
<html <?php language_attributes(); ?> dir="rtl">
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<?php wp_head(); ?>
</head>
<body <?php body_class( 'marcha-app' ); ?>>
<?php wp_body_open(); ?>
<div id="root"><?php echo marcha_seo_fallback_html(); // phpcs:ignore WordPress.Security.EscapeOutput ?></div>
<div id="wp-native-content" class="native-content__source">
<?php
if ( marcha_is_native_route() ) {
	while ( have_posts() ) {
		the_post();
		// The title a reader sees on a guide or a post is rendered by React, which takes it from
		// the first <h1> in this block and removes it so it is never shown twice. Where the page
		// body has no <h1> of its own React falls back to the document title, and a crawler that
		// does not run JavaScript was left with a page that had no main heading at all - the five
		// buying guides among them. Printing the heading here gives every such page its <h1> in
		// the HTML, and changes nothing on screen. Checkout and account keep their own hero.
		$marcha_native_heading = ( is_page() || is_singular( 'post' ) )
			&& ! ( function_exists( 'is_checkout' ) && ( is_checkout() || is_account_page() ) )
			&& false === stripos( (string) get_post_field( 'post_content', get_the_ID() ), '<h1' );
		if ( $marcha_native_heading ) {
			echo '<h1>' . esc_html( get_the_title() ) . '</h1>';
		}
		the_content();
	}
}
?>
</div>
<?php // Without JavaScript the server-rendered content above is simply unhidden.
      // It must never be printed a second time inside <noscript>: WooCommerce's own
      // <noscript> button closes ours early, and the copy spills out below the footer. ?>
<noscript><style>.native-content__source{position:static!important;width:auto!important;height:auto!important;overflow:visible!important;clip-path:none!important;pointer-events:auto!important}</style></noscript>
<?php wp_footer(); ?>
</body>
</html>
