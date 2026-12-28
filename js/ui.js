// Reusable pieces: language, formatting, status labels, property card.
import { site } from '../data/site.js';
import { texts } from '../data/texts.js';
import { apartments } from '../data/apartments.js';

const english = {}; // English page texts, read once from index.html
document.querySelectorAll('[data-t]').forEach(e => { english[e.dataset.t] = e.textContent; });
document.querySelectorAll('[data-alt]').forEach(e => { english[e.dataset.alt] = e.alt; });

let lang = 'en';
try { if (localStorage.getItem('lang') === 'nl') lang = 'nl'; } catch {}
export const getLang = () => lang;
export function setLang(l) { lang = l; try { localStorage.setItem('lang', l); } catch {} }

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const icon = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
export const known = v => v !== null && v !== undefined && v !== '';

// Visitors are here to stay or to buy. Texts may have a version per choice: key_stay / key_buy.
let mode = 'stay';
try { if (localStorage.getItem('mode') === 'buy') mode = 'buy'; } catch {}
export const getMode = () => mode;
export function setMode(m) { mode = m; try { localStorage.setItem('mode', m); } catch {} }
export const trip = { from: '', to: '', guests: '' };
export const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
export const showDate = v => new Date(v + 'T12:00').toLocaleDateString(lang === 'nl' ? 'nl-NL' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export const nights = () => (trip.from && trip.to ? Math.round((new Date(trip.to + 'T12:00') - new Date(trip.from + 'T12:00')) / 864e5) : 0);
export const tripError = () => (trip.from && trip.from < today() ? 'errDate' : trip.from && trip.to && nights() < 1 ? 'errTrip' : '');

// Is this apartment offered for staying or buying? A "not decided yet" (null) still shows.
export const offered = (a, m = mode) => (m === 'buy' ? a.buy !== false : a.stay === true || (a.stay !== false && a.status !== 'sold'));

const raw = (key, vars = {}) => {
  const k = texts.en[`${key}_${mode}`] ? `${key}_${mode}` : key;
  const s = (lang === 'en' ? texts.en[k] ?? english[k] : texts[lang][k] ?? texts.en[k] ?? english[k]) ?? key;
  const all = { n: apartments.length, ...vars };
  return s.replace(/\{(\w+)\}/g, (m, v) => all[v] ?? m);
};
// t() gives plain text. th() gives HTML, in which a missing host name is marked as a placeholder.
export const hostName = () => site.host.name ?? raw('hostTbc');
export const t = (key, vars) => raw(key, { h: hostName(), ...vars });
export const th = (key, vars) => esc(raw(key, vars)).replace('{h}', () => (site.host.name ? esc(site.host.name) : `<span class="ph">${esc(raw('hostTbc'))}</span>`));
export const pageName = () => (site.host.name ? t('brand') : t('pageName'));
export const hostPhoto = () => (site.host.photo ? `<img class="me" src="${esc(site.host.photo)}" alt="${esc(hostName())}">` : `<span class="me">${esc(t('photoTbc'))}</span>`);

// Values in the data files may be plain text or { en, nl }.
export const tr = v => (known(v) && typeof v === 'object' ? v[lang] ?? v.en : v);
export const amenity = k => texts[lang].amen[k] ?? k;
export const money = v => new Intl.NumberFormat(lang === 'nl' ? 'nl-NL' : 'en-US', { style: 'currency', currency: site.currency, maximumFractionDigits: 0 }).format(v);
export const aptName = a => tr(a.name);

export const tbc = key => `<span class="tbc">${esc(t(key))}</span>`;
export const badge = a => `<span class="badge ${a.status ?? 'none'}">${esc(t(a.status ?? 'statusTbc'))}</span>`;
export const sample = p => (p?.sample ? `<span class="sample">${esc(t('samplePhoto'))}</span>` : '');
export const photo = (p, sizes, attrs = '') => p
  ? `<img src="${esc(p.src)}" ${p.small ? `srcset="${esc(p.small)} 520w, ${esc(p.src)} 960w" sizes="${sizes}"` : ''} alt="${esc(tr(p.alt) ?? '')}" ${attrs}>`
  : `<div class="nophoto">${icon('home')}${esc(t('noPhoto'))}</div>`;

export const priceOf = (a, m = mode) => (m === 'buy' ? a.price : a.nightPrice);
export const priceHtml = (a, m = mode) => (known(priceOf(a, m)) ? esc(money(priceOf(a, m))) + (m === 'buy' ? '' : ` <small>${esc(t('perNight'))}</small>`) : tbc(m === 'buy' ? 'priceTbc' : 'nightTbc'));
export const badges = (a, m = mode) => (m === 'buy' ? badge(a) : '') + (a.featured ? `<span class="badge star">${esc(t('featured'))}</span>` : '');
export const count = (v, one, many) => `${v} ${t(v === 1 ? one : many)}`;

export function card(a, eager = false) {
  const meta = [mode === 'stay' && known(a.guests) && count(a.guests, 'guest1', 'guestN'), known(a.bedrooms) && count(a.bedrooms, 'bed', 'beds'), known(a.bathrooms) && count(a.bathrooms, 'bath', 'baths'), known(a.area) && a.area + ' m²'].filter(Boolean);
  const sold = mode === 'buy' && a.status === 'sold';
  return `<article class="card ${sold ? 'is-sold' : ''}" id="card-${a.id}">
  <div class="pic">${photo(a.photos[0], '(max-width:640px) 100vw, (max-width:1020px) 50vw, 390px', `width="960" height="640" ${eager ? '' : 'loading="lazy"'}`)}
    <div class="badges">${badges(a)}</div>${sample(a.photos[0])}</div>
  <div class="body">
    <h3>${esc(aptName(a))}</h3>
    <p class="loc">${icon('pin')}${known(a.location) ? esc(tr(a.location)) : tbc('locTbc')}</p>
    <p class="price">${priceHtml(a)}</p>
    <p class="meta">${meta.length ? esc(meta.join(' · ')) : tbc('metaTbc')}</p>
    <a class="btn" href="#${a.id}" aria-label="${esc(t('view'))}: ${esc(aptName(a))}">${esc(t('view'))}${icon('right')}</a>
  </div></article>`;
}
