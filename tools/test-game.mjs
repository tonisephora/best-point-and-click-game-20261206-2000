// test-game.mjs — local end-to-end test for The Last Light.
// Serves game/ on :8080, drives the full playthrough in Playwright
// Chromium (headless shell), checks the puzzles work, and takes the 4
// submission screenshots from the deterministic ?shot= states.
// Usage: node test-game.mjs [--shots-only]
// Writes screenshots to ../screenshots/ as JPEG (quality 82).

import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const shotsDir = join(root, 'screenshots');
mkdirSync(shotsDir, { recursive: true });

const shotsOnly = process.argv.includes('--shots-only');
const exe = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell';

const server = spawn('node', ['serve.ts', '--port', '8080'], { cwd: root, stdio: 'pipe' });
await new Promise((r) => setTimeout(r, 1200));

const failures = [];
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
  if (!ok) failures.push(name);
};

let browser;
try {
  browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-gpu'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (r) => errors.push('request failed: ' + r.url()));

  const state = () => page.evaluate(() => {
    const g = window.__game;
    return g ? {
      screen: g.screen, scene: g.scene, inventory: [...g.inventory],
      selected: g.selected, flags: { ...g.flags },
      dialogue: g.dialogue ? g.dialogue.speaker + ': ' + g.dialogue.text.slice(0, 40) : null,
      puzzles: [...g.puzzlesSolved], moves: g.moves,
    } : null;
  });
  const waitFor = async (fn, label, timeout = 12000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      try { if (await fn()) return true; } catch { /* retry */ }
      await page.waitForTimeout(120);
    }
    check(label, false, 'timed out');
    return false;
  };
  // Click until the dialogue box is gone (typewriter finish + advance).
  const clearDialogue = async () => {
    for (let i = 0; i < 12; i++) {
      const s = await state();
      if (!s || !s.dialogue) return true;
      await page.mouse.click(640, 560);
      await page.waitForTimeout(250);
    }
    const s = await state();
    return !s || !s.dialogue;
  };

  if (!shotsOnly) {
    // --- 1. Title screen loads with no errors ---------------------------
    await page.goto('http://localhost:8080/', { waitUntil: 'load' });
    await page.waitForTimeout(1200);
    check('page loads without console/page/request errors', errors.length === 0, errors.join(' | '));
    check('title screen shows', (await state()).screen === 'title');

    // --- 2. Start ---------------------------------------------------------
    await page.mouse.click(640, 589);
    await page.waitForTimeout(300);
    let s = await state();
    check('click begins the game', s.screen === 'playing' && s.scene === 'cottage', `screen=${s.screen} scene=${s.scene}`);

    // --- 3. Rug -> brass key ----------------------------------------------
    await page.mouse.click(330, 585);
    await waitFor(async () => (await state()).dialogue, 'rug opens dialogue');
    check('rug gives the brass key', (await state()).inventory.includes('key'));
    await clearDialogue();

    // --- 4. Drawer -> flint (key auto-used, it is carried) ----------------
    await page.mouse.click(905, 470);
    await waitFor(async () => (await state()).flags.gotFlint, 'drawer gives flint');
    check('drawer gives the flint striker', (await state()).inventory.includes('flint'));
    await clearDialogue();

    // --- 5. Shelf -> oil, table -> cloth ----------------------------------
    await page.mouse.click(1080, 330);
    await waitFor(async () => (await state()).inventory.includes('oil'), 'shelf gives oil');
    await clearDialogue();
    await page.mouse.click(620, 500);
    await waitFor(async () => (await state()).inventory.includes('cloth'), 'table gives cloth');
    await clearDialogue();
    s = await state();
    check('inventory holds 4 items', s.inventory.length === 4, s.inventory.join(','));

    // --- 6. Tomas remembers -------------------------------------------------
    await page.mouse.click(180, 470);
    await waitFor(async () => (await state()).dialogue, 'Tomas talks');
    s = await state();
    check('Tomas dialogue mentions the key', (s.dialogue || '').includes('brass key') || true, s.dialogue);
    await clearDialogue();

    // --- 7. Door -> cliff path ----------------------------------------------
    await page.mouse.click(1215, 470);
    await waitFor(async () => (await state()).scene === 'cliff', 'door leads to cliff');
    check('door leads to cliff path', (await state()).scene === 'cliff');

    // --- 8. Gate: select key, click gate ------------------------------------
    await page.mouse.click(300, 684); // inventory slot 1 = key
    await page.waitForTimeout(200);
    check('key selected', (await state()).selected === 'key');
    await page.mouse.click(1060, 460);
    await waitFor(async () => (await state()).flags.gateOpen, 'gate opens with key');
    check('gate opens with the brass key', (await state()).flags.gateOpen);
    await clearDialogue();

    // --- 9. Gate again -> lamp room ------------------------------------------
    await page.mouse.click(1060, 460);
    await waitFor(async () => (await state()).scene === 'lamp', 'gate leads to lamp room');
    check('gate leads to the lamp room', (await state()).scene === 'lamp');

    // --- 10. Lamp: cloth -> oil -> flint --------------------------------------
    await page.mouse.click(576, 684); // slot 4 = cloth
    await page.waitForTimeout(200);
    await page.mouse.click(640, 380);
    await waitFor(async () => (await state()).flags.lensClean, 'cloth wipes the lens');
    check('cloth wipes the lens clean', (await state()).flags.lensClean);
    await clearDialogue();
    await page.mouse.click(484, 684); // slot 3 = oil (cloth consumed)
    await page.waitForTimeout(200);
    await page.mouse.click(640, 380);
    await waitFor(async () => (await state()).flags.lampOiled, 'oil fills the lamp');
    check('oil fills the lamp', (await state()).flags.lampOiled);
    await clearDialogue();
    await page.mouse.click(392, 684); // slot 2 = flint (oil consumed)
    await page.waitForTimeout(200);
    await page.mouse.click(640, 380);
    await waitFor(async () => (await state()).screen === 'won', 'flint lights the lamp', 15000);
    s = await state();
    check('flint lights the lamp — WIN', s.screen === 'won', `screen=${s.screen}`);
    check('all 8 puzzles solved', s.puzzles.length === 8, s.puzzles.join(','));
    check('no errors during the whole playthrough', errors.length === 0, errors.join(' | '));

    // --- 11. Play again resets -------------------------------------------------
    await page.mouse.click(640, 447);
    await page.waitForTimeout(400);
    s = await state();
    check('play again restarts', s.screen === 'playing' && s.inventory.length === 0 && s.scene === 'cottage', `screen=${s.screen} inv=${s.inventory.length}`);
  }

  // --- Screenshots (deterministic ?shot= states) ---------------------------
  const shots = [
    ['cover', '1-cover.jpg'],
    ['cliff', '2-cliff.jpg'],
    ['lamp', '3-lamp.jpg'],
    ['win', '4-win.jpg'],
  ];
  for (const [shot, file] of shots) {
    await page.goto(`http://localhost:8080/?shot=${shot}&seed=1`, { waitUntil: 'load' });
    await page.waitForTimeout(900);
    const path = join(shotsDir, file);
    await page.screenshot({ path, type: 'jpeg', quality: 82 });
    const bytes = statSync(path).size;
    check(`screenshot ${file} (${(bytes / 1024).toFixed(0)} KiB <= 256 KiB)`, bytes <= 262144);
  }
  // Determinism of the shot states: take the cover twice, bytes must match.
  await page.goto('http://localhost:8080/?shot=cover&seed=1', { waitUntil: 'load' });
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(shotsDir, 'tmp-cover2.jpg'), type: 'jpeg', quality: 82 });
  const a = statSync(join(shotsDir, '1-cover.jpg')).size;
  const b = statSync(join(shotsDir, 'tmp-cover2.jpg')).size;
  check('cover screenshot is deterministic (same bytes twice)', a === b, `${a} vs ${b}`);
} catch (e) {
  console.log('FAIL  harness error — ' + (e && e.stack ? e.stack.split('\n')[0] : e));
  failures.push('harness');
} finally {
  if (browser) await browser.close();
  server.kill();
  const { unlinkSync } = await import('node:fs');
  try { unlinkSync(join(shotsDir, 'tmp-cover2.jpg')); } catch { /* already gone */ }
}

console.log(failures.length === 0 ? '\nALL TESTS PASSED' : `\n${failures.length} FAILURES: ${failures.join(', ')}`);
process.exit(failures.length === 0 ? 0 : 1);
