// Shared by the three examples: apartments, Stay/Buy switch, apartment window.
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const APTS = Array.from({ length: 15 }, (_, i) => {
  const n = String(i + 1).padStart(2, '0');
  const order = n === '04' ? [2, 1, 3] : n === '15' ? [1, 2] : [1, 2, 3];
  return { id: n, name: `Apartment ${n}`, photos: order.map(k => `images/${n}-${k}-sm.webp`) };
});
const trip = { from: '', to: '', guests: '2', name: '' };
let mode = 'stay', current = null;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const show = s => new Date(s + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const nights = () => trip.from && trip.to ? Math.round((new Date(trip.to + 'T12:00') - new Date(trip.from + 'T12:00')) / 864e5) : 0;
const guestOptions = [1, 2, 3, 4, 5, 6].map(n => `<option value="${n}">${n} ${n > 1 ? 'guests' : 'guest'}</option>`).join('');

function applyMode(r = document) {
  document.body.dataset.mode = mode;
  $$('[data-stay]', r).forEach(e => e.textContent = e.dataset[mode]);
  $$('button[data-set]', r).forEach(b => b.setAttribute('aria-pressed', b.dataset.set === mode));
  $$('[data-only]', r).forEach(e => e.hidden = e.dataset.only !== mode);
}
function syncTrip() {
  $$('[data-trip]').forEach(f => {
    const k = f.dataset.trip;
    if (f.value !== trip[k]) f.value = trip[k];
    if (f.type === 'date') f.min = k === 'to' && trip.from ? trip.from : iso(new Date());
  });
  if (!current) return;
  const n = nights(), bad = trip.from && trip.to && n < 1;
  $('.err').textContent = bad ? 'Check-out must be after check-in.' : '';
  const when = n > 0 ? ` from ${show(trip.from)} to ${show(trip.to)} (${n} ${n > 1 ? 'nights' : 'night'})` : '';
  const text = mode === 'stay'
    ? `Hi! I'd like to stay in ${current.name}${when}, for ${trip.guests} ${trip.guests === '1' ? 'guest' : 'guests'}. Is it free?`
    : `Hi! I'm interested in buying ${current.name}. Could you tell me more, and can I come and see it?`;
  $('.msg').textContent = text;
  $('.wa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
}
const dlg = document.createElement('dialog');
dlg.setAttribute('aria-labelledby', 'dt');
document.body.append(dlg);
function openApt(id) {
  current = APTS.find(a => a.id === id);
  dlg.innerHTML = `
  <div class="dhead"><h2 id="dt">${esc(current.name)}</h2><button class="x" aria-label="Close">×</button></div>
  <div class="shots"><div class="strip" tabindex="0" aria-label="Photos">${current.photos.map((p, i) => `<img src="${p}" alt="Sample photo ${i + 1}">`).join('')}</div>
  <button class="p" aria-label="Previous photo">‹</button><button class="n" aria-label="Next photo">›</button></div>
  <div class="dbody"><div>
    <p class="small">Sample photos. Yours go here.</p>
    <dl class="facts"><div><dt data-stay="Price per night" data-buy="Asking price"></dt><dd><span class="ph">To be added</span></dd></div>
    <div><dt>Neighbourhood</dt><dd><span class="ph">To be added</span></dd></div><div><dt>Bedrooms</dt><dd><span class="ph">To be added</span></dd></div><div><dt data-stay="Sleeps" data-buy="Living area"></dt><dd><span class="ph">To be added</span></dd></div></dl>
    <p data-stay="Your own words about this apartment go here: what it is like to wake up in it, and what guests should know." data-buy="Your own words about this apartment go here: its condition, what is included, and why you are selling it."></p>
  </div>
  <div class="book"><div class="switch" style="justify-self:start"><button data-set="stay">Stay</button><button data-set="buy">Buy</button></div>
    <div class="two" data-only="stay"><label class="field">Check-in<input type="date" id="d-from" data-trip="from"></label><label class="field">Check-out<input type="date" id="d-to" data-trip="to"></label></div>
    <label class="field" data-only="stay">Guests<select id="d-guests" data-trip="guests">${guestOptions}</select></label>
    <p class="err" role="alert"></p>
    <div><p class="small">Your message</p><p class="msg"></p></div>
    <a class="btn wa" target="_blank" rel="noopener">Send on WhatsApp</a>
    <p class="small">No phone number is set yet, so WhatsApp will ask you to choose a contact.</p></div></div>`;
  applyMode(dlg); syncTrip(); dlg.showModal(); dlg.scrollTop = 0;
}
document.addEventListener('click', e => {
  const t = e.target;
  if (t === dlg || t.closest('.x')) return dlg.close();
  const s = t.closest('[data-set]');
  if (s) { mode = s.dataset.set; applyMode(); syncTrip(); }
  const o = t.closest('[data-open]');
  if (o) openApt(o.dataset.open);
  const g = t.closest('.shots button');
  if (g) { const r = $('.strip'); r.scrollBy({ left: (g.className === 'n' ? 1 : -1) * r.firstElementChild.offsetWidth, behavior: 'smooth' }); }
});
document.addEventListener('input', e => { const k = e.target.dataset?.trip; if (k) { trip[k] = e.target.value; syncTrip(); } });
dlg.addEventListener('close', () => current = null);

const CREDITS = [['Playa Lagun','dronepicr','CC BY 2.0','by/2.0','Playa_Lagun_beach_Curacao_(36561705961).jpg'],['Playa Lagun beach','dronepicr','CC BY 2.0','by/2.0','Playa_Lagun_Strand_Curacao_(36561712101).jpg'],['Grote Knip','dronepicr','CC BY 2.0','by/2.0','Grote_Knip_Kenepa_Grandi_Curacao_(36561697451).jpg'],['Handelskade','Martin Falbisoner','CC BY-SA 4.0','by-sa/4.0','Queen_Emma_Bridge_and_Handelskade,_Willemstad,_Cura%C3%A7ao_-_February_2020_-_02.jpg'],['Jan Thiel','Dronepicr','CC BY 3.0','by/3.0','Curacao_Jan_Thiel_Strand_(213574295).jpeg'],['Playa Kalki','dronepicr','CC BY 2.0','by/2.0','Playa_Kalki_beach_Westpunt_Curacao_(36304705360).jpg'],['Cas Abao','dronepicr','CC BY 2.0','by/2.0','Playa_Cas_Abao_beach_(35864844114).jpg'],['Queen Emma Bridge','Bjørn Christian Tørrissen','CC BY-SA 3.0','by-sa/3.0','Curacao-Queen-Emma-Bridge.JPG']];
function start(card) {
  $('#homes').innerHTML = APTS.map(card).join('');
  $$('select[data-trip=guests]').forEach(s => s.innerHTML = guestOptions);
  $('.credits').innerHTML = 'Apartment photos are samples from StockSnap (CC0). Island photos, resized and cropped: ' + CREDITS.map(c => `<a href="https://commons.wikimedia.org/wiki/File:${c[4]}" target="_blank" rel="noopener">${c[0]}</a> by ${c[1]} (<a href="https://creativecommons.org/licenses/${c[3]}/" target="_blank" rel="noopener">${c[2]}</a>)`).join(', ') + '.';
  applyMode(); syncTrip();
}
