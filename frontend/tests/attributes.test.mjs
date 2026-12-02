import assert from 'node:assert/strict';
import test from 'node:test';
import { Programmer } from '../src/programmer.js';
import { attributeAction, attributeControls, attributeInput } from '../src/attribute-controls.js';

const f = (id, modes, more = {}) => ({
  id,
  supported_color_modes: modes,
  supports_color: modes.some((x) => ['hs', 'rgb', 'rgbw', 'rgbww', 'xy'].includes(x)),
  supports_color_temp: modes.includes('color_temp'),
  supports_brightness: !modes.includes('onoff'),
  ...more,
});
function desk(fixtures, looks = {}) {
  const p = new Programmer();
  p.select(fixtures.map((f) => f.id));
  p.looks = structuredClone(looks);
  const ui = { data: { fixtures }, desk: p, render() {} };
  const input = (key, value) => attributeInput(ui, { dataset: { desk: key }, value: String(value) }, true);
  const set = (attr) => attributeAction(ui, 'desk-' + attr);
  return { ui, p, input, set, html: () => attributeControls(ui) };
}
test('one RGB component is sparse across selected fixtures, preserving individual whites, power and intensity', () => {
  const { p, input, set, html } = desk(
    [f('a', ['rgbww']), f('b', ['rgbww']), f('c', ['rgbw']), f('d', ['onoff'])],
    {
      a: { rgbww_color: [5, 10, 15, 30, 45], brightness_pct: 23, power: 'off' },
      b: { rgbww_color: [88, 32, 24, 190, 0], brightness_pct: 98 },
      c: { rgbw_color: [55, 18, 19, 99] },
      d: { power: 'on' },
    },
  );
  assert.match(html(), /3 of 4 fixtures/);
  const before = structuredClone(p.looks);
  input('attrG', 123);
  assert.deepEqual(p.looks, before);
  set('colour');
  assert.deepEqual(p.looks, {
    a: { rgbww_color: [5, 123, 15, 30, 45], brightness_pct: 23, power: 'off' },
    b: { rgbww_color: [88, 123, 24, 190, 0], brightness_pct: 98 },
    c: { rgbw_color: [55, 123, 19, 99] },
    d: { power: 'on' },
  });
  input('attrMode', 'rgbww_color');
  assert.match(html(), /Cold white.*?Mixed/s);
  input('attrWarm', 22);
  set('colour');
  assert.deepEqual(p.looks.a.rgbww_color, [5, 123, 15, 30, 22]);
  assert.deepEqual(p.looks.b.rgbww_color, [88, 123, 24, 190, 22]);
  assert.deepEqual(p.looks.c.rgbw_color, [55, 123, 19, 99]);
  assert.deepEqual(p.selected, ['a', 'b', 'c', 'd']);
});
test('RGB Value changes only RGB amplitude and saturation/hue preserve per-fixture channels', () => {
  const { p, input, set } = desk([f('r', ['rgb']), f('g', ['rgb'])], {
    r: { rgb_color: [255, 0, 0], brightness_pct: 60 },
    g: { rgb_color: [0, 255, 0], power: 'preserve' },
  });
  input('attrValue', 50);
  set('colour');
  assert.deepEqual(p.looks.r, { rgb_color: [128, 0, 0], brightness_pct: 60 });
  assert.deepEqual(p.looks.g, { rgb_color: [0, 128, 0], power: 'preserve' });
  input('attrSat', 50);
  input('attrHue', 240);
  set('colour');
  assert.deepEqual(p.looks.g, { rgb_color: [64, 64, 128], power: 'preserve' });
  input('attrHex', '#112233');
  input('attrFader', 0);
  set('intensity');
  set('colour');
  assert.deepEqual(p.looks.r, { rgb_color: [17, 34, 51], brightness_pct: 0 });
  assert.deepEqual(p.looks.g, { rgb_color: [17, 34, 51], brightness_pct: 0, power: 'preserve' });
});
test('per-fixture reported RGBWW values are starting references for untouched channels', () => {
  const { p, input, set, html } = desk([
    f('a', ['rgbww'], { rgbww_color: [0, 38, 93, 8, 76] }),
    f('b', ['rgbww'], { rgbww_color: [27, 27, 27, 42, 12] }),
  ]);
  assert.match(html(), /Unchanged/);
  assert.deepEqual(p.looks, {});
  input('attrHex', '#abcdef');
  set('colour');
  assert.deepEqual(p.looks, {
    a: { rgbww_color: [171, 205, 239, 8, 76] },
    b: { rgbww_color: [171, 205, 239, 42, 12] },
  });
});
test('Kelvin uses selected compatible limits, rejects invalid entries atomically and preserves other devices', () => {
  const { input, set, p, html } = desk([
    f('a', ['color_temp'], { min_color_temp_kelvin: 2800, max_color_temp_kelvin: 6500 }),
    f('b', ['color_temp'], { min_color_temp_kelvin: 2000, max_color_temp_kelvin: 4000 }),
    f('sw', ['onoff']),
  ]);
  assert.doesNotMatch(html(), /data-attribute-plane/);
  input('attrKelvin', 4200);
  assert.throws(() => set('colour'), /2800 and 4000/);
  assert.deepEqual(p.looks, {});
  input('attrKelvin', 3000);
  set('colour');
  assert.deepEqual(p.looks, { a: { color_temp_kelvin: 3000 }, b: { color_temp_kelvin: 3000 } });
  input('attrPct', 40);
  set('intensity');
  assert.equal(p.looks.sw, undefined);
  const none = desk([
    f('a', ['color_temp'], { min_color_temp_kelvin: 4400, max_color_temp_kelvin: 6500 }),
    f('b', ['color_temp'], { min_color_temp_kelvin: 2000, max_color_temp_kelvin: 3000 }),
  ]);
  assert.match(none.html(), /No shared Kelvin range/);
  assert.throws(() => none.set('colour'), /No shared Kelvin range/);
});
test('rejects invalid RGB, HEX, white and intensity before applying changes; on/off fixtures show power only', () => {
  const { p, input, set } = desk([f('a', ['rgbw'])]);
  input('attrMode', 'rgbw_color');
  input('attrCold', 256);
  input('attrHex', '#00ff00');
  assert.throws(() => set('colour'), /White/);
  assert.deepEqual(p.looks, {});
  input('attrCold', 99);
  input('attrHex', '#abcd');
  assert.throws(() => set('colour'), /six-digit/);
  assert.deepEqual(p.looks, {});
  input('attrHex', '#0000ff');
  input('attrR', -1);
  assert.throws(() => set('colour'), /Red/);
  input('attrR', 2);
  set('colour');
  assert.deepEqual(p.looks.a, { rgbw_color: [2, 0, 255, 99] });
  input('attrPct', 101);
  assert.throws(() => set('intensity'), /Intensity/);
  const sw = desk([f('sw', ['onoff'])]);
  assert.doesNotMatch(sw.html(), /data-desk="attr(?:Mode|Pct|Fader|RGB|Hex)"/);
  sw.input('attrPower', 'off');
  sw.set('power');
  assert.deepEqual(sw.p.looks, { sw: { power: 'off' } });
});
test('editing buffers survive view redraws but never leak to new selection or replace a preset', () => {
  const { p, input, set, html } = desk([f('a', ['rgb']), f('b', ['rgb'])], {
    a: { rgb_color: [1, 2, 3] },
    b: { rgb_color: [4, 5, 6] },
  });
  p.select(['a']);
  input('attrHex', '#908070');
  html();
  html();
  set('colour');
  assert.deepEqual(p.looks.a.rgb_color, [144, 128, 112]);
  input('attrHex', '#ff0000');
  p.select(['b']);
  html();
  set('colour');
  assert.deepEqual(p.looks.b.rgb_color, [4, 5, 6]);
  input('attrHex', '#ff0000');
  p.apply({ rgb_color: [0, 255, 0] });
  html();
  set('colour');
  assert.deepEqual(p.looks.b.rgb_color, [0, 255, 0]);
});
