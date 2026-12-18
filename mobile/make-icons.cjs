// Renders the NammaStay launcher + Play Store icons: cream home with a green tree on the NammaStay navy gradient.
// Run from /mobile: node make-icons.cjs
// Glyph is auto-fitted: <= 61.8% of the tile (golden ratio) and inside Android's 66% circular safe zone.
const fs = require('fs');
const path = require('path');
const sharp = require('../node_modules/sharp');

const res = path.join(__dirname, 'android', 'app', 'src', 'main', 'res');

const glyph = `<circle cx="74" cy="38" r="17" fill="#2FBF88"/><circle cx="63.46" cy="43.1" r="10.54" fill="#2FBF88"/><circle cx="84.54" cy="43.1" r="10.54" fill="#2FBF88"/><circle cx="69.24" cy="32.9" r="4.42" fill="#4BE0A6" opacity="0.65"/><rect x="71.25" y="46" width="5.5" height="42" rx="2.75" fill="#2FBF88"/><ellipse cx="52" cy="90" rx="46" ry="4" fill="#2FBF88" opacity="0.9"/><g stroke="#101C48" stroke-width="5" stroke-linejoin="round" fill="#101C48"><g fill="#101C48" stroke="#101C48" stroke-width="3" stroke-linejoin="round"><rect x="14" y="57.1" width="50" height="30.9"/><polygon points="11,57.6 39,38 67,57.6"/></g></g><g fill="#FBF3DE" stroke="#FBF3DE" stroke-width="3" stroke-linejoin="round"><rect x="14" y="57.1" width="50" height="30.9"/><polygon points="11,57.6 39,38 67,57.6"/></g><path d="M34.5 88V73.4A4.5 4.5 0 0 1 43.5 73.4V88Z" fill="#0A1230"/><rect x="21" y="65.1" width="7.5" height="7.5" rx="1.875" fill="#0A1230"/><rect x="49.5" y="65.1" width="7.5" height="7.5" rx="1.875" fill="#0A1230"/>`;
const fit = { k: 6.00429, tx: 199.777, ty: 166.753 };

const defs = `<defs>
  <linearGradient id="navy" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1A2960"/><stop offset="1" stop-color="#0A1230"/></linearGradient>
  <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.4" flood-color="#000" flood-opacity="0.28"/></filter>
</defs>`;

function svg(kind, size) {
  const clip = kind === 'rounded' ? '<clipPath id="r"><rect width="1024" height="1024" rx="225"/></clipPath>' : kind === 'round' ? '<clipPath id="r"><circle cx="512" cy="512" r="512"/></clipPath>' : '';
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">${defs}${clip}<g ${clip ? 'clip-path="url(#r)"' : ''}><rect width="1024" height="1024" fill="url(#navy)"/><g transform="translate(${fit.tx} ${fit.ty}) scale(${fit.k})" filter="url(#sh)">${glyph}</g></g></svg>`);
}

const out = (kind, size, file) => sharp(svg(kind, size)).png().toFile(file);

(async () => {
  const sizes = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
  for (const [d, s] of Object.entries(sizes)) {
    const dir = path.join(res, `mipmap-${d}`);
    await out('rounded', s, path.join(dir, 'ic_launcher.png'));
    await out('round', s, path.join(dir, 'ic_launcher_round.png'));
    // Gradient is baked into the foreground layer so adaptive icons keep it.
    await out('square', Math.round((s * 108) / 48), path.join(dir, 'ic_launcher_foreground.png'));
  }
  await out('rounded', 1024, path.join(__dirname, 'icon-1024.png'));
  await out('square', 512, path.join(__dirname, 'play-store-icon-512.png'));
  fs.writeFileSync(
    path.join(res, 'values', 'ic_launcher_background.xml'),
    '<?xml version="1.0" encoding="utf-8"?><resources><color name="ic_launcher_background">#0A1230</color></resources>'
  );
  console.log('icons done');
})();
