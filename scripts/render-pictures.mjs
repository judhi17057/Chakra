// Draws every word, ride and tile as a 3D clay picture into public/pics/ and lists them in
// src/illustrations/pics.ts. Run it after changing a drawing or a 3D model:
//   npm run pictures            (all)
//   npm run pictures -- fan bus (only these)
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const out = path.join(root, 'public/pics');
await mkdir(out, { recursive: true });

const server = await createServer({ root, server: { port: 5199 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
  ],
});
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('page error:', e.message));
await page.goto('http://localhost:5199/tools/pictures.html');
await page.waitForFunction(() => window.drawPicture, null, { timeout: 60_000 });

const all = await page.evaluate(() => window.pictureNames);
const wanted = process.argv.slice(2);
let bytes = 0;
for (const name of wanted.length ? wanted : all) {
  const size = name.startsWith('ride-') || name === 'mela' ? 360 : 256;
  const url = await page.evaluate(([n, s]) => window.drawPicture(n, s), [name, size]);
  if (!url) {
    console.warn('no picture for', name);
    continue;
  }
  const data = Buffer.from(url.split(',')[1], 'base64');
  bytes += data.length;
  await writeFile(path.join(out, `${name}.webp`), data);
}
await browser.close();
await server.close();

const files = (await readdir(out))
  .filter((f) => f.endsWith('.webp'))
  .map((f) => f.slice(0, -5))
  .sort();
await writeFile(
  path.join(root, 'src/illustrations/pics.ts'),
  `/** Made by scripts/render-pictures.mjs – the 3D pictures in public/pics/. Do not edit by hand. */
export const PICS: ReadonlySet<string> = new Set(
  '${files.join(' ')}'.split(' '),
);
`,
);
console.log(`${files.length} pictures, ${Math.round(bytes / 1024)} KB written`);
