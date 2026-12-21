import React, { useEffect, useState } from 'react';
import { saleLeft } from '../lib/sale.js';
import '../styles/sale.css';

const two = (n) => String(n).padStart(2, '0');

/**
 * Countdown to the end of the boots sale.
 *
 * Renders nothing once the time is up, so the strip, the badge and this clock all leave the
 * page together without anyone having to take them down. The clock itself is written LTR
 * inside an RTL page, because 08:​05:​09 read right to left would show the seconds first.
 *
 * `label` is the line before the digits; `tone` picks the colour set in sale.css.
 */
export default function SaleTimer({ label = 'נגמר בעוד', tone = 'dark', compact = false }) {
  const [left, setLeft] = useState(saleLeft);

  useEffect(() => {
    if (left <= 0) return undefined;
    const id = setInterval(() => setLeft(saleLeft()), 1000);
    return () => clearInterval(id);
  }, [left <= 0]);

  if (left <= 0) return null;

  const hours = Math.floor(left / 3600000);
  const mins = Math.floor(left / 60000) % 60;
  const secs = Math.floor(left / 1000) % 60;

  return (
    <p className={`saletimer saletimer--${tone}${compact ? ' saletimer--compact' : ''}`} role="timer">
      <span className="saletimer__label">{label}</span>
      <bdi className="saletimer__clock" dir="ltr">
        <b>{two(hours)}</b><i>:</i><b>{two(mins)}</b><i>:</i><b>{two(secs)}</b>
      </bdi>
      <span className="sr-only">שעות, דקות ושניות עד סוף המבצע</span>
    </p>
  );
}
