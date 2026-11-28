// Draws the Android launcher icons and splash screens from public/favicon.svg,
// replacing Capacitor's default artwork. Run after `npx cap add android`:
//   node scripts/make-android-assets.mjs
// Uses the Playwright Chromium already installed for the tests.
import { chromium } from 'playwright';
import { readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const res = path.join(root, 'android/app/src/main/res');
const BG = '#f7f4ee';

const svg = await readFile(path.join(root, 'public/favicon.svg'), 'utf8');
// The fan without its rounded background square.
const fan = svg
  .replace(/^<svg[^>]*>/, '')
  .replace(/<\/svg>\s*$/, '')
  .replace(/<rect[^>]*\/>/, '');

const wrap = (inner, size, bg = 'transparent') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">${
    bg === 'transparent' ? '' : `<rect width="100" height="100" fill="${bg}"/>`
  }${inner}</svg>`;

const DENSITIES = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };

const browser = await chromium.launch();
const page = await browser.newPage();

async function render(markup, width, height, file, transparent) {
  await page.setViewportSize({ width, height });
  await page.setContent(
    `<html><body style="margin:0;background:${transparent ? 'transparent' : BG};width:${width}px;height:${height}px;display:grid;place-items:center;overflow:hidden">${markup}</body></html>`,
  );
  await page.screenshot({
    path: file,
    omitBackground: transparent,
    clip: { x: 0, y: 0, width, height },
  });
}

for (const [d, scale] of Object.entries(DENSITIES)) {
  const dir = path.join(res, `mipmap-${d}`);
  const legacy = Math.round(48 * scale);
  const adaptive = Math.round(108 * scale);
  // Legacy square icon (older Android): the favicon as it is.
  await render(
    svg.replace('<svg ', `<svg width="${legacy}" height="${legacy}" `),
    legacy,
    legacy,
    path.join(dir, 'ic_launcher.png'),
    true,
  );
  // Legacy round icon.
  await render(
    wrap(
      `<circle cx="50" cy="50" r="50" fill="${BG}"/><g transform="translate(8 6) scale(0.84)">${fan}</g>`,
      legacy,
    ),
    legacy,
    legacy,
    path.join(dir, 'ic_launcher_round.png'),
    true,
  );
  // Adaptive icon foreground: art inside the central 66/108 safe zone, transparent around it.
  await render(
    wrap(`<g transform="translate(22 20) scale(0.56)">${fan}</g>`, adaptive),
    adaptive,
    adaptive,
    path.join(dir, 'ic_launcher_foreground.png'),
    true,
  );
  console.log('icons', d);
}

// Splash screens: same calm background with the fan in the middle, every size Capacitor made.
async function splashes(dir) {
  for (const name of await readdir(dir)) {
    const p = path.join(dir, name);
    if ((await stat(p)).isDirectory()) {
      if (name.startsWith('drawable')) await splashes(p);
      continue;
    }
    if (name !== 'splash.png') continue;
    const buf = await readFile(p);
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    const size = Math.round(Math.min(width, height) * 0.34);
    await render(wrap(fan, size), width, height, p, false);
    console.log('splash', path.relative(res, p), `${width}x${height}`);
  }
}
await splashes(res);
await browser.close();
