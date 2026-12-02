const cfg = () => window.MARCHA || { restUrl: '/wp-json/', siteUrl: '/', nonce: '' };

/** In-memory product cache: list responses already contain the full product, so opening one is instant. */
const productCache = new Map();
const key = (slug) => { try { return decodeURIComponent(slug); } catch (e) { return slug; } };
export const cacheProducts = (list) => { (Array.isArray(list) ? list : []).forEach((p) => p?.slug && productCache.set(key(p.slug), p)); return list; };
export const cachedProduct = (slug) => productCache.get(key(slug)) || null;

// The cart lives in the WooCommerce session cookie (same one the native checkout reads). A Cart-Token
// would create a separate guest cart that the checkout page cannot see, so it is never sent.
let storeNonce = null;
try { sessionStorage.removeItem('marcha_cart_token'); } catch (e) { /* storage unavailable */ }

async function request(path, { method = 'GET', body, headers = {}, withMeta = false } = {}) {
  const { restUrl } = cfg();
  const res = await fetch(restUrl.replace(/\/$/, '') + '/' + path.replace(/^\//, ''), {
    method,
    credentials: 'same-origin',
    // Store API uses its own rotating `Nonce` header; wp/v2 reads are public, so no nonce is sent
    // (a stale/foreign X-WP-Nonce makes WordPress reject the request with "cookie check failed").
    headers: { 'Content-Type': 'application/json', ...(path.startsWith('wc/store') && storeNonce ? { Nonce: storeNonce } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  const nn = res.headers.get('Nonce');
  if (nn) storeNonce = nn;
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || res.statusText);
  const data = await res.json();
  if (path.startsWith('wc/store/v1/products') && !path.includes('/categories') && !path.includes('/attributes')) cacheProducts(data);
  return withMeta ? { data, total: Number(res.headers.get('X-WP-Total') || 0), pages: Number(res.headers.get('X-WP-TotalPages') || 1) } : data;
}

export const getProducts = (params = {}) =>
  request('wc/store/v1/products?' + new URLSearchParams({ per_page: 24, ...params }));
/** Colour filter uses the shop's own `zeva` taxonomy (same one the old JetSmartFilters used). */
export const getColorTerms = () => request('wp/v2/zeva?per_page=100&hide_empty=true&_fields=id,name,count');
/** Colour term ids that actually occur in a category (so empty swatches are hidden). */
export const getCategoryColorIds = (category) =>
  request(`wp/v2/product?per_page=100&_fields=zeva&product_cat=${category}`).then((r) => new Set(r.flatMap((x) => x.zeva || [])));
/** Colour term ids used by a given set of products. */
export const getColorIdsOf = (ids) =>
  ids.length ? request(`wp/v2/product?per_page=100&_fields=zeva&include=${ids.join(',')}`).then((r) => new Set(r.flatMap((x) => x.zeva || []))) : Promise.resolve(new Set());
const productIdsByColor = (colors, category) =>
  request(`wp/v2/product?per_page=100&_fields=id&zeva=${colors.join(',')}${category ? `&product_cat=${category}` : ''}`).then((r) => r.map((x) => x.id));

export const queryProducts = async ({ colors = [], ...params } = {}) => {
  if (colors.length) {
    const ids = await productIdsByColor(colors, params.category);
    if (!ids.length) return { data: [], total: 0, pages: 1 };
    params = { ...params, include: ids.join(',') };
    delete params.category;
  }
  return request('wc/store/v1/products?' + new URLSearchParams({ per_page: 24, ...params }).toString(), { withMeta: true });
};
/** Resolve by slug through wp/v2 (handles Hebrew slugs reliably), then load the full product from the Store API. */
export const getProduct = async (slug) => {
  const hit = cachedProduct(slug);
  if (hit) return hit;
  const [found] = await request('wp/v2/product?' + new URLSearchParams({ slug: key(slug), _fields: 'id' }).toString());
  if (!found) return null;
  const [prod] = await request(`wc/store/v1/products?include=${found.id}`);
  return prod || null;
};
/**
 * hide_empty=false on purpose: the category page reads its heading and description
 * from here, and the Store API drops a category with no products in stock. A seasonal
 * one like מגפיים would otherwise open as an untitled, undescribed page out of season.
 */
export const getCategories = () => request('wc/store/v1/products/categories?per_page=50&hide_empty=false');

/**
 * Buying guidance stored as term meta on a product category.
 *
 * Read from wp/v2 rather than the Store API: the Store API's category schema is not
 * extendable in this WooCommerce version, and this endpoint serves the meta publicly.
 */
export const getCategoryGuide = async (slug) => {
  if (!slug) return '';
  try {
    const r = await request(`wp/v2/product_cat?slug=${encodeURIComponent(slug)}&_fields=meta`);
    return r?.[0]?.meta?.marcha_seo_content || '';
  } catch (e) {
    return '';
  }
};
export const getCart = () => request('wc/store/v1/cart');
export const addToCart = (id, quantity = 1, variation = []) =>
  request('wc/store/v1/cart/add-item', { method: 'POST', body: { id, quantity, variation } });
export const updateCartItem = (key, quantity) =>
  request('wc/store/v1/cart/update-item', { method: 'POST', body: { key, quantity } });
export const removeCartItem = (key) =>
  request('wc/store/v1/cart/remove-item', { method: 'POST', body: { key } });

/** Reviews live in WordPress (native review comments) behind a small theme endpoint. */
export const getReviews = ({ product = 0, page = 1, per_page = 6 } = {}) =>
  request(`marcha/v1/reviews?${new URLSearchParams({ product, page, per_page })}`);
export const submitReview = (data) => request('marcha/v1/reviews', { method: 'POST', body: data });
export const getInstagram = () => request('marcha/v1/instagram');
export const applyCoupon = (code) => request('wc/store/v1/cart/apply-coupon', { method: 'POST', body: { code } });
export const removeCoupon = (code) => request('wc/store/v1/cart/remove-coupon', { method: 'POST', body: { code } });

/**
 * Price of one size. A variable product only carries its range (119 to 139), so the price of the
 * size the shopper picked has to be read from that variation, once, and kept.
 */
const variationPrices = new Map();
export const getVariationPrices = async (id) => {
  if (variationPrices.has(id)) return variationPrices.get(id);
  const v = await request(`wc/store/v1/products/${id}`);
  if (v && v.prices) variationPrices.set(id, v.prices);
  return (v && v.prices) || null;
};
