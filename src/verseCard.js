// Links to the public verse card page (/card). Everything the card shows travels in
// the link's #fragment, so nothing is stored on a server and the fragment is never
// sent to one when the page loads.

import { freshPhoto, SCENES } from './moods';
import { isNative } from './native';

// In the iPhone app the page's own address is capacitor-style and can't be opened by
// someone else, so card links always point at the public website.
const PUBLIC_SITE = 'https://hopeverse365app.com';

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

// { verse, reference, to, from, lang, photo } -> https://.../card#...
export function verseCardUrl({ verse, reference, to, from, lang = 'en', photo = freshPhoto() }) {
  const payload = { v: verse, r: reference, t: to || '', f: from || '', p: photo, l: lang };
  return `${isNative ? PUBLIC_SITE : window.location.origin}/card#${toBase64Url(JSON.stringify(payload))}`;
}

export function readVerseCard(hash) {
  try {
    const data = JSON.parse(fromBase64Url((hash || '').replace(/^#/, '')));
    if (!data || typeof data.v !== 'string' || !data.v.trim()) return null;
    return {
      verse: data.v.slice(0, 1000),
      reference: String(data.r || '').slice(0, 80),
      to: String(data.t || '').slice(0, 60),
      from: String(data.f || '').slice(0, 60),
      photo: Number.isInteger(data.p) ? data.p : SCENES.sunset,
      lang: data.l === 'es' ? 'es' : 'en',
    };
  } catch (e) {
    return null;
  }
}
