/* Exercise the installed panel module through the normal controls on an isolated simulated rig. */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = fileURLToPath(new URL('../../', import.meta.url));
const screenshots = process.argv.includes('--screenshots');
const output = root + 'docs/design/consolidated/';
const server = spawn(process.env.PYTHON || 'python3', ['demo/server.py', '--port', '0'], {
  cwd: root,
  stdio: ['ignore', 'pipe', 'inherit'],
});
const stdout = createInterface({ input: server.stdout });
let browser;
try {
  const startup = await Promise.race([
    once(stdout, 'line'),
    once(server, 'exit').then(() => {
      throw Error('Disposable simulator exited before startup');
    }),
  ]);
  const origin = startup[0].match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_BIN });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: 'dark',
    serviceWorkers: 'block',
  });
  await context.route('**/*', (route) =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
  );
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  let acceptDialog = true;
  let lastDialog = '';
  page.on('dialog', async (dialog) => {
    lastDialog = dialog.message();
    if (acceptDialog) await dialog.accept();
    else await dialog.dismiss();
  });
  const get = (action, id) =>
    page
      .locator('[data-act="' + action + '"]' + (id == null ? '' : '[data-id="' + id + '"]'))
      .filter({ visible: true });
  const field = (key) => page.locator('[data-desk="' + key + '"]').filter({ visible: true });
  const settle = () =>
    page.waitForFunction(() => {
      const panel = document.querySelector('grandha-panel');
      return panel?.data && !panel.busy;
    });
  const act = async (name, id) => {
    await get(name, id).first().click();
    await settle();
  };
  const desk = (name, id) => act('desk-' + name, id);
  const mode = (id) => desk('workspace-view', id);
  const nav = async (name) => {
    const link = page.locator('nav [data-act="nav"][data-id="' + name + '"]');
    if (!(await link.isVisible())) await act('menu');
    await link.click();
    await settle();
  };
  const state = async () => {
    const r = await page.request.post(origin + '/api', { data: { type: 'lighting_studio/bootstrap' } });
    assert.equal(r.status(), 200);
    return r.json();
  };
  const buffer = () =>
    page.locator('grandha-panel').evaluate((el) => ({
      selected: el.desk.selected,
      order: el.desk.order,
      looks: el.desk.looks,
      name: el.desk.recordName,
      timing: [el.desk.motionTemplate, el.desk.motionFade, el.desk.motionHold, el.desk.motionDistribution],
    }));
  const shot = async (name) => {
    if (!screenshots) return;
    // Let the current compiler result paint, and leave the pointer on the desk title.
    // Otherwise an intermediate "Preparing fixture timing" image can replace the lanes.
    await page.locator('.desk-title h2').click();
    await page.mouse.move(6, 6);
    await page.waitForFunction(() => {
      const p = document.querySelector('grandha-panel');
      const plan = (p.simOrigin === 'desk' && p.plan) || p.timelinePlan;
      return (
        plan?.fixture_ids.length > 0 &&
        p.shadowRoot.querySelectorAll('[data-timeline-fixture]').length === plan.fixture_ids.length
      );
    });
    if (name === 'programmer-laptop') {
      // Reveal the controls and all six compiled lanes in the laptop's scrollable work area.
      await get('desk-simulate-motion').scrollIntoViewIfNeeded();
      await get('desk-simulate-motion').click({ trial: true });
    }
    await mkdir(output, { recursive: true });
    await page.screenshot({ path: output + name + '.png', animations: 'disabled' });
  };
  const fit = async () => {
    const [width, documentWidth, panelOverflow] = await page.locator('grandha-panel').evaluate((el) => {
      const main = el.shadowRoot.querySelector('main');
      return [innerWidth, document.documentElement.scrollWidth, main.scrollWidth - main.clientWidth];
    });
    assert.ok(documentWidth <= width && panelOverflow < 2, 'Workspace overflow at ' + width + ' CSS px');
  };
  const visibleSelectedIds = () =>
    get('desk-fixture').evaluateAll((els) =>
      els.filter((el) => el.getAttribute('aria-pressed') === 'true').map((el) => el.dataset.id),
    );
  const sameBuffer = async (expected) => assert.deepEqual(await buffer(), expected);
  await page.goto(origin + '/?workspace=programmer');
  await settle();
  await mode('worksheet');
  const initial = await state();
  const g = initial.groups.find((x) => x.name === 'Kitchen pendants');
  const ids = g.fixture_ids;
  const even = ids.filter((_, i) => i % 2 === 1);
  const layout = initial.layouts.find((x) => x.name === 'Kitchen');
  const preset = (name) => initial.presets.find((x) => x.name === name).id;
  // Start empty so each of the six recorded values has a visible provenance.
  await desk('clear');
  await desk('group', g.id);
  await desk('preset', preset('Red'));
  await desk('preset', preset('60% intensity'));
  await desk('even');
  await field('recordName').fill('Christmas alternating look');
  const chosen = await buffer();
  assert.deepEqual(chosen.selected, even);
  assert.deepEqual(chosen.order, ids);
  assert.deepEqual(await visibleSelectedIds(), even);
  await mode('layout');
  await sameBuffer(chosen);
  assert.deepEqual(await visibleSelectedIds(), even);
  await desk('workspace-layer', 'reported');
  assert.match(await get('desk-fixture', ids[1]).innerText(), /59%/);
  await desk('workspace-layer', 'programmed');
  assert.match(await get('desk-fixture', ids[1]).innerText(), /60%/);
  await sameBuffer(chosen);
  await field('attrHex').fill('#00ff00');
  await mode('worksheet');
  assert.equal((await field('attrHex').inputValue()).toLowerCase(), '#00ff00');
  assert.deepEqual(
    (await buffer()).looks,
    chosen.looks,
    'Staged inspector inputs need Set before applying',
  );
  await mode('layout');
  await desk('colour');
  await field('motionScope').selectOption('programmed');
  const coloured = await buffer();
  ids.forEach((id, i) =>
    assert.deepEqual(coloured.looks[id], {
      rgb_color: i % 2 ? [0, 255, 0] : [255, 0, 0],
      brightness_pct: 60,
    }),
  );
  await mode('worksheet');
  await sameBuffer(coloured);
  for (const [i, id] of ids.entries()) {
    const row = await get('desk-fixture', id).innerText();
    assert.match(row, /59%/);
    assert.match(row, /60%/);
    assert.match(row, i % 2 ? /#00ff00/i : /#ff0000/i);
  }
  for (const view of ['worksheet', 'layout', 'split']) {
    await mode(view);
    await sameBuffer(coloured);
    await fit();
    await shot('programmer-' + view);
  }
  // An action on either side of Split must update both visible representations.
  const copies = get('desk-fixture', ids[0]);
  assert.equal(await copies.count(), 2);
  await copies.last().focus();
  await page.keyboard.press('Space');
  await settle();
  assert.deepEqual(await copies.evaluateAll((els) => els.map((el) => el.getAttribute('aria-pressed'))), [
    'true',
    'true',
  ]);
  assert.ok(
    await copies.last().evaluate((el) => el === el.getRootNode().activeElement),
    'Focus left the selected plot fixture during rerender',
  );
  await page.keyboard.press('Space');
  await settle();
  await sameBuffer(coloured);
  await mode('worksheet');
  for (const [width, height, name] of [
    [1280, 800, 'laptop'],
    [390, 844, 'phone'],
  ]) {
    await page.setViewportSize({ width, height });
    await fit();
    assert.ok(await get('stop-all').isVisible());
    if (name === 'laptop') {
      await desk('simulate-motion');
      await page.locator('[data-sim-state]').filter({ hasText: 'Running' }).waitFor();
      await act('stop-sim');
      assert.deepEqual((await state()).diagnostics.commands, initial.diagnostics.commands);
    }
    await shot('programmer-' + name);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await desk('group', g.id);
  await field('motionFade').fill('1.5');
  await field('motionHold').fill('4');
  await field('motionDistribution').selectOption('repeat');
  const beforeChase = await buffer();
  assert.deepEqual(
    beforeChase.timing.slice(1).map(String),
    ['1.5', '4', 'repeat'],
    'The visible timing edits must survive blurring each field',
  );
  await mode('layout');
  await sameBuffer(beforeChase);
  await mode('split');
  await sameBuffer(beforeChase);
  // Open the detailed editor, then return to the same unsaved look and presentation.
  await desk('guided');
  await page.locator('[data-bind="name"]').waitFor();
  await act('cancel');
  await get('desk-workspace-view').first().waitFor();
  await sameBuffer(beforeChase);
  await field('motionScope').selectOption('programmed');
  await field('recordType').selectOption('effect');
  await field('recordName').fill('Christmas alternating chase');
  await desk('simulate-motion');
  // The desk can also request a passive timeline compile. Check the active simulation itself.
  const compiled = await page.locator('grandha-panel').evaluate((el) => el.simOrigin === 'desk' && el.plan);
  assert.ok(compiled, 'The on-screen simulation must use a compiled plan');
  assert.equal(compiled.cycle_duration, 11);
  assert.deepEqual(compiled.fixture_ids, ids);
  const timeline = page.locator('[data-desk-timeline]');
  await timeline.locator('[data-sim-state]').filter({ hasText: 'Running' }).waitFor();
  assert.deepEqual(
    await timeline
      .locator('[data-timeline-fixture]')
      .evaluateAll((els) => els.map((el) => el.dataset.timelineFixture)),
    ids,
  );
  // Capture the first fade in progress, after the on-screen playback clock has advanced.
  if (screenshots)
    await page.waitForFunction(() => {
      const panel = document.querySelector('grandha-panel');
      return panel.simPlaying && performance.now() - panel.simStart > 1100;
    });
  await desk('workspace-layer', 'simulation');
  if (screenshots)
    await page.waitForFunction(() => {
      const p = document.querySelector('grandha-panel');
      return [...p.shadowRoot.querySelectorAll('.fw-plot [data-fw-percent]')].some((el) =>
        el.textContent.includes('%'),
      );
    });
  await shot('running-chase');
  assert.deepEqual((await state()).diagnostics.commands, initial.diagnostics.commands);
  await desk('store');
  const saved = await state();
  const chase = saved.effects.find((row) => row.name === 'Christmas alternating chase');
  assert.equal(chase.fade, 1.5);
  assert.equal(chase.hold, 4);
  assert.equal(chase.distribution, 'repeat');
  assert.deepEqual(
    chase.steps.map((step) => [step.rgb_color, step.brightness_pct]),
    [
      [[255, 0, 0], 60],
      [[0, 255, 0], 60],
    ],
  );
  assert.equal(saved.revision, initial.revision + 1);
  await desk('clear');
  assert.deepEqual((await buffer()).looks, {});
  await field('recallId').selectOption(chase.id);
  await desk('recall');
  assert.equal(Number(await field('motionFade').inputValue()), 1.5);
  assert.equal(Number(await field('motionHold').inputValue()), 4);
  assert.equal(await field('motionDistribution').inputValue(), 'repeat');
  await desk('assign-executor');
  await field('execName').fill('Kitchen evening');
  await field('execOccasion').fill('December');
  assert.equal(await field('execEffect').inputValue(), chase.id);
  await desk('exec-save');
  const assigned = await state();
  assert.equal(assigned.revision, saved.revision + 1);
  assert.ok(
    assigned.executors.some(
      (x) => x.effect_id === chase.id && x.name === 'Kitchen evening' && x.page === 'December',
    ),
  );
  assert.deepEqual(assigned.diagnostics.commands, initial.diagnostics.commands);
  assert.deepEqual(assigned.playbacks, []);
  assert.deepEqual(assigned.fixtures, initial.fixtures);
  console.log(
    'PASS six-pendant worksheet/layout/split workflow, screen-only chase compile, store/clear/recall, executor assignment and revision changes',
  );

  await nav('Layouts');
  await desk('layout-new');
  await field('layoutName').fill('Cross-room order');
  await desk('place-select', ids[0]);
  await desk('place-at', '3,0');
  await desk('layout-save');
  const afterLayout = await state();
  const secondLayout = afterLayout.layouts.find((x) => x.name === 'Cross-room order');
  assert.deepEqual(afterLayout.layouts.find((x) => x.id === layout.id).positions, layout.positions);
  assert.deepEqual(secondLayout.positions[ids[0]], [3, 0]);
  assert.deepEqual(Object.keys(secondLayout.positions).sort(), [...ids].sort());
  assert.equal(afterLayout.fixtures.length, initial.fixtures.length);
  await desk('layout-use', secondLayout.id);
  await desk('group', g.id);
  await desk('reverse');
  const manualOrder = await buffer();
  await field('layoutId').selectOption(layout.id);
  await sameBuffer(manualOrder);
  await field('layoutId').selectOption(secondLayout.id);
  await sameBuffer(manualOrder);
  await desk('layout-order');
  const positionOrder = Object.entries(secondLayout.positions)
    .sort(([, a], [, b]) => a[1] - b[1] || a[0] - b[0])
    .map(([id]) => id);
  assert.deepEqual((await buffer()).selected, positionOrder);
  assert.deepEqual((await state()).fixtures, initial.fixtures);
  assert.deepEqual((await state()).diagnostics.commands, initial.diagnostics.commands);
  console.log(
    'PASS reusable logical layouts share six patch UUIDs, position edits stay in the chosen layout, order changes explicitly',
  );

  await mode('worksheet');
  await desk('clear');
  const componentPairs = [
    [11, 37],
    [97, 143],
  ];
  for (const [index, [cold, warm]] of componentPairs.entries()) {
    await desk('fixture', ids[index]);
    await field('attrMode').selectOption('rgbww_color');
    await field('attrHex').fill('#407080');
    await field('attrCold').fill(String(cold));
    await field('attrWarm').fill(String(warm));
    await desk('colour');
    await field('attrPct').fill('63');
    await desk('intensity');
    await desk('fixture', ids[index]);
  }
  await desk('fixture', ids[1]);
  await desk('fixture', ids[0]);
  await mode('layout');
  const whitesBefore = (await buffer()).looks;
  for (const [index, pair] of componentPairs.entries())
    assert.deepEqual(whitesBefore[ids[index]].rgbww_color, [64, 112, 128, ...pair]);
  if (screenshots) {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await mode('split');
    await field('attrMode').selectOption('rgbww_color');
    assert.equal(await field('attrCold').getAttribute('placeholder'), 'Mixed');
    await shot('attribute-controls-rgbww');
    await page.setViewportSize({ width: 1440, height: 900 });
    await mode('layout');
  }
  await field('attrHex').fill('#226644');
  await desk('colour');
  const withRGB = (await buffer()).looks;
  for (const [index, pair] of componentPairs.entries()) {
    assert.deepEqual(withRGB[ids[index]].rgbww_color, [34, 102, 68, ...pair]);
    assert.equal(withRGB[ids[index]].brightness_pct, 63);
  }
  await field('attrValue').fill('20');
  await desk('colour');
  const withValue = (await buffer()).looks;
  assert.notDeepEqual(withValue, withRGB);
  for (const [index, pair] of componentPairs.entries()) {
    const values = withValue[ids[index]];
    assert.deepEqual(values.rgbww_color.slice(3), pair);
    assert.equal(values.brightness_pct, 63, 'RGB value is independent of fixture brightness');
  }
  await field('recordType').selectOption('static');
  await field('recordName').fill('Two calibrated whites');
  await desk('store');
  const stage = await state();
  const still = stage.effects.find((x) => x.name === 'Two calibrated whites');
  assert.deepEqual(still.steps[0].fixture_values, withValue);
  await desk('clear');
  await field('recallId').selectOption(still.id);
  await desk('recall');
  assert.deepEqual((await buffer()).looks, withValue);
  assert.deepEqual(stage.fixtures, initial.fixtures);
  assert.deepEqual(stage.diagnostics.commands, initial.diagnostics.commands);
  console.log(
    'PASS RGBWW colour edits and HSV value retain distinct white components and recorded fixture brightness through storage and recall',
  );

  acceptDialog = false;
  await desk('live');
  assert.match(lastDialog, /2.*fixture/i);
  assert.deepEqual((await state()).diagnostics.commands, initial.diagnostics.commands);
  assert.deepEqual((await state()).playbacks, []);
  acceptDialog = true;
  await desk('live');
  const active = (await state()).playbacks;
  assert.equal(active.length, 1);
  assert.ok(active[0].preview);
  const leased = await buffer();
  for (const view of ['worksheet', 'split', 'layout']) {
    await mode(view);
    await sameBuffer(leased);
    assert.ok(await page.locator('[data-live-banner]').isVisible());
    const live = await state();
    assert.deepEqual(
      live.playbacks.map((p) => p.id),
      [active[0].id],
    );
    assert.deepEqual(live.playbacks[0].fixture_ids, active[0].fixture_ids);
    assert.equal(live.revision, stage.revision);
  }
  await desk('release');
  assert.deepEqual((await state()).playbacks, []);
  console.log(
    'PASS declining live sends zero commands; changing presentation preserves the same bounded lease and targets until Release',
  );

  // A second operator edits the same saved object through the ordinary Library editor.
  const other = await context.newPage();
  await other.goto(origin);
  await other.locator('nav [data-act="nav"][data-id="Library"]').click();
  await other.locator('[data-act="desk-lib-tab"][data-id="Effects"]').click();
  await other.locator('[data-act="edit-effect"][data-id="' + still.id + '"]').click();
  await other.locator('[data-bind="name"]').fill('Calibration from another operator');
  await other.locator('[data-act="save"]').click();
  await other.waitForFunction(() => !document.querySelector('grandha-panel').draft);
  const newer = await state();
  assert.equal(newer.revision, stage.revision + 1);
  assert.equal(newer.effects.find((e) => e.id === still.id).name, 'Calibration from another operator');
  await other.close();
  await field('attrPct').fill('71');
  await desk('intensity');
  await desk('update');
  await get('reload-draft').waitFor();
  assert.equal((await state()).revision, newer.revision);
  assert.deepEqual(
    (await state()).effects.find((e) => e.id === still.id),
    newer.effects.find((e) => e.id === still.id),
  );
  assert.equal((await buffer()).looks[ids[0]].brightness_pct, 71);
  console.log(
    'PASS a stale recalled-programming update preserves both the newer library object and the local edits',
  );

  // A new document reads the preferred presentation from local storage.
  await page.reload();
  await settle();
  assert.equal(await get('desk-workspace-view', 'layout').getAttribute('aria-pressed'), 'true');
  assert.equal((await state()).revision, newer.revision);
  assert.deepEqual(errors, []);
} finally {
  server.kill('SIGTERM');
  stdout.close();
  await browser?.close();
}
