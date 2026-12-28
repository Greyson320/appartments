// Apartment page, Discover page, photo credits.
import { apartments } from '../data/apartments.js';
import { places } from '../data/texts.js';
import { credits } from '../data/photo-credits.js';
import { $, $$, t, tr, esc, icon, known, badges, sample, photo, tbc, amenity, aptName, card, getLang, getMode, offered, priceHtml } from './ui.js';
import { drawForm, waButton, waNote, tripFields } from './contact.js';

export const placeImg = (p, sizes) => `<img src="images/curacao/${p.img}.webp" srcset="images/curacao/${p.img}-sm.webp 960w, images/curacao/${p.img}.webp 1920w" sizes="${sizes}" loading="lazy" alt="${esc(p[getLang()][1])}, Curaçao">`;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export let page = null; // the apartment and choice on screen

export function apartmentPage(box, a) {
  // Show it for sale if it is not offered for stays, and the other way round.
  const both = offered(a, 'stay') && offered(a, 'buy'), m = offered(a) ? getMode() : getMode() === 'buy' ? 'stay' : 'buy';
  const list = apartments.filter(x => x === a || offered(x)), i = list.indexOf(a), n = list.length, at = k => list[(i + k + n) % n], ph = a.photos;
  const val = (v, s) => known(v) ? esc(s ?? v) : tbc('tbc');
  box.innerHTML = `<div class="wrap apt">
    <a class="back" href="#apartments">${icon('left')}${esc(t('back'))}</a>
    <div class="apthead"><div><h1 tabindex="-1">${esc(aptName(a))}</h1><p class="loc">${icon('pin')}${known(a.location) ? esc(tr(a.location)) : tbc('locTbc')}</p></div>
      <div class="badges">${badges(a, m)}</div></div>
    <div class="cols"><section class="gallery" aria-label="${esc(t('photos'))}">
      <div class="stage"><div class="track" tabindex="0" role="group" aria-label="${esc(t('photos'))}">${ph.length ? ph.map((p, k) => `<div class="slide"><button type="button" data-zoom="${k}" aria-label="${esc(t('enlarge'))}: ${esc(tr(p.alt) ?? '')}">${photo(p, '(max-width:1020px) 100vw, 790px', k ? 'loading="lazy"' : '')}</button>${sample(p)}</div>`).join('') : `<div class="slide">${photo()}</div>`}</div>
      ${ph.length > 1 ? `<button type="button" class="arrow prev" data-step="-1" aria-label="${esc(t('prevPhoto'))}">${icon('left')}</button><button type="button" class="arrow next" data-step="1" aria-label="${esc(t('nextPhoto'))}">${icon('right')}</button>` : ''}
      ${ph.length ? `<span class="counter" role="status"></span><button type="button" class="enlarge" data-zoom="now">${icon('zoom')}${esc(t('enlargeShort'))}</button>` : ''}</div>
      ${ph.length > 1 ? `<div class="thumbs">${ph.map((p, k) => `<button type="button" data-go="${k}" aria-label="${esc(t('photoOf', { x: k + 1, y: ph.length }))}: ${esc(tr(p.alt) ?? '')}"><img src="${esc(p.small ?? p.src)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
    </section>
    <div class="info">
      <dl class="facts">
        <div>${icon('hand')}<dt>${esc(t('sleeps'))}</dt><dd>${val(a.guests)}</dd></div>
        <div>${icon('bed')}<dt>${esc(t('bedsLong'))}</dt><dd>${val(a.bedrooms)}</dd></div>
        <div>${icon('bath')}<dt>${esc(t('bathsLong'))}</dt><dd>${val(a.bathrooms)}</dd></div>
        <div>${icon('area')}<dt>${esc(t('areaLong'))}</dt><dd>${val(a.area, a.area + ' m²')}</dd></div>
      </dl>
      <h2>${esc(t('aboutApt'))}</h2><p>${esc(tr(a.description) ?? t('descTbc'))}</p>
      <h2>${esc(t('amenities'))}</h2>
      ${a.amenities.length ? `<ul class="amen">${a.amenities.map(k => `<li>${icon({ airco: 'air', parking: 'car', oceanview: 'sun', garden: 'leaf', security: 'shield', beach: 'pin' }[k] ?? k)}${esc(amenity(k))}</li>`).join('')}</ul>` : `<p>${esc(t('amenTbc'))}</p>`}
      ${a.features.length ? `<h2>${esc(t('extra'))}</h2><ul class="amen">${a.features.map(x => `<li>${icon('check')}${esc(tr(x))}</li>`).join('')}</ul>` : ''}
      <div class="panel" id="apt-form"></div>
    </div>
    <aside class="buy">
      ${both ? `<div class="switch" role="group" aria-label="${esc(t('modeLabel'))}">${['stay', 'buy'].map(k => `<button type="button" data-mode="${k}" aria-pressed="${k === m}">${esc(t(k))}</button>`).join('')}</div>` : ''}
      <p class="plabel">${esc(t(m === 'buy' ? 'price' : 'nightPrice'))}</p><p class="price">${priceHtml(a, m)}</p>
      <h2>${esc(t(m === 'buy' ? 'buyTitle' : 'stayTitle'))}</h2>
      ${m === 'stay' ? `${tripFields('side')}<p>${esc(t('stayText'))}</p>` : `<p>${esc(a.status === 'sold' ? t('soldText') : a.status === 'reserved' ? t('reservedText') : t('buyText', { apt: aptName(a) }))}</p>`}
      ${waButton(a, '', m === 'buy' ? 'info' : 'stay')}
      ${m === 'stay' ? `<a class="btn line" href="#${a.id}" data-ask="stay">${icon('mail')}${esc(t('askStay'))}</a>` : `<a class="btn line" href="#${a.id}" data-ask="info">${icon('mail')}${esc(t('moreInfo'))}</a>
      ${a.status === 'sold' ? '' : `<a class="btn line" href="#${a.id}" data-ask="viewing">${icon('cal')}${esc(t('viewing'))}</a>`}`}
      ${waNote()}</aside></div>
    <nav class="pager" aria-label="${esc(t('navApartments'))}"><a href="#${at(-1).id}">${icon('left')}<span><small>${esc(t('prevApt'))}</small>${esc(aptName(at(-1)))}</span></a><a href="#${at(1).id}"><span><small>${esc(t('nextApt'))}</small>${esc(aptName(at(1)))}</span>${icon('right')}</a></nav>
  </div>
  <section class="band sand"><div class="wrap"><h2>${esc(t('more'))}</h2><div class="grid">${[1, 2, 3].filter(k => k < n).map(k => card(at(k))).join('')}</div></div></section>`;

  drawForm($('#apt-form'), 'apt', a.id, m === 'buy' ? 'info' : 'stay');
  page = { a, m };
  $$('[data-ask]', box).forEach(b => b.addEventListener('click', e => {
    e.preventDefault(); drawForm($('#apt-form'), 'apt', a.id, b.dataset.ask); document.dispatchEvent(new Event('trip'));
    $('#apt-form').scrollIntoView(); $('#apt-form h2').focus({ preventScroll: true });
  }));

  // Gallery: a native scroller, so swiping works on phones.
  const track = $('.track', box); let cur = 0, byHand = true; // byHand: only a swipe may change the counter while scrolling
  if (!ph.length) return;
  const mark = () => {
    $('.counter', box).textContent = t('photoOf', { x: cur + 1, y: ph.length });
    $$('[data-go]', box).forEach((b, k) => b.setAttribute('aria-current', k === cur));
  };
  const go = k => { byHand = false; cur = (k + ph.length) % ph.length; track.scrollTo({ left: cur * track.clientWidth, behavior: reduce() ? 'auto' : 'smooth' }); mark(); };
  ['pointerdown', 'touchstart', 'wheel'].forEach(e => track.addEventListener(e, () => { byHand = true; }, { passive: true }));
  let timer; track.addEventListener('scroll', () => { clearTimeout(timer); timer = setTimeout(() => { if (!byHand) return; cur = Math.round(track.scrollLeft / track.clientWidth); mark(); }, 90); });
  $$('[data-step]', box).forEach(b => { b.onclick = () => go(cur + +b.dataset.step); });
  $$('[data-go]', box).forEach(b => { b.onclick = () => go(+b.dataset.go); });
  track.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(cur + d); } });
  $$('[data-zoom]', box).forEach(b => { b.onclick = () => openLightbox(ph, b.dataset.zoom === 'now' ? cur : +b.dataset.zoom, go); });
  mark();
}

let lb = null;
function openLightbox(photos, k, onClose) { lb = { photos, k, onClose }; showLb(); $('#lightbox').showModal(); }
function showLb() {
  const p = lb.photos[lb.k];
  $('#lb-img').src = p.src; $('#lb-img').alt = tr(p.alt) ?? '';
  $('#lb-cap').textContent = [t('photoOf', { x: lb.k + 1, y: lb.photos.length }), tr(p.alt), p.sample && t('samplePhoto')].filter(Boolean).join(' · ');
  $('.lb-nav.prev').setAttribute('aria-label', t('prevPhoto')); $('.lb-nav.next').setAttribute('aria-label', t('nextPhoto'));
}
export function initLightbox() {
  const d = $('#lightbox'), step = n => { lb.k = (lb.k + n + lb.photos.length) % lb.photos.length; showLb(); };
  d.addEventListener('click', e => { const b = e.target.closest('[data-lb]')?.dataset.lb; if (b === 'x' || e.target === d) d.close(); else if (b) step(+b); });
  d.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n) step(n); });
  let x0 = null; d.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  d.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });
  d.addEventListener('close', () => { lb?.onClose(lb.k); });
}

export function discoverPage(box) {
  box.innerHTML = `<div class="wrap stories"><h1 tabindex="-1">${esc(t('disPage'))}</h1><p class="lead">${esc(t('disPageText'))}</p>
    ${places.map(p => { const [theme, title, text] = p[getLang()]; return `<article>${placeImg(p, '(max-width:800px) 100vw, 720px')}<div><h2>${esc(title)}</h2><p class="theme">${esc(theme)}</p><p>${esc(text)}</p></div></article>`; }).join('')}
    <div class="end"><h2>${esc(t('disEnd'))}</h2><div class="row"><a class="btn" href="#apartments">${esc(t('disEndBtn'))}${icon('right')}</a>${waButton(null, 'line')}</div></div></div>`;
}

export function creditsPage(box) {
  box.innerHTML = `<div class="wrap credits"><h1 tabindex="-1">${esc(t('creditsTitle'))}</h1><p class="lead">${esc(t('creditsText'))}</p>
    <ul>${credits.map(c => `<li><img src="images/curacao/${c.img}-sm.webp" alt="" loading="lazy"><span><b>${esc(c.title)}</b>${esc(c.by)}, ${esc(c.license)}. <a href="${esc(c.page)}" target="_blank" rel="noopener">${esc(t('original'))}</a></span></li>`).join('')}</ul></div>`;
}
