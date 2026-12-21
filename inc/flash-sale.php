<?php
/**
 * The 48 hour boots sale, dressed onto the shop front.
 *
 * The prices live on the variations in WooCommerce; this only says so on the page: a burst
 * on the hero, a badge on the discounted cards and a countdown beside the price on a product
 * page. Once the end time passes nothing is enqueued at all, so there is no dead timer and
 * nothing to take down by hand.
 *
 * Why this is a stylesheet and a script rather than components in src/: dist/ is ahead of
 * src/ (see the README), so rebuilding the bundle to add three pieces of furniture would
 * drop the video hero and the newer category art along with it. Hanging the sale on classes
 * the built app already renders leaves that bundle untouched.
 *
 * Two of the three pieces are pure CSS and cannot be undone by a re-render. The badge keys
 * off .pcard:has(.pcard__price s), so it marks exactly the products WooCommerce is
 * discounting and needs no list of ids kept in step by hand. Only the clock needs script.
 *
 * @package Marcha
 */

defined( 'ABSPATH' ) || exit;

/** Wednesday 23.12.2026, 09:00 Israel time: 48 hours from the Monday morning launch. */
const MARCHA_FLASH_SALE_ENDS = '2026-12-23T09:00:00+02:00';

/** The sale as the shop front states it. Prices here are only ever printed, never charged. */
function marcha_flash_sale() {
	return (array) apply_filters(
		'marcha_flash_sale',
		array(
			'endsAt' => (int) strtotime( MARCHA_FLASH_SALE_ENDS ) * 1000,
			// One phrase for the flat places, and its two parts for the ring, where the
			// number is set large and the word that introduces it small beside it.
			'badge'  => 'מבצע 10%',
			'kicker' => 'מבצע',
			'pct'    => '10%',
			'was'    => 169,
			'now'    => 152,
		)
	);
}

/** Is the sale still running? */
function marcha_flash_sale_is_on() {
	return (bool) apply_filters( 'marcha_flash_sale_is_on', time() < strtotime( MARCHA_FLASH_SALE_ENDS ) );
}

add_action(
	'wp_enqueue_scripts',
	function () {
		if ( is_admin() || ! marcha_flash_sale_is_on() ) {
			return;
		}

		$dir = get_template_directory();
		$uri = get_template_directory_uri();
		$css = $dir . '/assets/flash-sale.css';
		$js  = $dir . '/assets/flash-sale.js';

		if ( file_exists( $css ) ) {
			// After the app's own sheet, so the badge wins on order rather than on !important.
			wp_enqueue_style( 'marcha-flash-sale', $uri . '/assets/flash-sale.css', array( 'marcha-app' ), filemtime( $css ) );
		}

		if ( file_exists( $js ) ) {
			wp_enqueue_script( 'marcha-flash-sale', $uri . '/assets/flash-sale.js', array(), filemtime( $js ), true );
			wp_add_inline_script( 'marcha-flash-sale', 'window.MARCHA_FLASH = ' . wp_json_encode( marcha_flash_sale() ) . ';', 'before' );
		}
	},
	20
);

/* ---------------------------------------------------------------------------
 * Ending the sale.
 *
 * WooCommerce's own scheduled-sales job runs once a day, so a sale window set to end at
 * nine in the morning would in practice keep charging the sale price until the small hours
 * of the next day. The countdown on the page would have reached zero hours earlier, and the
 * shop would be quietly contradicting it.
 *
 * So the prices are put back by a single event booked for the exact minute. It runs on the
 * server, with nobody watching and no browser open. The sale window stored on each variation
 * stays as a second line of defence: if this event never fires, WooCommerce ends the sale on
 * its own a little later rather than never.
 * ------------------------------------------------------------------------ */

const MARCHA_FLASH_SALE_HOOK = 'marcha_flash_sale_end';

add_action(
	'init',
	function () {
		if ( ! marcha_flash_sale_is_on() ) {
			return;
		}
		if ( ! wp_next_scheduled( MARCHA_FLASH_SALE_HOOK ) ) {
			wp_schedule_single_event( strtotime( MARCHA_FLASH_SALE_ENDS ), MARCHA_FLASH_SALE_HOOK );
		}
	}
);

/**
 * Put the boots back to full price.
 *
 * Only clears a sale price that is the one this sale set. A price somebody changed by hand
 * in the meantime is left exactly as they left it, so this can never undo a decision it does
 * not know about.
 */
add_action(
	MARCHA_FLASH_SALE_HOOK,
	function () {
		if ( ! function_exists( 'wc_get_products' ) ) {
			return;
		}

		$sale     = marcha_flash_sale();
		$expected = (string) $sale['now'];
		$restored = 0;

		$products = wc_get_products(
			array(
				'status'   => 'publish',
				'limit'    => -1,
				'category' => array( 'boots', 'winter' ),
				'return'   => 'objects',
			)
		);

		foreach ( $products as $product ) {
			$children = $product->is_type( 'variable' ) ? $product->get_children() : array( $product->get_id() );

			foreach ( $children as $child_id ) {
				$child = wc_get_product( $child_id );
				if ( ! $child || $expected !== (string) $child->get_sale_price( 'edit' ) ) {
					continue; // Not ours to undo.
				}
				$child->set_sale_price( '' );
				$child->set_date_on_sale_from( null );
				$child->set_date_on_sale_to( null );
				$child->save();
				$restored++;
			}
		}

		if ( function_exists( 'wc_delete_product_transients' ) ) {
			wc_delete_product_transients();
		}

		do_action( 'marcha_flash_sale_ended', $restored );
	}
);

/**
 * WP Rocket must not touch this script: it is tiny, it has to run on the first paint so the
 * clock is not blank, and delaying it would leave the block missing until the first scroll.
 * The app bundle is excluded the same way further up in functions.php.
 */
add_filter(
	'rocket_exclude_defer_js',
	function ( $excluded ) {
		$excluded[] = 'themes/marcha-react-theme/assets/flash-sale.js';
		return $excluded;
	}
);
