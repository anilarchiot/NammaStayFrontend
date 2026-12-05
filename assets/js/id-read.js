// Reads ID documents (photo or PDF) in the browser and pulls out the details. Loaded only when a file is chosen.
// ---- Read an ID photo (in the browser, nothing leaves the device) and pull out the details
let ocrWorker = null;
async function ocrImage(file) {
  const { createWorker } = await import('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.esm.min.js');
  ocrWorker = ocrWorker || await createWorker('eng');
  const { data } = await ocrWorker.recognize(file);
  return data.text || '';
}
// PDFs: use the embedded text when there is any, otherwise render each page and read it like a photo
export async function readDocument(file) {
  if (file.type !== 'application/pdf') return ocrImage(file);
  const base = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';
  const pdfjs = await import(base + 'pdf.min.mjs');
  const src = await (await fetch(base + 'pdf.worker.min.mjs')).text();
  pdfjs.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  let out = '';
  for (let i = 1; i <= Math.min(pdf.numPages, 3); i++) {
    const page = await pdf.getPage(i);
    const tc = await page.getTextContent();
    let text = ''; let lastY = null;
    for (const it of tc.items) { if (lastY !== null && Math.abs(it.transform[5] - lastY) > 2) text += '\n'; else if (text) text += ' '; text += it.str; lastY = it.transform[5]; }
    if (text.replace(/\s/g, '').length < 30) {
      const vp = page.getViewport({ scale: 2 });
      const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      text = await ocrImage(await new Promise((r) => c.toBlob(r, 'image/png')));
    }
    out += text + '\n';
  }
  return out;
}
const INDIAN_STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Puducherry', 'Chandigarh'];
const NAME_STOP = /government|india|republic|income|tax|department|permanent|account|number|card|licen[cs]e|transport|election|commission|identity|authority|unique|signature|father|mother|husband|date|birth|dob|male|female|address|valid|issued|passport|nationality|surname|given/i;
const cleanName = (s) => (s || '').replace(/[^A-Za-z .'-]/g, ' ').replace(/\s+/g, ' ').trim();
const looksName = (s) => { const t = cleanName(s); return t.length >= 3 && t.split(' ').length <= 5 && !NAME_STOP.test(t) && t.replace(/[^A-Za-z]/g, '').length >= 3; };
const toIso = (d, m, y) => {
  y = +y; if (y < 100) y += y > 30 ? 1900 : 2000;
  if (+m < 1 || +m > 12 || +d < 1 || +d > 31 || y < 1900 || y > new Date().getFullYear()) return '';
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
};
export function parseIdText(raw) {
  const text = String(raw || '').replace(/\r/g, '');
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const flat = text.replace(/\s+/g, ' ');
  const out = {};
  let m;
  // document type + number
  if ((m = flat.match(/\b([2-9]\d{3})\s(\d{4})\s(\d{4})\b/))) { out.id_type = 'aadhaar'; out.id_number = `${m[1]} ${m[2]} ${m[3]}`; }
  else if ((m = flat.match(/\b[A-Z]{5}\d{4}[A-Z]\b/))) { out.id_type = 'pan'; out.id_number = m[0]; }
  else if ((m = flat.match(/\b[A-Z]{2}[- ]?\d{2}[- ]?(?:19|20)?\d{2}[- ]?\d{7}\b/)) && /driv|licen|transport/i.test(flat)) { out.id_type = 'driving_licence'; out.id_number = m[0].replace(/\s+/g, ' '); }
  else if ((m = flat.match(/\b[A-Z]{3}\d{7}\b/)) && /election|voter|epic/i.test(flat)) { out.id_type = 'voter_id'; out.id_number = m[0]; }
  else if ((m = flat.match(/\b[A-Z]\d{7}\b/)) && /passport/i.test(flat)) { out.id_type = 'passport'; out.id_number = m[0]; }
  // passport MRZ: P<CCCSURNAME<<GIVEN<NAMES<<<
  const mrz = lines.map((l) => l.replace(/\s/g, '')).find((l) => /^P[<A-Z]?[A-Z<]{3}[A-Z]+<<[A-Z<]+/.test(l));
  if (mrz) {
    const [sur, giv] = mrz.slice(5).split('<<');
    out.full_name = cleanName(`${(giv || '').replace(/</g, ' ')} ${sur.replace(/</g, ' ')}`);
    out.id_type = out.id_type || 'passport';
    const l2 = lines.map((l) => l.replace(/\s/g, '')).find((l) => /^[A-Z0-9<]{9}\d[A-Z<]{3}\d{6}\d[MF<]/.test(l));
    if (l2) {
      out.id_number = out.id_number || l2.slice(0, 9).replace(/</g, '');
      const b = l2.slice(13, 19); out.dob = toIso(b.slice(4, 6), b.slice(2, 4), b.slice(0, 2));
      out.gender = { M: 'male', F: 'female' }[l2[20]] || '';
    }
  }
  // date of birth
  if (!out.dob) {
    const dobLine = flat.match(/(?:DOB|D\.O\.B|Date of Birth|Birth)\s*[:\-]?\s*(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/i)
      || flat.match(/\b(\d{2})[\/\-](\d{2})[\/\-]((?:19|20)\d{2})\b/);
    if (dobLine) out.dob = toIso(dobLine[1], dobLine[2], dobLine[3]);
  }
  if ((m = flat.match(/\b(male|female|transgender)\b/i))) out.gender = out.gender || m[1].toLowerCase();
  // passport printed page: Surname / Given names / dates with month names
  const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  if (!out.dob && (m = flat.match(/\b(\d{1,2})\s?([A-Za-z]{3})[A-Za-z]*[ \/-]+(\d{4})\b/)) && MONTHS[m[2].toLowerCase()]) out.dob = toIso(m[1], MONTHS[m[2].toLowerCase()], m[3]);
  if (!out.full_name && /passport/i.test(flat)) {
    const after = (re) => { const i = lines.findIndex((l) => re.test(l)); if (i < 0) return ''; const same = lines[i].replace(/^.*?[:\/]\s*/, ''); const v = looksName(same) && !re.test(same) ? same : lines[i + 1]; return looksName(v) ? cleanName(v) : ''; };
    const sur = after(/surname/i), giv = after(/given\s*name/i);
    if (sur || giv) out.full_name = cleanName(`${giv} ${sur}`);
  }
  // address / pincode / contact details
  if ((m = flat.match(/\b[1-9]\d{2}\s?\d{3}\b(?!\s?\d)/)) && /address|pin|S\/O|D\/O|W\/O|C\/O/i.test(flat)) out.pincode = m[0].replace(/\s/g, '');
  const ai = lines.findIndex((l) => /^address\s*[:\-]?/i.test(l));
  if (ai >= 0) {
    const block = [lines[ai].replace(/^address\s*[:\-]?\s*/i, ''), ...lines.slice(ai + 1, ai + 5)].filter((l) => l && !/^\d{4}\s?\d{4}\s?\d{4}$/.test(l)).join(', ');
    out.address = block.replace(/\s+/g, ' ').replace(/,\s*,/g, ',').trim().slice(0, 300);
    const parts = out.address.replace(/\b\d{6}\b/, '').split(',').map((s) => s.trim()).filter(Boolean);
    const cand = parts.length > 1 ? parts[parts.length - 2] : '';
    if (cand && /^[A-Za-z .-]{3,40}$/.test(cand) && !/^(dist|district|state)/i.test(cand)) out.city = cand;
  }
  if ((m = flat.match(/[\w.+-]+@[\w-]+\.[\w.-]+/))) out.email = m[0].toLowerCase();
  if ((m = flat.match(/(?:\+91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/)) && out.id_type !== 'aadhaar' || (m && /mobile|phone|ph\b|tel/i.test(flat))) out.phone = m[0].trim();
  // name
  if (!out.full_name) {
    let i = lines.findIndex((l) => /^(name|full name|नाम)\s*[:\-]/i.test(l));
    if (i >= 0) {
      const same = lines[i].replace(/^[^:\-]*[:\-]\s*/, '');
      out.full_name = looksName(same) ? cleanName(same) : (looksName(lines[i + 1]) ? cleanName(lines[i + 1]) : '');
    }
    if (!out.full_name) {                      // Aadhaar: name sits just above the DOB line
      i = lines.findIndex((l) => /(dob|d\.o\.b|date of birth|year of birth|birth)/i.test(l));
      for (let k = i - 1; i > 0 && k >= Math.max(0, i - 3); k--) if (looksName(lines[k])) { out.full_name = cleanName(lines[k]); break; }
    }
    if (!out.full_name && out.id_type === 'pan') {
      i = lines.findIndex((l) => /income tax|permanent account/i.test(l));
      for (let k = i + 1; i >= 0 && k < lines.length && k < i + 5; k++) if (looksName(lines[k]) && /^[A-Z .]+$/.test(lines[k].trim())) { out.full_name = cleanName(lines[k]); break; }
    }
  }
  if (out.full_name) out.full_name = out.full_name.replace(/\b([A-Za-z])([A-Za-z]*)/g, (_, a, b) => a.toUpperCase() + b.toLowerCase());
  if (out.id_type && out.id_type !== 'passport') out.nationality = 'India';
  if (out.id_type === 'passport' && /\bIND(IAN)?\b/.test(flat)) out.nationality = 'India';
  if (!out.pincode && out.address && (m = out.address.match(/\b[1-9]\d{5}\b/))) out.pincode = m[0];
  if (out.address) {
    const st = INDIAN_STATES.find((s) => new RegExp(`\\b${s}\\b`, 'i').test(out.address));
    if (st) out.state = st;
    if (out.city && out.state && out.city.toLowerCase() === out.state.toLowerCase()) delete out.city;
  }
  return out;
}
export function applyIdDetails(scope, d) {
  const filled = [];
  const set = (name, val, { overwrite = false } = {}) => {
    const el = scope.querySelector(`[name="${name}"]`);
    if (!el || !val) return;
    if (el.tagName === 'SELECT') {
      const opt = [...el.options].find((o) => o.value.toLowerCase() === String(val).toLowerCase());
      if (!opt || (el.value && !overwrite && name !== 'id_type')) return;
      el.value = opt.value;
    } else {
      if (el.value.trim() && !overwrite) return;
      el.value = val;
    }
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
    filled.push(name);
  };
  set('id_type', d.id_type, { overwrite: true }); set('id_number', d.id_number); set('full_name', d.full_name);
  set('dob', d.dob); set('gender', d.gender); set('nationality', d.nationality);
  set('address', d.address); set('city', d.city); set('state', d.state); set('pincode', d.pincode); set('phone', d.phone); set('email', d.email);
  return filled;
}
