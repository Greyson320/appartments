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

export function t(key, vars = {}) {
  let s = texts[lang][key] ?? texts.en[key] ?? english[key] ?? key;
  if (lang === 'en' && english[key] !== undefined) s = english[key];
  const all = { n: apartments.length, a: apartments.filter(x => x.status !== 'sold').length, ...vars };
  return s.replace(/\{(\w)\}|\{apt\}/g, (m, k) => (m === '{apt}' ? all.apt : all[k]) ?? m);
}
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

export function card(a, eager = false) {
  const spec = (i, v, unit) => `<li>${icon(i)}<b>${known(v) ? esc(v) : '–'}</b><span>${esc(unit)}</span></li>`;
  return `<article class="card ${a.status === 'sold' ? 'is-sold' : ''}" id="card-${a.id}">
  <div class="pic">${photo(a.photos[0], '(max-width:640px) 100vw, (max-width:1020px) 50vw, 390px', `width="960" height="640" ${eager ? '' : 'loading="lazy"'}`)}
    <div class="badges">${badge(a)}${a.featured ? `<span class="badge star">${esc(t('featured'))}</span>` : ''}</div>${sample(a.photos[0])}</div>
  <div class="body">
    <h3>${esc(aptName(a))}</h3>
    <p class="loc">${icon('pin')}${known(a.location) ? esc(tr(a.location)) : tbc('locTbc')}</p>
    <p class="price">${known(a.price) ? esc(money(a.price)) : tbc('priceTbc')}</p>
    <ul class="specs">${spec('bed', a.bedrooms, t(a.bedrooms === 1 ? 'bed' : 'beds'))}${spec('bath', a.bathrooms, t(a.bathrooms === 1 ? 'bath' : 'baths'))}${spec('area', known(a.area) ? a.area + ' m²' : null, t('area'))}</ul>
    <p class="desc">${esc(tr(a.description) ?? t('descTbc'))}</p>
    <a class="btn wide" href="#${a.id}" aria-label="${esc(t('view'))}: ${esc(aptName(a))}">${esc(t('view'))}${icon('right')}</a>
  </div></article>`;
}
