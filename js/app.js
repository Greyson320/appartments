// Start-up, language switch, menu and page routing (#apartment-01, #discover, #contact ...).
import { site } from '../data/site.js';
import { apartments } from '../data/apartments.js';
import { faqs, places } from '../data/texts.js';
import { $, $$, t, tr, esc, icon, known, aptName, getLang, setLang } from './ui.js';
import { drawSearch, initSearch, setStatus } from './search.js';
import { drawForm, contactList, waLink, waButton, waNote, defaultMessage } from './contact.js';
import { apartmentPage, discoverPage, creditsPage, initLightbox, placeImg } from './pages.js';

const home = $('#view-home'), page = $('#view-page');
let lastApt = null, shown = 'home';

function drawTexts() {
  const l = getLang(); document.documentElement.lang = l;
  $$('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
  $$('[data-alt]').forEach(e => { e.alt = t(e.dataset.alt); });
  $$('[data-label]').forEach(e => { e.setAttribute('aria-label', t(e.dataset.label)); });
  $$('[data-site]').forEach(e => { e.textContent = tr(site[e.dataset.site]); });
  $$('[data-lang]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.lang === l); });
  $('#year').textContent = new Date().getFullYear();
  $('#preview-note').hidden = !apartments.some(a => a.photos.some(p => p.sample) || [a.price, a.location, a.bedrooms, a.status].some(v => !known(v)));
  drawSearch();
  $('#mosaic').innerHTML = places.slice(0, 6).map(p => `<figure>${placeImg(p, '(max-width:700px) 100vw, 620px')}<figcaption>${esc(p[l][0])}<small>${esc(p[l][1])}</small></figcaption></figure>`).join('');
  $('#faqs').innerHTML = faqs.map(f => `<details><summary>${esc(f[l][0])}${icon('down')}</summary><p>${esc(f[l][1])}</p></details>`).join('');
  $('#contact-details').innerHTML = waButton() + waNote() + contactList();
  $('#foot-contact').innerHTML = contactList();
  $('#social').innerHTML = ['instagram', 'facebook', 'linkedin'].map(s => { const n = { instagram: 'Instagram', facebook: 'Facebook', linkedin: 'LinkedIn' }[s]; return site.social[s] ? `<a href="${esc(site.social[s])}" target="_blank" rel="noopener" aria-label="${n}">${icon(s)}</a>` : `<span role="img" aria-label="${esc(t('socialTbc', { x: n }))}" title="${esc(t('socialTbc', { x: n }))}">${icon(s)}</span>`; }).join('');
  drawForm($('#home-form'), 'home');
}

function route(first) {
  const id = decodeURIComponent(location.hash.slice(1)), apt = apartments.find(a => a.id === id);
  closeMenu();
  const view = apt ? id : id === 'discover' || id === 'credits' ? id : 'home', isHome = view === 'home';
  home.hidden = !isHome; page.hidden = isHome;
  const wa = $('#wa-float'); wa.href = waLink(defaultMessage(apt, 'info')); wa.target = '_blank'; wa.rel = 'noopener';
  if (!isHome) {
    if (apt) { apartmentPage(page, apt); lastApt = id; } else (id === 'discover' ? discoverPage : creditsPage)(page);
    document.title = `${apt ? aptName(apt) : t(id === 'discover' ? 'disPage' : 'creditsTitle')} | ${site.name}`;
    scrollTo({ top: 0, behavior: 'instant' });
    if (first !== true) $('h1', page).focus({ preventScroll: true });
  } else {
    page.innerHTML = ''; document.title = site.name;
    const wasPage = shown !== 'home', status = { all: 'all', available: 'available', featured: 'featured' }[id];
    if (status) setStatus(status);
    let to = status ? $('#apartments') : id && document.getElementById(id);
    // Coming back from an apartment returns you to its card in the list.
    if (wasPage && lastApt && (id === 'apartments' || !id)) { to = document.getElementById('card-' + lastApt) ?? to; }
    if (to && home.contains(to)) { to.scrollIntoView({ behavior: wasPage || first === true ? 'instant' : undefined, block: to.id.startsWith('card-') ? 'center' : 'start' }); if (to.id.startsWith('card-')) $('a.btn', to).focus({ preventScroll: true }); }
    else if (first !== true) scrollTo({ top: 0 });
    lastApt = null;
  }
  shown = view;
  markNav(apt ? 'apartments' : id === 'discover' ? 'location' : id === 'credits' ? '' : inView());
}

// The menu marks the section you are looking at.
const navIds = ['home', 'apartments', 'location', 'about', 'contact'];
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
  if (shown !== 'home') { const a = apartments.find(x => x.id === shown); a ? apartmentPage(page, a) : (shown === 'discover' ? discoverPage : creditsPage)(page); document.title = `${a ? aptName(a) : t(shown === 'discover' ? 'disPage' : 'creditsTitle')} | ${site.name}`; }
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
