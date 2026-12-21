import React, { useEffect, useState } from 'react';
import * as api from '../lib/api.js';
import Showcase from '../components/Showcase.jsx';
import ColorCollections from '../components/ColorCollections.jsx';
import ProductSection from '../components/ProductSection.jsx';
import BootsPop from '../components/BootsPop.jsx';
import { ReviewList } from '../components/Reviews.jsx';
import { SALE, saleOn } from '../lib/sale.js';
import '../styles/home.css';

const up = (path) => encodeURI(`${window.MARCHA?.uploadsUrl || ''}/${path}`);
/**
 * The 48 hour sale takes the first slide while it runs, and the hero goes back to its
 * usual two the moment it ends. It reuses the boots photograph the second slide already
 * shows, so arriving at the home page costs no extra image.
 */
const FLASH = {
  slug: 'flash', side: 'right', flash: true,
  img: '2026/10/marcha-hero-boots2-wide.jpg', imgM: '2026/10/marcha-hero-boots-tall.jpg',
  alt: 'שתי נשים בפריז בגשם נועלות מגפי גומי קצרים של מרשה בלרינה במבצע',
  eyebrow: '48 heures', title: '10%- על כל המגפיים',
  text: `כל שלושת הדגמים ב-${SALE.now} ₪ במקום ${SALE.was} ₪. המבצע נגמר ביום רביעי בבוקר.`,
  cta: 'למגפיים במבצע', to: SALE.to,
};
const SHOWCASE = [
  { slug: 'flats', side: 'right', img: '2026/12/marcha-hero-paris-group-wide.jpg', imgM: '2026/12/marcha-hero-paris-group-tall.jpg', alt: 'שלוש נשים וילדה הולכות יחד ברחוב פריזאי מרוצף אבן לצד בית קפה, נועלות נעלי בובה שטוחות של מרשה בלרינה בצהוב, כסף, אדום ובורדו', eyebrow: 'La Ballerine d’hiver', title: 'פריז גם בחורף', text: 'נעלי בובה שטוחות לחלוטין, בכל צבע. שלוש ב300 ₪, מידות 22 עד 43, בלי עקב ובלי פלטפורמה.', cta: 'לנעלי הבובה', to: '/product-category/balarina-a/' },
  { slug: 'boots', side: 'right', img: '2026/11/marcha-hero-boots3-wide.jpg', imgM: '2026/10/marcha-hero-boots-tall.jpg', alt: 'רחוב פריזאי בגשם בשעת בין ערביים, אישה במעיל טרנץ׳ הולכת על אבני מדרכה רטובות ונועלת מגפי צ׳לסי שחורים קצרים', eyebrow: 'Jour de pluie', title: 'יוצאות לגשם בסטייל', text: 'מגפי צ׳לסי אטומים למים, בשחור מבריק, קטיפה ואפור. מידות 30 עד 40.', cta: 'למגפיים', to: '/product-category/winter/boots/' },
];
const CATS = [
  { href: 'product-category/balarina-a/', img: '2026/10/marcha-cat-round.jpg', alt: 'אישה ברחוב פריזאי נועלת נעלי בלרינה עגולות כתומות', title: 'נעלי בובה לנשים ולילדות', sizes: 'מידות 22-43' },
  { href: 'product-category/בלרינה-שפיץ/', img: '2026/10/marcha-cat-pointed.jpg', alt: 'אישה בבית קפה פריזאי נועלת נעלי בלרינה שפיץ בז׳', title: 'נעלי בובה שפיץ לנשים', sizes: 'מידות 35-43' },
  { href: 'product-category/winter/boots/', img: '2026/10/marcha-cat-boots.jpg', alt: 'אישה בגשם בפריז נועלת מגפי גומי שחורים', title: 'מגפי גומי', sizes: 'חורף 2026' },
];
/**
 * About block artwork: stills from the shop's own Instagram, chosen by hand because
 * they carry the mood without a model in them. The first is the large image.
 */
const ABOUT_MEDIA = [
  { img: '2026/10/instagram-CrsPzR1oxpX-1-768x768.jpg', alt: 'נעלי בלרינה של מרשה בצבעים שונים לצד תפוזים חתוכים' },
  { img: '2026/10/instagram-CX7_sa2KTzK-1-768x941.jpg', alt: 'חזית בניין פריזאי עם בלונים אדומים במרפסת' },
  { img: '2026/10/instagram-CsxxRTrKakx-3-768x768.jpg', alt: 'נעלי בלרינה ורודות מונחות על דלת כחולה' },
];
const BRANCHES = [
  { name: 'סניף ירושלים', address: 'קניון רב שפע', query: 'קניון רב שפע ירושלים' },
];
const PATTERN = up('2025/03/מרשה-בלרינה-נעלים-1.png');

export default function Home() {
  const [terms, setTerms] = useState([]);
  const [bootsId, setBootsId] = useState(null);
  const base = window.MARCHA?.siteUrl || '/';
  useEffect(() => {
    api.getColorTerms().then(setTerms).catch(() => {});
    // The boots row sits right under the banner in winter, so the season's own
    // category gets a shop window on the strongest page of the site.
    api.getCategories().then((cs) => {
      const boots = cs.find((c) => c.slug === 'boots');
      if (boots) setBootsId(boots.id);
    }).catch(() => {});
  }, []);
  return (
    <>
      <h1 className="sr-only">מרשה בלרינה – נעלי בובה ובלרינה</h1>
      <Showcase slides={saleOn() ? [FLASH, ...SHOWCASE] : SHOWCASE} up={up} />
      <BootsPop categoryId={bootsId} />
      <ProductSection id="hot-title" title="הכי חם" script="Nos iconiques" orderby="popularity" terms={terms} pattern={PATTERN} />
      <section className="block container">
        <p className="script-title" aria-hidden="true">La collection</p>
        <h2 className="section-title">קטגוריות</h2>
        <div className="cats">
          {CATS.map((c) => (
            <a key={c.img} href={base + c.href} aria-label={`${c.title} – ${c.sizes}`}>
              <img src={up(c.img)} alt={c.alt} width="1376" height="768" loading="lazy" decoding="async" />
              <span className="cats__text"><b>{c.title}</b><span>{c.sizes}</span></span>
            </a>
          ))}
        </div>
        {/* Under the shape tiles, the same shop cut by colour. The home page is the
            strongest page on the site, so a link from here is what lets these
            collections rank for their own colour terms instead of the home page. */}
        <ColorCollections />
      </section>
      <ProductSection id="new-title" title="חדש באתר" script="Nouveautés" orderby="date" terms={terms} pattern={PATTERN} />
      <section className="block container home-reviews" aria-labelledby="reviews-title">
        <p className="script-title" aria-hidden="true">Les avis</p>
        <h2 className="section-title" id="reviews-title">מה הלקוחות אומרות</h2>
        <ReviewList perPage={6} />
      </section>
      <section className="block container about" aria-labelledby="about-title">
        <p className="script-title" aria-hidden="true">Depuis 2005</p>
        <h2 className="section-title" id="about-title">מרשה מותג בין לאומי מאז 2005</h2>
        <div className="about__text">
          <p className="about__lead">נעלי בלרינה עם נשמה פריזאית.</p>
          <p>מרשה בלרינה נולדה מאהבה לסטייל, לנשיות ולנוחות. התחלנו כדוכנים וחנויות בהשראה פריזאית, והיום אנחנו מקבלות אתכן בסניף בירושלים – ושולחות לכל מקום בעולם.</p>
          <p>היום הקסם הזה מגיע ישר אלייך הביתה – נעליים לכל אישה, נערה וילדה, במידות 22 עד 42, בצבעים וסגנונות לכל טעם.</p>
          <p>אלגנטיות, נוחות ואיכות ללא פשרות.</p>
          <p className="about__quote">כל צעד הוא ריקוד קטן של שמחה.</p>
          <a className="btn btn--black" href={base + 'אודות/'}>עוד עלינו</a>
        </div>
        <div className="about__media">
          {ABOUT_MEDIA.map((m, i) => (
            <img
              key={m.img}
              className={i === 0 ? 'about__img' : 'about__thumb'}
              src={up(m.img)}
              alt={m.alt}
              loading="lazy"
            />
          ))}
        </div>
        <ul className="about__stats">
          <li><b>2005</b><span>שנת הקמה</span></li>
          <li><b><bdi dir="ltr">4.9 ★</bdi></b><span>דירוג מ-165 ביקורות</span></li>
          <li><b><bdi dir="ltr">22–42</bdi></b><span>מידות</span></li>
          <li><b><bdi dir="ltr">25,000+</bdi></b><span>לקוחות מרוצות</span></li>
        </ul>
      </section>
      {/* Backdrop: one people-free Instagram still of a Paris facade, served at two
          resolutions. It sits under a 62% black wash, so it reads as texture. */}
      <section className="branches" aria-labelledby="branches-title" style={{ '--branches-d': `url(${up('2026/10/instagram-CX7_sa2KTzK-1-1254x1536.jpg')})`, '--branches-m': `url(${up('2026/10/instagram-CX7_sa2KTzK-1-836x1024.jpg')})` }}>
        <div className="branches__inner">
          <p className="script-title" aria-hidden="true">Se rencontrer</p>
          <h2 className="section-title" id="branches-title">{BRANCHES.length > 1 ? 'הסניפים שלנו' : 'הסניף שלנו'}</h2>
          <ul className="branches__list">
            {BRANCHES.map((b) => (
              <li key={b.name}>
                <h3>{b.name}</h3>
                <p>{b.address}</p>
                <a className="btn btn--mint" href={`https://waze.com/ul?q=${encodeURIComponent(b.query)}&navigate=yes`} target="_blank" rel="noopener noreferrer">ניווט בוויז</a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
