// ─────────────────────────────────────────────────────────────
// ABOUT YOU: edit this file to go live.
// Leave a value as null and the website shows a marked placeholder.
// ─────────────────────────────────────────────────────────────
export const site = {
  host: {
    name: null,     // the name guests see, e.g. 'Anna'
    photo: null,    // e.g. 'images/me.jpg' (square works best)
    about: null,    // { en: 'A few lines about you', nl: 'Een paar regels over jou' }
  },

  phone: null,      // e.g. '+599 9 000 0000'
  email: null,      // e.g. 'hello@yourdomain.com'
  whatsapp: null,   // digits only, with country code, e.g. '59990000000'

  social: { instagram: null, facebook: null }, // full https:// links

  // Address that receives the contact form as JSON (Formspree, Make, your own server...).
  // While null, the form checks everything and prepares the message, but cannot deliver it.
  formEndpoint: null,

  currency: 'USD',

  // Sale price steps in the search, for example [200000, 300000, 400000].
  // While empty, the search says that prices are still to be added.
  priceSteps: [],
};
