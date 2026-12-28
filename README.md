# My place in Curaçao

A personal website for apartments to stay in per night or to buy, in English and Dutch.
Plain HTML, CSS and JavaScript. There is no build step: upload the folder to any web host.

| To change | Edit |
|---|---|
| Your name, photo, story, phone, email, WhatsApp, social links | `data/site.js` |
| Apartments: rent or sale, prices, guests, location, photos, amenities | `data/apartments.js` |
| English page texts | `index.html` |
| Dutch texts, buttons, questions and answers, island page | `data/texts.js` |
| Colours and type | top of `css/style.css` |

Anything left as `null` shows as "to be added" on the website.

**Rent, sale or both:** set `stay` and `buy` to `true` or `false` for each apartment. While they are `null`, the apartment shows under both.

**Prices:** `nightPrice` is per night, `price` is the sale price. The currency is set in `data/site.js`.

**Add an apartment:** copy a block in `data/apartments.js` and give it a new `id`. The list, search, forms and counts update themselves.

**Add photos:** put them in `images/` and list them under `photos`, for example
`photos: [{ src: 'images/apt-01-living.jpg', alt: { en: 'Living room', nl: 'Woonkamer' } }]`.
About 1600 px wide is enough. Leave out `sample: true` for real photos.

**Bookings:** the site does not check availability or take payments. Guests send you their dates and you confirm.

**Before going live**
1. Fill in `host`, `whatsapp`, `phone` and `email` in `data/site.js`.
2. Set `formEndpoint` to a form service address. Until then the contact form does not send anything.
3. Fill in the apartments and replace the sample photos.
4. Read the answers about paying, cancelling and reserving in `data/texts.js` and make sure they match how you work. Have the buying answers checked by a local notary or adviser.

**View locally:** `python -m http.server 4600`, then open http://localhost:4600.

The Curaçao photos need credit under their licences. Keep the Photo credits page while you use them.
The `examples` folder holds the three first design ideas and is not part of the website.
