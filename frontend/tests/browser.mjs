import { professionallyProgramme, captureProgrammer, checkDeskLibrary } from './professional.mjs';
/* Run with Playwright installed for development. Launches only synthetic demo fixtures. */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile } from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = fileURLToPath(new URL('../../', import.meta.url));
const { githubRepository } = JSON.parse(
  await readFile(new URL('../project-links.json', import.meta.url), 'utf8'),
);
const server = spawn(process.env.PYTHON || 'python3', ['demo/server.py', '--port', '0'], {
  cwd: root,
  stdio: ['ignore', 'pipe', 'inherit'],
});
const stdout = createInterface({ input: server.stdout });
const startup = await Promise.race([
  once(stdout, 'line'),
  once(server, 'exit').then(() => {
    throw Error('Demo failed to start');
  }),
]);
const url = startup[0].match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
let browser, context;
const errors = [];
try {
  browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_BIN });
  context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
  const page = await context.newPage();
  page.setDefaultTimeout(7000);
  page.on('pageerror', (err) => errors.push(err.message));
  let dialogAnswer = true;
  page.on('dialog', (d) => (dialogAnswer ? d.accept() : d.dismiss()));
  await page.goto(url);
  const get = (act) => page.locator('[data-act="' + act + '"]');
  const nav = async (name) => {
    const pool = ['Groups', 'Presets', 'Effects'].includes(name);
    const link = page.locator('nav [data-act="nav"][data-id="' + (pool ? 'Library' : name) + '"]');
    if (!(await link.isVisible())) await get('menu').click();
    await link.click();
    await page.waitForFunction(() => !document.querySelector('grandha-panel').busy);
    if (pool) await page.locator('[data-act="desk-lib-tab"][data-id="' + name + '"]').click();
  };
  const act = async (name) => {
    await get(name).first().click();
    await page.waitForFunction(() => !document.querySelector('grandha-panel').busy);
  };
  const heading = async (name) => page.getByRole('heading', { name, exact: true }).waitFor();
  const state = () =>
    page.evaluate(
      async () =>
        await (
          await fetch('/api', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'lighting_studio/bootstrap' }),
          })
        ).json(),
    );
  await heading('System overview');
  assert.equal((await state()).fixtures.length, 6);
  assert.equal((await state()).discovered.length, 10);
  await page.locator('.metrics [data-id="Groups"]').click();
  await heading('Ordered groups');
  await act('duplicate-group');
  assert.equal(await page.locator('[data-bind="number"]').inputValue(), '');
  await act('cancel');
  await nav('Overview');
  await page.locator('.metrics [data-id="Effects"]').click();
  await heading('Effect library');
  const designReview = process.argv.includes('--design-review');
  const captureDir = designReview ? root + 'docs/design' : null;
  if (process.argv.includes('--screenshots') || designReview)
    await captureProgrammer(page, nav, act, root, designReview);
  await nav('Effects');
  await act('edit-effect');
  await heading('Edit effect');
  await act('simulate');
  await page.waitForFunction(() =>
    document
      .querySelector('grandha-panel')
      .shadowRoot.querySelector('[data-sim-state]')
      .textContent.includes('Running'),
  );
  assert.equal(await page.locator('[data-tile]').count(), 6);
  assert.equal((await state()).playbacks.length, 0);
  await page.waitForTimeout(2200);
  const captures = process.argv.includes('--screenshots');
  if (captures) {
    await mkdir(root + 'docs/screenshots', { recursive: true });
    await page.screenshot({ path: root + 'docs/screenshots/step-editor-desktop.png' });
  }
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    const dimensions = await page.evaluate(() => {
      const main = document.querySelector('grandha-panel').shadowRoot.querySelector('main');
      return [document.documentElement.scrollWidth, main.clientWidth, main.scrollWidth, innerWidth];
    });
    assert.ok(
      dimensions[0] <= width && dimensions[2] <= dimensions[1] + 1,
      'Unexpected overflow at ' + width + ': ' + dimensions.join('/'),
    );
    assert.ok(await get('stop-all').isVisible());
  }
  await page.setViewportSize({ width: 390, height: 844 });
  if (await page.locator('[data-disclosure="inspector"]').evaluate((el) => el.open))
    await page.locator('[data-disclosure="inspector"] summary').click();
  if (captures) await page.screenshot({ path: root + 'docs/screenshots/step-editor-mobile.png' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await act('pause-sim');
  await act('restart-sim');
  await act('stop-sim');
  await act('cancel');
  await heading('Effect library');
  await act('play');
  await nav('Playbacks');
  await heading('Playbacks');
  assert.equal((await state()).playbacks.length, 1);
  await page.reload();
  await heading('System overview');
  assert.equal((await state()).playbacks.length, 1);
  await nav('Playbacks');
  await get('restart').filter({ visible: true }).first().click();
  await page.waitForFunction(() => !document.querySelector('grandha-panel').busy);
  await act('stop-all');
  assert.equal((await state()).playbacks.length, 0);
  console.log('PASS simulator, five responsive sizes, saved playback, restart and browser independence');
  await nav('Patch');
  await heading('Fixture patch');
  await act('patch');
  assert.equal((await state()).fixtures.length, 7);
  await nav('Groups');
  await act('new-group');
  await page.locator('[data-bind="name"]').fill('Browser group');
  const members = page.locator('[data-member]');
  await members.nth(0).check();
  await members.nth(1).check();
  const ids = await page
    .locator('[data-member]:checked')
    .evaluateAll((els) => els.map((el) => el.dataset.member));
  await get('member-up').nth(1).click();
  await act('save');
  await heading('Ordered groups');
  assert.deepEqual(
    (await state()).groups.find((g) => g.name === 'Browser group').fixture_ids,
    ids.reverse(),
  );
  await nav('Presets');
  await act('new-preset');
  await page.locator('[data-bind="name"]').fill('Blue wash');
  await page.locator('[data-hex]').fill('#0055ff');
  await page.locator('[data-hex]').press('Tab');
  await act('save');
  await heading('Preset library');
  assert.deepEqual(
    (await state()).presets.find((p) => p.name === 'Blue wash').values.rgb_color,
    [0, 85, 255],
  );
  console.log('PASS patch, ordered group editing and RGB preset creation');
  await nav('Effects');
  await act('new-effect');
  await act('save');
  assert.match(await page.locator('[role="alert"]').textContent(), /Select a group/);
  await act('dismiss');
  await page.locator('[data-bind="group_id"]').selectOption({ label: 'Browser group · 2 fixtures' });
  await page.locator('[data-bind="type"]').selectOption('sequence');
  await page.locator('[data-bind="steps.0.name"]').fill('First look');
  await page.locator('[data-bind="steps.0.name"]').press('Tab');
  await act('add-step');
  await act('duplicate-step');
  await act('step-up');
  await act('remove-step');
  await page.locator('[data-bind="name"]').fill('Browser cues');
  dialogAnswer = false;
  await nav('Settings');
  await heading('New effect');
  await act('live');
  assert.equal((await state()).playbacks.length, 0);
  dialogAnswer = true;
  await act('live');
  await get('stop-live').waitFor();
  assert.equal((await state()).playbacks.length, 1);
  await act('stop-live');
  assert.equal((await state()).playbacks.length, 0);
  await act('save');
  await heading('Effect library');
  assert.equal((await state()).effects.find((f) => f.name === 'Browser cues').steps.length, 3);
  console.log('PASS validation, sequence editing, unsaved changes, preview confirmation, save');
  await professionallyProgramme(page, nav, act, state, captureDir);
  await nav('Settings');
  await page.locator('[data-bind="preview_timeout"]').fill('1');
  await act('save-settings');
  await nav('Effects');
  await act('edit-effect');
  await act('live');
  await get('stop-live').waitFor();
  await get('stop-live').waitFor({ state: 'hidden', timeout: 10000 });
  assert.equal((await state()).playbacks.length, 0);
  await act('live');
  await get('stop-live').waitFor();
  await nav('Groups');
  assert.equal((await state()).playbacks.length, 0);
  await act('edit-group');
  await page.locator('[data-bind="name"]').fill('Stale client edit');
  await page.evaluate(async () => {
    const ws = async (command, payload = {}) =>
      await (
        await fetch('/api', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'lighting_studio/' + command, ...payload }),
        })
      ).json();
    const s = await ws('bootstrap');
    await ws('mutate', {
      collection: 'groups',
      op: 'save',
      value: { ...s.groups[0], name: 'Other editor won' },
      revision: s.revision,
    });
  });
  await act('save');
  await get('reload-draft').waitFor();
  assert.equal(await page.locator('[data-bind="name"]').inputValue(), 'Stale client edit');
  await act('reload-draft');
  assert.equal(await page.locator('[data-bind="name"]').inputValue(), 'Other editor won');
  await page.locator('[data-bind="name"]').focus();
  await page.locator('[data-member]').first().focus();
  await page.keyboard.press('Space');
  assert.ok(
    await page.evaluate(() =>
      document.querySelector('grandha-panel').shadowRoot.activeElement?.hasAttribute('data-member'),
    ),
  );
  await act('cancel');
  await page.evaluate(() => (document.body.style.colorScheme = 'light'));
  await nav('Patch');
  assert.ok(await get('patch').first().isVisible());
  console.log(
    'PASS preview lease, navigation cleanup, concurrent editor recovery, light theme and keyboard selection',
  );
  await nav('Settings');
  await page.locator('[data-act="help-section"][data-id="community"]').click();
  await page.locator('[data-act="help-open"][data-id="bug_report"]').click();
  await page.locator('[data-help-draft]').fill('Draft contains only user-entered text');
  const download = page.waitForEvent('download');
  await act('help-download');
  assert.equal((await download).suggestedFilename(), 'grandha-bug_report.md');
  await page.locator('[data-disclosure="environment"] summary').click();
  await page.waitForTimeout(2200); // Keep the reviewed disclosure open across a mock subscription tick.
  const shown = await page.locator('.help-environment pre').textContent();
  assert.match(shown, /standalone simulator/);
  assert.doesNotMatch(shown, /light\.|Kitchen pendants|http/);
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: url.replace(/\/$/, '') });
  await act('help-copy-env');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), shown);
  for (const template of ['feature_request', 'bug_report', 'beta_feedback', 'device_compatibility']) {
    await page.locator('[data-act="help-open"][data-id="' + template + '"]').click();
    if (githubRepository) {
      const formLink = page.getByRole('link', { name: 'Open GitHub Issue Form' });
      assert.equal(
        await formLink.getAttribute('href'),
        githubRepository + '/issues/new?template=' + template + '.yml',
      );
      assert.equal(await formLink.getAttribute('rel'), 'noopener noreferrer');
      assert.equal(await formLink.getAttribute('referrerpolicy'), 'no-referrer');
      assert.equal(
        await page.getByRole('link', { name: 'Security reporting policy' }).getAttribute('href'),
        githubRepository + '/blob/main/SECURITY.md',
      );
    } else assert.equal(await page.locator('.community a').count(), 0);
  }
  await page.locator('[data-act="help-open"][data-id="about"]').click();
  assert.match(await page.locator('.community').innerText(), /GPL-3.0-only/);
  if (githubRepository)
    assert.equal(
      await page.getByRole('link', { name: 'Open project document' }).getAttribute('href'),
      githubRepository + '/blob/main/README.md',
    );
  console.log(
    'PASS community form links, private feedback drafts, deliberate local download and reviewed environment copy',
  );
  await page.route('**/api', async (route) => {
    if (route.request().postDataJSON()?.type === 'lighting_studio/bootstrap')
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Test connection interrupted' }),
      });
    else await route.continue();
  });
  await nav('Patch');
  await page.getByRole('alert').waitFor();
  assert.match(await page.getByRole('alert').textContent(), /connection interrupted/);
  await page.unroute('**/api');
  await act('reconnect');
  await heading('Fixture patch');
  await page.keyboard.press('Tab');
  assert.ok(await page.evaluate(() => !!document.querySelector('grandha-panel').shadowRoot.activeElement));
  await checkDeskLibrary(page, url, act, state, captureDir);
  assert.deepEqual(errors, []);
  console.log('PASS explicit API failure, reconnect and keyboard focus · Chrome ' + browser.version());
} finally {
  server.kill('SIGTERM');
  stdout.close();
  await context?.close();
  await browser?.close();
}
