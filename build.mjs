// Renders cv.yml into dist/index.html (the site) and dist/<cv.pdf> (the same page printed by Chromium).
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse } from 'yaml';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Inline markdown: **bold**, *italic*, [text](url). Everything else is escaped.
export const md = (s) =>
  esc(s)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');

const list = (items) => `<ul>${items.map((i) => `<li>${md(i)}</li>`).join('')}</ul>`;

const job = (j) => `
  <div class="job">
    <h3>${md(j.heading)}${j.dates ? ` <span class="dates">| ${esc(j.dates)}</span>` : ''}</h3>
    ${j.meta ? `<p class="meta">${md(j.meta)}</p>` : ''}
    ${list(j.bullets)}
  </div>`;

const section = (s) => `
  <section>
    <h2>${esc(s.title)}</h2>
    ${(s.paragraphs || []).map((p) => `<p>${md(p)}</p>`).join('')}
    ${s.items ? list(s.items) : ''}
    ${(s.jobs || []).map(job).join('')}
  </section>`;

export const render = (cv, css) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(cv.name)} — CV</title>
<meta name="description" content="${esc(cv.headline)}">
<style>${css}</style>
</head>
<body>
<nav class="toolbar"><a class="download" href="${esc(cv.pdf)}" download>Download PDF</a></nav>
<main class="page">
  <header>
    <h1>${esc(cv.name)}</h1>
    <p class="headline">${esc(cv.headline)}</p>
    <p class="contacts">${cv.contacts.map(md).join(' · ')}</p>
  </header>
  ${cv.sections.map(section).join('')}
</main>
</body>
</html>
`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const cv = parse(readFileSync('cv.yml', 'utf8'));
  rmSync('dist', { recursive: true, force: true });
  mkdirSync('dist/fonts', { recursive: true });
  cpSync('static', 'dist/static', { recursive: true });
  for (const f of ['400-normal', '400-italic', '700-normal', '700-italic'])
    cpSync(`node_modules/@fontsource/lato/files/lato-latin-${f}.woff2`, `dist/fonts/lato-${f}.woff2`);
  writeFileSync('dist/.nojekyll', '');
  writeFileSync('dist/index.html', render(cv, readFileSync('style.css', 'utf8')));

  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(pathToFileURL('dist/index.html').href, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: `dist/${cv.pdf}`, format: 'A4', preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  await browser.close();
  console.log(`built dist/index.html and dist/${cv.pdf}`);
}
