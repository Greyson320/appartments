// Search, filters and the list of apartments, for staying or buying.
import { site } from '../data/site.js';
import { apartments } from '../data/apartments.js';
import { $, $$, t, tr, esc, known, money, card, getMode, setMode, offered, trip } from './ui.js';

const state = { location: '', beds: '', price: '', status: 'all' };
const chipsFor = () => (getMode() === 'buy' ? ['all', 'available', 'reserved', 'sold', 'featured'] : ['all', 'featured']);

const priceRanges = () => {
  const s = site.priceSteps;
  return s.length ? [[0, s[0]], ...s.slice(1).map((v, i) => [s[i], v]), [s.at(-1), Infinity]] : [];
};
const rangeLabel = ([a, b]) => a === 0 ? t('priceUpTo', { x: money(b) }) : b === Infinity ? t('priceFrom', { x: money(a) }) : t('priceBetween', { x: money(a), y: money(b) });

// true = matches, false = does not match, null = that detail is not supplied yet
function check(a) {
  const c = [];
  if (getMode() === 'stay') { if (trip.guests) c.push(known(a.guests) ? a.guests >= +trip.guests : null); }
  else {
    if (state.location) c.push(known(a.location) ? tr(a.location) === state.location : null);
    if (state.beds) c.push(known(a.bedrooms) ? a.bedrooms >= +state.beds : null);
    if (state.price !== '') { const [lo, hi] = priceRanges()[+state.price]; c.push(known(a.price) ? a.price >= lo && a.price <= hi : null); }
  }
  if (state.status === 'featured') c.push(!!a.featured);
  else if (state.status !== 'all') c.push(a.status ? a.status === state.status : null);
  return c.includes(false) ? false : c.includes(null) ? null : true;
}

export const guestOptions = cur => `<option value="">${esc(t('howMany'))}</option>` + [1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option value="${n}" ${String(n) === cur ? 'selected' : ''}>${n}</option>`).join('');

export function drawSearch() {
  const opt = (v, l, cur) => `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(l)}</option>`;
  if (!chipsFor().includes(state.status)) state.status = 'all';
  $$('[data-only]', $('#search')).forEach(e => { e.hidden = e.dataset.only !== getMode(); });
  $('#f-guests').innerHTML = guestOptions(trip.guests);
  const locs = [...new Set(apartments.filter(a => known(a.location)).map(a => tr(a.location)))].sort();
  if (!locs.includes(state.location)) state.location = '';
  $('#f-location').innerHTML = opt('', t('allLocations'), state.location) + (locs.length ? locs.map(l => opt(l, l, state.location)).join('') : `<option disabled>${esc(t('locTbc'))}</option>`);
  $('#f-beds').innerHTML = opt('', t('anyBeds'), state.beds) + [1, 2, 3, 4].map(n => opt(n, t('bedsMin', { x: n }), state.beds)).join('');
  const pr = priceRanges();
  $('#f-price').innerHTML = opt('', t('anyPrice'), state.price) + (pr.length ? pr.map((r, i) => opt(i, rangeLabel(r), state.price)).join('') : `<option disabled>${esc(t('pricesLater'))}</option>`);
  $('#chips').setAttribute('aria-label', t('filterLabel'));
  $('#chips').innerHTML = chipsFor().map(s => `<button type="button" data-status="${s}" aria-pressed="${state.status === s}">${esc(t(s))}</button>`).join('');
  drawResults();
}

export function drawResults() {
  const list = apartments.filter(a => offered(a)), stay = getMode() === 'stay';
  const yes = list.filter(a => check(a) === true), maybe = list.filter(a => check(a) === null);
  const active = state.status !== 'all' || (stay ? trip.guests : state.location || state.beds || state.price !== '');
  const clear = `<button type="button" class="link" data-clear>${esc(t('clear'))}</button>`;
  $('#count').innerHTML = esc(active ? t(yes.length === 1 ? 'countOne' : 'countMatch', { x: yes.length, n: list.length }) : t(yes.length === 1 ? 'countAllOne' : 'countAll', { x: yes.length })) + (active ? ' ' + clear : '');
  $('#results').innerHTML =
    (yes.length ? `<div class="grid">${yes.map((a, i) => card(a, i < 3)).join('')}</div>`
      : `<div class="empty"><h3>${esc(t(list.length ? 'noMatch' : 'noneYet'))}</h3><p>${esc(t('noMatchText'))}</p><a class="btn" href="#contact">${esc(t('writeMe'))}</a></div>`) +
    (maybe.length ? `<div class="maybe"><h3>${esc(t('unknownTitle'))}</h3><p>${esc(t('unknownText'))}</p></div><div class="grid">${maybe.map(a => card(a)).join('')}</div>` : '');
}

export function setStatus(s) { Object.assign(state, { location: '', beds: '', price: '', status: s }); }

export function initSearch(goToResults) {
  const read = () => { state.location = $('#f-location').value; state.beds = $('#f-beds').value; state.price = $('#f-price').value; drawResults(); };
  $('#search').addEventListener('change', read);
  $('#search').addEventListener('submit', e => { e.preventDefault(); read(); if (!$('#search [data-trip-err]').hidden) $('#f-to').focus(); else goToResults(); });
  $('#chips').addEventListener('click', e => {
    const s = e.target.closest('[data-status]')?.dataset.status; if (!s) return;
    state.status = s; drawSearch(); $(`[data-status="${s}"]`).focus();
  });
  $('#count').addEventListener('click', e => { if (e.target.closest('[data-clear]')) { setStatus('all'); trip.guests = ''; drawSearch(); $('[data-status="all"]').focus(); } });
}
