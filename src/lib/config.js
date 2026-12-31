/** Business rules shown in the UI. Actual discount is applied by WooCommerce (Discount Rules plugin). */
export const BUNDLE = { qty: 3, total: 379, totalWithBoots: 300, badge: '3 נעלי בובה ב379 ₪', bar: '3 זוגות נעלי בובה ב379 ₪', boot: 'עם המגף: 3 זוגות נעליים ב300 ₪' };

export const COLOR_HEX = {
  חום: '#934000', שחור: '#000000', אדום: '#ff0000', זהב: '#d5b52c', ירוק: '#00852e', אפור: '#737373',
  כחול: '#032191', כתום: '#ff8900', לבן: '#ffffff', צהוב: '#ffff00', כסף: '#c6c6c6', ורוד: '#ed00b8',
  סגול: '#a300ed', שמנת: '#fffdf3', תכלת: '#00d7ff',
};

export const SORTS = [
  ['menu_order', 'סידור ברירת מחדל'], ['popularity', 'למיין לפי פופולריות'], ['rating', 'למיין לפי דירוג ממוצע'],
  ['date', 'למיין לפי המעודכן ביותר'], ['price', 'למיין מהזול ליקר'], ['price-desc', 'למיין מהיקר לזול'],
];

/** Customer-service WhatsApp (same number the old site used). */
export const WHATSAPP_URL = 'https://api.whatsapp.com/send?phone=972559296934';

/**
 * Category page banner art, keyed by category slug.
 *
 * Deliberately the same files the home page tiles use: arriving from the home page
 * the picture is already decoded in the browser, so the banner costs nothing and the
 * two screens read as one place.
 *
 * `pos` is the background-position, measured per image rather than guessed. These
 * are full-length street scenes and the banner is a wide band, so the shoes - the
 * thing being sold - fall outside it unless each crop is aimed at them. Measured as
 * a fraction of image height, the model runs 25-82% in the bakery shot, 15-80% in
 * the rainy one and 12-92% in the Cafe Flore one. The first two fit whole; the third
 * cannot at any sane banner height, so it is framed from the waist down with the
 * shoes in clear view rather than cropped mid-body with the shoes lost.
 */
export const CAT_ART = {
  'balarina-a': { img: '2026/10/marcha-cat-round.jpg', pos: '50% 64%' },
  'בלרינה-שפיץ': { img: '2026/10/marcha-cat-pointed.jpg', pos: '50% 84%' },
  boots: { img: '2026/10/marcha-cat-boots.jpg', pos: '50% 52%' },
  winter: { img: '2026/10/marcha-cat-boots.jpg', pos: '50% 52%' },
};

/** Shown on "all shoes" and on any category without art of its own. */
export const CAT_ART_FALLBACK = { img: '2026/10/marcha-cat-round.jpg', pos: '50% 64%' };

/**
 * The categories the shop is actually organised by: shape and season.
 *
 * Colour categories exist alongside these so a search for black flats lands on a page of
 * black flats rather than on the home page, but they are not part of how the shop is
 * structured. Nothing links to them, and a product that sits in one must still show its
 * shape in the breadcrumb — a velvet flat belongs under "בלרינה עגול", not under "שחורות".
 */
export const STRUCTURAL_CATS = ['balarina-a', 'בלרינה-שפיץ', 'boots', 'winter'];

/**
 * Landing pages for the colour searches people actually type ("נעלי בובה שחורות").
 * They stay out of the main navigation, but they are linked from the foot of every
 * category page: a page nothing links to reads to Google as a page that does not matter,
 * and it will never outrank the home page for its own term.
 */
export const COLOR_COLLECTIONS = [
  { slug: 'נעלי-בובה-שחורות', label: 'נעלי בובה שחורות' },
  { slug: 'נעלי-בובה-חומות', label: 'נעלי בובה חומות' },
  { slug: 'נעלי-בובה-אדומות', label: 'נעלי בובה אדומות' },
  { slug: 'נעלי-בובה-לבנות', label: 'נעלי בובה לבנות' },
];

/** The category a product is filed under for breadcrumbs and related items. */
export const primaryCat = (product) => {
  const cats = product?.categories || [];
  const slug = (c) => decodeURIComponent(c.slug || '');
  return cats.find((c) => STRUCTURAL_CATS.includes(slug(c))) || cats[0] || null;
};
