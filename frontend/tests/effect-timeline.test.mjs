import test from 'node:test';
import assert from 'node:assert/strict';
import { Programmer } from '../src/programmer.js';
import { timelineSegments } from '../src/effect-timeline.js';

test('chase from a staged look retains a repeated palette, target identity and independent intensity', () => {
  const p = new Programmer();
  const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
  const data = { groups: [{ id: 'kitchen', fixture_ids: ids }], fixtures: ids.map((id) => ({ id })) };
  p.select(ids, 'kitchen');
  p.apply({ rgb_color: [255, 0, 0], brightness_pct: 60 });
  p.subset('even');
  p.apply({ rgb_color: [0, 255, 0] });
  p.setMotionTemplate('Chase from look');
  p.motionScope = 'programmed';
  const effect = p.motionEffect(data, 'Christmas');
  assert.equal(effect.group_id, 'kitchen');
  assert.equal(effect.fixture_ids, undefined);
  assert.deepEqual(effect.steps, [
    { rgb_color: [255, 0, 0], brightness_pct: 60 },
    { rgb_color: [0, 255, 0], brightness_pct: 60 },
  ]);
  p.apply({ brightness_pct: 42 }, ['d']);
  assert.equal(p.motionEffect(data).steps.length, 6);
  assert.equal(effect.steps[1].brightness_pct, 60);
  p.motionScope = 'selection';
  assert.deepEqual(p.motionEffect(data).fixture_ids, ['b', 'd', 'f']);
});

test('lanes use per-fixture compiled values, shifted frame boundaries and clipped first fades', () => {
  const plan = {
    cycle_duration: 10,
    stagger: 0,
    phase_offsets: [0, 2],
    frames: [
      { step: 1, at: 0, duration: 4, values: [{ brightness_pct: 10 }, { brightness_pct: 20 }] },
      { step: 2, at: 4, duration: 6, values: [{ brightness_pct: 40 }, { brightness_pct: 80 }] },
    ],
  };
  const intervals = () =>
    timelineSegments(plan, 1).map((s) => [s.from, s.to, s.elapsed, s.values.brightness_pct]);
  assert.deepEqual(intervals(), [
    [0, 2, 2, 20],
    [2, 8, 0, 80],
    [8, 10, 0, 20],
  ]);
  plan.phase_offsets = [0, 0];
  plan.stagger = 1;
  assert.deepEqual(intervals(), [
    [1, 5, 0, 20],
    [5, 10, 0, 80],
  ]);
});
