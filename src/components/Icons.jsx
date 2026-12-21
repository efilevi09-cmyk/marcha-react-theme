import React from 'react';

const base = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false };

export const StarIcon = (p) => (<svg {...base} {...p} fill="#f5b400" stroke="#f5b400"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8z" /></svg>);
export const PhoneIcon = (p) => (<svg {...base} {...p}><path d="M5 3.5h3.2l1.6 4-2 1.3a11 11 0 0 0 5.4 5.4l1.3-2 4 1.6V17a2.5 2.5 0 0 1-2.7 2.5A15.5 15.5 0 0 1 3 6.2 2.5 2.5 0 0 1 5 3.5z" /></svg>);
export const TruckIcon = (p) => (<svg {...base} {...p}><path d="M2.5 6h11v10h-11zM13.5 9.5h4l3 3.2V16h-7z" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></svg>);
export const BagIcon = (p) => (<svg {...base} {...p}><path d="M5 8h14l-1 12H6zM9 8V6.5a3 3 0 0 1 6 0V8" /></svg>);
export const SearchIcon = (p) => (<svg {...base} {...p}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>);
export const FacebookIcon = (p) => (<svg {...base} {...p} fill="currentColor" stroke="none"><path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z" /></svg>);
export const InstagramIcon = (p) => (<svg {...base} {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17" cy="7" r=".8" fill="currentColor" /></svg>);
export const TikTokIcon = (p) => (<svg {...base} {...p} fill="currentColor" stroke="none"><path d="M16.9 3h-2.8v12.3a2.3 2.3 0 1 1-2.3-2.3c.2 0 .4 0 .6.1v-2.9a5.3 5.3 0 0 0-.6 0 5.2 5.2 0 1 0 5.2 5.2V9.3a7 7 0 0 0 3.8 1.2V7.6a4.2 4.2 0 0 1-3.9-4.1z" /></svg>);
export const ShareIcon = (p) => (<svg {...base} {...p}><circle cx="6" cy="12" r="2.3" /><circle cx="17.5" cy="6" r="2.3" /><circle cx="17.5" cy="18" r="2.3" /><path d="m8 11 7.5-4M8 13l7.5 4" /></svg>);
export const ReturnIcon = (p) => (<svg {...base} {...p}><path d="M9 7 4.5 11.5 9 16M5 11.5h9a5 5 0 0 1 0 10h-2" transform="translate(0 -3)" /></svg>);
export const ShieldIcon = (p) => (<svg {...base} {...p}><path d="M12 3 5 6v5.5c0 4.3 3 7.7 7 9.5 4-1.8 7-5.2 7-9.5V6z" /><path d="m9 12 2.2 2.2L15.5 10" /></svg>);
export const CardIcon = (p) => (<svg {...base} {...p}><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h3" /></svg>);
export const ChatIcon = (p) => (<svg {...base} {...p}><path d="M4 5h16v11H9l-5 4z" /></svg>);
export const ZoomIcon = (p) => (<svg {...base} {...p} width="18" height="18"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>);
export const WhatsAppIcon = (p) => (<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true" {...p}><path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.3 21.8l4.9-1.3A9.8 9.8 0 1 0 12 2.2zm0 1.8a8 8 0 1 1-4.2 14.8l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 0 1 12 4zm-3 3.7c-.2 0-.5.1-.7.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.7.5 0 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4l-.5-.3-1.8-.9c-.3-.1-.5-.1-.7.1l-.8 1c-.1.2-.3.2-.6.1-.3-.1-1.1-.4-2.1-1.3-.8-.7-1.3-1.5-1.5-1.8-.1-.3 0-.4.1-.5l.4-.5.3-.4v-.5l-.8-2c-.2-.5-.4-.5-.6-.5z"/></svg>);
export const MailIcon = (p) => (<svg {...base} {...p}><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="m3.5 7 8.5 6 8.5-6" /></svg>);
export const BoxIcon = (p) => (<svg {...base} {...p}><path d="M12 3 3.5 7v10L12 21l8.5-4V7z" /><path d="M3.5 7 12 11l8.5-4M12 11v10" /></svg>);
export const AccessIcon = (p) => (<svg {...base} {...p} width="28" height="28"><circle cx="12" cy="4.5" r="1.8" /><path d="M4.5 8.5 12 10l7.5-1.5M12 10v4.5m0 0-3 5.5m3-5.5 3 5.5" /></svg>);

/** Wicker basket – the shop's cart icon (same basket as the "added to cart" dialog). */
export const BasketIcon = (p) => (
  <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" focusable="false" {...p}>
    <path d="M7.5 14.5C8 8 11.5 4.5 16 4.5s8 3.5 8.5 10" fill="none" stroke="#9a5a2b" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M3 13.5h26l-2.6 13.2a2.6 2.6 0 0 1-2.5 2.1H8.1a2.6 2.6 0 0 1-2.5-2.1z" fill="#c8793a" />
    <path d="M3 13.5h26v2.8H3z" fill="#a8602b" />
    <path d="M7 18.8h18M7.8 22.6h16.4M12 16.3l.7 12.4M20 16.3l-.7 12.4M16 16.3v12.4" stroke="#8a4d22" strokeWidth="1.3" strokeLinecap="round" fill="none" />
  </svg>
);
