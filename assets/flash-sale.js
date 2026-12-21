/**
 * Marcha – 48 hour boots sale: the two pieces that need a clock.
 *
 * The card badge is pure CSS and lives in flash-sale.css. These two cannot be, because a
 * clock cannot be drawn in CSS:
 *
 *   - a mint ring on the hero's boots slide. It goes inside that slide rather than on the
 *     slider, so it travels with it and is off screen while the flats are showing;
 *   - a block beside the price on a product page.
 *
 * The shop front is a React app that owns the markup around both, so each is put back
 * whenever a re-render drops it, and each is placed by its neighbour rather than by any
 * index or position. The product block only ever appears next to a price that carries a
 * struck-through original, which is exactly what WooCommerce is discounting, so it can
 * never claim a sale on a product that is not on one.
 *
 * When the deadline passes both are removed and the observer shuts down.
 */
(function () {
  'use strict';

  var CFG = window.MARCHA_FLASH;
  if (!CFG || !CFG.endsAt) return;

  var RING = 'mfs-ring';
  var SALE = 'mfs-sale';
  var STRIP = 'mfs-strip';
  var MINE = '.' + RING + ', .' + SALE + ', .' + STRIP;

  var two = function (n) { return String(n).padStart(2, '0'); };
  var left = function () { return Math.max(0, CFG.endsAt - Date.now()); };

  function clockMarkup(cls) {
    return '<bdi class="' + cls + '" dir="ltr"><b></b><i>:</i><b></b><i>:</i><b></b></bdi>';
  }

  /**
   * Write a clock.
   *
   * Only ever writes a digit that actually changed. Assigning textContent replaces a text
   * node whether or not the value differs, and the observer below watches the whole body,
   * so writing blindly would wake the observer, which would paint, which would wake it
   * again: a loop that never settles and locks the tab.
   */
  function paint(root, cls) {
    var cells = root.querySelectorAll('.' + cls + ' b');
    if (cells.length !== 3) return;
    var ms = left();
    var next = [
      two(Math.floor(ms / 3600000)),
      two(Math.floor(ms / 60000) % 60),
      two(Math.floor(ms / 1000) % 60),
    ];
    for (var i = 0; i < 3; i++) {
      if (cells[i].textContent !== next[i]) cells[i].textContent = next[i];
    }
  }

  /* ---------- the ring on the boots slide ---------- */

  /** The one hero slide whose call to action goes to the boots. */
  function bootsSlide() {
    var slides = document.querySelectorAll('.showcase__item');
    for (var i = 0; i < slides.length; i++) {
      var a = slides[i].querySelector('a[href]');
      if (a && a.getAttribute('href').indexOf('boots') > -1) return slides[i];
    }
    return null;
  }

  function buildRing() {
    var el = document.createElement('div');
    el.className = RING;
    el.setAttribute('role', 'timer');
    el.innerHTML =
      '<span class="' + RING + '__pct"><i></i><b></b></span>' +
      '<span class="' + RING + '__what">על כל המגפיים</span>' +
      clockMarkup(RING + '__clock');
    el.querySelector('.' + RING + '__pct i').textContent = CFG.kicker || 'מבצע';
    el.querySelector('.' + RING + '__pct b').textContent = CFG.pct || '10%';
    return el;
  }

  /* ---------- the strip at the top of the header ---------- */

  function buildStrip() {
    var a = document.createElement('a');
    a.className = STRIP;
    a.href = (window.MARCHA && window.MARCHA.siteUrl ? window.MARCHA.siteUrl.replace(/\/$/, '') : '') + '/product-category/boots/';
    a.setAttribute('role', 'timer');
    a.innerHTML =
      '<span class="' + STRIP + '__pct"></span>' +
      '<span>על כל המגפיים</span>' +
      '<span class="' + STRIP + '__long">נגמר בעוד</span>' +
      clockMarkup(STRIP + '__clock') +
      '<span class="' + STRIP + '__go">לצפייה</span>';
    a.querySelector('.' + STRIP + '__pct').textContent = CFG.badge || 'מבצע 10%';
    return a;
  }

  /* ---------- the block on a product page ---------- */

  /** The price line of a product page, only while it shows a discount. */
  function priceEl() {
    var p = document.querySelector('.product__info .product__price, .product__price');
    return p && p.querySelector('s') ? p : null;
  }

  function buildSale() {
    var box = document.createElement('div');
    box.className = SALE;

    var head = document.createElement('p');
    head.className = SALE + '__head';
    head.innerHTML =
      '<span class="' + SALE + '__tag"></span>' +
      '<span>48 שעות בלבד</span>' +
      '<span class="' + SALE + '__note"></span>';
    head.querySelector('.' + SALE + '__tag').textContent = CFG.badge || 'מבצע 10%';
    head.querySelector('.' + SALE + '__note').textContent = CFG.now + ' ₪ במקום ' + CFG.was + ' ₪';

    var timer = document.createElement('p');
    timer.className = SALE + '__timer';
    timer.setAttribute('role', 'timer');
    timer.innerHTML =
      '<span>המחיר חוזר בעוד</span>' +
      clockMarkup(SALE + '__clock') +
      '<span class="mfs-sr">שעות, דקות ושניות עד סוף המבצע</span>';

    box.appendChild(head);
    box.appendChild(timer);
    return box;
  }

  /* ---------- opening on the boots slide ---------- */

  /* One slider gets moved once. A WeakSet rather than a plain flag because the app can
     unmount the home page and build a fresh slider when the shopper comes back, and that
     new one deserves the same opening slide. */
  var opened = (typeof WeakSet === 'function') ? new WeakSet() : null;

  /**
   * Start the hero on the boots while the sale runs.
   *
   * Done by pressing the slider's own dot, so the component moves itself and keeps its
   * state: writing the transform by hand would be undone the moment React rendered again.
   * The track carries no transition in this build, so the slide is simply there on arrival
   * rather than sliding past the shopper.
   */
  function openOnBoots(slide) {
    var track = slide.parentElement;
    var box = slide.closest('.showcase');
    if (!box || !track || !opened || opened.has(box)) return;

    var slides = track.children;
    var index = -1;
    for (var i = 0; i < slides.length; i++) {
      if (slides[i] === slide) { index = i; break; }
    }
    var dots = box.querySelectorAll('.showcase__dots button');
    if (index < 0 || !dots.length) return; // a single slide has no dots and needs no help

    opened.add(box);
    if (!dots[index] || dots[index].getAttribute('aria-selected') === 'true') return;
    dots[index].click();
  }

  /* ---------- keeping both in place ---------- */

  var observer = null;

  function stop() {
    if (observer) { observer.disconnect(); observer = null; }
    var mine = document.querySelectorAll(MINE);
    for (var i = 0; i < mine.length; i++) mine[i].remove();
  }

  function sync() {
    if (left() <= 0) { stop(); return; }

    // Header: above the shop's standing offer line, on every page, and sticky with it.
    var hdr = document.querySelector('.hdr');
    var strip = document.querySelector('.' + STRIP);
    if (!hdr) {
      if (strip) strip.remove();
    } else {
      if (!strip) strip = buildStrip();
      if (hdr.firstElementChild !== strip) hdr.insertBefore(strip, hdr.firstChild);
      paint(strip, STRIP + '__clock');
    }

    // Hero: inside the boots slide, so it is only ever on screen with it.
    var slide = bootsSlide();
    var ring = document.querySelector('.' + RING);
    if (!slide) {
      if (ring) ring.remove();
    } else {
      // Re-attach rather than rebuild, so the clock does not restart on every re-render.
      if (!ring) ring = buildRing();
      if (ring.parentElement !== slide) slide.appendChild(ring);
      paint(ring, RING + '__clock');
      openOnBoots(slide);
    }

    // Product page: right after the price, and only when that price shows a discount.
    var price = priceEl();
    var box = document.querySelector('.' + SALE);
    if (!price) {
      if (box) box.remove();
    } else {
      if (!box) box = buildSale();
      if (price.nextSibling !== box) price.insertAdjacentElement('afterend', box);
      paint(box, SALE + '__clock');
    }
  }

  function start() {
    sync();
    setInterval(sync, 1000);

    // The theme swaps whole blocks on navigation and when a size is picked, so ours are
    // restored from whatever the app renders next. Our own blocks are ignored: the clocks
    // change them every second, and reacting to that would be reacting to ourselves.
    observer = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var t = records[i].target;
        if (!(t && t.closest && t.closest(MINE))) { sync(); return; }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
