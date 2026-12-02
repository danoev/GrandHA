import assert from 'node:assert/strict';
import test from 'node:test';
import { Programmer } from '../src/programmer.js';
import {
  fixtureWorkspace,
  fixtureWorkspaceAction,
  fixtureWorkspaceInput,
  paintFixtureWorkspace,
} from '../src/fixture-workspace.js';

function studio() {
  const fixtures = ['a', 'b', 'c', 'd'].map((id, i) => ({
    id,
    name: 'Fixture ' + id.toUpperCase(),
    number: i + 1,
    available: i !== 3,
    state: 'on',
    brightness: 150,
    rgb_color: [255, 220, 120],
    area: i % 2 ? 'Garden' : 'Kitchen',
  }));
  const desk = new Programmer();
  desk.fixtureView = 'worksheet';
  desk.select(['c', 'b', 'a'], 'group');
  desk.apply({ rgbww_color: [12, 34, 56, 78, 90], brightness_pct: 60 });
  desk.subset('even');
  const ui = {
    desk,
    deskLive: 'lease',
    view: 'Programmer',
    draftEffect: { name: 'Unsaved', fade: 5, hold: 2 },
    data: {
      fixtures,
      playbacks: [],
      layouts: [
        {
          id: 'linear',
          name: 'Long line',
          number: 1,
          positions: { a: [12, 0], b: [1, 0], c: [0, 1], missing: [31, 31] },
        },
        { id: 'circle', name: 'Garden circle', number: 2, positions: { a: [1, 2], d: [1, 0] } },
      ],
    },
    render() {},
  };
  return ui;
}
const selectLayout = (ui, id) =>
  fixtureWorkspaceInput(ui, { dataset: { desk: 'layoutId' }, value: id }, true);
function record(ui) {
  return structuredClone({
    selected: ui.desk.selected,
    order: ui.desk.order,
    group: ui.desk.group,
    looks: ui.desk.looks,
    dirty: ui.desk.changed,
    live: ui.deskLive,
    effect: ui.draftEffect,
  });
}

test('worksheet, split, layout choice and the existing layout workspace share one desk', () => {
  const ui = studio(),
    baseline = record(ui);
  for (const mode of ['worksheet', 'split', 'layout']) {
    assert.equal(fixtureWorkspaceAction(ui, 'workspace-view', mode), true);
    assert.match(fixtureWorkspace(ui), new RegExp('fw-mode-' + mode));
    assert.deepEqual(record(ui), baseline);
  }
  fixtureWorkspaceAction(ui, 'workspace-layouts');
  assert.equal(ui.view, 'Layouts');
  fixtureWorkspaceAction(ui, 'layout-use', 'circle');
  assert.equal(ui.view, 'Programmer');
  assert.equal(ui.desk.layoutId, 'circle');
  assert.equal(ui.desk.fixtureView, 'layout');
  assert.match(fixtureWorkspace(ui), /Garden circle fixture positions/);
  assert.deepEqual(record(ui), baseline);
  selectLayout(ui, 'linear');
  const html = fixtureWorkspace(ui);
  assert.match(html, /grid-column:14;grid-row:2[^>]+data-id="a"/);
  assert.match(html, /1 saved position references a fixture missing from the patch/);
  assert.match(html, /Outside this layout · 1/);
  fixtureWorkspaceAction(ui, 'workspace-unplaced');
  assert.match(fixtureWorkspace(ui), /data-id="d"[^>]*data-fixture-surface="unplaced"/);
  assert.deepEqual(record(ui), baseline);
});

test('explicit row-major order follows saved coordinates and leaves sparse values and other layouts intact', () => {
  const ui = studio();
  const layouts = structuredClone(ui.data.layouts),
    before = record(ui);
  selectLayout(ui, 'linear');
  assert.equal(fixtureWorkspaceAction(ui, 'layout-order'), true);
  assert.deepEqual(ui.desk.order, ['b', 'a', 'c']);
  assert.deepEqual(ui.desk.selected, ['b', 'a', 'c']);
  assert.equal(ui.desk.group, null);
  selectLayout(ui, 'circle');
  assert.deepEqual(ui.desk.selected, ['b', 'a', 'c']);
  fixtureWorkspaceAction(ui, 'layout-order');
  assert.deepEqual(ui.desk.selected, ['d', 'a']);
  assert.deepEqual(ui.desk.looks, before.looks);
  assert.equal(ui.deskLive, 'lease');
  assert.deepEqual(ui.data.layouts, layouts);
  selectLayout(ui, '');
  fixtureWorkspaceAction(ui, 'layout-order');
  assert.deepEqual(ui.desk.selected, ['a', 'b', 'c', 'd']);
});

test('reported, sparse staged channels and simulated output remain distinguishable in both surfaces', () => {
  const ui = studio();
  ui.desk.fixtureView = 'split';
  ui.simOrigin = 'desk';
  ui.plan = { fixture_ids: ['b'] };
  let html = fixtureWorkspace(ui);
  assert.match(html, /HA reported/);
  assert.match(html, /on 59%/);
  assert.match(html, /Unavailable/);
  assert.match(html, /RGBWW 12\/34\/56\/78\/90/);
  assert.match(html, /data-fixture-surface="plot"/);
  assert.match(html, /data-fixture-surface="worksheet"/);
  assert.match(html, /data-fw-emitter="b"/);
  assert.equal(html.match(/data-fw-sample="b"/g).length, 2);
  assert.doesNotMatch(html, /data-fw-sample="a"/);
  const percent = {},
    style = new Map();
  const sample = {
    dataset: { fwSample: 'b' },
    style: { setProperty: (k, v) => style.set(k, v) },
    querySelector: () => percent,
  };
  const emitter = { ...sample, dataset: { fwEmitter: 'b' } };
  paintFixtureWorkspace(
    { querySelectorAll: (q) => (q === '[data-fw-sample]' ? [sample] : [emitter]) },
    new Map([['b', { color: '#1256aa', brightness: 72, on: true }]]),
  );
  assert.equal(style.get('--sample'), '#1256aa');
  assert.equal(style.get('--level'), 0.72);
  assert.equal(percent.textContent, '72%');
  assert.equal(ui.desk.looks.b.brightness_pct, 60);
  ui.simOrigin = 'editor';
  html = fixtureWorkspace(ui);
  assert.doesNotMatch(html, /data-fw-(sample|emitter)=/);
});

test('missing layout falls back to patch geometry and empty patches remain operable', () => {
  const ui = studio();
  ui.view = 'Programmer';
  ui.desk.fixtureView = 'layout';
  selectLayout(ui, 'deleted');
  const html = fixtureWorkspace(ui);
  assert.match(html, /saved layout was removed/);
  assert.match(html, /Patch grid fixture positions/);
  assert.equal((html.match(/data-fixture-surface="plot"/g) || []).length, 4);
  ui.data.layouts = [];
  ui.data.fixtures = [];
  assert.match(fixtureWorkspace(ui), /Patch fixtures to create a layout/);
  assert.throws(() => fixtureWorkspaceAction(ui, 'layout-order'), /Place fixtures/);
  ui.desk.fixtureView = 'worksheet';
  assert.match(fixtureWorkspace(ui), /Open Patch/);
});

test('presentation changes retain an active simulation and deriving a fresh target order stops it', () => {
  const ui = studio();
  ui.simOrigin = 'desk';
  ui.plan = { fixture_ids: ['b'] };
  let stops = 0;
  ui.haltSim = () => {
    stops++;
    ui.plan = null;
    ui.simOrigin = null;
  };
  fixtureWorkspaceAction(ui, 'workspace-view', 'layout');
  selectLayout(ui, 'circle');
  fixtureWorkspaceAction(ui, 'workspace-layer', 'reported');
  const f = ui.data.fixtures[0];
  f.color_mode = 'color_temp';
  f.color_temp_kelvin = 2800;
  assert.match(fixtureWorkspace(ui), /2800 K/);
  assert.equal(stops, 0);
  assert.equal(ui.plan.fixture_ids[0], 'b');
  fixtureWorkspaceAction(ui, 'layout-order');
  assert.equal(stops, 1);
  assert.equal(ui.plan, null);
  assert.equal(ui.deskLive, 'lease');
});
