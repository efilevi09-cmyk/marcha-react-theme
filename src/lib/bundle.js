import { BUNDLE } from './config.js';

/** Progress towards the three pair offer based on the number of pairs in the cart. */
export function bundleProgress(count) {
  const inGroup = count % BUNDLE.qty;
  const remaining = count === 0 ? BUNDLE.qty : (BUNDLE.qty - inGroup) % BUNDLE.qty;
  const unlocked = count >= BUNDLE.qty;
  return { count, remaining, unlocked, pct: Math.round(((inGroup === 0 && count > 0 ? BUNDLE.qty : inGroup) / BUNDLE.qty) * 100) };
}

export const pairsWord = (n) => (n === 1 ? 'זוג נעלי בובה' : `${n} זוגות נעלי בובה`);

/** A pair of boots in the cart lowers the offer; the server marks the line (extensions.marcha.boot). */
export const hasBoots = (cart) => (cart?.items || []).some((i) => Boolean(i.extensions?.marcha?.boot));

/** The offer is a negative fee, so its absence means the pairs already cost less than the offer. */
const saves = (cart) => (cart?.fees || []).some((f) => Number(f.totals?.total) < 0);

export function bundleMessage(count, cart) {
  const { remaining, unlocked } = bundleProgress(count);
  const boots = hasBoots(cart);
  const total = boots ? BUNDLE.totalWithBoots : BUNDLE.total;
  if (count > 0 && remaining === 0) {
    return {
      done: true,
      text: saves(cart)
        ? `מעולה! ${BUNDLE.qty} נעלי בובה ב-${total} ₪ נוספו לעגלה 🎉`
        : `${count} זוגות בעגלה, והמחיר הרגיל שלהם נמוך ממחיר המבצע 🎉`,
    };
  }
  if (count === 0) return { done: false, text: boots ? `לקחת מגף? ${BUNDLE.qty} נעלי בובה ב-${total} ₪ בלבד` : `קונה ${BUNDLE.qty} נעלי בובה? משלמת רק ${total} ₪` };
  return { done: false, text: `${boots ? 'לקחת מגף! ' : ''}הוסיפי עוד ${pairsWord(remaining)} וקבלי ${BUNDLE.qty} נעלי בובה ב-${total} ₪`, unlocked };
}

/**
 * Pairs in the cart that the offer actually covers.
 *
 * The server marks each line (extensions.marcha.bundle); boots are excluded, so they
 * must not move the progress bar or set off the confetti. Lines from before the flag
 * existed count, which keeps older carts behaving as they did.
 */
export function bundleCount(cart) {
  return (cart?.items || []).reduce(
    (n, i) => n + (i.extensions?.marcha?.bundle === false ? 0 : (i.quantity || 0)),
    0,
  );
}
