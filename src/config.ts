// The switches you'll actually change live here.

// LAUNCH SWITCH. While this is false, search engines are asked not to index the site.
const launched = true;

export const site = {
  name: 'Go Into Cybersecurity',
  url: 'https://gointocybersecurity.com',
  launched,
  // Shown as the editor on written pages and the About page. Use real people only.
  author: 'Jill Caren',
  // Clicky visitor stats (clicky.com). Goes on every page through Base.astro.
  clickyId: '101516451',
} as const;

// ESYOH school listings. Until the site is approved, leave `live` false and the IDs blank.
// The made-up sample listing appears only in a private preview build (PUBLIC_PREVIEW=true).
export const esyoh = {
  live: false,
  showSample: import.meta.env.PUBLIC_PREVIEW === 'true',
  pixelId: '',
  widgetId: '',
  // The first real widget, a test at Jill's request (December 17, 2026): programs by degree, on /training/ only.
  domain: 'gointocybersecurity.com',
  programsWidget: '857503',
};
