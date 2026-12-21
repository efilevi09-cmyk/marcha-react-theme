/**
* Marcha – 48 hour boots sale: the countdown on a product page.
 *
 * Everything else about the sale is CSS hung on classes the theme already renders. A clock
 * cannot be drawn in CSS, so this one block is inserted into the page. The shop front is a
 * React app that owns the markup around it, so the block is put back whenever a re-render
 * drops it, and it is placed by its neighbour rather than by any index or position.
 *
 * It only ever appears next to a price that carries a struck-through original, which is
 * exactly what WooCommerce is discounting, so it can never claim a sale on a product that
 * is not on one. When the deadline passes the block is removed and the observer shuts down.
 */
(function () {
  'use strict';

  var CFG = window.MARCHA_FLASH;
  if (!CFG || !CFG.endsAt) return;

  var BLOCK = 'mfs-sale';
  var two = function (n) { return String(n).padStart(2, '0'); };
  var left = function () { return Math.max(0, CFG.endsAt - Date.now()); };

  /** The price line of a product page, only while it shows a discount. */
  function priceEl() {
    var p = document.querySelector('.product__info .product__price, .product__price');
    return p && p.querySelector('s') ? p : null;
  }

  function build() {
    var box = document.createElement('div');
    box.className = BLOCK;

    var head = document.createElement('p');
    head.className = BLOCK + '__head';
    head.innerHTML =
      '<span class="' + BLOCK + '__tag"></span>' +
      '<span>מבצע 48 שעות</span>' +
      '<span class="' + BLOCK + '__note"></span>';
    head.querySelector('.' + BLOCK + '__tag').textContent = CFG.badge || '10%-';
    head.querySelector('.' + BLOCK + '__note').textContent = CFG.now + ' ₪ במקום ' + CFG.was + ' ₪';

    var timer = document.createElement('p');
    timer.className = BLOCK + '__timer';
    timer.setAttribute('role', 'timer');
    timer.innerHTML =
      '<span>המחיר חוזר בעוד</span>' +
      '<bdi class="' + BLOCK + '__clock" dir="ltr"><b></b><i>:</i><b></b><i>:</i><b></b></bdi>' +
      '<span class="mfs-sr">שעות, דקות ושניות עד סוף המבצע</span>';

    box.appendChild(head);
    box.appendChild(timer);
    return box;
  }

  /**
   * Write the clock.
   *
   * Only ever writes a digit that actually changed. Assigning textContent replaces a text
   * node whether or not the value differs, and the observer below watches the whole body,
   * so writing blindly would wake the observer, which would paint, which would wake it
   * again: a loop that never settles and locks the tab. Comparing first means a repaint
   * with nothing new to say touches nothing, and the chain stops on its own.
   */
  function paint(box) {
    var ms = left();
    var cells = box.querySelectorAll('.' + BLOCK + '__clock b');
    if (cells.length !== 3) return;
    var next = [
      two(Math.floor(ms / 3600000)),
      two(Math.floor(ms / 60000) % 60),
      two(Math.floor(ms / 1000) % 60),
    ];
    for (var i = 0; i < 3; i++) {
      if (cells[i].textContent !== next[i]) cells[i].textContent = next[i];
    }
  }

  var observer = null;

  function stop() {
    if (observer) { observer.disconnect(); observer = null; }
    var old = document.querySelector('.' + BLOCK);
    if (old) old.remove();
  }

  /** Put the block after the price, or take it away when there is no discounted price. */
  function sync() {
    if (left() <= 0) { stop(); return; }

    var price = priceEl();
    var box = document.querySelector('.' + BLOCK);

    if (!price) { if (box) box.remove(); return; }

    // Re-attach rather than rebuild, so the clock does not restart on every re-render.
    if (!box) box = build();
    if (price.nextSibling !== box) price.insertAdjacentElement('afterend', box);
    paint(box);
  }

  function start() {
    sync();
    setInterval(sync, 1000);

    // The theme swaps the whole product block on navigation and when a size is picked,
    // so the block is restored from whatever the app renders next. Our own block is
    // ignored: the clock changes it every second, and reacting to that would be reacting
    // to ourselves.
    observer = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var t = records[i].target;
        if (!(t && t.closest && t.closest('.' + BLOCK))) { sync(); return; }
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
