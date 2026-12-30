<?php
/**
 * "3 pairs for 379 ₪" bundle. Every complete group of three pairs costs 379 ₪ in total,
 * or 300 ₪ when there is a pair of boots in the same cart. The boots keep their own price.
 * Applied as a negative cart fee, so it shows in the cart, checkout and Store API totals.
 * Skipped automatically while the Discount Rules plugin is active (it applies the same offer).
 *
 * Coupons cannot be combined with the offer. A coupon is worked out from the full product
 * price, not from the total the offer charges, so stacking the two subtracts the same money
 * twice: three pairs at 329 ₪ with a 35% code come to 987 − 345 − 687 = −45 ₪, which
 * WooCommerce floors at zero and hands over for free. Any percentage does the same damage on
 * a smaller scale, so the coupon is refused outright whenever the cart makes up a group.
 *
 * @package Marcha
 */

defined( 'ABSPATH' ) || exit;

const MARCHA_BUNDLE_QTY   = 3;
const MARCHA_BUNDLE_TOTAL = 379;

/** What a group of three costs once the cart also holds a pair of boots. */
const MARCHA_BUNDLE_TOTAL_WITH_BOOTS = 300;

/**
 * Categories the offer does not cover. Boots are sold at full price.
 *
 * @return string[] Product category slugs.
 */
function marcha_bundle_excluded_categories() {
	return (array) apply_filters( 'marcha_bundle_excluded_categories', array( 'boots', 'winter' ) );
}

/**
 * Does this product count towards the three pair offer?
 *
 * A variation carries no categories of its own, so the parent is what gets checked.
 *
 * @param WC_Product|mixed $product Product or variation.
 * @return bool
 */
function marcha_product_in_bundle( $product ) {
	if ( ! $product instanceof WC_Product ) {
		return false;
	}
	$excluded = marcha_bundle_excluded_categories();
	if ( ! $excluded ) {
		return true;
	}
	$id = $product->is_type( 'variation' ) ? $product->get_parent_id() : $product->get_id();

	return ! has_term( $excluded, 'product_cat', $id );
}

function marcha_bundle_enabled() {
	if ( ! function_exists( 'is_plugin_active' ) ) {
		include_once ABSPATH . 'wp-admin/includes/plugin.php';
	}
	$by_plugin = is_plugin_active( 'woo-discount-rules/woo-discount-rules.php' ) || is_plugin_active( 'woo-discount-rules-pro/woo-discount-rules-pro.php' );
	return (bool) apply_filters( 'marcha_bundle_enabled', ! $by_plugin );
}

/**
 * One entry per pair in the cart that the offer covers, at the price it displays for.
 *
 * @param WC_Cart $cart Cart to read.
 * @return float[] Unit prices, one per pair.
 */
function marcha_bundle_prices( $cart ) {
	$prices = array();
	if ( ! $cart instanceof WC_Cart ) {
		return $prices;
	}
	foreach ( $cart->get_cart() as $item ) {
		if ( ! marcha_product_in_bundle( $item['data'] ) ) {
			continue; // Boots pay full price and do not make up a group of three.
		}
		$unit = (float) wc_get_price_to_display( $item['data'] );
		for ( $i = 0; $i < (int) $item['quantity']; $i++ ) {
			$prices[] = $unit;
		}
	}

	return $prices;
}

/**
 * Is this product a pair of boots? Buying one lowers the price of the three pair offer.
 *
 * @param WC_Product|mixed $product Product or variation.
 * @return bool
 */
function marcha_product_is_boot( $product ) {
	if ( ! $product instanceof WC_Product ) {
		return false;
	}
	$id = $product->is_type( 'variation' ) ? $product->get_parent_id() : $product->get_id();

	return has_term( 'boots', 'product_cat', $id );
}

/**
 * What a group of three costs in this cart: 300 ₪ next to a pair of boots, 379 ₪ without.
 *
 * @param WC_Cart $cart Cart to read.
 * @return int
 */
function marcha_bundle_total( $cart ) {
	if ( $cart instanceof WC_Cart ) {
		foreach ( $cart->get_cart() as $item ) {
			if ( (int) $item['quantity'] > 0 && marcha_product_is_boot( $item['data'] ) ) {
				return MARCHA_BUNDLE_TOTAL_WITH_BOOTS;
			}
		}
	}

	return MARCHA_BUNDLE_TOTAL;
}

/**
 * What the offer takes off this cart, before any coupon.
 *
 * The most expensive pairs are grouped first, and each group is judged by itself. Three
 * pairs in the small sizes come to 357 ₪, less than the 379 ₪ of the offer, so such a group
 * is left at its own price and never eats into what another group saves.
 *
 * @param WC_Cart $cart Cart to read.
 * @return float
 */
function marcha_bundle_saving( $cart ) {
	$prices = marcha_bundle_prices( $cart );
	$total  = marcha_bundle_total( $cart );
	$saving = 0.0;
	rsort( $prices );
	foreach ( array_chunk( $prices, MARCHA_BUNDLE_QTY ) as $group ) {
		if ( count( $group ) === MARCHA_BUNDLE_QTY ) {
			$saving += max( 0, array_sum( $group ) - $total );
		}
	}

	return $saving;
}

/** Coupon money already taken off the cart, including its tax share. */
function marcha_bundle_coupon_discount( $cart ) {
	if ( ! $cart instanceof WC_Cart ) {
		return 0.0;
	}
	$net = array_sum( (array) $cart->get_coupon_discount_totals() );
	$tax = array_sum( (array) $cart->get_coupon_discount_tax_totals() );

	return (float) ( $net + $tax );
}

add_action(
	'woocommerce_cart_calculate_fees',
	function ( $cart ) {
		if ( ( is_admin() && ! defined( 'DOING_AJAX' ) ) || ! marcha_bundle_enabled() ) {
			return;
		}
		$discount = marcha_bundle_saving( $cart );

		// Coupons are refused below, but one can still be added by hand to an order in the
		// admin. Whatever a coupon already took off is deducted here, so the two discounts
		// can never be charged against the same pairs twice.
		$discount -= marcha_bundle_coupon_discount( $cart );

		if ( $discount > 0 ) {
			// No colon in the name: WooCommerce appends one when it prints this as a
			// totals row in the order emails, and two colons read badly.
			$cart->add_fee( sprintf( 'הנחת מבצע %d נעליים ב-%d ₪', MARCHA_BUNDLE_QTY, marcha_bundle_total( $cart ) ), -$discount, false );
		}
	}
);

/**
 * Refuse any coupon once the offer takes something off the cart.
 *
 * WooCommerce re-checks every applied coupon on each recalculation, so a code entered while
 * the cart held two pairs is dropped, with this notice, the moment a third is added.
 */
add_filter(
	'woocommerce_coupon_is_valid',
	function ( $valid, $coupon, $discounts = null ) {
		if ( ! $valid || ! marcha_bundle_enabled() ) {
			return $valid;
		}
		// Leave orders built by hand in wp-admin alone; the fee above already protects them.
		if ( is_admin() && ! defined( 'DOING_AJAX' ) ) {
			return $valid;
		}
		$cart = ( function_exists( 'WC' ) && WC()->cart instanceof WC_Cart ) ? WC()->cart : null;
		if ( ! $cart || marcha_bundle_saving( $cart ) <= 0 ) {
			return $valid;
		}
		throw new Exception(
			sprintf(
				'מבצע %d נעליים ב-%d ₪ כבר חל על ההזמנה, ולא ניתן להוסיף עליו קוד הנחה.',
				MARCHA_BUNDLE_QTY,
				marcha_bundle_total( $cart )
			)
		);
	},
	10,
	3
);

/**
 * Tell the shop front which cart lines count towards the offer, so the progress bar
 * and the confetti follow the same rule the fee above does.
 */
add_action(
	'woocommerce_init',
	function () {
		if ( ! function_exists( 'woocommerce_store_api_register_endpoint_data' )
			|| ! class_exists( '\Automattic\WooCommerce\StoreApi\Schemas\V1\CartItemSchema' ) ) {
			return;
		}
		woocommerce_store_api_register_endpoint_data(
			array(
				'endpoint'        => \Automattic\WooCommerce\StoreApi\Schemas\V1\CartItemSchema::IDENTIFIER,
				'namespace'       => 'marcha',
				'data_callback'   => function ( $item ) {
					$product = isset( $item['data'] ) ? $item['data'] : null;

					return array(
						'bundle' => marcha_product_in_bundle( $product ),
						'boot'   => marcha_product_is_boot( $product ),
					);
				},
				'schema_callback' => function () {
					return array(
						'bundle' => array(
							'description' => 'Whether this line counts towards the three pair offer.',
							'type'        => 'boolean',
							'readonly'    => true,
						),
						'boot'   => array(
							'description' => 'Whether this line is a pair of boots, which lowers the offer to 300.',
							'type'        => 'boolean',
							'readonly'    => true,
						),
					);
				},
				'schema_type'     => ARRAY_A,
			)
		);
	}
);

/**
 * Keep written mentions of the offer in step with its price.
 *
 * Some forty product and page descriptions, and a few guides, were saved with the older
 * wording "שלוש נעלי בובה ב300 ₪". The amount is swapped as they are printed, so Google,
 * share cards and shoppers all read the price the cart charges.
 *
 * @param string|mixed $text Text about to be printed.
 * @return string|mixed
 */
function marcha_bundle_refresh_text( $text ) {
	if ( ! is_string( $text ) || false === strpos( $text, '300' ) ) {
		return $text;
	}
	$fresh = preg_replace(
		'/(שלוש(?: נעלי בובה)?|3 נעלי בובה|(?:שלושה|3) זוגות(?: נעלי בובה)?)( ב-?)300(?=\s*₪)/u',
		'${1}${2}' . MARCHA_BUNDLE_TOTAL,
		$text
	);

	return null === $fresh ? $text : $fresh;
}
foreach ( array( 'wpseo_metadesc', 'wpseo_opengraph_desc', 'wpseo_twitter_description', 'the_content' ) as $marcha_bundle_text_filter ) {
	add_filter( $marcha_bundle_text_filter, 'marcha_bundle_refresh_text', 99 );
}

/* The structured data repeats the same descriptions for Google. */
add_filter(
	'wpseo_schema_graph',
	function ( $graph ) {
		if ( is_array( $graph ) ) {
			array_walk_recursive(
				$graph,
				function ( &$value ) {
					$value = marcha_bundle_refresh_text( $value );
				}
			);
		}

		return $graph;
	},
	99
);
