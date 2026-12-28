// WhatsApp links, contact details and the inquiry form.
import { site } from '../data/site.js';
import { apartments } from '../data/apartments.js';
import { $, $$, t, esc, icon, known, aptName, tbc } from './ui.js';

export const waLink = msg => `https://wa.me/${(site.whatsapp ?? '').replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
export const defaultMessage = (a, intent) => a ? t(intent === 'viewing' ? 'msgViewing' : 'msgInfo', { apt: aptName(a) }) : t('msgGeneral');

export function contactList() {
  const row = (i, label, v, href, miss) => `<li>${icon(i)}<span><small>${esc(label)}</small>${known(v) ? (href ? `<a href="${esc(href)}">${esc(v)}</a>` : esc(v)) : tbc(miss)}</span></li>`;
  return `<ul class="details">
    ${row('phone', t('phone'), site.phone, `tel:${(site.phone ?? '').replace(/[^\d+]/g, '')}`, 'phoneTbc')}
    ${row('mail', t('email'), site.email, `mailto:${site.email}`, 'emailTbc')}
    ${row('chat', 'WhatsApp', site.whatsapp && '+' + site.whatsapp.replace(/\D/g, ''), waLink(t('msgGeneral')), 'waTbc')}
    ${row('pin', t('office'), site.office, null, 'officeTbc')}</ul>`;
}
export const waButton = (a, cls = 'sea') => `<a class="btn ${cls}" target="_blank" rel="noopener" href="${esc(waLink(defaultMessage(a, 'info')))}">${icon('chat')}${esc(t('waUs'))}</a>`;
export const waNote = () => (known(site.whatsapp) ? '' : `<p class="fine">${esc(t('waNoNumber'))}</p>`);

// What the visitor typed, kept while switching language or page.
const draft = { name: '', email: '', phone: '', date: '', message: null };
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };

export function drawForm(box, id, aptId = '', intent = 'general') {
  const find = v => apartments.find(a => a.id === v);
  const f = (n, label, input, opt) => `<div class="field"><label for="${id}-${n}">${esc(t(label))}${opt ? ` <small>(${esc(t('optional'))})</small>` : ''}</label>${input}<p class="err" id="${id}-${n}-err" hidden></p></div>`;
  const inp = (n, type, ac) => `<input id="${id}-${n}" name="${n}" type="${type}" autocomplete="${ac}" value="${esc(draft[n])}" ${n === 'phone' || n === 'date' ? '' : 'required'}>`;
  box.innerHTML = `<h2 tabindex="-1">${esc(t({ general: 'formGeneral', info: 'formInfo', viewing: 'formViewing' }[intent]))}</h2>
  <form novalidate>
    <div class="summary" role="alert" tabindex="-1" hidden></div>
    ${f('name', 'name', inp('name', 'text', 'name'))}
    <div class="two">${f('email', 'email', inp('email', 'email', 'email'))}${f('phone', 'phone', inp('phone', 'tel', 'tel'), true)}</div>
    ${f('apt', 'aptInterest', `<select id="${id}-apt" name="apt"><option value="">${esc(t('noPref'))}</option>${apartments.map(a => `<option value="${a.id}" ${a.id === aptId ? 'selected' : ''}>${esc(aptName(a))}${a.status === 'sold' ? ` (${esc(t('sold'))})` : ''}</option>`).join('')}</select>`)}
    ${intent === 'viewing' ? f('date', 'date', `<input id="${id}-date" name="date" type="date" min="${today()}" value="${esc(draft.date)}">`, true) : ''}
    ${f('message', 'message', `<textarea id="${id}-message" name="message" rows="4" required>${esc(draft.message ?? defaultMessage(find(aptId), intent))}</textarea>`)}
    <button class="btn wide">${icon('mail')}<span>${esc(t('send'))}</span></button>
  </form>`;
  const form = $('form', box), el = n => form.elements[n];

  const rules = {
    name: v => v.trim() ? '' : 'errName',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'errEmail',
    phone: v => !v.trim() || (/^[\d\s()+.\-/]+$/.test(v) && v.replace(/\D/g, '').length >= 7) ? '' : 'errPhone',
    date: v => !v || v >= today() ? '' : 'errDate',
    message: v => v.trim() ? '' : 'errMsg',
  };
  const validate = n => {
    if (!el(n)) return '';
    const k = el(n).validity.badInput ? 'errDate' : rules[n](el(n).value), p = $(`#${id}-${n}-err`);
    p.hidden = !k; p.textContent = k ? t(k) : '';
    if (k) { el(n).setAttribute('aria-invalid', 'true'); el(n).setAttribute('aria-describedby', p.id); }
    else { el(n).removeAttribute('aria-invalid'); el(n).removeAttribute('aria-describedby'); }
    return k;
  };
  form.addEventListener('input', e => {
    const n = e.target.name; if (n in draft) draft[n] = e.target.value;
    if (e.target.getAttribute('aria-invalid')) validate(n);
  });
  form.addEventListener('focusout', e => { if (e.target.name in rules && e.target.value) validate(e.target.name); });
  el('apt').addEventListener('change', () => { if (draft.message === null) el('message').value = defaultMessage(find(el('apt').value), intent); });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = Object.keys(rules).map(n => [n, validate(n)]).filter(x => x[1]), sum = $('.summary', form);
    sum.hidden = !bad.length;
    if (bad.length) {
      sum.innerHTML = `<b>${esc(t('errTitle'))}</b><ul>${bad.map(([n, k]) => `<li><button type="button" class="link" data-to="${n}">${esc(t(k))}</button></li>`).join('')}</ul>`;
      $$('[data-to]', sum).forEach(b => { b.onclick = () => el(b.dataset.to).focus(); });
      sum.focus(); return;
    }
    const a = find(el('apt').value);
    const data = { name: el('name').value.trim(), email: el('email').value.trim(), phone: el('phone').value.trim(), apartment: a ? aptName(a) : '', apartmentId: a?.id ?? '', preferredDate: el('date')?.value ?? '', message: el('message').value.trim() };
    const text = [data.message, '', `${t('name')}: ${data.name}`, `${t('email')}: ${data.email}`, data.phone && `${t('phone')}: ${data.phone}`, a && `${t('aptInterest')}: ${data.apartment}`, data.preferredDate && `${t('date')}: ${data.preferredDate}`].filter(x => x !== '' && x || x === '').join('\n');
    if (!site.formEndpoint) return done('ready', text, data);
    const b = $('button.btn', form); b.disabled = true; $('span', b).textContent = t('sending');
    try {
      const r = await fetch(site.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw 0;
      Object.assign(draft, { name: '', email: '', phone: '', date: '', message: null });
      done('sent', text, data);
    } catch { done('fail', text, data); }
  });

  function done(kind, text, data) {
    const back = () => { drawForm(box, id, data.apartmentId, intent); $('h2', box).focus(); };
    box.innerHTML = `<div class="done ${kind}"><h2 tabindex="-1">${esc(t(kind + 'Title'))}</h2><p>${esc(t(kind + 'Text', { x: data.email }))}</p>
      ${kind === 'sent' ? '' : `<pre>${esc(text)}</pre><div class="row"><a class="btn sea" target="_blank" rel="noopener" href="${esc(waLink(text))}">${icon('chat')}${esc(t('viaWa'))}</a><button type="button" class="btn line" data-copy>${esc(t('copy'))}</button></div>${waNote()}`}
      <button type="button" class="link" data-back>${esc(t('another'))}</button></div>`;
    $('[data-back]', box).onclick = back;
    const c = $('[data-copy]', box);
    if (c) c.onclick = async () => {
      try { await navigator.clipboard.writeText(text); c.textContent = t('copied'); }
      catch { getSelection().selectAllChildren($('pre', box)); }
    };
    $('h2', box).focus();
  }
}
