// Start-up, language switch, menu and page routing (#apartment-01, #discover, #contact ...).
import { site } from '../data/site.js';
import { apartments } from '../data/apartments.js';
import { faqs, places } from '../data/texts.js';
import { $, $$, t, th, tr, esc, icon, known, aptName, getLang, setLang, getMode, setMode, trip, today, tripError, pageName, hostPhoto } from './ui.js';
import { drawSearch, drawResults, initSearch, setStatus } from './search.js';
import { drawForm, contactList, waLink, waButton, waNote, defaultMessage } from './contact.js';
import { apartmentPage, page as open, discoverPage, creditsPage, initLightbox, placeImg } from './pages.js';

const home = $('#view-home'), page = $('#view-page');
let lastApt = null, shown = 'home';

function drawTexts() {
  const l = getLang(); document.documentElement.lang = l;
  $$('[data-t]').forEach(e => { e.innerHTML = th(e.dataset.t); });
  $$('[data-alt]').forEach(e => { e.alt = t(e.dataset.alt); });
  $$('[data-label]').forEach(e => { e.setAttribute('aria-label', t(e.dataset.label)); });
  $$('[data-host-photo]').forEach(e => { e.innerHTML = hostPhoto(); });
  $$('#view-home [data-mode]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.mode === getMode()); });
  $('#host-about').innerHTML = known(site.host.about) ? esc(tr(site.host.about)) : `<span class="ph">${esc(t('aboutTbc'))}</span>`;
  $$('[data-lang]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.lang === l); });
  $('#year').textContent = new Date().getFullYear();
  $('#preview-note').hidden = !apartments.some(a => a.photos.some(p => p.sample) || [a.location, a.bedrooms].some(v => !known(v)));
  drawSearch();
  $('#snaps').innerHTML = places.slice(0, 6).map(p => `<figure>${placeImg(p, '(max-width:700px) 100vw, 400px')}<figcaption>${esc(p[l][1])}<small>${esc(p[l][2])}</small></figcaption></figure>`).join('');
  $('#faqs').innerHTML = ['stay', 'buy'].map(k => `<div><h3>${esc(t(k === 'stay' ? 'faqStay' : 'faqBuy'))}</h3>${faqs[k].map(f => `<details><summary>${esc(f[l][0])}${icon('down')}</summary><p>${esc(f[l][1])}</p></details>`).join('')}</div>`).join('');
  $('#contact-details').innerHTML = waButton() + waNote() + contactList();
  $('#foot-contact').innerHTML = contactList();
  $('#social').innerHTML = ['instagram', 'facebook'].map(s => { const n = { instagram: 'Instagram', facebook: 'Facebook' }[s]; return site.social[s] ? `<a href="${esc(site.social[s])}" target="_blank" rel="noopener" aria-label="${n}">${icon(s)}</a>` : `<span role="img" aria-label="${esc(t('socialTbc', { x: n }))}" title="${esc(t('socialTbc', { x: n }))}">${icon(s)}</span>`; }).join('');
  drawForm($('#home-form'), 'home');
  syncTrip();
}

// Dates and guests are shared by the search, the apartment page and the forms.
function syncTrip() {
  const err = tripError();
  $$('[data-trip]').forEach(f => {
    const k = f.dataset.trip;
    if (f.value !== trip[k] && f !== document.activeElement) f.value = trip[k];
    if (f.type === 'date') f.min = k === 'to' && trip.from > today() ? trip.from : today();
  });
  $$('[data-trip-err]').forEach(e => { e.hidden = !err; e.textContent = err ? t(err) : ''; });
  $$('.panel form').forEach(f => f.sync?.());
  const apt = shown === 'home' || !open ? null : apartments.find(a => a.id === shown), intent = apt ? (open.m === 'buy' ? 'info' : 'stay') : undefined;
  $$('[data-wa], #wa-float').forEach(a => { a.href = waLink(defaultMessage(apt, intent)); });
}
document.addEventListener('input', e => {
  const k = e.target.dataset?.trip; if (!k) return;
  trip[k] = e.target.value; syncTrip();
  if (k === 'guests' && shown === 'home') drawResults();
});
document.addEventListener('trip', syncTrip);

// Stay or buy
document.addEventListener('click', e => {
  const b = e.target.closest('[data-mode]'); if (!b) return;
  const y = scrollY, side = b.closest('.buy');
  setMode(b.dataset.mode); drawTexts();
  if (shown !== 'home') redrawPage();
  scrollTo({ top: y, behavior: 'instant' });
  if (side) $(`.buy [data-mode=${b.dataset.mode}]`)?.focus({ preventScroll: true });
});
function redrawPage() {
  const a = apartments.find(x => x.id === shown);
  if (a) apartmentPage(page, a); else (shown === 'discover' ? discoverPage : creditsPage)(page);
  document.title = `${a ? aptName(a) : t(shown === 'discover' ? 'disPage' : 'creditsTitle')} | ${pageName()}`;
  syncTrip();
}

function route(first) {
  const id = decodeURIComponent(location.hash.slice(1)), apt = apartments.find(a => a.id === id);
  closeMenu();
  const view = apt ? id : id === 'discover' || id === 'credits' ? id : 'home', isHome = view === 'home';
  home.hidden = !isHome; page.hidden = isHome;
  const wa = $('#wa-float'); wa.target = '_blank'; wa.rel = 'noopener';
  if (!isHome) {
    if (apt) { apartmentPage(page, apt); lastApt = id; } else (id === 'discover' ? discoverPage : creditsPage)(page);
    document.title = `${apt ? aptName(apt) : t(id === 'discover' ? 'disPage' : 'creditsTitle')} | ${pageName()}`;
    scrollTo({ top: 0, behavior: 'instant' });
    if (first !== true) $('h1', page).focus({ preventScroll: true });
  } else {
    page.innerHTML = ''; document.title = pageName();
    const wasPage = shown !== 'home', status = { stay: 'all', buy: 'all', available: 'available', featured: 'featured' }[id];
    if (status) { if (id !== 'featured') setMode(id === 'stay' ? 'stay' : 'buy'); setStatus(status); drawTexts(); }
    let to = status ? $('#apartments') : id && document.getElementById(id);
    // Coming back from an apartment returns you to its card in the list.
    if (wasPage && lastApt && (id === 'apartments' || !id)) { to = document.getElementById('card-' + lastApt) ?? to; }
    if (to && home.contains(to)) { to.scrollIntoView({ behavior: wasPage || first === true ? 'instant' : undefined, block: to.id.startsWith('card-') ? 'center' : 'start' }); if (to.id.startsWith('card-')) $('a.btn', to).focus({ preventScroll: true }); }
    else if (first !== true) scrollTo({ top: 0 });
    lastApt = null;
  }
  shown = view; syncTrip();
  markNav(apt ? 'apartments' : id === 'discover' ? 'location' : id === 'credits' ? '' : inView());
}

// The menu marks the section you are looking at.
const navIds = ['home', 'apartments', 'location', 'about', 'faq', 'contact'];
const inView = () => navIds.findLast(s => document.getElementById(s).getBoundingClientRect().top < innerHeight * .4) ?? 'home';
function markNav(id) { $$('#nav a:not(.btn)').forEach(a => { a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); }
addEventListener('scroll', () => { if (shown === 'home') markNav(inView()); }, { passive: true });

const burger = $('#burger');
function closeMenu() { document.body.classList.remove('menu'); burger.setAttribute('aria-expanded', 'false'); $('use', burger).setAttribute('href', '#i-menu'); }
burger.addEventListener('click', () => {
  if (document.body.classList.contains('menu')) return closeMenu();
  document.body.classList.add('menu'); burger.setAttribute('aria-expanded', 'true'); $('use', burger).setAttribute('href', '#i-x');
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu')) { closeMenu(); burger.focus(); } });

$$('[data-lang]').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.lang === getLang()) return;
  const y = scrollY; setLang(b.dataset.lang); drawTexts();
  if (shown !== 'home') redrawPage();
  scrollTo({ top: y, behavior: 'instant' });
}));
$('[data-skip]').addEventListener('click', e => { e.preventDefault(); $('#main').focus(); });
// A link to the section you are already on should still take you there.
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (a && !a.dataset.ask && !a.hasAttribute('data-skip') && a.hash === location.hash) { e.preventDefault(); route(); }
});

const smooth = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
initSearch(() => $('#apartments .listbar').scrollIntoView({ behavior: smooth(), block: 'start' }));
initLightbox();
drawTexts();
addEventListener('hashchange', route);
route(true);
