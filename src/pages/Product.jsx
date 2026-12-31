import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import * as api from '../lib/api.js';
import { trackViewItem } from '../lib/track.js';
import { useCart } from '../lib/CartContext.jsx';
import { BUNDLE, primaryCat } from '../lib/config.js';
import { money } from '../lib/format.js';
import ProductCard, { Sold } from '../components/ProductCard.jsx';
import SaleTimer from '../components/SaleTimer.jsx';
import { SALE, saleOn } from '../lib/sale.js';
import { Stars, ReviewList, ReviewForm } from '../components/Reviews.jsx';
import { ShareIcon, TruckIcon, ReturnIcon, ShieldIcon, CardIcon, ChatIcon, ZoomIcon, WhatsAppIcon, BasketIcon } from '../components/Icons.jsx';
import '../styles/product.css';
import '../styles/reviews.css';

const TRUST = [
  [TruckIcon, 'משלוחים מהירים לכל הארץ', 'עד פתח הבית תוך 3 ימי עסקים'],
  [ReturnIcon, 'החלפות והחזרות בקלות', 'לא התאימו? תוכלי להחליף או להחזיר ללא דאגות'],
  [ShieldIcon, 'נוחות ללא פשרות', 'עיצוב אורגונומי המותאם גם לאמא וגם לבת'],
  [CardIcon, 'תשלום מאובטח', 'קנייה בטוחה עם כל אמצעי התשלום המובילים'],
];
const WHATSAPP = 'https://api.whatsapp.com/send?phone=0559296934';

// Product names come back as HTML: tags stripped and entities decoded, so a dash never shows as &#8211;.
const plainName = (s) => {
  const t = document.createElement('textarea');
  t.innerHTML = String(s || '').replace(/<[^>]+>/g, '');
  return t.value;
};

// The head WordPress served for this page load: Yoast's Hebrew SEO title, which Google reads after it
// renders this bundle. While we are still on that URL with that title, the title is left untouched.
const SERVED = { path: window.location.pathname, title: document.title };
const serverTitleStands = () =>
  window.location.pathname === SERVED.path && document.title === SERVED.title;

function Lightbox({ image, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="תמונה מוגדלת" onClick={onClose}>
      <button className="lightbox__close" onClick={onClose} aria-label="סגרי">×</button>
      <img src={image.src} alt={image.alt || ''} onClick={(e) => e.stopPropagation()} />
    </div>
  );
}

export default function Product() {
  const slug = decodeURIComponent(useParams().slug);
  const { add, busy } = useCart();
  const [p, setP] = useState(() => api.cachedProduct(slug));
  const [active, setActive] = useState(0);
  const [size, setSize] = useState(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');
  const [related, setRelated] = useState([]);
  const [tab, setTab] = useState('desc');
  const [zoom, setZoom] = useState(false);
  const [copied, setCopied] = useState(false);
  const [rating, setRating] = useState(null);
  const [needSize, setNeedSize] = useState(false); // set when someone tries to buy before picking a size
  const [sizePrices, setSizePrices] = useState(null); // the chosen size's own price, once it is known
  const sizesRef = useRef(null);
  const buyRef = useRef(null);
  const [stuck, setStuck] = useState(false); // the bar shows only once the buy block has scrolled away

  useEffect(() => { document.body.classList.add('is-product'); return () => document.body.classList.remove('is-product'); }, []);

  useEffect(() => {
    const keepServerTitle = serverTitleStands();
    setSize(null); setActive(0); setError(''); setQty(1); setTab('desc'); setRelated([]); setNeedSize(false);
    window.scrollTo(0, 0);
    setRating(null);
    let alive = true;
    api.getProduct(slug).then((prod) => {
      if (!alive) return;
      setP(prod);
      trackViewItem(prod);
      if (prod) api.getReviews({ product: prod.id, per_page: 1 }).then((r) => alive && setRating(r.summary)).catch(() => {});
      if (prod && !keepServerTitle) document.title = `${plainName(prod.name)} - Marcha Ballerina`;
      // Related products load lazily so they never block the first paint.
      const shelf = primaryCat(prod);
      if (shelf) api.getProducts({ category: shelf.id, per_page: 9 }).then((r) => alive && setRelated(r.filter((x) => x.id !== prod.id).slice(0, 8))).catch(() => {});
    });
    return () => { alive = false; };
  }, [slug]);

  const sizeAttr = useMemo(() => p?.attributes?.find((a) => a.has_variations && /size/i.test(a.taxonomy || '')) || p?.attributes?.find((a) => a.has_variations), [p]);
  const variation = useMemo(() => p?.variations?.find((v) => v.attributes.some((a) => a.value === size)), [p, size]);

  // Sizes are not all the same price, and the product payload carries only the range, so the
  // chosen size's price is fetched and shown in place of it.
  useEffect(() => {
    setSizePrices(null);
    if (!variation) return undefined;
    let live = true;
    api.getVariationPrices(variation.id).then((pr) => { if (live && pr) setSizePrices(pr); }).catch(() => { /* keep the range */ });
    return () => { live = false; };
  }, [variation]);

  // The product follows the shopper down the page: once the buy block is above the fold, a slim bar
  // carries the photo, the size and the price, so the decision never leaves the screen.
  useEffect(() => {
    const el = buyRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      ([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 0),
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [p?.id]);
  const closeZoom = useCallback(() => setZoom(false), []);

  if (!p) {
    return (
      <div className="product container skeleton" aria-busy="true" aria-label="טוענים">
        <div className="skeleton__img" />
        <div className="skeleton__lines"><i /><i /><i /><i /></div>
      </div>
    );
  }

  const submit = async (goCheckout) => {
    if (sizeAttr && !size) {
      setNeedSize(true);
      setError('');
      sizesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setError('');
    try {
      const item = { name: p.name, image: p.images?.[0]?.thumbnail || p.images?.[0]?.src, size: sizeAttr?.terms.find((t) => t.slug === size)?.name };
      if (variation) await add(variation.id, qty, variation.attributes.map((a) => ({ attribute: a.name, value: a.value })), { open: !goCheckout, item });
      else await add(p.id, qty, undefined, { open: !goCheckout, item });
      if (goCheckout) window.location.href = window.MARCHA?.checkoutUrl;
    } catch (e) { setError(e.message); }
  };

  const share = async () => {
    const data = { title: plainName(p.name), url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    } catch (e) { /* user cancelled */ }
  };

  const img = p.images[active];
  const extraAttrs = (p.attributes || []).filter((a) => a.terms?.length);
  // The price shown is always what the cart will charge for what is selected: the product's
  // range until a size is picked, then that size's own price. The bundle unit price is an offer
  // the cart only honours once three pairs are in it, so printing it here would quote a figure
  // the checkout will not charge; `bundle` controls the orange badge only, never the price.
  const inBundle = p.extensions?.marcha?.bundle !== false;
  const shown = sizePrices || p.prices;
  const range = shown.price_range;
  const unitPrice = range
    ? `${money(range.min_amount, shown)} – ${money(range.max_amount, shown)}`
    : money(shown.price, shown);
  const onSale = !range && shown.regular_price !== shown.price;
  const sizeLabel = sizeAttr?.terms.find((t) => t.slug === size)?.name;

  return (
    <>
      <article className="product container">
        <div className="product__gallery">
          {img && (
            <div className="product__stage">
              <img className="product__main" src={img.src} srcSet={img.srcset} sizes="(min-width:1025px) 50vw, 100vw" alt={img.alt || p.name} />
              {inBundle && <span className="product__badge">{BUNDLE.bar}</span>}
              {p.extensions?.marcha?.boot && <span className="product__badge">{BUNDLE.boot}</span>}
              <button type="button" className="product__zoom" onClick={() => setZoom(true)}><ZoomIcon /> הגדלה</button>
            </div>
          )}
          {p.images.length > 1 && (
            <ul className="product__thumbs">
              {p.images.map((im, i) => (
                <li key={im.id}><button type="button" className={i === active ? 'is-on' : ''} onClick={() => setActive(i)} aria-label={`תמונה ${i + 1}`}><img src={im.thumbnail} alt="" loading="lazy" /></button></li>
              ))}
            </ul>
          )}
        </div>

        <div className="product__info">
          <nav className="crumbs" aria-label="פירורי לחם">
            <Link to="/">בית</Link> / {primaryCat(p) && <><Link to={`/product-category/${primaryCat(p).slug}/`} dangerouslySetInnerHTML={{ __html: primaryCat(p).name }} /> / </>}
            <span dangerouslySetInnerHTML={{ __html: p.name }} />
          </nav>
          <div className="product__head">
            {primaryCat(p) && <p className="product__cat" dangerouslySetInnerHTML={{ __html: primaryCat(p).name }} />}
            <button type="button" className="product__share" onClick={share} aria-label="שיתוף המוצר"><ShareIcon /><span>{copied ? 'הקישור הועתק' : 'שיתוף'}</span></button>
          </div>
          <h1 dangerouslySetInnerHTML={{ __html: p.name }} />
          <p className="product__meta">
            {rating?.count > 0 ? <button type="button" className="linklike" onClick={() => { setTab('reviews'); document.querySelector('.ptabs')?.scrollIntoView({ behavior: 'smooth' }); }}><Stars value={rating.average} /> <span>({rating.count} ביקורות)</span></button> : <span>(אין ביקורות עדיין)</span>}
            <b className={p.is_in_stock ? 'in' : 'out'}>{p.is_in_stock ? 'במלאי' : 'אזל מהמלאי'}</b>
          </p>
          <Sold n={p.extensions?.marcha?.sold} />
          <p className="product__price">{onSale && <s>{money(shown.regular_price, shown)}</s>} <strong>{unitPrice}</strong></p>
          {p.extensions?.marcha?.boot && (
            <p className="product__bootoffer">
              <b>קונים מגף ומקבלים {BUNDLE.qty} זוגות נעליים ב{BUNDLE.totalWithBoots} ₪</b>
              <span>מוסיפים לעגלה את המגף ועוד 3 זוגות נעלי בובה, והמחיר מתעדכן לבד.</span>
              <Link to="/product-category/balarina-a/">לבחירת הנעליים ←</Link>
            </p>
          )}
          {/* The flash sale block. Scoped to products outside the 3-for-300 bundle, which is the
              boots, so a flat discounted for another reason never borrows this deadline. */}
          {!inBundle && onSale && saleOn() && (
            <div className="product__sale">
              <p className="product__sale-head">
                <span className="product__sale-tag">{SALE.badge}</span>
                <span>מבצע 48 שעות</span>
                <span className="product__sale-note">{SALE.now} ₪ במקום {SALE.was} ₪</span>
              </p>
              <SaleTimer label="המחיר חוזר בעוד" tone="light" compact />
            </div>
          )}
          <div className="product__desc" dangerouslySetInnerHTML={{ __html: p.short_description || '' }} />

          {sizeAttr && (
            <fieldset className={`sizes${needSize ? ' is-missing' : ''}`} ref={sizesRef}>
              <legend>{sizeAttr.name}{size && <em>: {sizeAttr.terms.find((t) => t.slug === size)?.name}</em>}</legend>
              <div>{sizeAttr.terms.filter((t) => p.variations.some((v) => v.attributes.some((a) => a.value === t.slug))).map((t) => (
                <button key={t.id} type="button" className={`size${size === t.slug ? ' is-on' : ''}`} aria-pressed={size === t.slug} onClick={() => { setSize(t.slug); setError(''); setNeedSize(false); }}>{t.name}</button>
              ))}</div>
              {needSize && <p className="sizes__hint" role="alert">יש לבחור מידה</p>}
              {/* The single biggest cause of an exchange is the wrong size, so the guide sits
                  right where the choice is made rather than buried in the footer. */}
              <p className="sizes__guide"><a href={`${window.MARCHA?.siteUrl || '/'}מדריך-מידות/`}>לא בטוחה במידה? למדריך המידות ולטבלה המלאה</a></p>
            </fieldset>
          )}
          {error && <p role="alert" className="product__error">{error}</p>}

          <div className="product__buy" ref={buyRef}>
            <div className="qty" role="group" aria-label="כמות">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="פחות">−</button>
              <output>{qty}</output>
              <button type="button" onClick={() => setQty((q) => q + 1)} aria-label="יותר">+</button>
            </div>
            <button className="btn btn--mint" disabled={busy || !p.is_in_stock} onClick={() => submit(true)}>קנה עכשיו</button>
            <button className="btn btn--black" disabled={busy || !p.is_in_stock} aria-busy={busy} onClick={() => submit(false)}><BasketIcon className="btn__basket" />הוסף לסל</button>
          </div>

          <ul className="trust">{TRUST.map(([Icon, t, d]) => <li key={t}><Icon /><b>{t}</b><span>{d}</span></li>)}</ul>
          <a className="advice" href={WHATSAPP} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /><span><b>צריכה עזרה במידה?</b></span></a>
        </div>
      </article>

      <section className="container ptabs">
        <div role="tablist" className="ptabs__list">
          {[['desc', 'תיאור המוצר'], ['spec', 'פרטים נוספים'], ['reviews', `ביקורות${rating ? ` (${rating.count})` : ''}`]].map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>
        <div role="tabpanel" className="ptabs__panel">
          {tab === 'desc' && <div dangerouslySetInnerHTML={{ __html: p.description || p.short_description || '' }} />}
          {tab === 'spec' && (extraAttrs.length ? <dl className="spec">{extraAttrs.map((a) => <React.Fragment key={a.id || a.name}><dt>{a.name}</dt><dd>{a.terms.map((t) => t.name).join(', ')}</dd></React.Fragment>)}</dl> : <p>אין פרטים נוספים.</p>)}
          {tab === 'reviews' && <><ReviewList product={p.id} perPage={6} /><ReviewForm product={p.id} /></>}
        </div>
      </section>

      {related.length > 0 && (
        <section className="container product__related">
          <p className="script-title" aria-hidden="true">Paris under my feet</p>
          <h2 className="section-title">יכול להוסיף לסטייל שלך</h2>
          <div className="grid">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}

      <div className={`stickybuy${stuck ? ' is-on' : ''}`} aria-hidden={!stuck}>
        <div className="stickybuy__info">
          {img && <img className="stickybuy__thumb" src={img.thumbnail || img.src} alt="" />}
          <span className="stickybuy__meta">
            <b dangerouslySetInnerHTML={{ __html: p.name }} />
            <span>{sizeLabel ? `מידה ${sizeLabel} · ${unitPrice}` : unitPrice}</span>
          </span>
        </div>
        <button className="btn btn--black" disabled={busy || !p.is_in_stock} aria-busy={busy} tabIndex={stuck ? 0 : -1} onClick={() => submit(false)}><BasketIcon className="btn__basket" />הוסף לסל</button>
      </div>
      {zoom && img && <Lightbox image={img} onClose={closeZoom} />}
    </>
  );
}
