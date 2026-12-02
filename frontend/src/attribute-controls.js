import { colours, displayHex } from './model.js';
import { e, options, btn } from './views.js';
import { deskKelvinRange } from './programmer.js';

// Edits here are control positions awaiting Set. The authoritative blind look stays in Programmer.looks.
const attributeDrafts = new WeakMap();
const attrChannels = {
  attrR: ['rgb', 0, 255, 'Red'],
  attrG: ['rgb', 1, 255, 'Green'],
  attrB: ['rgb', 2, 255, 'Blue'],
  attrHue: ['hsv', 0, 359, 'Hue'],
  attrSat: ['hsv', 1, 100, 'Saturation'],
  attrValue: ['hsv', 2, 100, 'RGB value'],
  attrCold: ['white', 3, 255, 'White'],
  attrWarm: ['white', 4, 255, 'Warm white'],
};
function attributeHex(rgb) {
  return displayHex({ rgb_color: rgb.slice(0, 3) });
}
function attributeBytes(hex) {
  return /^#[\da-f]{6}$/i.test(hex)
    ? hex
        .slice(1)
        .match(/../g)
        .map((x) => parseInt(x, 16))
    : null;
}
function attributeHsv(rgb, achromaticHue = 0) {
  const [r, g, b] = rgb.map((n) => n / 255),
    upper = Math.max(r, g, b),
    d = upper - Math.min(r, g, b);
  const angle =
    d === 0
      ? achromaticHue
      : ((upper === r ? (g - b) / d : upper === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360;
  return [angle, upper ? (100 * d) / upper : 0, upper * 100];
}
function attributeRgb([h, s, v]) {
  const sector = (((h % 360) + 360) % 360) / 60,
    c = ((v / 100) * s) / 100,
    x = c * (1 - Math.abs((sector % 2) - 1)),
    m = v / 100 - c;
  return [
    [c, x, 0],
    [x, c, 0],
    [0, c, x],
    [0, x, c],
    [x, 0, c],
    [c, 0, x],
  ][Math.floor(sector)].map((n) => Math.round((n + m) * 255));
}
function attributeVector(row) {
  return row.rgbww_color || row.rgbw_color || row.rgb_color;
}
function attributeMeta(values) {
  if (!values.length || values.every((v) => v == null)) return 'Unchanged';
  return values.every((v) => v === values[0]) ? 'Programmed' : 'Mixed';
}
function attributeShared(values) {
  return values.length && values.every((v) => v === values[0]) ? values[0] : '';
}
function attributeSupports(f, mode) {
  if (mode === 'rgb_color') return f.supports_color;
  if (mode === 'color_temp_kelvin') return f.supports_color_temp;
  return f.supported_color_modes?.includes(mode.replace('_color', ''));
}
function freshColourEdit(hue = 0) {
  return { ops: [], white: {}, invalid: {}, hue };
}
function attributeContext(ui) {
  const p = ui.desk,
    ids = new Set(p.selected),
    rows = ui.data.fixtures.filter((f) => ids.has(f.id));
  const selection = JSON.stringify(rows.map((f) => f.id));
  let draft = attributeDrafts.get(p);
  if (!draft || draft.selection !== selection) {
    draft = {
      selection,
      colour: freshColourEdit(draft?.colour.hue),
      level: null,
      power: null,
      kelvin: null,
    };
    attributeDrafts.set(p, draft);
  }
  const looks = rows.map((f) => p.looks[f.id] || {});
  const colourSource = JSON.stringify(
    looks.map((v) => [v.rgb_color, v.rgbw_color, v.rgbww_color, v.color_temp_kelvin]),
  );
  if (draft.colourSource !== colourSource) {
    draft.colour = freshColourEdit(draft.colour.hue);
    draft.kelvin = null;
    draft.colourSource = colourSource;
  }
  for (const [key, field] of [
    ['level', 'brightness_pct'],
    ['power', 'power'],
  ]) {
    const values = JSON.stringify(looks.map((v) => v[field]));
    if (draft[key + 'Source'] !== values) {
      draft[key] = null;
      draft[key + 'Source'] = values;
    }
  }
  const modes = Object.fromEntries(
    Object.entries(colours).filter(
      ([key]) => key !== 'unchanged' && rows.some((f) => attributeSupports(f, key)),
    ),
  );
  const mode = Object.hasOwn(modes, p.attrMode) ? p.attrMode : Object.keys(modes)[0];
  const targets = mode ? rows.filter((f) => attributeSupports(f, mode)) : [];
  return { p, rows, draft, modes, mode, targets, dim: rows.filter((f) => f.supports_brightness) };
}
function attributeBase(p, f) {
  const look = p.looks[f.id] || {},
    staged = attributeVector(look),
    reported = attributeVector(f);
  const rgb = (staged || reported || attributeBytes(p.attrRGB) || [255, 0, 0]).slice(0, 3);
  return { rgb, white: staged?.[3] ?? reported?.[3] ?? 0, warm: staged?.[4] ?? reported?.[4] ?? 0 };
}
function attributeOp(colour, type, values, replace = false) {
  if (replace) colour.ops = [];
  if (colour.ops.at(-1)?.type !== type) colour.ops.push({ type, values: {} });
  Object.assign(colour.ops.at(-1).values, values);
}
function attributeProjection(ctx, f) {
  const base = attributeBase(ctx.p, f),
    edit = ctx.draft.colour;
  let rgb = base.rgb,
    hsv = attributeHsv(rgb, edit.hue);
  for (const op of edit.ops) {
    if (op.type === 'rgb') {
      rgb = Object.assign([...rgb], op.values);
      hsv = attributeHsv(rgb, hsv[0]);
    } else {
      hsv = Object.assign([...hsv], op.values);
      rgb = attributeRgb(hsv);
    }
  }
  return { rgb, hsv, white: edit.white[3] ?? base.white, warm: edit.white[4] ?? base.warm };
}
function attributeValues(ctx) {
  const vals = ctx.targets.map((f) => attributeProjection(ctx, f)),
    ref = vals[0] || { rgb: [255, 0, 0], hsv: [0, 100, 100] };
  const result = {
    attrRGB: attributeHex(ref.rgb),
    attrHex: attributeShared(vals.map((row) => attributeHex(row.rgb))),
    attrHueRail: Math.min(359, Math.round(ref.hsv[0])),
  };
  for (const [key, [type, index]] of Object.entries(attrChannels)) {
    result[key] = attributeShared(
      vals.map((row) =>
        type === 'white'
          ? index === 3
            ? row.white
            : row.warm
          : type === 'hsv' && index === 0
            ? Math.min(359, Math.round(row[type][index]))
            : Math.round(row[type][index]),
      ),
    );
  }
  // Incomplete typed input remains visible until corrected. No partial/mistyped value can enter a look.
  for (const [key, invalid] of Object.entries(ctx.draft.colour.invalid)) result[key] = invalid.value;
  return { fields: result, ref };
}
function attributeScope(count, total) {
  return count === total ? '' : ` · ${count} of ${total} fixtures`;
}
function attributeField(key, label, short, value, max, units = '') {
  return `<label class="att-field"><span>${e(short)}</span><input data-desk="${key}" aria-label="${e(label)}" type="number" inputmode="numeric" min="0" max="${max}" step="1" value="${e(value)}" placeholder="Mixed">${units ? `<small>${e(units)}</small>` : ''}</label>`;
}
function attributeGroupStatus(ctx, part) {
  return attributeMeta(
    ctx.targets.map((f) => {
      const row = ctx.p.looks[f.id] || {},
        vector = attributeVector(row);
      if (part === 'kelvin') return row.color_temp_kelvin;
      if (part === 'colour') return vector ? attributeHex(vector) : null;
      return vector?.[part];
    }),
  );
}
function attributeReadout(state, pending = false) {
  return pending ? 'Edited · ' + state : state;
}
function attributeColourZone(ctx) {
  const { p, rows, targets, mode, modes, draft } = ctx;
  if (!mode) return '';
  const selector = `<label class="att-model">Colour model<select data-desk="attrMode" aria-label="Colour model">${options(modes, mode)}</select></label>`;
  let body = '',
    blocked = false;
  if (mode === 'color_temp_kelvin') {
    const [lo, hi] = deskKelvinRange(targets);
    blocked = lo > hi;
    const raw = targets.map((f) => p.looks[f.id]?.color_temp_kelvin);
    const shown =
      draft.kelvin ??
      (attributeMeta(raw) === 'Mixed'
        ? ''
        : (attributeShared(raw) ?? Math.max(lo, Math.min(hi, p.attrKelvin))));
    body = blocked
      ? '<p class="att-note">No shared Kelvin range. Select a smaller group.</p>'
      : `<label class="att-kelvin">Kelvin<input type="number" data-desk="attrKelvin" min="${lo}" max="${hi}" step="1" value="${e(shown)}" placeholder="Mixed" aria-label="Kelvin"><small>${lo}–${hi} K</small></label>`;
  } else {
    const { fields, ref } = attributeValues(ctx),
      [h, s, v] = ref.hsv;
    const controls = (names, labels) =>
      names
        .map((key, i) =>
          attributeField(key, attrChannels[key][3], labels[i], fields[key], attrChannels[key][2]),
        )
        .join('');
    const white = (key, label, index) =>
      `<div class="att-white">${attributeField(key, label, label, fields[key], 255)}<small>${attributeGroupStatus(ctx, index)}</small></div>`;
    body = `<div class="att-picker"><div class="att-plane" data-attribute-plane role="group" aria-label="Saturation and RGB value. Numeric controls below support keyboard entry." style="--h:${h};--s:${s}%;--v:${100 - v}%"><i aria-hidden="true"></i></div>
      <label class="att-spectrum"><input type="range" data-desk="attrHueRail" aria-label="Hue slider" min="0" max="359" value="${fields.attrHueRail}"></label></div>
      <div class="att-trio">${controls(['attrHue', 'attrSat', 'attrValue'], ['H °', 'S %', 'V %'])}</div>
      <small class="att-value-tip">V scales RGB channels. Intensity sets fixture brightness.</small>
      <div class="att-trio">${controls(['attrR', 'attrG', 'attrB'], ['R', 'G', 'B'])}</div>
      <div class="att-hex"><label>Hex<input type="text" data-desk="attrHex" aria-label="Hex colour" value="${e(fields.attrHex)}" maxlength="7" placeholder="Mixed" spellcheck="false" autocomplete="off"></label><input type="color" data-desk="attrRGB" aria-label="RGB colour" value="${e(fields.attrRGB)}"></div>
      ${mode.startsWith('rgbw') ? white('attrCold', mode === 'rgbww_color' ? 'Cold white' : 'White', 3) : ''}${mode === 'rgbww_color' ? white('attrWarm', 'Warm white', 4) : ''}`;
  }
  const pending =
    Object.keys(draft.colour.white).length || draft.colour.ops.length || draft.kelvin !== null;
  const state = attributeGroupStatus(ctx, mode === 'color_temp_kelvin' ? 'kelvin' : 'colour');
  return `<div class="att-colour">${selector}${body}<div class="att-commit">${btn('Set colour', 'desk-colour', '', '', blocked ? 'disabled' : '')}<small data-att-colour-status>${attributeReadout(state, pending)}${attributeScope(targets.length, rows.length)}</small></div></div>`;
}
export function attributeControls(ui) {
  const ctx = attributeContext(ui),
    { p, rows, dim, draft } = ctx,
    count = rows.length;
  const heading = `<div class="bank-head"><h3 tabindex="-1">Attribute controls</h3><small>${count ? count + ' selected' : 'No selection'}</small></div>`;
  if (!count)
    return `<section class="desk-attributes att-inspector" data-desk-scroll="attributes">${heading}<p class="desk-empty">Select fixtures or a group to programme their attributes.</p></section>`;
  const levels = dim.map((f) => p.looks[f.id]?.brightness_pct),
    state = attributeMeta(levels);
  const value = draft.level ?? (state === 'Mixed' ? '' : (attributeShared(levels) ?? p.attrPct));
  const power = rows.map((f) => p.looks[f.id]?.power),
    powerState = attributeMeta(power);
  const powerValue =
    draft.power ?? (powerState === 'Mixed' ? '' : (attributeShared(power) ?? p.attrPower ?? 'on'));
  const intensity = dim.length
    ? `<div class="att-intensity"><div class="att-scalar"><label for="att-level">Intensity</label><small data-att-level-status>${attributeReadout(state, draft.level !== null)}${attributeScope(dim.length, count)}</small><label class="att-number"><input id="att-level" type="number" min="0" max="100" step="1" data-desk="attrPct" value="${e(value)}" placeholder="Mixed" aria-label="Intensity percent"><small>%</small></label></div><div class="att-fader-row"><input type="range" data-desk="attrFader" min="0" max="100" step="1" aria-label="Intensity fader" value="${e(value === '' ? p.attrPct : value)}">${btn('Set intensity', 'desk-intensity')}</div></div>`
    : '';
  return `<section class="desk-attributes att-inspector" data-desk-scroll="attributes">${heading}<div class="att-body">${intensity}${attributeColourZone(ctx)}
    <div class="att-power"><label>Power<select data-desk="attrPower">${options({ ...(!powerValue ? { '': 'Mixed' } : {}), on: 'On', off: 'Off', preserve: 'Preserve' }, powerValue)}</select></label><div class="att-commit">${btn('Set power', 'desk-power')}<small data-att-power-status>${attributeReadout(powerState, draft.power !== null)}</small></div></div></div></section>`;
}
function attributeSync(ui, ctx, source) {
  const root = ui.shadowRoot;
  if (!root) return;
  const { fields, ref } = attributeValues(ctx);
  for (const [key, value] of Object.entries(fields)) {
    const input = root.querySelector('[data-desk="' + key + '"]');
    if (input && input !== source) input.value = value;
  }
  const plane = root.querySelector('[data-attribute-plane]');
  plane?.style.setProperty('--h', ref.hsv[0]);
  plane?.style.setProperty('--s', ref.hsv[1] + '%');
  plane?.style.setProperty('--v', 100 - ref.hsv[2] + '%');
  const status = root.querySelector('[data-att-colour-status]');
  if (status)
    status.textContent =
      attributeReadout(attributeGroupStatus(ctx, 'colour'), true) +
      attributeScope(ctx.targets.length, ctx.rows.length);
}
function attributeBound(value, label, min, max) {
  const n = Number(value);
  if (value === '' || !Number.isInteger(n) || n < min || n > max)
    throw Error(`${label} must be between ${min} and ${max}.`);
  return n;
}
export function attributeInput(ui, el, commit) {
  const key = el.dataset.desk;
  if (!key?.startsWith('attr')) return false;
  const ctx = attributeContext(ui),
    { draft, p } = ctx,
    colour = draft.colour,
    value = el.value;
  if (key === 'attrMode') {
    if (commit && Object.hasOwn(ctx.modes, value)) {
      p.attrMode = value;
      draft.colour = freshColourEdit(colour.hue);
      draft.kelvin = null;
      ui.render();
    }
    return true;
  }
  if (key === 'attrPct' || key === 'attrFader') {
    draft.level = value;
    const other = ui.shadowRoot?.querySelector(
      `[data-desk="${key === 'attrPct' ? 'attrFader' : 'attrPct'}"]`,
    );
    if (other && value !== '') other.value = value;
    const state = ui.shadowRoot?.querySelector('[data-att-level-status]');
    if (state)
      state.textContent =
        attributeReadout(attributeMeta(ctx.dim.map((f) => p.looks[f.id]?.brightness_pct)), true) +
        attributeScope(ctx.dim.length, ctx.rows.length);
    return true;
  }
  if (key === 'attrPower') {
    draft.power = value;
    const status = ui.shadowRoot?.querySelector('[data-att-power-status]');
    if (status)
      status.textContent = attributeReadout(attributeMeta(ctx.rows.map((f) => p.looks[f.id]?.power)), true);
    return true;
  }
  if (key === 'attrKelvin') {
    draft.kelvin = value;
    const status = ui.shadowRoot?.querySelector('[data-att-colour-status]');
    if (status)
      status.textContent =
        attributeReadout(attributeGroupStatus(ctx, 'kelvin'), true) +
        attributeScope(ctx.targets.length, ctx.rows.length);
    return true;
  }
  if (key === 'attrRGB' || key === 'attrHex') {
    const rgb = attributeBytes(value);
    if (!rgb)
      colour.invalid[key] = { value, message: 'Enter a six-digit hex colour, for example #FF0000.' };
    else {
      for (const k of Object.keys(colour.invalid))
        if (!['attrCold', 'attrWarm'].includes(k)) delete colour.invalid[k];
      attributeOp(colour, 'rgb', rgb, true);
    }
  } else {
    const channel = attrChannels[key === 'attrHueRail' ? 'attrHue' : key];
    if (!channel) return false;
    const [type, index, max, label] = channel;
    try {
      const n = attributeBound(value, label, 0, max);
      delete colour.invalid[key];
      if (type === 'white') colour.white[index] = n;
      else {
        if (index === 0 && type === 'hsv') colour.hue = n;
        attributeOp(colour, type, { [index]: n });
      }
    } catch (err) {
      colour.invalid[key] = { value, message: err.message };
    }
  }
  attributeSync(ui, ctx, el);
  return true;
}
function attributeColourCommand(ctx, f) {
  const { mode, p } = ctx,
    out = attributeProjection(ctx, f),
    staged = p.looks[f.id] || {};
  // An RGB edit should preserve an already programmed white tuple, including independently mixed whites.
  let targetMode = mode;
  if (mode === 'rgb_color') {
    for (const native of ['rgbww_color', 'rgbw_color']) {
      if (
        attributeSupports(f, native) &&
        (staged[native] || (f[native]?.slice(3).some((n) => n > 0) && !attributeVector(staged)))
      ) {
        targetMode = native;
        break;
      }
    }
  }
  const channels = [...out.rgb];
  if (targetMode.startsWith('rgbw')) channels.push(out.white);
  if (targetMode === 'rgbww_color') channels.push(out.warm);
  return { [targetMode]: channels };
}
export function attributeAction(ui, action) {
  if (!['desk-colour', 'desk-intensity', 'desk-power'].includes(action)) return false;
  const ctx = attributeContext(ui),
    { p, rows, draft } = ctx;
  if (!rows.length) throw Error('Select fixtures before programming attributes.');
  let targets = rows,
    valuesFor;
  if (action === 'desk-colour') {
    targets = ctx.targets;
    if (ctx.mode === 'color_temp_kelvin') {
      const [min, max] = deskKelvinRange(targets);
      if (min > max) throw Error('No shared Kelvin range. Select a smaller group.');
      const existing = targets.map((f) => p.looks[f.id]?.color_temp_kelvin);
      const value =
        draft.kelvin ??
        (attributeMeta(existing) === 'Mixed'
          ? ''
          : (attributeShared(existing) ?? Math.max(min, Math.min(max, p.attrKelvin))));
      const kelvin = attributeBound(value, 'Kelvin', min, max);
      valuesFor = () => ({ color_temp_kelvin: kelvin });
    } else {
      const invalid = Object.values(draft.colour.invalid)[0];
      if (invalid) throw Error(invalid.message);
      valuesFor = (f) => attributeColourCommand(ctx, f);
    }
  } else if (action === 'desk-intensity') {
    targets = ctx.dim;
    const existing = targets.map((f) => p.looks[f.id]?.brightness_pct);
    const value =
      draft.level ?? (attributeMeta(existing) === 'Mixed' ? '' : (attributeShared(existing) ?? p.attrPct));
    const level = attributeBound(value, 'Intensity', 0, 100);
    valuesFor = () => ({ brightness_pct: level });
  } else {
    const existing = rows.map((f) => p.looks[f.id]?.power);
    const v =
      draft.power ??
      (attributeMeta(existing) === 'Mixed' ? '' : (attributeShared(existing) ?? p.attrPower ?? 'on'));
    if (!['on', 'off', 'preserve'].includes(v)) throw Error('Choose a power state.');
    valuesFor = () => ({ power: v });
  }
  if (!targets.length) throw Error('Select fixtures supporting this attribute.');
  const changes = targets.map((f) => [f.id, valuesFor(f)]);
  for (const [id, values] of changes) p.apply(values, [id]);
  if (action === 'desk-colour') {
    draft.colour = freshColourEdit(draft.colour.hue);
    draft.kelvin = null;
  } else if (action === 'desk-intensity') draft.level = null;
  else draft.power = null;
  const editingMode = p.attrMode;
  p.readSelection();
  p.attrMode = editingMode;
  ui.render();
  return true;
}
export function mountAttributeControls(ui) {
  const plane = ui.shadowRoot.querySelector('[data-attribute-plane]');
  if (!plane) return;
  let active = null,
    initial = null;
  const point = (event) => {
    const r = plane.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const clamp = (n) => Math.round(Math.max(0, Math.min(100, n)));
    const ctx = attributeContext(ui),
      edit = ctx.draft.colour;
    delete edit.invalid.attrSat;
    delete edit.invalid.attrValue;
    attributeOp(edit, 'hsv', {
      1: clamp((100 * (event.clientX - r.left)) / r.width),
      2: 100 - clamp((100 * (event.clientY - r.top)) / r.height),
    });
    attributeSync(ui, ctx);
  };
  plane.onpointerdown = (event) => {
    if (event.button !== 0 || active !== null) return;
    active = event.pointerId;
    initial = structuredClone(attributeContext(ui).draft.colour);
    plane.setPointerCapture(active);
    point(event);
  };
  plane.onpointermove = (event) => {
    if (event.pointerId === active) point(event);
  };
  plane.onpointerup = (event) => {
    if (event.pointerId === active) {
      point(event);
      active = null;
      initial = null;
    }
  };
  plane.onpointercancel = (event) => {
    if (event.pointerId === active) {
      active = null;
      attributeContext(ui).draft.colour = initial;
      ui.render();
    }
  };
}
