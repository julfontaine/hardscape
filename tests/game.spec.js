// @ts-check
const { test, expect } = require('@playwright/test');
const { pathToFileURL } = require('url');
const path = require('path');

const GAME = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

/** Opens the game and skips the launch intro; fails the test on any page error. */
async function openGame(page, hash = '') {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(GAME + hash);
  await page.click('#inGo');
  await page.click('#inSkip');
  await expect(page.locator('#tiPlay')).toBeVisible();
  return errors;
}

test('title screen shows all options (with #stats)', async ({ page }) => {
  const errors = await openGame(page, '#stats');
  await expect(page.locator('#tiMain button:not([hidden])')).toHaveText([
    '▶ Start a game', '⚙ Options', '✕ Quit game', '📊 Stats',
  ]);
  expect(errors).toEqual([]);
});

test('Quit game shows the goodbye screen', async ({ page }) => {
  await openGame(page);
  await page.click('#tiQuit');
  await expect(page.locator('#bye')).toBeVisible();
  await expect(page.locator('#byeT')).toHaveText('Thanks for playing HardScape');
});

test('new game from a save slot starts level 1', async ({ page }) => {
  const errors = await openGame(page);
  await page.click('#tiPlay');
  await page.locator('#slots button', { hasText: 'New game' }).first().click();
  await expect(page.locator('#lvName')).toContainText('Level 1');
  expect(errors).toEqual([]);
});

test('Overcharge pierces armor without taking Laser resistances', async ({ page }) => {
  await openGame(page);
  const dmg = await page.evaluate(() => {
    const T = window.__td; T.buildLevel(0); T.reset(); T.go(); const S = T.S(); const out = {};
    for (const [k, pierce] of [['furet', true], ['colosse', true], ['carapace', true], ['carapace', false]]) {
      const e = { k, p: 0, hp: 1000, max: 1000, m: 1, spd: 0, d: 100, r: 10, slowF: 0, slowU: 0, psn: 0, psnU: 0, x: 0, y: 0, hit: 0, wob: 0 };
      S.en = [e]; S.tw = []; T.update(0.01);
      S.shots = [{ x: e.x - 30, y: e.y, tg: e, tx: e.x, ty: e.y, dmg: 100, src: 'luciole', pierce, by: { k: 'luciole' }, splash: 0, psn: 0, spd: 520, col: '#fff' }];
      for (let i = 0; i < 20; i++) T.update(0.01);
      out[(pierce ? 'over_' : 'plain_') + k] = Math.round(1000 - e.hp);
    }
    return out;
  });
  expect(dmg).toEqual({ over_furet: 100, over_colosse: 25, over_carapace: 100, plain_carapace: 88 });
});

test('a level plays through several waves without errors', async ({ page }) => {
  const errors = await openGame(page);
  const s = await page.evaluate(() => {
    const T = window.__td; T.buildLevel(0); T.reset(); T.go(); const S = T.S();
    for (const [x, y] of [[3, 3], [5, 3], [8, 7], [10, 4], [2, 6]]) if (T.canBuild(x, y)) T.place('luciole', x, y);
    for (let w = 0; w < 3; w++) { T.startWave(); for (let i = 0; i < 2000 && S.active && !S.over; i++) T.update(0.02); }
    return { wave: S.wave, over: S.over };
  });
  expect(s.wave).toBeGreaterThanOrEqual(3);
  expect(errors).toEqual([]);
});
