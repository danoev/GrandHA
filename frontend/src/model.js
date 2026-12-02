export const panelVersion = '0.1.1-beta.1';
export const views = [
  'Overview',
  'Patch',
  'Programmer',
  'Layouts',
  'Sequences',
  'Playbacks',
  'Library',
  'Settings',
];
export const types = {
  static: 'Static look',
  colour_chase: 'Colour chase',
  intensity_chase: 'Intensity chase',
  pulse: 'Intensity pulse',
  sequence: 'Cue sequence',
};
export const colours = {
  unchanged: 'Unchanged',
  rgb_color: 'RGB',
  rgbw_color: 'RGBW',
  rgbww_color: 'RGBWW',
  color_temp_kelvin: 'Colour temperature',
};
export const channels = { rgb_color: 3, rgbw_color: 4, rgbww_color: 5 };
const rgb = (r, g, b) => ({ rgb_color: [r, g, b] });
const brightness = (brightness_pct) => ({ brightness_pct });
export const templates = {
  'Christmas chase': {
    type: 'colour_chase',
    steps: [rgb(255, 0, 0), rgb(0, 255, 0)].map((s) => ({ ...s, brightness_pct: 60 })),
  },
  'Christmas multicolour': {
    type: 'colour_chase',
    steps: [rgb(255, 0, 0), rgb(0, 255, 0), rgb(0, 0, 255), rgb(255, 160, 0), rgb(255, 255, 255)],
  },
  Rainbow: {
    type: 'colour_chase',
    steps: [
      rgb(255, 0, 0),
      rgb(255, 120, 0),
      rgb(255, 230, 0),
      rgb(0, 210, 80),
      rgb(0, 100, 255),
      rgb(170, 0, 255),
    ],
  },
  'Gentle rainbow': {
    type: 'colour_chase',
    steps: [rgb(255, 50, 80), rgb(244, 198, 50), rgb(52, 193, 160), rgb(91, 94, 223)],
    fade: 8,
    hold: 2,
  },
  'Warm glow': {
    type: 'colour_chase',
    steps: [rgb(255, 151, 50), rgb(255, 198, 117)],
    fade: 8,
    hold: 6,
    distribution: 'sync',
  },
  Breathing: {
    type: 'pulse',
    steps: [brightness(25), brightness(65)],
    fade: 4,
    hold: 1,
    distribution: 'sync',
  },
  'Doorbell notification': {
    type: 'intensity_chase',
    steps: [brightness(65), brightness(30)],
    repeat: 2,
    fade: 1,
    hold: 1,
    stop: 'restore',
    distribution: 'sync',
  },
  'Bedtime fade': {
    type: 'sequence',
    steps: [
      { name: 'Settle', brightness_pct: 40, fade: 5, hold: 10 },
      { name: 'Dim', brightness_pct: 10, fade: 20, hold: 5 },
      { name: 'Blackout', power: 'off', fade: 5, hold: 1 },
    ],
    repeat: 1,
    distribution: 'sync',
  },
  'Static ambient': {
    type: 'static',
    steps: [{ color_temp_kelvin: 2700, brightness_pct: 35 }],
    distribution: 'sync',
    fade: 2,
  },
};
export function draftEffect(template = 'Christmas chase') {
  return {
    name: template,
    description: '',
    fixture_ids: [],
    mode: 'fade',
    fade: 2,
    hold: 3,
    stagger: 0,
    distribution: 'repeat',
    direction: 'forward',
    reverse_order: false,
    repeat: null,
    max_duration: null,
    stop: 'hold',
    power: 'on',
    compatibility: 'strict',
    step_fallback: false,
    unavailable: 'skip',
    ...structuredClone(templates[template]),
  };
}
export function fixtureCaps(f) {
  const modes = f.supported_color_modes || [];
  return [
    [f.supports_brightness, 'DIM', 'Intensity'],
    [f.supports_color, 'RGB', 'RGB colour'],
    [modes.includes('rgbw'), 'RGBW', 'RGB plus white'],
    [modes.includes('rgbww'), 'RGBWW', 'RGB plus cold and warm white'],
    [f.supports_color_temp, 'CCT', 'Colour temperature'],
    [f.effect_list?.length, 'FX', 'Native effects'],
    [f.supports_transition, 'FADE', 'Native transitions'],
  ]
    .filter((c) => c[0])
    .map((c) => c.slice(1));
}
export function targetRows(effect, data) {
  const ids = effect.group_id
    ? data.groups.find((g) => g.id === effect.group_id)?.fixture_ids || []
    : effect.fixture_ids || [];
  return ids.map((id) => data.fixtures.find((f) => f.id === id)).filter(Boolean);
}
export function shiftItem(items, index, delta) {
  const dest = index + delta;
  if (index >= 0 && dest >= 0 && index < items.length && dest < items.length)
    items.splice(dest, 0, ...items.splice(index, 1));
}
function byte(n) {
  return Math.max(0, Math.min(255, Math.round(Number(n) || 0)));
}
function hexTriplet(channels) {
  return '#' + channels.map((c) => byte(c).toString(16).padStart(2, '0')).join('');
}
export function displayHex(values) {
  const color = values?.rgb_color || values?.rgbw_color || values?.rgbww_color;
  if (color) {
    const [r, g, b, white = 0, warm = 0] = color;
    // A screen approximation of the mix of RGB, white and warm-white emitters.
    return hexTriplet([r + white + warm, g + white + warm * 0.72, b + white + warm * 0.42]);
  }
  const k = values?.color_temp_kelvin;
  if (k) return k < 3000 ? '#ffbc72' : k < 4200 ? '#ffdcac' : k < 5500 ? '#fff1dc' : '#d7ecff';
  return '';
}
export function colourKey(obj) {
  return Object.keys(colours).find((k) => obj[k] != null) || 'unchanged';
}
export function escapeHtml(value = '') {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
}
export function numberValue(text) {
  if (text === '') return undefined;
  const n = Number(text);
  if (!Number.isFinite(n)) throw Error('Enter a finite number');
  return n;
}
export function validatedDraft(draft, kind) {
  if (!draft.name?.trim()) throw Error('Enter a name before continuing.');
  if (kind === 'groups' && !draft.fixture_ids?.length) throw Error('Select at least one patched fixture.');
  if (kind === 'effects') {
    if (!draft.group_id && !draft.fixture_ids?.length) throw Error('Select a group or patched fixtures.');
    if (!draft.steps.length) throw Error('Add a programmed step.');
  }
  if (kind === 'presets' && !Object.keys(draft.values).length)
    throw Error('Set a colour, intensity or power value.');
  return draft;
}
// Approximate the compiled device transition on screen, using a frozen starting state.
export function fixtureSample(plan, index, elapsed, fixture, effect, reduceMotion = false) {
  const frames = plan.frames || [];
  const cycle = plan.cycle_duration || 0;
  const end = Math.min(
    plan.max_duration ?? effect.max_duration ?? Infinity,
    effect.type === 'static' || !effect.repeat ? Infinity : effect.repeat * cycle,
  );
  const done = elapsed >= end;
  const time = done ? Math.max(0, end - 0.00001) : elapsed;
  const phase = plan.phase_offsets?.[index] ?? 0;
  const loop = cycle > 0 && effect.type !== 'static' ? Math.floor((time + phase) / cycle) : 0;
  const offset = index * (plan.stagger ?? effect.stagger ?? 0);
  const startColor = displayHex(fixture) || '#f5e9cd';
  const readColor = (hex) =>
    hex
      .slice(1)
      .match(/../g)
      .map((n) => parseInt(n, 16));
  let intent = {
    rgb: readColor(startColor),
    power: fixture.state === 'on',
    intensity: Math.round(((fixture.brightness ?? 255) * 100) / 255),
  };
  let target = { rgb: intent.rgb, pct: intent.power ? intent.intensity : 0 };
  let previous = target,
    start = 0,
    duration = 0,
    step = 0;
  function interpolate(at) {
    const mix = duration ? Math.max(0, Math.min(1, (at - start) / duration)) : 1;
    return {
      rgb: target.rgb.map((dest, i) => previous.rgb[i] + (dest - previous.rgb[i]) * mix),
      pct: previous.pct + (target.pct - previous.pct) * mix,
    };
  }
  // The compiler includes per-cycle carry in repeat_values for sparse cues.
  const first = Math.max(0, loop - 1);
  for (let n = first; n <= loop; n++) {
    for (const [i, frame] of frames.entries()) {
      const scheduled = n * cycle + frame.at + offset - phase;
      if (scheduled < 0 && scheduled + frame.duration <= 0) continue;
      const at = Math.max(0, scheduled);
      if (at > time) break;
      const values = (n > 0 ? frame.repeat_values : undefined)?.[index] ?? frame.values[index];
      step = (frame.step ?? i + 1) - 1;
      if (!values) continue;
      if (values.power === 'preserve' && !intent.power) continue;
      previous = interpolate(at);
      const color = displayHex(values);
      if (values.power === 'off' || values.brightness_pct === 0) intent.power = false;
      else {
        if (values.power === 'on') intent.power = true;
        if (color) intent.rgb = readColor(color);
        if (values.brightness_pct != null) intent.intensity = values.brightness_pct;
      }
      start = at;
      duration = reduceMotion ? 0 : Math.max(0, (values.transition ?? 0) + Math.min(0, scheduled));
      target = { rgb: intent.rgb, pct: intent.power ? intent.intensity : 0 };
    }
  }
  const sample = interpolate(time);
  return {
    color: hexTriplet(sample.rgb),
    brightness: Math.round(sample.pct),
    on: sample.pct > 0 || intent.power,
    step,
    done,
    loop: cycle > 0 ? Math.floor(time / cycle) + 1 : 1,
  };
}
