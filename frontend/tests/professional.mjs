import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

export async function professionallyProgramme(page, nav, act, state, captureDir) {
  const first = await state();
  const group = first.groups.find((g) => g.name === 'Kitchen pendants');
  const preset = (name) => first.presets.find((p) => p.name === name).id;
  const button = async (name, id) => {
    await page.locator('[data-act="desk-' + name + '"][data-id="' + id + '"]').click();
    await page.waitForFunction(() => !document.querySelector('grandha-panel').busy);
  };
  const input = (name) => page.locator('[data-desk="' + name + '"]');
  const ws = async (op, params) =>
    page.evaluate(
      async ({ op, params }) => {
        const r = await fetch('/api', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'lighting_studio/' + op, ...params }),
        });
        const json = await r.json();
        if (!r.ok) throw Error(json.error);
        return json;
      },
      { op, params },
    );
  await nav('Programmer');
  await button('group', group.id);
  await button('preset', preset('Red'));
  await button('preset', preset('60% intensity'));
  await act('desk-even');
  await button('preset', preset('Green'));
  assert.equal(await input('attrRGB').inputValue(), '#00ff00');
  assert.equal(await input('attrPct').inputValue(), '60');
  await input('recordName').fill('Christmas alternating look');
  await act('desk-store');
  const version = await state(),
    look = version.effects.find((e) => e.name === 'Christmas alternating look');
  assert.ok(look, await page.locator('[role="alert"]').textContent());
  group.fixture_ids.forEach((id, i) =>
    assert.deepEqual(look.steps[0].fixture_values[id], {
      rgb_color: i % 2 ? [0, 255, 0] : [255, 0, 0],
      brightness_pct: 60,
    }),
  );
  assert.deepEqual(version.diagnostics.commands, first.diagnostics.commands);
  await act('desk-clear');
  await input('recallId').selectOption(look.id);
  await act('desk-recall');
  assert.ok(
    await page
      .locator('[data-act="desk-fixture"]')
      .nth(1)
      .innerText()
      .then((txt) => txt.includes('#00FF00') && txt.includes('60%')),
  );
  await act('desk-even');
  await act('desk-invert');
  const selected = () =>
    page
      .locator('[data-act="desk-fixture"][aria-pressed="true"]')
      .evaluateAll((els) => els.map((el) => el.dataset.id));
  assert.deepEqual(
    await selected(),
    group.fixture_ids.filter((_, i) => i % 2 === 0),
  );
  await act('desk-next');
  assert.deepEqual(await selected(), [group.fixture_ids[5]]);
  await act('desk-next');
  assert.deepEqual(await selected(), [group.fixture_ids[0]]);
  await act('desk-previous');
  assert.deepEqual(await selected(), [group.fixture_ids[5]]);
  await input('area').selectOption('Kitchen');
  await act('desk-area');
  assert.deepEqual(await selected(), group.fixture_ids);
  assert.match(await page.locator('[data-act="desk-fixture"]').nth(1).innerText(), /#00FF00/);
  await act('desk-live');
  const oldLease = (await state()).playbacks[0].id;
  assert.match(await page.locator('[data-live-banner]').innerText(), /Simulated live preview active/);
  assert.match(await page.locator('[data-preview-targets]').innerText(), /Pendant 06/);
  await input('attrPct').fill('42');
  await act('desk-intensity');
  await act('desk-reapply');
  const fresh = (await state()).playbacks;
  assert.equal(fresh.length, 1);
  assert.notEqual(fresh[0].id, oldLease);
  await act('desk-release');
  assert.equal((await state()).playbacks.length, 0);
  await button('preset', preset('60% intensity'));
  await button('group', group.id);
  await act('desk-guided');
  await page.locator('[data-bind="name"]').fill('Party chase');
  await act('simulate');
  assert.equal(await page.evaluate(() => document.querySelector('grandha-panel').plan.cycle_duration), 10);
  assert.equal(await page.locator('.compiled-timing li').count(), 2);
  assert.match(await page.locator('.compiled-timing figcaption').innerText(), /10 s/);
  if (captureDir) {
    await act('pause-sim');
    await page.locator('grandha-panel main').evaluate((main) => main.scrollTo(0, 0));
    await page.screenshot({ path: captureDir + '/after-effect-editor.png' });
  }
  await act('stop-sim');
  await act('save');
  const chase = (await state()).effects.find((e) => e.name === 'Party chase');
  await nav('Playbacks');
  await act('desk-exec-new');
  await input('execName').fill('Party colour');
  await input('execOccasion').fill('Christmas 2026');
  await input('execEffect').selectOption(chase.id);
  await act('desk-exec-save');
  await page.locator('.executors [data-act="play"][data-id="' + chase.id + '"]').click();
  await page.waitForFunction(() => !document.querySelector('grandha-panel').busy);
  assert.equal((await state()).playbacks[0].id, chase.id);
  const [restoreDialog] = await Promise.all([page.waitForEvent('dialog'), act('desk-restore')]);
  assert.match(restoreDialog.message(), /Pendant 01/);
  assert.match(restoreDialog.message(), /Pendant 06/);
  assert.doesNotMatch(restoreDialog.message(), /Accent/);
  assert.equal((await state()).playbacks.length, 0);
  console.log('PASS professional A, B, D and seasonal executor assignment, launch and restore');
  await nav('Programmer');
  await input('recordType').selectOption('sequence');
  await input('recordName').fill('Party sequence');
  await input('firstCue').fill('Arrival');
  await act('desk-store');
  const sequence = (await state()).effects.find((e) => e.name === 'Party sequence');
  assert.ok(sequence);
  await button('preset', preset('Green'));
  await input('recordType').selectOption('cue');
  await input('recordDest').selectOption(sequence.id);
  await input('recordName').fill('Party green');
  await act('desk-store');
  await input('attrMode').selectOption('color_temp_kelvin');
  await input('attrKelvin').fill('2700');
  await act('desk-colour');
  await input('recordName').fill('Warm white');
  await act('desk-store');
  const stored = (await state()).effects.find((e) => e.id === sequence.id);
  assert.deepEqual(
    stored.steps.map((s) => s.name),
    ['Arrival', 'Party green', 'Warm white'],
  );
  await nav('Sequences');
  await button('go', sequence.id);
  assert.equal((await state()).playbacks[0].step, 1);
  await button('go', sequence.id);
  assert.equal((await state()).playbacks[0].step, 2);
  await button('go', sequence.id);
  assert.equal((await state()).playbacks[0].step, 3);
  await act('stop-all');
  await nav('Layouts');
  await act('desk-layout-edit');
  await button('place-select', group.fixture_ids[0]);
  await button('place-at', '3,0');
  await act('desk-layout-save');
  assert.deepEqual((await state()).layouts[0].positions[group.fixture_ids[0]], [3, 0]);
  await act('desk-layout-use');
  assert.ok(await page.locator('.layout-grid').isVisible());
  const linked = first.effects.find((e) => e.name === 'Christmas chase');
  const before = await ws('control', { action: 'simulate', effect_id: linked.id });
  const red = (await state()).presets.find((p) => p.name === 'Red');
  await nav('Presets');
  await page.locator('[data-act="edit-preset"][data-id="' + red.id + '"]').click();
  await page.locator('[data-hex]').fill('#ff4000');
  await page.locator('[data-hex]').press('Tab');
  await act('save');
  const after = await ws('control', { action: 'simulate', effect_id: linked.id });
  assert.notDeepEqual(before.frames[0].values[0].rgb_color, after.frames[0].values[0].rgb_color);
  console.log(
    'PASS A–E workflow including linked preset recompilation, three recorded manual cues, saved spatial grid',
  );
}

export async function captureProgrammer(page, nav, act, root, designReview = false) {
  await nav('Programmer');
  const desk = (name) => page.locator('[data-act="desk-' + name + '"]');
  await desk('group').filter({ hasText: 'Kitchen pendants' }).click();
  await desk('preset').filter({ hasText: 'Red' }).click();
  await desk('preset').filter({ hasText: '60% intensity' }).click();
  await act('desk-even');
  await desk('preset').filter({ hasText: 'Green' }).click();
  await page.locator('[data-desk="recordName"]').fill('Christmas alternating look');
  const directory = root + (designReview ? 'docs/design' : 'docs/screenshots');
  await mkdir(directory, { recursive: true });
  for (const [width, height] of [
    [1440, 900],
    [768, 1024],
    [1024, 768],
    [1920, 1080],
    [390, 844],
    [320, 640],
  ]) {
    await page.setViewportSize({ width, height });
    const overflow = await page.evaluate(() => {
      const main = document.querySelector('grandha-panel').shadowRoot.querySelector('main');
      return main.scrollWidth - main.clientWidth;
    });
    assert.ok(overflow <= 1, 'Programmer exceeds viewport at ' + width);
    const device = { 390: 'phone', 768: 'tablet', 1440: 'desktop' }[width];
    if (designReview && device) {
      await page.locator('grandha-panel main').evaluate((main) => main.scrollTo(0, 0));
      await page.screenshot({ path: directory + '/after-programmer-' + device + '.png' });
    } else if (!designReview && (width === 390 || width === 1440))
      await page.screenshot({
        path: root + 'docs/screenshots/programmer-' + (width === 390 ? 'mobile' : 'desktop') + '.png',
      });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await act('desk-clear');
}

export async function checkDeskLibrary(page, url, act, state, captureDir) {
  await page.goto(url + '?workspace=programmer');
  await page.getByRole('heading', { name: 'Fixture register' }).waitFor();
  const before = await state();
  await page.evaluate(async (initial) => {
    const panel = document.querySelector('grandha-panel');
    let revision = initial.revision;
    async function save(collection, value) {
      const result = await panel.api('mutate', { collection, op: 'save', value, revision });
      revision = result.revision;
    }
    for (const lamp of initial.discovered) await save('fixtures', { entity_id: lamp.entity_id });
    for (let i = 1; i <= 48; i++)
      await save('presets', { name: 'Tour level ' + i, values: { brightness_pct: i } });
    await panel.reload(true);
  }, before);
  const presets = page.locator('[data-desk-scroll="presets"]');
  await act('desk-patch');
  assert.equal(await page.locator('[data-act="desk-fixture"][aria-pressed="true"]').count(), 16);
  const last = presets.getByRole('button', { name: /Tour level 48/ });
  await last.click();
  await page.waitForFunction(() => !document.querySelector('grandha-panel').busy);
  assert.ok(
    await presets.evaluate((el) => el.scrollTop > 0),
    'Preset position lost after applying a value',
  );
  const filter = page.locator('[data-desk="presetFilter"]');
  await filter.fill('unmatched preset');
  assert.equal(await presets.getByRole('button').count(), 0);
  await filter.fill('Tour level 48');
  assert.equal(await presets.getByRole('button').count(), 1);
  await filter.fill('');
  if (captureDir) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('grandha-panel main').evaluate((main) => main.scrollTo(0, 0));
    await page.screenshot({ path: captureDir + '/after-larger-library.png' });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const menu = page.getByRole('button', { name: 'Toggle navigation' });
  await menu.click();
  assert.equal(await menu.getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('Escape');
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  await page.locator('[data-act="desk-jump"][data-id="desk-record"]').click();
  assert.ok(await page.locator('[data-act="desk-store"]').isVisible());
  await menu.click();
  await menu.press('Tab');
  await page.keyboard.press('Enter');
  await page.getByRole('heading', { name: 'System overview' }).waitFor();
  assert.equal(
    await page.evaluate(
      () => document.querySelector('grandha-panel').shadowRoot.activeElement?.textContent,
    ),
    'System overview',
  );
  await page.goto(url + '?workspace=programmer&example=alternating');
  await page.getByRole('heading', { name: 'Fixture register' }).waitFor();
  assert.equal(await page.locator('[data-act="desk-fixture"][aria-pressed="true"]').count(), 3);
  await act('desk-simulate-look');
  assert.equal(await page.locator('[data-tile]').count(), 6);
  assert.deepEqual((await state()).diagnostics.commands, before.diagnostics.commands);
  assert.deepEqual((await state()).playbacks, before.playbacks);
  console.log(
    'PASS direct Programmer entry, 16 fixtures, 48 extra presets, scroll retention, search and phone navigation',
  );
}
