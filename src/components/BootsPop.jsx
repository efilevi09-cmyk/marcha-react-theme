import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { queryProducts } from '../lib/api.js';
import { money } from '../lib/format.js';
import '../styles/bootspop.css';

const KEY = 'marcha_bootspop_closed';
const DELAY = 500;   // just long enough for the slide-in to be seen
const EVERY = 4200;  // one boot after another

const toPath = (url) => { try { return new URL(url).pathname; } catch (e) { return url; } };

/**
 * Winter shop window: a small card on the side of the home page that cycles through the
 * boots, best seller first, so the whole category is seen without leaving the page. It is
 * dismissible, and a dismissal is remembered for the session, so it never asks twice.
 */
export default function BootsPop({ categoryId }) {
  const [list, setList] = useState([]);
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!categoryId) return undefined;
    let closed = false;
    try { closed = sessionStorage.getItem(KEY) === '1'; } catch (e) { /* storage unavailable */ }
    if (closed) return undefined;
    let alive = true;
    queryProducts({ per_page: 12, orderby: 'popularity', order: 'desc', category: categoryId })
      .then((r) => { if (alive) setList(r.data || []); })
      .catch(() => {});
    return () => { alive = false; };
  }, [categoryId]);

  useEffect(() => {
    if (!list.length) return undefined;
    const t = setTimeout(() => setOpen(true), DELAY);
    return () => clearTimeout(t);
  }, [list]);

  useEffect(() => {
    if (!open || closing || paused || list.length < 2) return undefined;
    const t = setTimeout(() => setI((k) => (k + 1) % list.length), EVERY);
    return () => clearTimeout(t);
  }, [open, closing, paused, i, list.length]);

  if (!list.length) return null;
  const p = list[i];
  const img = p.images?.[0];
  const sold = Number(p.extensions?.marcha?.sold || 0);
  const close = () => {
    setClosing(true);
    try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* storage unavailable */ }
    setTimeout(() => setOpen(false), 260);
  };

  return (
    <aside
      className={`bpop${open && !closing ? ' is-on' : ''}`}
      aria-label="מגפיים מובילים"
      aria-hidden={!open}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <button type="button" className="bpop__x" onClick={close} aria-label="סגירת ההצעה" tabIndex={open ? 0 : -1}>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      <Link className="bpop__link" to={toPath(p.permalink)} onClick={close} tabIndex={open ? 0 : -1}>
        <span className="bpop__stage" key={p.id}>
          {img && <img className="bpop__img" src={img.thumbnail || img.src} alt="" loading="lazy" decoding="async" />}
          <span className="bpop__body">
            <span className="bpop__eyebrow">מגפיים מובילים</span>
            <b className="bpop__name" dangerouslySetInnerHTML={{ __html: p.name }} />
            <span className="bpop__meta">
              <span className="bpop__price">{money(p.prices.price, p.prices)}</span>
              {sold > 0 && <span className="bpop__sold">נמכרו {sold.toLocaleString('he-IL')} זוגות</span>}
            </span>
            <span className="bpop__cta">
              לצפייה
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 6l-6 6 6 6" /></svg>
            </span>
          </span>
        </span>
      </Link>
      {list.length > 1 && (
        <span className="bpop__dots" aria-hidden="true">
          {list.map((x, k) => <i key={x.id} className={k === i ? 'is-on' : ''} />)}
        </span>
      )}
    </aside>
  );
}
