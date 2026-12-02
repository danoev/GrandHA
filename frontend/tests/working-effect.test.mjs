import test from 'node:test';
import assert from 'node:assert/strict';
import { Programmer } from '../src/programmer.js';
import { draftEffect } from '../src/model.js';

// Exercise the actual panel action with a detached view and a read-only simulator adapter.
let GrandHA;
globalThis.HTMLElement = class {};
globalThis.customElements = {
  get: () => undefined,
  define: (_name, panelClass) => {
    GrandHA = panelClass;
  },
};
await import('../src/panel.js');
delete globalThis.customElements;
delete globalThis.HTMLElement;
function editing() {
  const desk = new Programmer(),
    data = {
      fixtures: [{ id: 'a' }, { id: 'b' }],
      groups: [{ id: 'linked', fixture_ids: ['b', 'a'] }],
      effects: [{ id: 'old', type: 'static' }],
    };
  desk.select(['a', 'b']);
  desk.apply({ rgb_color: [240, 38, 20], brightness_pct: 60 });
  desk.subset('even');
  desk.source = { id: 'old', revision: 1 };
  const draft = {
    ...draftEffect(),
    group_id: 'linked',
    name: 'Winter steps',
    phase: 'none',
    direction: 'reverse',
    repeat: 3,
  };
  delete draft.fixture_ids;
  const calls = [],
    ui = Object.assign(Object.create(GrandHA.prototype), {
      data,
      desk,
      draft,
      kind: 'effects',
      view: 'Programmer',
      programmerEffectEditor: true,
      generation: 1,
      editVersion: 4,
      isConnected: true,
      dirty: true,
      deskLive: 'independent-preview',
      shadowRoot: { querySelector: () => null },
      haltSim() {},
      render() {},
      async api(op, args) {
        calls.push([op, args.action]);
        assert.equal(op, 'control');
        assert.equal(args.action, 'simulate');
        return {};
      },
      async control(action, args) {
        calls.push([action, args.playback_id]);
        assert.equal(action, 'stop');
      },
      async mutate() {
        throw Error('Unexpected storage write');
      },
    });
  return { desk, ui, calls, draft, data };
}
test('detailed effect returns to the current Programmer without storing, driving fixtures, or replacing the staged look', async () => {
  const { desk, ui, calls, draft, data } = editing();
  const look = structuredClone(desk.looks);
  ui.liveId = 'editor-preview';
  await ui.act('use-in-programmer');
  assert.deepEqual(calls, [
    ['control', 'simulate'],
    ['stop', 'editor-preview'],
  ]);
  assert.equal(ui.deskLive, 'independent-preview');
  assert.equal(ui.liveId, null);
  assert.equal(ui.draft, null);
  assert.equal(ui.dirty, false);
  assert.equal(desk.changed, true);
  assert.deepEqual(desk.looks, look);
  assert.deepEqual(desk.order, ['a', 'b']);
  assert.deepEqual(desk.selected, ['b']);
  assert.deepEqual(desk.motionIds(data), ['b', 'a']);
  assert.deepEqual(desk.motionEffect(data), draft);
  assert.equal(desk.recordType, 'effect');
  assert.equal(desk.recordName, 'Winter steps');
  assert.equal(desk.source, null);
  draft.steps[0].rgb_color[0] = 13;
  assert.equal(desk.motionSource.steps[0].rgb_color[0], 255);
});
test('static or sequence type changes cannot transfer into the dynamic timeline', async () => {
  for (const kind of ['static', 'sequence']) {
    const { ui, desk, draft, calls } = editing();
    draft.type = kind;
    await assert.rejects(ui.act('use-in-programmer'), /Use Save/);
    assert.equal(ui.draft, draft);
    assert.equal(desk.motionSource, null);
    assert.deepEqual(calls, []);
  }
});
test('failed compilation, edits during validation, and edits while releasing a lease retain the open draft', async () => {
  const failed = editing();
  failed.ui.api = async () => {
    throw Error('Unsupported on target');
  };
  await assert.rejects(failed.ui.act('use-in-programmer'), /Unsupported/);
  assert.equal(failed.ui.draft, failed.draft);
  for (const during of ['validation', 'release']) {
    const { ui, desk, draft } = editing();
    ui.liveId = 'editor-preview';
    const alter = async () => {
      ui.editVersion++;
      draft.name = 'newer';
    };
    if (during === 'validation') ui.api = alter;
    else ui.control = alter;
    await ui.act('use-in-programmer');
    assert.equal(ui.draft, draft);
    assert.equal(desk.motionSource, null);
    assert.equal(ui.liveId, during === 'validation' ? 'editor-preview' : null);
    assert.equal(ui.deskLive, 'independent-preview');
    assert.match(ui.notice, /changed/i);
  }
});
test('effective timing validates each step, includes stagger and counts the ping-pong return leg', () => {
  const { desk, draft, data } = editing();
  draft.fade = draft.hold = 0;
  draft.direction = 'pingpong';
  draft.steps = [{ hold: 2 }, { fade: 3 }, { hold: 4 }];
  desk.useWorkingMotion(draft, data);
  assert.equal(desk.motionDuration(data), 12);
  assert.equal(desk.motionCaption(data), '12 s cycle');
  desk.motionSource.steps[1] = { fade: 0, hold: 0 };
  assert.equal(desk.motionDuration(data), null);
  desk.motionSource.stagger = 1;
  assert.equal(desk.motionDuration(data), 10);
  desk.motionSource.steps[0].hold = 1000000;
  assert.equal(desk.motionDuration(data), null);
  desk.motionSource.stagger = 0;
  desk.motionSource.mode = 'step';
  desk.motionSource.steps = [{ fade: 10, hold: 0 }];
  assert.equal(desk.motionDuration(data), null);
});
