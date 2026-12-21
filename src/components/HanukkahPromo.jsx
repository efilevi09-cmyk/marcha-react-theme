import React, { useEffect, useState } from 'react';
import { BUNDLE } from '../lib/config.js';
import '../styles/hanukkah.css';

/**
 * The offer strip at the top of every page, dressed for Hanukkah.
 *
 * The countdown runs to the end of the holiday in Israel time, written as a fixed offset so the
 * number is the same for a visitor in any timezone. Once it passes, the strip quietly returns to
 * the plain offer line rather than showing a dead timer, so nobody has to remember to take it down.
 */
const ENDS = Date.parse('2026-12-13T00:00:00+02:00'); // the last night of the offer, to midnight
const LIGHTS = 9; // eight candles and the shamash

const two = (n) => String(n).padStart(2, '0');

export default function HanukkahPromo() {
  const [left, setLeft] = useState(() => ENDS - Date.now());
  useEffect(() => {
    if (left <= 0) return undefined;
    const id = setInterval(() => setLeft(ENDS - Date.now()), 1000);
    return () => clearInterval(id);
  }, [left <= 0]);

  if (left <= 0) return <div className="hdr__promo">מבצע! {BUNDLE.badge}</div>;

  const days = Math.floor(left / 86400000);
  const hours = Math.floor(left / 3600000) % 24;
  const mins = Math.floor(left / 60000) % 60;
  const secs = Math.floor(left / 1000) % 60;

  return (
    <div className="hanuk" role="status">
      <span className="hanuk__lights" aria-hidden="true">
        {Array.from({ length: LIGHTS }, (_, i) => <i key={i} style={{ '--i': i }} />)}
      </span>
      <span className="hanuk__text"><b>הלילה האחרון למבצע חנוכה</b> שלוש נעלי בובה ב{BUNDLE.total} ₪</span>
      <span className="hanuk__timer">
        {days > 0 && <b>{days} ימים</b>}
        <b className="hanuk__clock">{two(hours)}:{two(mins)}:{two(secs)}</b>
      </span>
      <span className="hanuk__spark" aria-hidden="true"><i /><i /><i /></span>
    </div>
  );
}
