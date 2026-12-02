import test from 'node:test';
import assert from 'node:assert/strict';
import { Programmer } from '../src/programmer.js';
import { panelVersion } from '../src/model.js';
import { environmentInfo, officialUrl, community } from '../src/community.js';
test('sparse fixture programming survives subset selection and exact store/recall', () => {
  const p = new Programmer();
  const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
  p.select(ids, 'group');
  p.apply({ rgb_color: [255, 0, 0] });
  p.apply({ brightness_pct: 60 });
  p.subset('even');
  p.apply({ rgb_color: [0, 255, 0] });
  const effect = { ...p.asEffect('Christmas'), id: 'look' };
  assert.deepEqual(effect.fixture_ids, ids);
  ids.forEach((id, i) =>
    assert.deepEqual(effect.steps[0].fixture_values[id], {
      rgb_color: i % 2 ? [0, 255, 0] : [255, 0, 0],
      brightness_pct: 60,
    }),
  );
  p.clear();
  p.recall(effect, 0, { fixtures: ids.map((id) => ({ id })), presets: [], revision: 5 });
  assert.deepEqual(p.looks, effect.steps[0].fixture_values);
  p.subset('odd');
  p.clearValues();
  assert.deepEqual(p.ids(), ['b', 'd', 'f']);
});
test('copy profile excludes private fields, raw errors, local version suffixes and malformed versions', () => {
  const data = {
    fixtures: [{ id: 'secret-identifier', name: 'Household', available: true }],
    effects: [],
    playbacks: [],
    diagnostics: {
      warnings: ['192.0.2.1'],
      token: 'secret',
      version: panelVersion + '+house-label',
      home_assistant_version: '192.0.2.1',
    },
  };
  const txt = environmentInfo(data, false);
  assert.ok(txt.includes(panelVersion));
  assert.match(txt, /Home Assistant Unavailable/);
  assert.doesNotMatch(txt, /secret|192\.|Household|house-label/);
});
test('form links require an approved canonical HTTPS GitHub repository; private builds have none', () => {
  const path = 'issues/new?template=bug_report.yml';
  assert.equal(officialUrl(null, path), null);
  assert.equal(officialUrl('https://unrelated.invalid/test/repo', path), null);
  assert.equal(
    officialUrl('https://github.com/danoev/GrandHA', path),
    'https://github.com/danoev/GrandHA/' + path,
  );
  const ui = {
    helpKey: 'bug_report',
    helpDrafts: {},
    data: { diagnostics: {}, fixtures: [], effects: [], playbacks: [] },
    hasAttribute: () => true,
  };
  const repository = 'https://github.com/danoev/GrandHA';
  for (const template of ['feature_request', 'bug_report', 'beta_feedback', 'device_compatibility']) {
    ui.helpKey = template;
    assert.ok(!community(ui, null).includes('href='));
    const html = community(ui, repository);
    assert.ok(html.includes('href="' + repository + '/issues/new?template=' + template + '.yml"'));
    assert.ok(html.includes('href="' + repository + '/blob/main/SECURITY.md"'));
  }
});
test('selection scope wraps and inverts without altering stored programmer values', () => {
  const p = new Programmer(),
    rows = [
      { id: 'a', area: 'Kitchen' },
      { id: 'b', area: 'Hall' },
      { id: 'c', area: 'Kitchen' },
    ];
  p.selectTool('next', rows);
  assert.deepEqual(p.selected, ['a']);
  p.apply({ brightness_pct: 45 });
  p.selectTool('previous', rows);
  assert.deepEqual(p.selected, ['c']);
  p.selectTool('invert', rows);
  assert.deepEqual(p.selected, ['a', 'b']);
  p.area = 'Kitchen';
  p.selectTool('area', rows);
  assert.deepEqual(p.selected, ['a', 'c']);
  p.selectTool('next', rows);
  assert.deepEqual(p.selected, ['a']);
  p.selectTool('patch', rows);
  assert.deepEqual(p.selected, ['a', 'b', 'c']);
  assert.deepEqual(p.values(), { a: { brightness_pct: 45 } });
});
