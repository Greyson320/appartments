# Curaçao Apartments website

Plain HTML, CSS and JavaScript. There is no build step: upload the folder to any web host.

| To change | Edit |
|---|---|
| Apartments: price, location, status, photos, amenities | `data/apartments.js` |
| Company name, phone, email, WhatsApp, social links, price steps | `data/site.js` |
| English page texts | `index.html` |
| Dutch texts, buttons, FAQ, Discover page | `data/texts.js` |
| Colours and type | top of `css/style.css` |

Anything left as `null` shows as "to be added" on the website.

**Add an apartment:** copy a block in `data/apartments.js` and give it a new `id`. The grid, search, forms and most counts update themselves.

**Add photos:** put them in `images/` and list them under `photos`, for example
`photos: [{ src: 'images/apt-01-living.jpg', alt: { en: 'Living room', nl: 'Woonkamer' } }]`.
About 1600 px wide is enough. Leave out `sample: true` for real photos.

**Before going live**
1. Set `whatsapp`, `phone` and `email` in `data/site.js`.
2. Set `formEndpoint` to a form service address. Until then the contact form does not send anything.
3. Replace the sample photos.
4. Have the FAQ checked by a local notary or adviser.

**View locally:** `python -m http.server 4600`, then open http://localhost:4600.

The Curaçao photos need credit under their licences. Keep the Photo credits page while you use them.
