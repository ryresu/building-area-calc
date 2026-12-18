// Run: node ui-test.cjs [url]   (drives the page in a headless browser with real key presses, clicks and taps)
// Needs Playwright installed globally (npm i -g playwright). Default target is index.html beside this file.
const { execSync } = require('node:child_process'); const path = require('node:path');
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const url = process.argv[2] || 'file://' + path.join(__dirname, 'index.html');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url);
  await p.evaluate(() => { if (document.body.classList.contains('kb')) document.getElementById('bPads').click(); });
  let fails = 0; const ok = (n, c, d = '') => { if (!c) fails++; console.log((c ? 'ok   ' : 'FAIL ') + n + (d ? ' :: ' + d : '')); };
  const st = () => p.evaluate(() => JSON.parse(JSON.stringify(__bac.state)));
  const keys = async (...ks) => { for (const k of ks) { if (/^[\d.+]+$/.test(k) && k.length > 1) { for (const ch of k) await p.keyboard.press(ch); } else await p.keyboard.press(k); } };
  const dlgOpen = () => p.evaluate(() => document.getElementById('dlg').open);
  const hint = () => p.textContent('#hint');
  const accept = async () => { await p.waitForTimeout(480); await p.click('#dlgOk'); };
  const centre = async sel => { const r = await p.locator(sel).first().boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
  let s;

  // The dot moves freely; nothing is drawn until a point is set.
  await keys('ArrowRight'); s = await st(); ok('arrow alone walks the dot half a metre', s.cursor.x === 0.5 && !s.draft);
  await keys('1.5', 'ArrowRight', '2', 'ArrowUp'); s = await st(); ok('length + arrow moves the dot, drawing nothing', s.cursor.x === 2 && s.cursor.y === 2 && !s.draft);
  await keys('Space'); s = await st(); ok('Space sets the first point', s.draft && s.draft.pts.length === 1);

  // A length and a direction only preview the wall; Space or Enter sets its end.
  await keys('12.5', 'ArrowRight'); s = await st();
  ok('length + arrow does NOT set the wall end', s.draft.pts.length === 1 && s.cursor.x === 14.5, await hint());
  ok('the unset wall shows dashed with its length', await p.locator('line.rubber').count() === 1 && (await p.textContent('text.rub')) === '12.50');
  await keys('0.5', 'ArrowRight'); s = await st(); ok('the dot can be adjusted before setting', s.draft.pts.length === 1 && s.cursor.x === 15);
  await keys('0.5', 'ArrowLeft', 'Space'); s = await st(); ok('Space sets the end of the wall', s.draft.pts.length === 2 && s.draft.pts[1].x === 14.5);
  await keys('Space'); s = await st(); ok('Space again without moving adds nothing', s.draft.pts.length === 2, await hint());
  await keys('8.4', 'ArrowUp', 'Enter'); s = await st(); ok('Enter sets the end of the wall too', s.draft.pts.length === 3);
  await keys('5', 'Space'); s = await st(); ok('Space with a length typed and no direction sets nothing', s.draft.pts.length === 3, await hint());
  await keys('Escape');

  // Suggested point: a tap moves the dot there, then the point is set.
  ok('suggested end points shown', await p.locator('.sugg').count() >= 1);
  let c = await centre('.sugg'); await p.mouse.click(c.x, c.y); s = await st();
  ok('tapping a suggested point moves the dot, not yet set', s.draft.pts.length === 3 && s.cursor.x === 2 && s.cursor.y === 10.4);
  await p.click('#kEnter'); s = await st(); ok('on-screen Set point sets it', s.draft.pts.length === 4);

  // Closing: move the dot onto the first point and set, or tap the first point.
  await keys('8.4', 'ArrowDown'); ok('not closed until the point is set', !(await dlgOpen()), await hint());
  await keys('Enter'); ok('setting the point on the first point closes the area', await dlgOpen(), await p.textContent('#dlgArea'));
  ok('area is 12.5 x 8.4', (await p.textContent('#dlgArea')).startsWith('105.00'));
  await accept(); s = await st(); ok('area saved and the dot is free', s.areas.length === 1 && !s.draft);
  await keys('3', 'ArrowDown'); s = await st(); ok('after closing, moving draws nothing', !s.draft && s.areas.length === 1);
  await keys('3', 'ArrowUp');

  // Void drawn in place, closed by tapping the first point.
  await keys('2', 'ArrowRight', '3', 'ArrowUp', 'Space', '2.4', 'ArrowRight', 'Space', '1.85', 'ArrowUp', 'Space', '2.4', 'ArrowLeft', 'Space');
  c = await centre('circle.first'); await p.touchscreen.tap(c.x, c.y);
  ok('tapping the first point closes', await dlgOpen());
  ok('offered as a void on the same level', (await p.textContent('#dlgTypes .on')) === 'Void' && (await p.textContent('#dlgLevels .on')) === 'Ground');
  await accept(); s = await st(); ok('void saved without picking a level by accident', s.areas.length === 2 && s.areas[1].level === 'Ground');

  // Angled walls: two moves then one set point makes a splayed wall; Turn L/R with an angle.
  await keys('20', 'ArrowRight', 'Space', '6', 'ArrowRight', 'Space', '3', 'ArrowUp', 'Space', '2', 'ArrowLeft', '2', 'ArrowUp'); s = await st();
  ok('two moves, no point set yet', s.draft.pts.length === 3);
  await keys('Space'); s = await st(); const a = s.draft.pts[2], z = s.draft.pts[3];
  ok('one set point after two moves makes one splayed wall', s.draft.pts.length === 4 && Math.abs(Math.hypot(z.x - a.x, z.y - a.y) - Math.SQRT2 * 2) < 1e-6);
  await keys('45', 'l', '4', 'Enter'); s = await st(); ok('Turn L 45 then length + Enter moves the dot along the turn', s.draft.pts.length === 4 && Math.abs(s.cursor.x - (z.x - 4)) < 1e-6 && Math.abs(s.cursor.y - z.y) < 1e-6);
  await keys('Enter', 'c'); ok('C closes from the last set point', await dlgOpen());
  await p.waitForTimeout(480); await p.click('#dlgLevels [data-level=First]'); await accept(); s = await st();
  ok('first-floor area saved with 5 corners', JSON.stringify(s.areas.map(a => [a.level, a.type, a.pts.length])) && s.areas.length === 3 && s.areas[2].pts.length === 5 && s.areas[2].level === 'First', JSON.stringify(s.areas.map(a => [a.level, a.type, a.pts.length])) + JSON.stringify(s.draft));

  // Undo steps back one set point or move at a time.
  await keys('1', 'ArrowRight', 'Space', '3', 'ArrowRight', 'Space'); await p.click('#kUndo'); s = await st(); ok('undo removes the last set point', s.draft.pts.length === 1);
  await p.click('#kUndo'); await p.click('#kUndo'); s = await st(); ok('undo back past the first point frees the dot', !s.draft);

  const sum = (await p.innerText('#sumtable')).replace(/\s+/g, ' ');
  ok('summary shows the void negative and the totals', /−4\.44 m²/.test(sum) && /Total building area/.test(sum), sum.slice(-90));
  ok('no page errors', errs.length === 0, errs.join(';'));
  await p.keyboard.press('f'); await p.screenshot({ path: path.join(__dirname, '.tmp', 'ui-test.png') }).catch(() => {});
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
