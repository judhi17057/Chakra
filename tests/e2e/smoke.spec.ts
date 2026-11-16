/**
 * Smoke tests for the key child flows, run on a small Android-phone profile against
 * the production build (so the real service worker and offline cache are used).
 * Trace and Play flows are added in Phase 3.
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

// ── Phase 2: Talker ─────────────────────────────────────────────────────────

test('Talker: build a 4-word message in under 10 seconds, then undo and clear', async ({
  page,
}) => {
  await freshHome(page);
  await page.getByTestId('tile-talk').click();
  await expect(page.getByTestId('talk-grid')).toBeVisible();

  const started = Date.now();
  await page.getByTestId('talk-me').click();
  await page.getByTestId('talk-want').click();
  await page.getByTestId('talk-more').click();
  await page.getByTestId('talk-tab-favourites').click();
  await page.getByTestId('talk-fan').click();
  await page.getByTestId('talk-strip').click(); // say the whole message
  expect(Date.now() - started).toBeLessThan(10_000);

  const strip = page.getByTestId('talk-strip');
  await expect(strip).toHaveAccessibleName('Say it: I want more fan');
  // After a word from another page, the board returns to the main words.
  await expect(page.getByTestId('talk-grid')).toHaveAttribute('data-page', 'core');

  await page.getByTestId('talk-undo').click(); // one word only
  await expect(strip).toHaveAccessibleName('Say it: I want more');
  await page.getByTestId('talk-clear').click();
  await expect(strip.locator('.chip')).toHaveCount(0);
});

test('Talker: buttons never move between sessions, and a bigger grid only reveals more', async ({
  page,
}) => {
  const box = async (id: string) => (await page.getByTestId(id).boundingBox())!;

  await page.goto('./#/talk');
  await expect(page.getByTestId('talk-want')).toBeVisible();
  const first = {
    want: await box('talk-want'),
    stop: await box('talk-stop'),
    tab: await box('talk-tab-phrases'),
  };
  await page.reload();
  await expect(page.getByTestId('talk-want')).toBeVisible();
  expect(await box('talk-want')).toEqual(first.want);
  expect(await box('talk-stop')).toEqual(first.stop);
  expect(await box('talk-tab-phrases')).toEqual(first.tab);

  // Plan a 5 × 6 board, but show only 3 × 3 for now.
  await page.goto('./#/parent/talker');
  await page.getByLabel('Final rows').selectOption('5');
  await page.getByLabel('Final columns').selectOption('6');
  await page.getByTestId('talker-rows').selectOption('3');
  await page.getByTestId('talker-cols').selectOption('3');
  await page.goto('./#/talk');
  await expect(page.getByTestId('talk-want')).toBeVisible();
  await expect(page.getByTestId('talk-like')).toHaveCount(0); // waiting in its place, not shown yet
  const small = { want: await box('talk-want'), stop: await box('talk-stop') };

  // Reveal the whole 5 × 6: nothing that was showing moves or changes size.
  await page.goto('./#/parent/talker');
  await page.getByTestId('talker-rows').selectOption('5');
  await page.getByTestId('talker-cols').selectOption('6');
  await page.goto('./#/talk');
  await expect(page.getByTestId('talk-like')).toBeVisible();
  expect(await box('talk-want')).toEqual(small.want);
  expect(await box('talk-stop')).toEqual(small.stop);
});

test('Talker: quick buttons speak at once; his own phrase becomes a button', async ({ page }) => {
  await page.goto('./#/talk');
  await page.getByTestId('talk-quick-break').click();
  await expect(page.getByTestId('talk-toast')).toHaveText('I need a break');
  // A quick phrase does not disturb the message he is building.
  await expect(page.getByTestId('talk-strip').locator('.chip')).toHaveCount(0);

  await page.goto('./#/parent/talker');
  const slot = page.getByTestId('phrase-slot-1');
  await slot.getByLabel('Exactly as he says it').fill('go running');
  await slot.getByLabel('What it means to him').fill('I want to go outside');
  await slot.getByRole('button', { name: 'Save phrase' }).click();
  await expect(page.getByTestId('talker-flags-phrases')).toContainText('go running');

  await page.goto('./#/talk');
  await page.getByTestId('talk-tab-phrases').click();
  await expect(page.getByTestId('talk-phrase-1')).toHaveText('go running');
  await page.getByTestId('talk-phrase-1').click();
  const strip = page.getByTestId('talk-strip');
  await expect(strip).toContainText('go running'); // exactly as he says it
  await expect(strip).toContainText('I want to go outside'); // what it means, for the listener
});

test('Talker: switch scanning lets one switch choose a button', async ({ page }) => {
  await page.goto('./#/parent/talker');
  await page.getByTestId('talker-scan').check();
  await page.goto('./#/talk');
  await expect(page.locator('.scan-group-on')).toHaveCount(1);
  await page.keyboard.press('Space'); // choose the highlighted row
  await expect(page.locator('.scan-on')).toHaveCount(1);
  await page.keyboard.press('Space'); // choose the highlighted button
  await expect(page.getByTestId('talk-strip').locator('.chip')).toHaveCount(1);
});

test('Talker stays available when the session time is over', async ({ page }) => {
  await page.clock.install();
  await freshHome(page);
  await page.clock.fastForward('11:00');
  await page.getByTestId('tile-words').click(); // play time is over…
  await expect(page.getByTestId('all-done')).toBeVisible();
  await page.getByTestId('done-talk').click(); // …but his voice is not
  await expect(page.getByTestId('talk-grid')).toBeVisible();
});
