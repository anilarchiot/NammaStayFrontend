// Renders launcher and store icons from the shared NammaStay brand logo.
// Run from /mobile: node make-icons.cjs
const fs = require('fs');
const path = require('path');
const sharp = require('../node_modules/sharp');

const res = path.join(__dirname, 'android', 'app', 'src', 'main', 'res');
const logo = path.join(__dirname, '..', 'assets', 'img', 'logo.png');
function icon(kind, size) {
  let image = sharp(logo).resize(size, size).png();
  if (kind !== 'square') {
    const shape = kind === 'round'
      ? `<circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="white"/>`
      : `<rect width="${size}" height="${size}" rx="${size * 0.22}" fill="white"/>`;
    const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">${shape}</svg>`);
    image = image.composite([{ input: mask, blend: 'dest-in' }]);
  }
  return image.png();
}
const out = (kind, size, file) => icon(kind, size).toFile(file);

(async () => {
  const sizes = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
  for (const [d, s] of Object.entries(sizes)) {
    const dir = path.join(res, `mipmap-${d}`);
    await out('rounded', s, path.join(dir, 'ic_launcher.png'));
    await out('round', s, path.join(dir, 'ic_launcher_round.png'));
    // The brand logo background is baked into the foreground for adaptive icons.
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
