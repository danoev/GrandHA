import test from 'node:test';
import assert from 'node:assert/strict';
import {
  draftEffect,
  displayHex,
  escapeHtml,
  fixtureCaps,
  fixtureSample,
  templates,
  targetRows,
  shiftItem,
  validatedDraft,
} from '../src/model.js';
import { overview, patch, effectsView, library, playbacks, settings } from '../src/views.js';
import { editView } from '../src/editor.js';

const data = {
  api_version: 1,
  revision: 0,
  fixtures: [],
  discovered: [],
  groups: [],
  presets: [],
  effects: [],
  playbacks: [],
  settings: {},
  diagnostics: {},
};
const ui = { data, search: '', draft: draftEffect(), kind: 'effects', stepIndex: 0, selectionOpen: true };
test('empty workspace and all library views give useful states', () => {
  for (const view of [
    overview,
    patch,
    effectsView,
    (ui) => library(ui, 'groups'),
    (ui) => library(ui, 'presets'),
    playbacks,
    settings,
    editView,
  ])
    assert.ok(view(ui).length > 25);
  assert.match(overview(ui), /Discover fixtures/);
  assert.match(patch(ui), /No matching lights/);
  assert.match(editView(ui), /Patch fixtures before saving/);
});
test('templates require explicit targets and their edits stay local', () => {
  for (const name of Object.keys(templates))
    assert.throws(() => validatedDraft(draftEffect(name), 'effects'), /Select a group/);
  const d = draftEffect();
  d.steps[0].rgb_color[0] = 44;
  assert.equal(draftEffect().steps[0].rgb_color[0], 255);
});
test('labels and fixture data are HTML-escaped', () => {
  assert.equal(escapeHtml('<a x="y">'), '&lt;a x=&quot;y&quot;&gt;');
  const html = patch({
    ...ui,
    data: { ...data, discovered: [{ entity_id: 'light.bad', name: '<iframe>', available: true }] },
  });
  assert.ok(!html.includes('<iframe>'));
  assert.ok(html.includes('&lt;iframe&gt;'));
});
test('ordered selection, group targeting and capability hints', () => {
  const ids = ['b', 'a', 'c'];
  shiftItem(ids, 1, -1);
  assert.deepEqual(ids, ['a', 'b', 'c']);
  shiftItem(ids, 0, -1);
  assert.deepEqual(ids, ['a', 'b', 'c']);
  const fake = { fixtures: ids.map((id) => ({ id })), groups: [{ id: 'g', fixture_ids: ['c', 'b'] }] };
  assert.deepEqual(
    targetRows({ group_id: 'g' }, fake).map((r) => r.id),
    ['c', 'b'],
  );
  assert.deepEqual(
    fixtureCaps({ supported_color_modes: ['rgbww'], supports_brightness: true }).map((c) => c[0]),
    ['DIM', 'RGBWW'],
  );
});
test('compiled plan drives reverse positions, stagger, finite completion and sparse cues', () => {
  const f = { state: 'on', brightness: 255, rgb_color: [0, 0, 0] },
    r = { rgb_color: [255, 0, 0], power: 'on', brightness_pct: 60 };
  const p = {
    fixture_ids: ['a', 'b'],
    cycle_duration: 4,
    frames: [
      { at: 0, step: 1, values: [r, r] },
      { at: 2, step: 2, values: [{ brightness_pct: 10 }, { brightness_pct: 20 }] },
    ],
  };
  const effect = { type: 'sequence', repeat: 1, stagger: 0.5 };
  assert.equal(fixtureSample(p, 1, 0.2, f, effect).color, '#000000');
  assert.equal(fixtureSample(p, 1, 1, f, effect).brightness, 60);
  assert.equal(fixtureSample(p, 1, 3, f, effect).color, '#ff0000');
  assert.equal(fixtureSample(p, 1, 8, f, effect).done, true);
});
test('white channel and Kelvin preview remain approximate and valid CSS', () => {
  assert.equal(displayHex({ rgbww_color: [12, 78, 255, 0, 0] }), '#0c4eff');
  assert.match(displayHex({ color_temp_kelvin: 2700 }), /^#[a-f0-9]{6}$/);
});
test('per-fixture fades pause at a reproducible colour and respect reduced motion', () => {
  const row = { state: 'on', brightness: 255, rgb_color: [0, 0, 0] };
  const p = {
    frames: [
      {
        at: 0,
        step: 1,
        values: [{ rgb_color: [255, 0, 0], brightness_pct: 60, transition: 2, power: 'on' }],
      },
    ],
    cycle_duration: 5,
  };
  const effect = { type: 'static' };
  const halfway = fixtureSample(p, 0, 1, row, effect);
  assert.equal(halfway.color, '#800000');
  assert.equal(halfway.brightness, 80);
  assert.deepEqual(fixtureSample(p, 0, 1, row, effect), halfway);
  assert.equal(fixtureSample(p, 0, 1, row, effect, true).color, '#ff0000');
});
test('simulated cue repeat carry and off-state preservation use backend semantics', () => {
  const row = { state: 'off', brightness: 90, rgb_color: [0, 0, 0] };
  const p = {
    frames: [
      {
        at: 0,
        step: 2,
        values: [{ power: 'preserve', rgb_color: [255, 0, 0] }],
        repeat_values: [{ power: 'on', rgb_color: [0, 100, 200] }],
      },
    ],
    cycle_duration: 2,
  };
  assert.equal(fixtureSample(p, 0, 1, row, { type: 'sequence' }).on, false);
  assert.equal(fixtureSample(p, 0, 3, row, { type: 'sequence' }).color, '#0064c8');
  assert.equal(fixtureSample(p, 0, 3, row, { type: 'sequence' }).step, 1);
});
test('phase starts in the correct frame, shortens the initial transition and leaves global finite duration intact', () => {
  const f = { state: 'on', brightness: 255, rgb_color: [0, 0, 0] };
  const p = {
    cycle_duration: 10,
    phase_offsets: [6],
    frames: [
      { at: 0, duration: 5, step: 1, values: [{ rgb_color: [255, 0, 0], transition: 2, power: 'on' }] },
      { at: 5, duration: 5, step: 2, values: [{ rgb_color: [0, 255, 0], transition: 2, power: 'on' }] },
    ],
  };
  assert.equal(fixtureSample(p, 0, 0.5, f, { type: 'colour_chase', repeat: 1 }).color, '#008000');
  assert.equal(fixtureSample(p, 0, 4, f, { type: 'colour_chase', repeat: 1 }).step, 0);
  assert.equal(fixtureSample(p, 0, 9, f, { type: 'colour_chase', repeat: 1 }).done, false);
});
