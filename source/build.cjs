// SPDX-License-Identifier: GPL-3.0-only
const fs = require('node:fs');
const path = require('node:path');
const out = path.join(__dirname, 'extension');
const assets = [
  '16.png', '32.png', '48.png', '128.png', 'manifest.json',
  'popup.html', 'settings.html', 'settings.js', 'speed.js',
  'style.css', 'support.html', 'support-en.html', 'support.js'
];
fs.mkdirSync(out, { recursive: true });
for (const file of assets) {
  fs.copyFileSync(path.join(__dirname, file), path.join(out, file));
}
for (const lang of ['ko', 'en']) {
  const locale = path.join(out, '_locales', lang);
  fs.mkdirSync(locale, { recursive: true });
  fs.copyFileSync(path.join(__dirname, lang + '.json'), path.join(locale, 'messages.json'));
}
fs.copyFileSync(path.join(__dirname, 'LICENSE'), path.join(out, 'LICENSE'));
