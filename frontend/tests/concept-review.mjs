/* Operator comparisons use only the separate, loopback fixture simulator. */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('../../', import.meta.url));
const server = spawn(process.env.PYTHON || 'python3', ['demo/concept_server.py', '--port', '0'], {
  cwd: root,
  stdio: ['ignore', 'pipe', 'inherit'],
});
const lines = createInterface({ input: server.stdout });
let browser;
try {
  const [message] = await Promise.race([
    once(lines, 'line'),
    once(server, 'exit').then(() => {
      throw Error('Simulator exited before startup');
    }),
  ]);
  const base = message.match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined });
  const output = process.argv.includes('--capture');
  const summary = [];
  for (const concept of ['a', 'b', 'c']) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('request', (request) => {
      if (new URL(request.url()).origin !== new URL(base).origin) errors.push('External request');
    });
    const go = (count = 6) => page.goto(base + '?concept=' + concept + '&size=' + count);
    const ready = () =>
      page.waitForFunction(() =>
        document.querySelector('#feedback')?.textContent.includes('Local simulator'),
      );
    const api = () =>
      page.evaluate(async () => {
        const q = new URLSearchParams(location.search);
        return (
          await fetch('/api', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'lighting_studio/bootstrap',
              session: sessionStorage.getItem('grandha-studies-session'),
              concept: q.get('concept'),
              size: Number(q.get('size')),
            }),
          })
        ).json();
      });
    const memory = () =>
      page.evaluate(() =>
        JSON.parse(
          sessionStorage.getItem(
            'grandha-desk-' + new URLSearchParams(location.search).get('concept') + '-6',
          ),
        ),
      );
    const action = (name, id = null) =>
      page
        .locator('button[data-action="' + name + '"]' + (id ? '[data-id="' + id + '"]' : ''))
        .filter({ visible: true })
        .first();
    const bind = (name) =>
      page
        .locator('[data-bind="' + name + '"]')
        .filter({ visible: true })
        .first();
    const click = async (name, id = null) => {
      await action(name, id).click();
    };
    const messageIs = (term) => page.locator('#feedback').filter({ hasText: term }).waitFor();
    const count = (sel) => page.locator(sel).count();
    let interactions = 0;
    await page.addInitScript(() => {
      window.studyScroll = 0;
      document.addEventListener(
        'scroll',
        (ev) => {
          if (!window.measuring) return;
          const el = ev.target === document ? document.scrollingElement : ev.target;
          window.studyScroll = Math.max(window.studyScroll, Math.abs(el.scrollTop || 0));
        },
        true,
      );
    });
    await go();
    await ready();
    await page.evaluate(() => document.fonts.ready);
    if (output) await page.screenshot({ path: root + 'docs/design/concepts/' + concept + '.png' });
    const initial = await api(),
      kitchen = initial.groups.find((g) => g.name === 'Kitchen pendants');
    const preset = (name) => initial.presets.find((p) => p.name === name).id;
    const initialColours = kitchen.fixture_ids.map((_, i) => (i % 2 ? [0, 255, 0] : [255, 0, 0]));
    for (const [width, height] of [
      [1280, 800],
      [1440, 900],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      const layout = await page.evaluate(() => {
        const el = document.documentElement;
        const rect = (sel) => {
          const n = [...document.querySelectorAll(sel)].find((x) => x.getBoundingClientRect().width);
          const r = n.getBoundingClientRect();
          return { top: r.top, bottom: r.bottom };
        };
        return {
          overflow: el.scrollWidth > innerWidth + 1,
          vertical: el.scrollHeight - innerHeight,
          store: rect('[data-action=store]'),
          preview: rect('[data-action=simulate]'),
        };
      });
      assert.equal(layout.overflow, false, concept + ' horizontal overflow at ' + width);
      assert.ok(
        layout.store.top >= 0 && layout.store.bottom <= height + 1,
        concept + ' store outside viewport at ' + width + ' ' + JSON.stringify(layout),
      );
      assert.ok(
        layout.preview.top >= 0 && layout.preview.bottom <= height + 1,
        concept + ' preview outside viewport at ' + width,
      );
      summary.push({ concept, width, height, ...layout });
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await click('clear');
    await messageIs('Programmer cleared');
    await page.evaluate(() => {
      window.measuring = true;
    });
    const op = async (n, id) => {
      interactions++;
      await click(n, id);
    };
    await op('group', kitchen.id);
    await op('preset', preset('Red'));
    await op('preset', preset('60% intensity'));
    await op('even');
    await op('preset', preset('Green'));
    let m = await memory();
    assert.deepEqual(
      m.selected,
      kitchen.fixture_ids.filter((_, i) => i % 2 === 1),
    );
    for (const [i, id] of kitchen.fixture_ids.entries())
      assert.deepEqual(m.looks[id], { rgb_color: initialColours[i], brightness_pct: 60 });
    await op('chase');
    for (const [name, value] of [
      ['fade', '1.5'],
      ['hold', '4'],
    ]) {
      interactions++;
      await bind(name).fill(value);
      await bind(name).press('Tab');
    }
    await op('simulate');
    await messageIs('11 s');
    await page.waitForTimeout(180);
    assert.ok(await count('[data-action="stop-sim"]'));
    assert.deepEqual((await api()).diagnostics.commands, initial.diagnostics.commands);
    await op('store');
    await messageIs('Stored Alternating pendants');
    const stored = (await api()).effects.find((e) => e.name === 'Alternating pendants');
    assert.deepEqual(stored.fixture_ids, kitchen.fixture_ids);
    assert.equal(stored.fade, 1.5);
    assert.equal(stored.hold, 4);
    assert.equal(stored.distribution, 'repeat');
    await op('clear');
    await messageIs('Programmer cleared');
    assert.deepEqual((await memory()).looks, {});
    await op('recall');
    await messageIs('Recalled Alternating pendants');
    m = await memory();
    assert.equal(m.work, 'chase');
    assert.equal(m.hold, 4);
    assert.equal(m.fade, 1.5);
    for (const [i, id] of kitchen.fixture_ids.entries()) {
      assert.deepEqual(m.looks[id].rgb_color, initialColours[i]);
      assert.equal(m.looks[id].brightness_pct, 60);
    }
    await op('assign');
    await messageIs('Assigned Alternating pendants');
    const maxScroll = await page.evaluate(() => {
      window.measuring = false;
      return window.studyScroll;
    });
    const done = await api();
    assert.ok(done.executors.find((x) => x.effect_id === stored.id));
    assert.deepEqual(done.diagnostics.commands, initial.diagnostics.commands);
    assert.equal(done.playbacks.length, 0);
    assert.deepEqual(done.fixtures, initial.fixtures);
    const dialog = async (act, accept) => {
      const next = page.waitForEvent('dialog').then(async (d) => {
        assert.match(d.message(), /6 simulated fixtures/);
        if (accept) await d.accept();
        else await d.dismiss();
      });
      await Promise.all([next, click(act)]);
    };
    await dialog('live', false);
    assert.equal((await api()).playbacks.length, 0);
    await dialog('live', true);
    await messageIs('Simulated audition active');
    await click('release');
    await messageIs('Active simulated runs: 0');
    await dialog('go', true);
    await messageIs('Executor running');
    await click('stop-all');
    await messageIs('Active simulated runs: 0');
    await click('look');
    await bind('name').fill('Stored still');
    await click('store');
    await messageIs('Stored Stored still');
    await click('clear');
    await click('recall');
    await messageIs('Recalled Stored still');
    for (const [i, id] of kitchen.fixture_ids.entries())
      assert.deepEqual((await memory()).looks[id].rgb_color, initialColours[i]);
    console.log(
      'PASS ' +
        concept +
        ': ' +
        interactions +
        ' control activations, 0 workspace changes, max scroll ' +
        maxScroll +
        ' px; static/chase round trips, blind command isolation, audition cancel/release, executor Go/Stop all.',
    );
    for (const size of [24, 50]) {
      await go(size);
      await ready();
      const large = await api();
      assert.equal(large.fixtures.length, size);
      assert.ok(large.presets.length >= 48);
      await click('all');
      await messageIs(size + ' selected');
      await click('preset', large.presets.find((p) => p.name === 'Red').id);
      const query = { a: 'a-preset-query', b: 'b-query', c: 'c-search' }[concept];
      await bind(query).fill('Intensity 98');
      assert.equal(await count('button[data-action="preset"]'), 1);
      await click('preset', large.presets.find((p) => p.name === 'Intensity 98').id);
      const buffer = await page.evaluate(
        ({ concept, size }) => JSON.parse(sessionStorage.getItem('grandha-desk-' + concept + '-' + size)),
        { concept, size },
      );
      assert.equal(buffer.selected.length, size);
      assert.equal(Object.keys(buffer.looks).length, size);
      assert.ok(Object.values(buffer.looks).every((v) => v.brightness_pct === 98));
    }
    await page.setViewportSize({ width: 390, height: 844 });
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      concept + ' phone overflow',
    );
    assert.deepEqual(errors, []);
    await context.close();
  }
  console.log('Layouts:', JSON.stringify(summary));
  console.log('Browser:', browser.version());
} finally {
  server.kill('SIGTERM');
  lines.close();
  await browser?.close();
}
