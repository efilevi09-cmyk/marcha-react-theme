/**
 * The 48 hour flash sale on boots.
 *
 * One place decides when it ends, so the hero slide, the card badges, the product page
 * timer and WooCommerce itself all tell the shopper the same thing. The end is written as
 * a fixed Israel offset, so a visitor abroad sees the same deadline as one in Jerusalem.
 *
 * The prices themselves live on the variations in WooCommerce (152 instead of 169, with a
 * sale window set on each one). Nothing here changes what the checkout charges; this file
 * only drives what the shop front says about it. When the moment passes every piece below
 * hides itself, so a dead timer never sits on the page waiting for someone to notice it.
 *
 * The 3-for-300 bundle never touches boots: inc/bundle.php excludes the boots and winter
 * categories, so a shopper buying three flats and a pair of boots gets 300 for the flats
 * and this 10% on the boots, with neither offer reaching into the other.
 */

export const SALE = {
  /** Wednesday 23.12.2026, 09:00 Israel time: 48 hours from the Monday morning launch. */
  endsAt: Date.parse('2026-12-23T09:00:00+02:00'),
  percent: 10,
  /** Shown on badges. Written with the sign last so it reads correctly in RTL. */
  badge: '10%-',
  was: 169,
  now: 152,
  /** The category the sale covers, for links. */
  to: '/product-category/boots/',
};

/** Is the sale still running? Evaluated on every render, so it ends itself. */
export const saleOn = () => Date.now() < SALE.endsAt;

/** Milliseconds left, never negative. */
export const saleLeft = () => Math.max(0, SALE.endsAt - Date.now());
