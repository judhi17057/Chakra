// Renders public/favicon.svg into the PNG icons the PWA manifest needs.
// Uses the Playwright Chromium already on the machine: `npm run icons`.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const svg = await readFile(path.join(root, 'public/favicon.svg'), 'utf8');
const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');

// Maskable icons need the art inside the central 80 % "safe zone" on a full-bleed background.
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#f7f4ee"/><g transform="translate(15 15) scale(0.7)">${inner.replace(/<rect[^>]*\/>/, '')}</g></svg>`;

const jobs = [
  { file: 'icon-192.png', size: 192, art: svg },
  { file: 'icon-512.png', size: 512, art: svg },
  { file: 'apple-touch-icon.png', size: 180, art: maskable },
  { file: 'icon-maskable-512.png', size: 512, art: maskable },
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const j of jobs) {
  await page.setViewportSize({ width: j.size, height: j.size });
  await page.setContent(
    `<html><body style="margin:0;background:transparent">${j.art.replace('<svg ', `<svg width="${j.size}" height="${j.size}" `)}</body></html>`,
  );
  await page.screenshot({ path: path.join(root, 'public', j.file), omitBackground: true });
  console.log('wrote', j.file);
}
await browser.close();
