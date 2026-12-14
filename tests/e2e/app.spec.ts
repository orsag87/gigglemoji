import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import { findMove, type Board } from '../../src/game/engine';

const SHOTS = process.env.SHOTS;

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

async function shot(page: Page, name: string, project: string) {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${SHOTS}/${project}-${name}.png` });
}

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`)).toEqual([]);
}

/** Pick the first unlocked option in the open tab that is not the current one. */
async function pickSomething(page: Page, slot: string) {
  const tiles = page.locator(`[data-testid^="opt-${slot}-"][data-locked="false"][aria-pressed="false"]`);
  const n = await tiles.count();
  expect(n).toBeGreaterThan(0);
  const tid = (await tiles.nth(Math.min(2, n - 1)).getAttribute('data-testid'))!;
  const t = page.getByTestId(tid);
  await t.click();
  await expect(t).toHaveAttribute('aria-pressed', 'true');
}

function pngSize(buf: Buffer) {
  expect(buf.subarray(1, 4).toString()).toBe('PNG');
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), colorType: buf[25] };
}

test('make, save, reload, download, copy, delete and edit an emoji', async ({ page }, info) => {
  const errors = watchErrors(page);
  await page.goto('./');
  await expect(page.getByTestId('go-create')).toBeVisible();
  await shot(page, '01-home', info.project.name);

  await page.getByTestId('go-create').click();
  await expect(page.getByTestId('stage')).toBeVisible();

  // one change in every category
  for (const slot of ['base', 'color', 'eyes', 'brows', 'mouth', 'hair', 'legs', 'glasses', 'hat', 'effect', 'hand', 'extra']) {
    await page.getByTestId(`tab-${slot}`).click();
    await pickSomething(page, slot);
    if (slot === 'eyes') await shot(page, '02-editor-eyes', info.project.name);
  }
  await shot(page, '03-editor-hands', info.project.name);

  // accessory: select, drag, bigger, flip
  await page.getByTestId('tab-hat').click();
  const handle = page.getByTestId('handle-hat');
  await expect(handle).toBeVisible();
  const before = await handle.boundingBox();
  await page.getByTestId('bigger').click();
  const bigger = await handle.boundingBox();
  expect(bigger!.width).toBeGreaterThan(before!.width);
  const b = (await handle.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + 30, b.y + b.height / 2 + 30, { steps: 6 });
  await page.mouse.up();
  const moved = (await handle.boundingBox())!;
  expect(moved.x).toBeGreaterThan(b.x + 10);
  await shot(page, '04-editor-selected', info.project.name);

  // draw a line
  await page.getByTestId('tab-draw').click();
  await expect(page.getByTestId('draw-panel')).toBeVisible();
  const s = (await page.getByTestId('stage').boundingBox())!;
  await page.mouse.move(s.x + s.width * 0.2, s.y + s.height * 0.8);
  await page.mouse.down();
  await page.mouse.move(s.x + s.width * 0.5, s.y + s.height * 0.9, { steps: 8 });
  await page.mouse.up();
  await expect(page.locator('[data-testid="stage"] svg path[stroke="#ff4fa3"][stroke-linecap="round"]')).toHaveCount(1);
  await shot(page, '05-editor-draw', info.project.name);

  // undo removes the line, redo brings it back
  await page.getByTestId('tab-base').click();
  await page.getByTestId('undo').click();
  await expect(page.locator('[data-testid="stage"] svg path[stroke="#ff4fa3"][stroke-linecap="round"]')).toHaveCount(0);
  await page.getByTestId('redo').click();
  await expect(page.locator('[data-testid="stage"] svg path[stroke="#ff4fa3"][stroke-linecap="round"]')).toHaveCount(1);
  await axe(page);

  // save with a name
  await page.getByTestId('save').click();
  await expect(page.getByTestId('save-modal')).toBeVisible();
  await shot(page, '06-save', info.project.name);
  await page.getByTestId('name-input').fill('Test Star');
  await page.getByTestId('confirm-save').click();
  await expect(page.getByTestId('heart-burst')).toBeVisible();
  await expect(page).toHaveURL(/#\/mine/);
  await expect(page.getByTestId('mine-item')).toHaveCount(1);
  await expect(page.getByTestId('mine-item').first()).toHaveAccessibleName('Test Star');
  await shot(page, '07-mine', info.project.name);

  // survives a reload
  await page.reload();
  await expect(page.getByTestId('mine-item')).toHaveCount(1);
  await axe(page);

  // download a PNG
  await page.getByTestId('mine-item').first().click();
  await expect(page.getByTestId('emoji-sheet')).toBeVisible();
  await shot(page, '08-sheet', info.project.name);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('act-download').click()]);
  expect(dl.suggestedFilename()).toBe('test-star.png');
  const file = await dl.path();
  const png = pngSize(readFileSync(file!));
  expect(png).toEqual({ w: 512, h: 512, colorType: 6 });

  // copy
  await page.getByTestId('act-copy').click();
  await expect(page.getByTestId('mine-item')).toHaveCount(2);

  // delete (with confirm)
  await page.getByTestId('mine-item').first().click();
  await page.getByTestId('act-delete').click();
  await expect(page.getByTestId('confirm-delete')).toBeVisible();
  await page.getByTestId('confirm-delete-yes').click();
  await expect(page.getByTestId('mine-item')).toHaveCount(1);

  // edit and save again
  await page.getByTestId('mine-item').first().click();
  await page.getByTestId('act-edit').click();
  await expect(page.getByTestId('stage')).toBeVisible();
  await page.getByTestId('tab-mouth').click();
  await pickSomething(page, 'mouth');
  await page.getByTestId('save').click();
  await page.getByTestId('name-input').fill('');
  await page.getByTestId('confirm-save').click(); // empty name still saves
  await expect(page).toHaveURL(/#\/mine/);
  await expect(page.getByTestId('mine-item')).toHaveCount(1);
  await expect(page.getByTestId('mine-item').first()).toHaveAccessibleName('My Emoji');

  expect(errors).toEqual([]);
});

test('sections with Show more, Favourites and Recent rows, and her photo as the face', async ({ page }, info) => {
  const errors = watchErrors(page);
  await page.goto('./#/create?new=1');
  await expect(page.getByTestId('stage')).toBeVisible();

  // sections: two rows of four, then Show more
  const ears = page.getByTestId('sec-base-ears');
  await ears.scrollIntoViewIfNeeded();
  await expect(ears.locator('[data-testid^="opt-base-"]')).toHaveCount(8);
  await page.getByTestId('more-sec-base-ears').click();
  expect(await ears.locator('[data-testid^="opt-base-"]').count()).toBeGreaterThan(8);
  await expect(page.getByTestId('more-sec-base-ears')).toHaveText('Show less');
  await shot(page, '23-sections', info.project.name);

  // press and hold a tile to make it a favourite
  await page.getByTestId('tab-hat').click();
  const crown = page.getByTestId('opt-hat-crown');
  const cb = (await crown.boundingBox())!;
  await page.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(800);
  await page.mouse.up();
  await expect(page.getByTestId('fav-hat-crown')).toBeVisible();
  await expect(crown).toHaveAttribute('aria-pressed', 'false'); // holding does not pick it
  // picking a part puts it in Recent the next time the tab opens
  await page.getByTestId('opt-hat-top_hat').click();
  await page.getByTestId('tab-eyes').click();
  await page.getByTestId('tab-hat').click();
  await expect(page.getByTestId('rec-hat-top_hat')).toBeVisible();
  await shot(page, '24-favourites', info.project.name);

  // both rows are kept on the phone
  await page.reload();
  await page.getByTestId('tab-hat').click();
  await expect(page.getByTestId('fav-hat-crown')).toBeVisible();
  await expect(page.getByTestId('rec-hat-top_hat')).toBeVisible();
  await page.getByTestId('fav-hat-crown').click();
  await expect(page.getByTestId('opt-hat-crown')).toHaveAttribute('aria-pressed', 'true');

  // her photo becomes the face
  await page.getByTestId('tab-base').click();
  await page.getByTestId('photo-input').setInputFiles('tests/e2e/fixtures/test-photo.jpg');
  await expect(page.getByTestId('photo-crop')).toBeVisible();
  await page.getByTestId('crop-zoom').fill('150');
  await page.waitForTimeout(600); // let the pop-in finish before checking colours
  await shot(page, '25-photo-crop', info.project.name);
  await axe(page);
  await page.getByTestId('crop-save').click();
  await expect(page.getByTestId('photo-crop')).toBeHidden();
  await expect(page.locator('[data-testid="stage"] svg image[href^="data:image/jpeg"]')).toHaveCount(1);
  await expect(page.locator('[data-testid^="opt-base-photo:"]')).toHaveCount(1);
  await page.getByTestId('tab-legs').click();
  await page.getByTestId('opt-legs-sneaker-pink').click();
  await shot(page, '26-photo-face', info.project.name);
  await page.getByTestId('save').click();
  await page.getByTestId('name-input').fill('Photo Me');
  await page.getByTestId('confirm-save').click();
  await expect(page).toHaveURL(/#\/mine/);

  // still there after a reload, and it downloads as a 512 picture
  await page.reload();
  await expect(page.getByTestId('mine-item')).toHaveCount(1);
  await expect(page.locator('[data-testid="mine-item"] svg image[href^="data:image/jpeg"]')).toHaveCount(1);
  await page.getByTestId('mine-item').first().click();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('act-download').click()]);
  expect(pngSize(readFileSync((await dl.path())!))).toEqual({ w: 512, h: 512, colorType: 6 });
  await page.goto('./#/create?new=1');
  await expect(page.locator('[data-testid^="opt-base-photo:"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('win a puzzle level, open the Mystery Pack, find the new part in the editor', async ({ page }, info) => {
  const errors = watchErrors(page);
  await page.goto('./#/puzzle');
  await expect(page.getByTestId('level-1')).toBeVisible();
  await shot(page, '09-levels', info.project.name);
  await page.getByTestId('level-1').click();
  const board = page.getByTestId('board');
  await expect(board).toBeVisible();
  await shot(page, '10-game', info.project.name);

  for (let move = 0; move < 15; move++) {
    if ((await page.getByTestId('win-modal').isVisible()) || (await page.getByTestId('heart-burst').isVisible())) break;
    await expect(board).toHaveAttribute('data-busy', 'false');
    const cells = await page.locator('.gtile').evaluateAll((els) => els.map((e) => ({ r: +e.getAttribute('data-r')!, c: +e.getAttribute('data-c')!, k: +e.getAttribute('data-kind')! })));
    const b: Board = Array.from({ length: 7 }, () => Array.from({ length: 7 }, () => ({ id: 0, kind: 0 })));
    for (const x of cells) b[x.r][x.c] = { id: 0, kind: x.k };
    const mv = findMove(b);
    expect(mv).not.toBeNull();
    const [a, z] = mv!;
    await page.locator(`.gtile[data-r="${a.r}"][data-c="${a.c}"]`).click();
    await page.locator(`.gtile[data-r="${z.r}"][data-c="${z.c}"]`).click();
    await page.waitForTimeout(200);
    await expect(board).toHaveAttribute('data-busy', 'false', { timeout: 15_000 });
  }
  await expect(page.getByTestId('win-modal')).toBeVisible({ timeout: 10_000 });
  await shot(page, '11-win', info.project.name);
  await page.getByTestId('win-open').click();
  await expect(page.getByTestId('mystery-box')).toBeVisible();
  await shot(page, '12-mystery-closed', info.project.name);
  await page.getByTestId('mystery-box').click();
  const item = page.getByTestId('mystery-item').first();
  await expect(item).toBeVisible({ timeout: 5000 });
  await shot(page, '13-mystery-open', info.project.name);
  const k = (await item.getAttribute('data-key'))!;
  const [slot, id] = k.split(':');
  await page.getByTestId('mystery-try').click();
  await expect(page.getByTestId('stage')).toBeVisible();
  const tile = page.getByTestId(`opt-${slot}-${id}`);
  await expect(tile).toBeVisible();
  await expect(tile).toHaveAttribute('data-locked', 'false');
  await tile.click();
  await expect(tile).toHaveAttribute('aria-pressed', 'true');
  await shot(page, '14-editor-new-part', info.project.name);

  // progress survives a reload
  await page.goto('./#/puzzle');
  await page.reload();
  await expect(page.getByTestId('level-2')).toBeEnabled();
  expect(errors).toEqual([]);
});

test('every screen loads cleanly and passes the accessibility check', async ({ page }, info) => {
  const errors = watchErrors(page);
  const screens: [string, string, string][] = [
    ['', 'go-create', '15-home'],
    ['create', 'stage', '16-editor'],
    ['mine', 'send-help', '17-mine-empty'],
    ['packs', 'pack-love-0', '18-packs'],
    ['puzzle', 'level-1', '19-puzzle'],
    ['puzzle/1', 'board', '20-level1'],
    ['about', '', '21-about'],
  ];
  for (const [path, id, name] of screens) {
    await page.goto(`./#/${path}`);
    if (id) await expect(page.getByTestId(id)).toBeVisible();
    else await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();
    await shot(page, name, info.project.name);
    await axe(page);
  }
  // packs open in the editor
  await page.goto('./#/packs');
  await page.getByTestId('pack-animals-0').click();
  await expect(page.getByTestId('stage')).toBeVisible();
  await page.getByTestId('random').click();
  await page.getByTestId('reset').click();
  await page.goto('./#/mine');
  await page.getByTestId('send-help').click();
  await expect(page.getByTestId('help-modal')).toBeVisible();
  await shot(page, '22-help', info.project.name);
  await axe(page);
  expect(errors).toEqual([]);
});

test('works offline after the first visit', async ({ page, context, browserName }) => {
  const errors = watchErrors(page);
  await page.goto('./');
  await expect(page.getByTestId('go-create')).toBeVisible();
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }));
    return reg.active?.state;
  });
  await page.waitForTimeout(1500); // let the precache finish
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId('go-create')).toBeVisible();
  await page.getByTestId('go-create').click();
  await page.getByTestId('tab-hand').click();
  const img = page.locator('[data-testid="opt-hand-thumbs_up"] image');
  await expect(img).toHaveCount(1);
  // the Fluent picture really loaded from the offline cache
  const ok = await page.evaluate(async () => {
    const urls = ['fluent/w/thumbs_up.webp', 'fluent/w/fire.webp', 'fluent/w/dog_face.webp', 'fluent/anim/partying_face.webp', 'sfx/win.mp3', 'sfx/tap.mp3'];
    const r = await Promise.all(urls.map((u) => fetch(`${location.pathname}${u}`).then((x) => x.ok)));
    return r.every(Boolean);
  });
  expect(ok).toBe(true);
  await context.setOffline(false);
  expect(errors.filter((e) => !/Failed to load resource/.test(e) || browserName === 'chromium')).toEqual([]);
});

test('night mode and the sound switch stick after a reload, and every screen passes in the dark', async ({ page }, info) => {
  const errors = watchErrors(page);
  await page.goto('./');
  await expect(page.getByTestId('go-create')).toBeVisible();
  const startDark = (await page.locator('html').getAttribute('data-theme')) === 'dark';
  if (!startDark) await page.getByTestId('theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByTestId('mute')).toHaveAttribute('aria-pressed', 'true');
  await page.getByTestId('mute').click();
  await expect(page.getByTestId('mute')).toHaveAttribute('aria-pressed', 'false');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByTestId('mute')).toHaveAttribute('aria-pressed', 'false');
  await page.getByTestId('mute').click();
  await expect(page.getByTestId('mute')).toHaveAttribute('aria-pressed', 'true');
  const screens: [string, string, string][] = [
    ['', 'go-create', '23-dark-home'],
    ['create', 'stage', '24-dark-editor'],
    ['mine', 'send-help', '25-dark-mine'],
    ['packs', 'pack-love-0', '26-dark-packs'],
    ['puzzle', 'level-1', '27-dark-puzzle'],
    ['puzzle/1', 'board', '28-dark-level1'],
    ['about', '', '29-dark-about'],
  ];
  for (const [path, id, name] of screens) {
    await page.goto(`./#/${path}`);
    if (id) await expect(page.getByTestId(id)).toBeVisible();
    else await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();
    await shot(page, name, info.project.name);
    await axe(page);
  }
  await page.goto('./');
  await page.getByTestId('theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(errors).toEqual([]);
});
