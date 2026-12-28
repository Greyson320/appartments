// ─────────────────────────────────────────────────────────────
// COMPANY DETAILS: edit this file to go live.
// Leave a value as null and the website shows a marked placeholder.
// ─────────────────────────────────────────────────────────────
export const site = {
  // Placeholder brand name. Also change it in the <title> of index.html.
  name: 'Curaçao Apartments',
  tagline: { en: 'Homes in the Caribbean', nl: 'Wonen in de Cariben' },

  phone: null,      // e.g. '+599 9 000 0000'
  email: null,      // e.g. 'info@yourdomain.com'
  whatsapp: null,   // digits only, with country code, e.g. '59990000000'
  office: null,     // e.g. 'Street 1, Willemstad, Curaçao'

  social: { instagram: null, facebook: null, linkedin: null }, // full https:// links

  // Address that receives the contact form as JSON (Formspree, Make, your own server...).
  // While null, the form checks everything and prepares the message, but cannot deliver it.
  formEndpoint: null,

  currency: 'USD',

  // Price steps in the search. Add steps such as 200000, 300000 once you know your prices.
  // While empty, the search says that prices are still to be added.
  priceSteps: [],
};
