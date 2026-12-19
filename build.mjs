// Builds the static site: src/pages/*.html are wrapped in src/layout.html and written to the project root.
// Each page starts with a JSON comment: <!-- {"title": "...", "desc": "...", "nav": "services"} -->
// Run: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

// Full address of the live site: link previews (WhatsApp, Facebook) need it. Change it when the domain changes.
const site = 'https://zamrizahir88.github.io/OSP/';

const root = path.dirname(fileURLToPath(import.meta.url));
const layout = fs.readFileSync(path.join(root, 'src/layout.html'), 'utf8');
// Adds a short fingerprint to our own CSS and JS addresses, so browsers fetch them again after every change.
const stamp = (html) => html.replace(/(?:src|href)="(assets\/(?:css|js)\/[^"?]+)"/g, (tag, file) => {
  const text = fs.readFileSync(path.join(root, file), 'utf8').replaceAll('\r\n', '\n');
  return tag.replace(file, `${file}?v=${createHash('sha1').update(text).digest('hex').slice(0, 8)}`);
});
const pagesDir = path.join(root, 'src/pages');
const cta = fs.readFileSync(path.join(root, 'src/cta.html'), 'utf8');

for (const file of fs.readdirSync(pagesDir).filter((f) => f.endsWith('.html'))) {
  const raw = fs.readFileSync(path.join(pagesDir, file), 'utf8');
  const match = raw.match(/^<!--\s*(\{[\s\S]*?\})\s*-->/);
  if (!match) throw new Error(`${file}: missing the JSON header comment`);
  const meta = JSON.parse(match[1]);
  const body = raw.slice(match[0].length).trim();

  let html = layout
    .replaceAll('{{title}}', meta.title)
    .replaceAll('{{desc}}', meta.desc)
    .replaceAll('{{site}}', site)
    .replaceAll('{{file}}', file === 'index.html' ? '' : file)
    .replace('{{content}}', body);

  // inner pages close with the booking card; "cta": false leaves it out
  html = html.replace('{{cta}}', meta.cta === false ? '' : cta);

  // breadcrumb above the first heading of inner pages
  if (file !== 'index.html') {
    const name = meta.title.split(' | ')[0];
    html = html.replace('<h1 data-rise>', `<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><span>${name}</span></nav>\n  <h1 data-rise>`);
  }

  if (meta.nav) html = html.replaceAll(`data-nav="${meta.nav}"`, `data-nav="${meta.nav}" aria-current="page"`);

  fs.writeFileSync(path.join(root, file), stamp(html));
  console.log('built', file);
}
