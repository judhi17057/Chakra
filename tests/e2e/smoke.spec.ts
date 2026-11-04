/**
 * Smoke tests for the key child flows, run on a small Android-phone profile against
 * the production build (so the real service worker and offline cache are used).
 * Talker (Phase 2) and Trace (Phase 3) flows are added in those phases.
 */
import { expect, test, type Page } from '@playwright/test';

async function freshHome(page: Page) {
  await page.goto('./');
  await expect(page.getByTestId('tile-words')).toBeVisible();
}

test('works offline after the first visit', async ({ page, context }) => {
  await freshHome(page);
  // Wait until the service worker has installed and controls the page.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId('tile-words')).toBeVisible();
  // Lazy-loaded activities come from the offline cache too.
  await page.getByTestId('tile-words').click();
  await page.getByTestId('cat-favourites').click();
  await expect(page.getByTestId('word-label')).toHaveText('fan');
  await page.getByTestId('back').click();
  await page.getByTestId('back').click();
  await page.getByTestId('tile-sentences').click();
  await expect(page.getByTestId('sent-fix')).toBeVisible();
  await context.setOffline(false);
});

test('a Words session: explore, then a calm "All done" when time is up', async ({ page }) => {
  await page.clock.install();
  await freshHome(page);
  await page.getByTestId('tile-words').click();
  await page.getByTestId('cat-favourites').click();
  await expect(page.getByTestId('word-label')).toHaveText('fan');
  await page.getByTestId('word-picture').click();
  await page.getByTestId('next').click();
  await expect(page.getByTestId('word-label')).toHaveText('ceiling fan');
  await page.getByTestId('prev').click();
  await expect(page.getByTestId('word-label')).toHaveText('fan');

  // Default session is 10 minutes. The current item is never cut off: the
  // all-done screen appears only at the next step.
  await page.clock.fastForward('10:30');
  await expect(page.getByTestId('word-label')).toHaveText('fan');
  await page.getByTestId('next').click();
  await expect(page.getByTestId('all-done')).toBeVisible();
  await expect(page.getByTestId('back')).toHaveCount(0);
});

test('Choices: any choice is right, then parent mode rewards speech', async ({ page }) => {
  await freshHome(page);
  await page.getByTestId('tile-choices').click();
  await expect(page.getByTestId('question')).toHaveText('Water or juice?');
  await page.getByTestId('choice-juice').click();
  await expect(page.getByTestId('next')).toBeVisible();
  await expect(page.getByTestId('choice-juice')).toHaveClass(/chosen/);

  await page.goto('./#/parent/settings');
  await page.getByLabel('Choices: parent mode').check();
  await page.goto('./#/choices');
  await expect(page.getByTestId('said-it')).toHaveText('He said it!');
  await page.getByTestId('said-it').click();
  await expect(page.getByTestId('reward')).toBeVisible();
});

test('Sentences: put the cards in order (errorless, starts with one card)', async ({ page }) => {
  await freshHome(page);
  await page.getByTestId('tile-sentences').click();
  await page.getByTestId('sent-fix').click();
  const tray = page.getByTestId('fix-tray');
  // Level 0: only the right card is offered each time.
  for (let i = 0; i < 2; i++) {
    await expect(tray.locator('.card:not(.used)')).toHaveCount(1);
    await tray.locator('.card:not(.used)').first().click();
  }
  await expect(page.getByTestId('next')).toBeVisible();
  // Nothing anywhere says "wrong".
  await expect(page.locator('body')).not.toContainText(/wrong|try again|incorrect/i);
});

test('Sentences: make a sentence from cards', async ({ page }) => {
  await freshHome(page);
  await page.goto('./#/sentences/build');
  const tray = page.getByTestId('build-tray');
  await tray.locator('.card').first().click();
  await tray.locator('.card').first().click();
  await expect(page.getByTestId('again')).toBeVisible();
  await expect(page.getByTestId('build-strip').locator('.card.placed')).toHaveCount(2);
});

test('the parent gate needs a 3-second hold and an adult sum', async ({ page }) => {
  await freshHome(page);
  const corner = page.getByTestId('gate-corner');
  const box = (await corner.boundingBox())!;
  // A quick tap does nothing.
  await corner.click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // Press and hold.
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(3300);
  await page.mouse.up();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const sum = await page.getByTestId('gate-sum').textContent();
  const [a, b] = sum!.split('+').map((n) => Number(n.trim()));
  await dialog.getByRole('button', { name: String(a! + b!), exact: true }).click();
  await expect(page.getByTestId('parent-area')).toBeVisible();
  await expect(page.getByText('Special care for my special little one')).toBeVisible();
});
