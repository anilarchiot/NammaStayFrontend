const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

const root = path.resolve(__dirname, '..');
const output = path.join(__dirname, 'www');
const allowedRootFile = /\.(?:html|js|css|png|jpe?g|webp|svg|ico|json|txt|woff2?)$/i;

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
  if (entry.isFile() && allowedRootFile.test(entry.name)
      && !['package.json', 'package-lock.json'].includes(entry.name)) {
    fs.copyFileSync(path.join(root, entry.name), path.join(output, entry.name));
  }
}

copyDirectory(path.join(root, 'assets'), path.join(output, 'assets'));

const prototypeFiles = ['mobile-design.html', 'mobile-design.css', 'mobile-design.js', 'mobile-design-data.js'];
const prototypeOut = path.join(output, 'docs');
fs.mkdirSync(prototypeOut, { recursive: true });
for (const file of prototypeFiles) {
  const srcPath = path.join(root, 'docs', file);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, path.join(prototypeOut, file));
  }
}

// Native app shell: the docs/mobile-design prototype (Owner & staff) rendered full screen.
// It is the launch screen on every platform, so Android and iOS share one design.
const shellOut = path.join(output, 'assets', 'mobile');
fs.mkdirSync(shellOut, { recursive: true });
for (const [from, to] of [
  [path.join(root, 'docs', 'mobile-design.css'), 'mobile-design.css'],
  [path.join(__dirname, 'shell', 'app-shell.css'), 'app-shell.css'],
  [path.join(__dirname, 'shell', 'native.js'), 'native.js']
]) {
  if (fs.existsSync(from)) {
    fs.copyFileSync(from, path.join(shellOut, to));
  }
}
esbuild.buildSync({
  entryPoints: [path.join(__dirname, 'shell', 'local-notifications.js')],
  outfile: path.join(shellOut, 'local-notifications.js'),
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2020',
});
// The Play Store launcher icon, shown on the welcome screen.
const launcher = path.join(__dirname, 'android', 'app', 'src', 'main', 'res', 'mipmap-xxxhdpi', 'ic_launcher.png');
if (fs.existsSync(launcher)) fs.copyFileSync(launcher, path.join(shellOut, 'app-icon.png'));
// Icons and layout helpers only: everything before the prototype's sample data (APPS). No sample data ships in the app.
const designDataFile = path.join(root, 'docs', 'mobile-design-data.js');
if (fs.existsSync(designDataFile)) {
  const design = fs.readFileSync(designDataFile, 'utf8');
  fs.writeFileSync(path.join(shellOut, 'ui.js'), design.slice(0, design.indexOf('const APPS')));
}
fs.copyFileSync(path.join(__dirname, 'shell', 'app.html'), path.join(output, 'app.html'));
fs.copyFileSync(path.join(__dirname, 'shell', 'app.html'), path.join(output, 'index.html'));

// Guest marketplace (find/stays/book): guests who open the app land here. Skip the homepage screenshot gallery,
// the internal review tool and deploy files to keep the APK small.
const mkSkip = new Set(['screens', 'search-admin.html', 'search-admin.js', 'wrangler.jsonc', 'wrangler.live.jsonc', '_headers', 'README.md']);
const mkOut = path.join(output, 'marketplace');
fs.mkdirSync(mkOut, { recursive: true });
for (const entry of fs.readdirSync(path.join(root, 'marketplace'), { withFileTypes: true })) {
  if (mkSkip.has(entry.name)) continue;
  const from = path.join(root, 'marketplace', entry.name);
  if (entry.isDirectory()) copyDirectory(from, path.join(mkOut, entry.name));
  else fs.copyFileSync(from, path.join(mkOut, entry.name));
}

function copyDirectory(source, destination) {
  fs.mkdirSync(destination, { recursive: true });
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const sourcePath = path.join(source, entry.name);
    const destinationPath = path.join(destination, entry.name);
    if (entry.isDirectory()) copyDirectory(sourcePath, destinationPath);
    else if (entry.isFile()) fs.copyFileSync(sourcePath, destinationPath);
  }
}

const pages = fs.readdirSync(output).filter((name) => name.endsWith('.html'));
if (!pages.includes('index.html') || !pages.includes('login.html')) {
  throw new Error('Mobile web output is missing the homepage or sign-in page.');
}
console.log(`Prepared mobile web app (${pages.length} pages, assets copied).`);
