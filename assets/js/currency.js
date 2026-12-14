// Shared currency helpers. Prices are authored in INR and shown in the viewer's local currency
// (picked from the chosen language and where they connect, or chosen in the language & currency pop-up).
// Display only: UPI still collects INR. Live rates come from /api/rates (cached for 6 h); the table
// below (INR per 1 unit) is the fallback when they can't be fetched.
const INR_PER_UNIT = {
  INR: 1, USD: 88, EUR: 102, GBP: 118, AED: 24, SAR: 23.5, QAR: 24.2, SGD: 68, MYR: 21,
  AUD: 58, CAD: 63, NZD: 51, LKR: 88 / 300, NPR: 0.625, BDT: 0.72, JPY: 0.58,
};
const NAMES = {
  INR: 'Indian rupee', USD: 'US dollar', EUR: 'Euro', GBP: 'British pound', AED: 'UAE dirham', SAR: 'Saudi riyal',
  QAR: 'Qatari riyal', SGD: 'Singapore dollar', MYR: 'Malaysian ringgit', AUD: 'Australian dollar', CAD: 'Canadian dollar',
  NZD: 'New Zealand dollar', LKR: 'Sri Lankan rupee', NPR: 'Nepalese rupee', BDT: 'Bangladeshi taka', JPY: 'Japanese yen',
};
const LOCALES = { USD: 'en-US', INR: 'en-IN', LKR: 'en-LK', GBP: 'en-GB', EUR: 'en-IE', AUD: 'en-AU', CAD: 'en-CA', NZD: 'en-NZ', SGD: 'en-SG' };
const ROUND_TO = { LKR: 10, NPR: 10, BDT: 10, JPY: 10 };
const EURO = ['AT', 'BE', 'CY', 'DE', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PT', 'SI', 'SK'];
const COUNTRY_CURRENCY = Object.assign(Object.fromEntries(EURO.map((c) => [c, 'EUR'])), {
  IN: 'INR', US: 'USD', GB: 'GBP', AE: 'AED', SA: 'SAR', QA: 'QAR', SG: 'SGD', MY: 'MYR', AU: 'AUD',
  CA: 'CAD', NZ: 'NZD', LK: 'LKR', NP: 'NPR', BD: 'BDT', JP: 'JPY',
});
/** Country (ISO 3166-1) for common time zones, used when the server can't tell us where the viewer is. */
export const TIMEZONE_COUNTRY = {
  'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Colombo': 'LK', 'Asia/Kathmandu': 'NP', 'Asia/Katmandu': 'NP', 'Asia/Dhaka': 'BD',
  'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Qatar': 'QA', 'Asia/Kuwait': 'KW', 'Asia/Muscat': 'OM', 'Asia/Bahrain': 'BH', 'Africa/Cairo': 'EG',
  'Asia/Singapore': 'SG', 'Asia/Kuala_Lumpur': 'MY', 'Asia/Tokyo': 'JP', 'Europe/London': 'GB', 'Europe/Dublin': 'IE', 'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE', 'Europe/Madrid': 'ES', 'Europe/Rome': 'IT', 'Europe/Amsterdam': 'NL', 'Europe/Brussels': 'BE', 'Europe/Vienna': 'AT',
  'Europe/Zurich': 'CH', 'Europe/Lisbon': 'PT', 'Europe/Helsinki': 'FI', 'Europe/Athens': 'GR', 'America/Mexico_City': 'MX', 'America/Bogota': 'CO',
  'America/Argentina/Buenos_Aires': 'AR', 'America/Buenos_Aires': 'AR', 'America/Santiago': 'CL', 'America/Lima': 'PE', 'America/Toronto': 'CA',
  'America/Vancouver': 'CA', 'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US',
  'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Perth': 'AU', 'Australia/Brisbane': 'AU', 'Pacific/Auckland': 'NZ',
};
const CURRENCY_KEY = 'ns.currency';
const GEO_KEY = 'ns.geo';
const LANG_KEY = 'ns.lang';
const RATES_KEY = 'ns.rates';
const RATES_FRESH = 6 * 3600 * 1000;
const RATES_MAX_AGE = 7 * 24 * 3600 * 1000;

/** Default currency per language, and the countries where that language is spoken (they keep their own currency). */
const LANG_CURRENCY = { hi: 'INR', kn: 'INR', ta: 'INR', te: 'INR', ml: 'INR', mr: 'INR', bn: 'INR', gu: 'INR', si: 'LKR', ar: 'AED', es: 'EUR', fr: 'EUR', de: 'EUR' };
const LANG_COUNTRIES = {
  ta: ['IN', 'LK', 'SG', 'MY'], bn: ['IN', 'BD'], si: ['LK'], hi: ['IN', 'NP'],
  ar: ['AE', 'SA', 'QA', 'KW', 'OM', 'BH', 'EG', 'JO', 'MA'], es: ['ES', 'MX', 'CO', 'AR', 'CL', 'PE', 'US'],
  fr: ['FR', 'BE', 'LU', 'CA', 'CH', 'MA'], de: ['DE', 'AT', 'CH', 'LU', 'BE'],
};

export const CURRENCIES = Object.keys(INR_PER_UNIT).map((code) => ({ code, name: NAMES[code], symbol: currencySymbol(code) }));

function currencySymbol(code) {
  try {
    const part = new Intl.NumberFormat(LOCALES[code] || 'en-US', { style: 'currency', currency: code }).formatToParts(0).find((p) => p.type === 'currency');
    return part ? part.value : code;
  } catch { return code; }
}

/** Where the viewer is connecting from: { country, region } from the server (cached by locale.js), else time zone / browser region. */
export function viewerCountry() {
  try {
    const geo = JSON.parse(localStorage.getItem(GEO_KEY) || 'null');
    if (geo && geo.country) return { country: geo.country, region: geo.region || '', regionName: geo.regionName || '', source: 'network' };
  } catch { /* ignore */ }
  try {
    const zone = TIMEZONE_COUNTRY[Intl.DateTimeFormat().resolvedOptions().timeZone];
    if (zone) return { country: zone, region: '', regionName: '', source: 'timezone' };
    for (const lang of navigator.languages || [navigator.language]) {
      const region = String(lang || '').split('-')[1]?.toUpperCase();
      if (region && region.length === 2) return { country: region, region: '', regionName: '', source: 'browser' };
    }
  } catch { /* ignore */ }
  return { country: '', region: '', regionName: '', source: 'none' };
}

/** The currency for the viewer's location, ignoring language and any manual choice. */
export function locationCurrency() {
  return COUNTRY_CURRENCY[viewerCountry().country] || 'USD';
}

function currentLanguage() {
  try { return localStorage.getItem(LANG_KEY) || 'en'; } catch { return 'en'; }
}

/** The automatic currency for a language: the local one where that language is spoken, else the language's default. */
export function detectedCurrency(lang = currentLanguage()) {
  const local = locationCurrency();
  const fallback = LANG_CURRENCY[lang];
  if (!fallback) return local;                                     // English: follow the location
  const country = viewerCountry().country;
  if ((LANG_COUNTRIES[lang] || ['IN']).includes(country) && COUNTRY_CURRENCY[country]) return local;
  return fallback;
}

/** Currency is no longer picked by hand: it always follows the language and location. */
export function chosenCurrency() {
  return '';
}

export function viewerCurrency() {
  return detectedCurrency();
}

/** Kept for older callers: clears any old manual pick and tells the page to redraw. */
export function setCurrency() {
  try { localStorage.removeItem(CURRENCY_KEY); } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent('ns:currency', { detail: { currency: viewerCurrency() } }));
}
try { localStorage.removeItem(CURRENCY_KEY); } catch { /* ignore */ }

/* ------------------------------------------------------------------ live exchange rates */
function cachedRates() {
  try {
    const saved = JSON.parse(localStorage.getItem(RATES_KEY) || 'null');
    if (saved && saved.rates && Date.now() - saved.at < RATES_MAX_AGE) return saved;
  } catch { /* ignore */ }
  return null;
}
let live = cachedRates();

/** Rupees per 1 unit of `code`, from today's rates when we have them. */
export function inrPerUnit(code) {
  const perInr = live && live.rates[code];
  return perInr > 0 ? 1 / perInr : INR_PER_UNIT[code];
}

/** When the rates were last published, or null while using the built-in fallback table. */
export function ratesUpdated() {
  return live && live.updated ? new Date(live.updated * 1000) : null;
}

function fetchRates(url) {
  return fetch(url, { credentials: 'omit' }).then((r) => (r.ok ? r.json() : Promise.reject(new Error('rates ' + r.status))));
}

let refreshing = null;
/** Fetch today's rates (at most every 6 h) and redraw prices when they arrive. */
export function refreshRates() {
  if (live && Date.now() - live.at < RATES_FRESH) return Promise.resolve(live);
  if (refreshing) return refreshing;
  // Pages with a CSP may only call our own /api; the others may also go straight to the rates source.
  const direct = !document.querySelector('meta[http-equiv="Content-Security-Policy"]');
  refreshing = fetchRates('/api/rates')
    .catch((e) => (direct ? fetchRates('https://open.er-api.com/v6/latest/INR').then((d) => ({ rates: d.rates, updated: d.time_last_update_unix })) : Promise.reject(e)))
    .then((d) => {
      const rates = {};
      Object.keys(INR_PER_UNIT).forEach((c) => { if (d.rates && d.rates[c] > 0) rates[c] = d.rates[c]; });
      if (!rates.USD) throw new Error('rates missing');
      live = { at: Date.now(), updated: d.updated || 0, rates };
      try { localStorage.setItem(RATES_KEY, JSON.stringify(live)); } catch { /* ignore */ }
      window.dispatchEvent(new CustomEvent('ns:currency', { detail: { currency: viewerCurrency(), rates: true } }));
      return live;
    })
    .catch(() => live)
    .finally(() => { refreshing = null; });
  return refreshing;
}
if (typeof document !== 'undefined' && typeof fetch === 'function') refreshRates();

/** Convert an INR amount (rupees) to a rounded amount in `currency`. */
export function fromInr(inr, currency = viewerCurrency()) {
  if (!INR_PER_UNIT[currency]) currency = 'USD';
  const step = ROUND_TO[currency] || 1;
  return Math.round(inr / inrPerUnit(currency) / step) * step;
}

export function formatMoney(amount, currency = viewerCurrency()) {
  return new Intl.NumberFormat(LOCALES[currency] || 'en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
}

/** Format an INR amount (rupees) in the viewer's currency. */
export function priceFromInr(inr, currency = viewerCurrency()) {
  return formatMoney(fromInr(inr, currency), currency);
}

/** Rewrite "₹19,989"-style amounts inside free text, e.g. plan descriptions. */
export function localizeText(text, currency = viewerCurrency()) {
  if (currency === 'INR') return text;
  return String(text).replace(/₹\s?([\d,]+(?:\.\d+)?)/g, (_, n) => priceFromInr(parseFloat(n.replace(/,/g, '')), currency));
}

const SCALE = { k: 1e3, K: 1e3, L: 1e5, lakh: 1e5, lakhs: 1e5, Cr: 1e7, cr: 1e7, crore: 1e7, crores: 1e7 };
const RUPEE_AMOUNT = /(\(\s*)?₹\s?(\d[\d,]*(?:\.\d+)?)(?:\s?(k|K|L|Cr|cr|lakhs?|crores?)(?![A-Za-z]))?(\s*\))?/g;

/** An INR amount in `currency`, keeping paise-level precision for small amounts and compact form for big ones. */
export function formatConverted(inr, currency = viewerCurrency(), compact = false) {
  const amount = inr / inrPerUnit(currency);
  const abs = Math.abs(amount);
  const short = compact && abs >= 1000;
  const cents = abs < 100 && !short ? 2 : 0;
  const opts = { style: 'currency', currency, maximumFractionDigits: cents, minimumFractionDigits: cents };
  if (short) Object.assign(opts, { notation: 'compact', maximumFractionDigits: 1, minimumFractionDigits: 0 });
  return new Intl.NumberFormat(LOCALES[currency] || 'en-US', opts).format(amount);
}

/** Show every ₹ amount in `text` in the viewer's currency: "₹500" → "€4.95". With `keepInr` the rupee figure stays
 *  in brackets ("€4.95 (₹500)"); amounts already bracketed after a converted figure are left alone, so running it twice changes nothing. */
export function convertText(text, currency = viewerCurrency(), keepInr = false) {
  if (currency === 'INR' || !INR_PER_UNIT[currency]) return text;
  return String(text).replace(RUPEE_AMOUNT, (match, open, num, unit, close, offset, whole) => {
    if (open && close && /\d[^\s(]*\s*$/.test(whole.slice(0, offset))) return match;   // "€4.95 (₹500)": done already
    const inr = parseFloat(num.replace(/,/g, '')) * (SCALE[unit] || 1);
    if (!isFinite(inr)) return match;
    const rupees = match.slice(open ? open.length : 0, match.length - (close ? close.length : 0));
    return (open || '') + formatConverted(inr, currency, !!unit) + (keepInr ? ' (' + rupees + ')' : '') + (close || '');
  });
}

/** Fixed rate used for what UPI actually collects (not the live display rate). */
export const USD_TO_INR = INR_PER_UNIT.USD;
