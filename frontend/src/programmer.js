import {
  draftEffect,
  displayHex,
  colourKey,
  colours,
  templates,
  fixtureCaps,
  targetRows,
} from './model.js';
import { e, btn, field, options, library, effectsView, playbacks } from './views.js';

// Fixture UUIDs identify programmer values. Selection can change freely without erasing those values.
export class Programmer {
  constructor() {
    this.clear();
    this.recordType = 'static';
    this.recordName = '';
    this.recordDest = '';
    this.attrMode = 'rgb_color';
    this.attrRGB = '#ff0000';
    this.attrPct = 60;
    this.attrKelvin = 2700;
    this.attrCold = 0;
    this.attrWarm = 0;
    this.setMotionTemplate('Christmas chase');
  }
  setMotionTemplate(name) {
    const effect = draftEffect(name);
    this.motionTemplate = name;
    this.motionFade = effect.fade;
    this.motionHold = effect.hold;
    this.motionDistribution = effect.distribution;
  }
  motionDuration() {
    const fade = Number(this.motionFade),
      hold = Number(this.motionHold);
    if (
      this.motionFade === '' ||
      this.motionHold === '' ||
      !Number.isFinite(fade + hold) ||
      fade < 0 ||
      hold < 0 ||
      fade > 86400 ||
      hold > 86400 ||
      fade + hold < 0.05
    )
      return null;
    return Number(((fade + hold) * templates[this.motionTemplate].steps.length).toFixed(2));
  }
  motionCaption() {
    const duration = this.motionDuration();
    if (duration != null) return duration + ' s cycle';
    if (
      this.motionFade !== '' &&
      this.motionHold !== '' &&
      Number(this.motionFade) >= 0 &&
      Number(this.motionHold) >= 0 &&
      Number(this.motionFade) + Number(this.motionHold) < 0.05
    )
      return 'Each step needs at least 0.05 s.';
    return 'Set fade and hold between 0 and 86,400 s.';
  }
  clear() {
    this.selected = [];
    this.order = [];
    this.looks = {};
    this.group = null;
    this.source = null;
    this.changed = false;
    this.recallId = '';
    this.recallCue = 0;
  }
  select(ids, group = null) {
    this.order = [...ids];
    this.selected = [...ids];
    this.group = group;
  }
  subset(parity) {
    this.selected = this.order.filter(
      (_, i) => parity === 'all' || (i + 1) % 2 === (parity === 'odd' ? 1 : 0),
    );
  }
  selectTool(tool, fixtures) {
    if (tool === 'area') {
      if (!this.area) throw Error('Choose an area first.');
      this.select(fixtures.filter((f) => f.area === this.area).map((f) => f.id));
      return;
    }
    if (!this.order.length || tool === 'patch') this.order = fixtures.map((f) => f.id);
    if (tool === 'patch') {
      this.select(this.order);
      return;
    }
    if (['all', 'odd', 'even'].includes(tool)) {
      this.subset(tool);
      return;
    }
    if (tool === 'invert') {
      this.selected = this.order.filter((id) => !this.selected.includes(id));
      return;
    }
    if (!this.order.length) return;
    const dir = tool === 'next' ? 1 : -1;
    const anchor = this.selected.at(-1);
    const pos = anchor ? this.order.indexOf(anchor) : dir === 1 ? -1 : 0;
    this.selected = [this.order[(pos + dir + this.order.length) % this.order.length]];
  }
  toggle(id) {
    this.group = null;
    if (this.selected.includes(id)) this.selected = this.selected.filter((key) => key !== id);
    else {
      this.selected.push(id);
      if (!this.order.includes(id)) this.order.push(id);
    }
  }
  apply(values) {
    if (!this.selected.length) throw Error('Select fixtures before programming attributes.');
    for (const id of this.selected) {
      const dest = this.looks[id] || {};
      if (colourKey(values) !== 'unchanged') for (const key of Object.keys(colours)) delete dest[key];
      this.looks[id] = { ...dest, ...structuredClone(values) };
    }
    this.changed = true;
  }
  clearValues() {
    if (!this.selected.length)
      throw Error('Select the fixtures whose programmed values you want to clear.');
    for (const id of this.selected) delete this.looks[id];
    this.changed = true;
  }
  ids() {
    const recorded = Object.keys(this.looks).filter((id) => Object.keys(this.looks[id]).length);
    return [...new Set([...this.order.filter((id) => recorded.includes(id)), ...recorded])];
  }
  values() {
    const ids = this.ids();
    if (!ids.length) throw Error('Programme one or more fixture attributes first.');
    return Object.fromEntries(ids.map((id) => [id, structuredClone(this.looks[id])]));
  }
  asEffect(name = 'Programmer look') {
    return {
      name,
      type: 'static',
      fixture_ids: this.ids(),
      steps: [{ fixture_values: this.values() }],
      power: 'preserve',
      mode: 'step',
      fade: 0,
      hold: 1,
      distribution: 'sync',
      stop: 'hold',
      compatibility: 'strict',
    };
  }
  commonValues(ids = this.selected) {
    const first = this.looks[ids[0]] || {};
    return Object.fromEntries(
      Object.entries(first).filter(([key, v]) =>
        ids.every((id) => JSON.stringify(this.looks[id]?.[key]) === JSON.stringify(v)),
      ),
    );
  }
  readSelection() {
    const values = this.commonValues();
    if (values.power != null) this.attrPower = values.power;
    if (values.brightness_pct != null) this.attrPct = values.brightness_pct;
    const mode = colourKey(values);
    if (mode === 'unchanged') return;
    this.attrMode = mode;
    if (mode === 'color_temp_kelvin') this.attrKelvin = values[mode];
    else {
      const [r, g, b, cold, warm] = values[mode];
      this.attrRGB = displayHex({ rgb_color: [r, g, b] });
      if (cold != null) this.attrCold = cold;
      if (warm != null) this.attrWarm = warm;
    }
  }
  asPreset() {
    const ids = this.selected.length ? this.selected : this.ids();
    if (!ids.length) throw Error('Select programmed fixtures to store a preset.');
    const common = this.commonValues(ids);
    if (!Object.keys(common).length)
      throw Error(
        'The selected fixtures have no common programmed attributes. Store a static look to retain individual values.',
      );
    return common;
  }
  recall(effect, index, data) {
    const step = effect.steps[index];
    if (!step) throw Error('Choose an existing cue.');
    const targets = targetRows(effect, data);
    this.clear();
    this.select(
      targets.map((f) => f.id),
      effect.group_id,
    );
    const preset = data.presets.find((p) => p.id === step.preset_id);
    const common = { ...preset?.values };
    for (const k of ['brightness_pct', 'power', ...Object.keys(colours)])
      if (k in step) common[k] = step[k];
    for (const id of this.selected) {
      const v = { ...common },
        specific = step.fixture_values?.[id] || {};
      if (colourKey(specific) !== 'unchanged') for (const k of Object.keys(colours)) delete v[k];
      Object.assign(v, specific);
      if (Object.keys(v).length) this.looks[id] = v;
    }
    this.source = { id: effect.id, index, revision: data.revision };
    this.recallId = effect.id;
    this.recallCue = index;
    this.recordName = effect.name;
  }
}
function deskSelect(key, label, choices, value) {
  return field(label, `<select data-desk="${key}">${options(choices, value)}</select>`);
}
function deskInput(key, label, value, type = 'text', attrs = '') {
  return field(label, `<input type="${type}" data-desk="${key}" value="${e(value)}" ${attrs}>`);
}
function numbered(row) {
  return (row.number ?? '·') + '  ' + row.name;
}
function byNumber(rows) {
  return [...rows].sort((a, b) => (a.number ?? 0) - (b.number ?? 0) || a.name.localeCompare(b.name));
}
function labeled(rows) {
  return Object.fromEntries(byNumber(rows).map((r) => [r.id, numbered(r)]));
}
function choiceRow(rows, selected = '') {
  return { '': selected, ...labeled(rows) };
}
function toolBtn(text, action, id = '', cls = '', attrs = '') {
  return btn(text, 'desk-' + action, id, cls, attrs);
}
function channelText(values) {
  const mode = colourKey(values);
  if (mode === 'color_temp_kelvin') return values[mode] + ' K';
  if (mode === 'rgb_color') return displayHex(values).toUpperCase();
  if (mode !== 'unchanged') return (mode === 'rgbww_color' ? 'RGBWW ' : 'RGBW ') + values[mode].join('/');
  return '';
}
function programmedText(values) {
  return [
    channelText(values),
    values.brightness_pct != null && values.brightness_pct + '%',
    values.power && 'Power ' + values.power,
  ]
    .filter(Boolean)
    .join(' · ');
}
function fixtureGroup(ui) {
  return ui.data.groups.find((g) => g.id === ui.desk.group);
}
function swatch(values) {
  const color = displayHex(values);
  return color ? `<i class="desk-swatch" aria-hidden="true" style="--lamp:${color}"></i>` : '';
}
function regRow(ui, f, order, owner, spatial = false) {
  const values = ui.desk.looks[f.id] || {};
  const selected = order != null;
  const state = f.available ? f.state || 'Unknown' : 'Unavailable';
  const reportedLevel =
    f.brightness != null && f.state === 'on' && f.available
      ? Math.round((f.brightness * 100) / 255) + '%'
      : '';
  const level = values.brightness_pct;
  const description = [
    'Fixture ' + (f.number ?? '') + ' ' + f.name,
    selected ? 'Selection position ' + order : 'Unselected',
    'HA output ' + state + (reportedLevel ? ' at ' + reportedLevel : ''),
    'Programmer ' + (programmedText(values) || 'unchanged'),
    owner,
  ]
    .filter(Boolean)
    .join('. ');
  return `<button type="button" class="signal-row${spatial ? ' spatial-row' : ''}" data-act="desk-fixture" data-id="${e(f.id)}" aria-pressed="${selected}" aria-description="${e(description)}">
    <span class="signal-order">${selected ? String(order).padStart(2, '0') : '–'}</span>
    <span class="signal-id">${e(String(f.number ?? '–').padStart(3, '0'))}</span>
    <span class="signal-name"><b>${e(f.name)}</b>${
      spatial
        ? `<small>${e(
            fixtureCaps(f)
              .map(([name]) => name)
              .join(' · '),
          )}</small>`
        : ''
    }</span>
    <span class="signal-ha" title="Home Assistant reported output">${state === 'on' ? swatch(f) : ''}<span>${e(state)}${reportedLevel ? ' ' + reportedLevel : ''}</span>${owner ? `<small>${e(owner)}</small>` : ''}</span>
    <span class="signal-look${Object.keys(values).length ? ' programmed' : ''}">${swatch(values)}<span>${e(programmedText(values) || 'Unchanged')}</span>${level != null ? `<i class="level-track" aria-hidden="true"><i style="width:${e(level)}%"></i></i>` : ''}</span>
  </button>`;
}
function fixtureIndex(ui) {
  const order = new Map(ui.desk.selected.map((id, i) => [id, i + 1]));
  const owners = new Map();
  for (const run of ui.data.playbacks)
    for (const id of run.fixture_ids || [])
      owners.set(
        id,
        [run.preview ? 'Preview' : run.name || 'Playback', run.state].filter(Boolean).join(' · '),
      );
  return { order, owners };
}
function grid(ui, positions, editing = false) {
  const fixtures = new Map(ui.data.fixtures.map((f) => [f.id, f]));
  const cells = Object.entries(positions)
    .map(([id, pos]) => [fixtures.get(id), pos])
    .filter(([f]) => f);
  if (!cells.length) return '<p class="empty">Patch fixtures to build a selection grid.</p>';
  const cols = Math.min(32, Math.max(3, ...cells.map(([, p]) => p[0] + (editing ? 2 : 1))));
  const rows = Math.min(32, Math.max(2, ...cells.map(([, p]) => p[1] + (editing ? 2 : 1))));
  const occupants = new Map(cells.map(([f, p]) => [p.join(','), f]));
  const { order, owners } = fixtureIndex(ui);
  let out = '';
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const key = x + ',' + y,
        f = occupants.get(key);
      out += `<div class="layout-cell" ${editing ? `data-cell="${key}"` : ''}>${f ? (editing ? `<button draggable="true" data-place="${e(f.id)}" data-act="desk-place-select" data-id="${e(f.id)}" aria-pressed="${ui.placeId === f.id}">${e(numbered(f))}</button>` : regRow(ui, f, order.get(f.id), owners.get(f.id), true)) : editing ? toolBtn('Move here', 'place-at', key, 'empty-cell', `aria-label="Move selected fixture to column ${x + 1}, row ${y + 1}"`) : ''}</div>`;
    }
  return `<div class="layout-scroll" data-desk-scroll="layout"><div class="layout-grid" style="grid-template-columns:repeat(${cols}, minmax(110px,1fr))">${out}</div></div>`;
}
function bankHead(name, right = '') {
  return `<div class="bank-head"><h3 tabindex="-1">${e(name)}</h3>${right}</div>`;
}
function matchObjects(rows, text) {
  const query = text?.trim().toLowerCase();
  return query
    ? rows.filter((r) =>
        [r.number, r.name, r.area].some((v) =>
          String(v ?? '')
            .toLowerCase()
            .includes(query),
        ),
      )
    : rows;
}
function searchControl(key, label, value) {
  return `<input class="desk-search" type="search" data-desk="${key}" value="${e(value || '')}" aria-label="${e(label)}" placeholder="${e(label)}">`;
}
function poolButtons(ui, rows, kind) {
  return byNumber(rows)
    .map((row) => {
      const group = kind === 'group';
      const values = row.values || {};
      return `<button type="button" class="object-key" data-act="desk-${group ? 'group' : 'preset'}" data-id="${e(row.id)}" ${group ? `aria-pressed="${ui.desk.group === row.id}"` : ''}>
      <span class="object-number">${e(String(row.number ?? '–').padStart(2, '0'))}</span>
      ${swatch(values)}<strong>${e(row.name)}</strong>
      ${group ? `<small>${row.fixture_ids.length} fixtures</small>` : values.brightness_pct != null ? `<small>${e(values.brightness_pct)}%</small>` : values.color_temp_kelvin != null ? `<small>${e(values.color_temp_kelvin)} K</small>` : ''}</button>`;
    })
    .join('');
}
function objectPools(ui) {
  const d = ui.data;
  const sections = new Map();
  const filtered = matchObjects(d.presets, ui.desk.presetFilter);
  for (const preset of filtered) {
    const v = preset.values,
      colour = colourKey(v);
    const attributes = [colour !== 'unchanged', v.brightness_pct != null, v.power != null].filter(
      Boolean,
    ).length;
    const kind =
      attributes > 1
        ? 'Combined'
        : colour === 'color_temp_kelvin'
          ? 'White'
          : colour !== 'unchanged'
            ? 'Colour'
            : v.brightness_pct != null
              ? 'Intensity'
              : 'Power';
    if (!sections.has(kind)) sections.set(kind, []);
    sections.get(kind).push(preset);
  }
  return `<aside class="object-pools" aria-label="Object pools">
    ${bankHead('Groups', `<small>${d.groups.length}</small>`)}
    <div class="group-pool" data-desk-scroll="groups">${d.groups.length > 10 || ui.desk.groupFilter ? searchControl('groupFilter', 'Find group', ui.desk.groupFilter) : ''}${poolButtons(ui, matchObjects(d.groups, ui.desk.groupFilter), 'group') || (d.groups.length ? '<p class="desk-empty">No matching groups.</p>' : '<p class="desk-empty">Store an ordered selection as a group.</p>')}</div>
    ${bankHead('Preset pool', `<small>${d.presets.length}</small>`)}
    <div class="preset-pool" data-desk-scroll="presets">${d.presets.length > 10 || ui.desk.presetFilter ? searchControl('presetFilter', 'Find preset', ui.desk.presetFilter) : ''}${
      ['Colour', 'White', 'Intensity', 'Power', 'Combined']
        .filter((k) => sections.has(k))
        .map(
          (k) =>
            `<h4>${k}</h4><div class="preset-keys">${poolButtons(ui, sections.get(k), 'preset')}</div>`,
        )
        .join('') ||
      (d.presets.length
        ? '<p class="desk-empty">No matching presets.</p>'
        : '<p class="desk-empty">Store common fixture attributes as a preset.</p>')
    }</div></aside>`;
}
function fixtureRegister(ui) {
  const p = ui.desk,
    d = ui.data;
  const { order, owners } = fixtureIndex(ui);
  const layout = d.layouts?.find((l) => l.id === p.layoutId);
  const areas = [...new Set(d.fixtures.map((f) => f.area).filter(Boolean))].sort();
  const tools = [
    ['All', 'all'],
    ['Odd', 'odd'],
    ['Even', 'even'],
    ['Invert', 'invert'],
    ['Previous', 'previous'],
    ['Next', 'next'],
    ['Reverse order', 'reverse'],
    ['Clear selection', 'clear-selection'],
  ];
  return `<section class="desk-register">${bankHead('Fixture register', `<small>${p.selected.length} selected · ${d.fixtures.length} patched</small>`)}
    <div class="selection-keys">${!layout && (d.fixtures.length > 12 || p.fixtureFilter) ? searchControl('fixtureFilter', 'Find fixture', p.fixtureFilter) : ''}${tools.map(([label, act]) => toolBtn(label, act)).join('')}</div>
    ${
      layout
        ? grid(ui, layout.positions)
        : `<div class="signal-scroll" data-desk-scroll="register" role="group" aria-label="Fixture selection">
      <div class="signal-columns" aria-hidden="true"><span>Sel.</span><span>No.</span><span>Fixture</span><span>HA output</span><span>Programmer</span></div>
      ${
        byNumber(matchObjects(d.fixtures, p.fixtureFilter))
          .map((f) => regRow(ui, f, order.get(f.id), owners.get(f.id)))
          .join('') ||
        (d.fixtures.length
          ? '<p class="desk-empty">No matching fixtures.</p>'
          : `<div class="desk-empty">No fixtures patched. ${btn('Open Patch', 'nav', 'Patch')}</div>`)
      }</div>`
    }
    <div class="selection-scope">${d.layouts?.length ? deskSelect('layoutId', 'View', choiceRow(d.layouts, 'Patch order'), p.layoutId || '') : ''}${deskSelect('area', 'Area', { '': 'Choose area', ...Object.fromEntries(areas.map((a) => [a, a])) }, p.area || '')}${toolBtn('Select area', 'area', '', '', p.area ? '' : 'disabled')}${toolBtn('Select full patch', 'patch')}</div></section>`;
}
export function deskKelvinRange(fixtures) {
  const temperatures = fixtures.filter((f) => f.supports_color_temp);
  return [
    Math.max(500, ...temperatures.map((f) => f.min_color_temp_kelvin || 500)),
    Math.min(40000, ...temperatures.map((f) => f.max_color_temp_kelvin || 40000)),
  ];
}
function lookControls(ui) {
  const p = ui.desk,
    ids = new Set(p.selected),
    selected = ui.data.fixtures.filter((f) => ids.has(f.id));
  const count = selected.length;
  const selectedCaps = selected.map((f) => (f.supported_color_modes || []).toSorted().join(','));
  const mixed = new Set(selectedCaps).size > 1;
  const heading = bankHead(
    'Attribute bank',
    `<small>${count ? (mixed ? 'Mixed capabilities · ' : '') + count + ' selected' : 'No selection'}</small>`,
  );
  if (!count)
    return `<section class="desk-attributes">${heading}<p class="desk-empty">Select fixtures or a group to set intensity, colour and power.</p></section>`;
  const supports = (f, mode) =>
    mode === 'rgb_color'
      ? f.supports_color
      : mode === 'color_temp_kelvin'
        ? f.supports_color_temp
        : f.supported_color_modes?.includes(mode.replace('_color', ''));
  const opts = Object.fromEntries(
    Object.entries(colours).filter(([k]) => k !== 'unchanged' && selected.some((f) => supports(f, k))),
  );
  const mode = opts[p.attrMode] ? p.attrMode : Object.keys(opts)[0];
  p.attrMode = mode;
  const [lo, hi] = deskKelvinRange(selected);
  const dim = selected.some((f) => f.supports_brightness);
  const selectedValues = p.selected.map((id) => p.looks[id] || {});
  const commit = (label, action, valueOf, disabled = false) => {
    const values = selectedValues.map(valueOf);
    const status = values.every((v) => v == null || v === '')
      ? 'Unchanged'
      : values.every((v) => v === values[0])
        ? 'Programmed'
        : 'Mixed';
    return `<div class="encoder-commit">${toolBtn(label, action, '', '', disabled ? 'disabled' : '')}<small>${status}</small></div>`;
  };
  return `<section class="desk-attributes">${heading}<div class="desk-encoders">
    ${dim ? `<div class="encoder intensity-encoder"><span class="encoder-name">Intensity</span><div class="intensity-controls"><input type="range" min="0" max="100" step="1" value="${e(p.attrPct)}" data-desk="attrFader" aria-label="Intensity fader"><label class="num-unit"><input type="number" min="0" max="100" data-desk="attrPct" aria-label="Intensity percent" value="${e(p.attrPct)}">%</label></div>${commit('Set intensity', 'intensity', (v) => v.brightness_pct)}</div>` : ''}
    ${mode ? `<div class="encoder colour-encoder">${deskSelect('attrMode', 'Colour', opts, mode)}<div class="colour-entry">${mode === 'color_temp_kelvin' ? (lo <= hi ? deskInput('attrKelvin', 'Kelvin', p.attrKelvin, 'number', `min="${lo}" max="${hi}"`) : '<small>No shared Kelvin range. Select a smaller group.</small>') : `<label class="colour-input"><input type="color" data-desk="attrRGB" value="${e(p.attrRGB)}" aria-label="RGB colour"><output data-colour-readout>${e(p.attrRGB.toUpperCase())}</output></label>`}${mode.startsWith('rgbw') ? deskInput('attrCold', mode === 'rgbww_color' ? 'Cold white' : 'White', p.attrCold, 'number', 'min="0" max="255"') : ''}${mode === 'rgbww_color' ? deskInput('attrWarm', 'Warm white', p.attrWarm, 'number', 'min="0" max="255"') : ''}</div>${commit('Set colour', 'colour', channelText, mode === 'color_temp_kelvin' && lo > hi)}</div>` : ''}
    <div class="encoder power-encoder">${deskSelect('attrPower', 'Power', { on: 'On', off: 'Off', preserve: 'Preserve' }, p.attrPower || 'on')}${commit('Set power', 'power', (v) => v.power)}</div>
  </div>${mixed ? '<small class="desk-note">The compiler checks each fixture before simulation or live output.</small>' : ''}</section>`;
}
const movementTemplates = Object.keys(templates).filter(
  (k) => !['sequence', 'static'].includes(templates[k].type),
);
function movement(ui) {
  const p = ui.desk,
    template = p.motionTemplate,
    d = draftEffect(template);
  const time = p.motionDuration();
  return `<section class="desk-motion">${bankHead('Step effect', `<small>${d.steps.length} steps</small>`)}
    <div class="motion-template">${deskSelect('motionTemplate', 'Starting pattern', Object.fromEntries(movementTemplates.map((k) => [k, k])), template)}
    <ol class="step-score" role="list" aria-label="Template steps">${d.steps.map((s, i) => `<li style="--step:${displayHex(s) || 'var(--desk-select)'};--step-opacity:${s.brightness_pct != null ? Math.max(0.2, s.brightness_pct / 100) : 1}"><b>${String(i + 1).padStart(2, '0')}</b><span>${e(programmedText(s))}</span></li>`).join('')}</ol></div>
    <div class="motion-settings">${deskInput('motionFade', 'Fade (s)', p.motionFade, 'number', 'min="0" max="86400" step="any"')}${deskInput('motionHold', 'Hold (s)', p.motionHold, 'number', 'min="0" max="86400" step="any"')}${deskSelect('motionDistribution', 'Distribution', { repeat: 'Repeating', spread: 'Spread', sync: 'Synchronised' }, p.motionDistribution)}</div>
    <div class="bank-command"><small data-cycle-readout>${e(p.motionCaption())}</small>${toolBtn('Build step effect', 'guided', '', '', !ui.data.fixtures.length ? 'disabled title="Patch fixtures before building an effect"' : time == null ? 'disabled' : '')}</div></section>`;
}
function recordTools(ui) {
  const p = ui.desk,
    rec = p.recordType,
    d = ui.data;
  const choices = {
    static: 'Static look',
    preset: 'New preset',
    existing_preset: 'Existing preset',
    group: 'Ordered group',
    sequence: 'New sequence',
    cue: 'Append cue',
  };
  const chosen = d.effects.find((o) => o.id === p.recallId);
  return `<section class="desk-record">${bankHead('Record and recall', `<small>${p.ids().length} programmed fixtures</small>`)}
    <div class="record-strips"><div class="store-strip">${deskSelect('recordType', 'Store as', choices, rec)}${
      rec === 'existing_preset'
        ? deskSelect(
            'recordDest',
            'Destination preset',
            choiceRow(d.presets, 'Choose preset'),
            p.recordDest,
          )
        : rec === 'cue'
          ? deskSelect(
              'recordDest',
              'Destination sequence',
              choiceRow(
                d.effects.filter((o) => o.type === 'sequence'),
                'Choose sequence',
              ),
              p.recordDest,
            )
          : ''
    }${rec === 'existing_preset' ? '' : deskInput('recordName', rec === 'cue' ? 'Cue name' : 'Object name', p.recordName)}${rec === 'sequence' ? deskInput('firstCue', 'First cue name', p.firstCue || 'Cue 1') : ''}${toolBtn('Store', 'store', '', 'write-key')}${toolBtn('Update', 'update', '', '', p.source ? `title="Update ${e(d.effects.find((x) => x.id === p.source.id)?.name || 'recalled source')}"` : 'disabled')}</div>
    <div class="recall-strip">${deskSelect('recallId', 'Stored programming', choiceRow(d.effects, 'Choose look, cue or effect'), p.recallId)}${chosen?.type === 'sequence' ? deskSelect('recallCue', 'Cue', Object.fromEntries(chosen.steps.map((s, i) => [i, (s.number ?? i + 1) + ' ' + (s.name || 'Cue')])), p.recallCue) : ''}${toolBtn('Recall', 'recall', '', '', chosen ? '' : 'disabled')}</div></div></section>`;
}
export function deskView(ui) {
  const p = ui.desk,
    d = ui.data,
    programmed = p.ids().length,
    live = Boolean(ui.deskLive);
  const chosen = fixtureGroup(ui);
  const active = d.playbacks.filter((run) => !run.preview);
  return `<div class="programmer-desk"><header class="desk-title"><div><h2>Programmer</h2><span class="output-mode ${live ? 'audition' : ''}">${live ? 'Live snapshot' : 'Blind'}</span></div>
    <div class="desk-output-actions">${toolBtn('Simulate look', 'simulate-look', '', '', programmed ? '' : 'disabled')}${live ? toolBtn('Apply live edits', 'reapply', '', 'live') + toolBtn('Release', 'release', '', 'halt') : toolBtn('Preview live snapshot', 'live', '', '', programmed ? '' : 'disabled')}</div></header>
    ${live ? '<p class="desk-lease-note">The preview is playing the captured snapshot. Choose Apply live edits to send revised values, or Release to restore its fixtures.</p>' : ''}
    <div class="desk-bank-links" role="group" aria-label="Jump to programmer bank">${[
      ['Fixtures', 'desk-register'],
      ['Pools', 'object-pools'],
      ['Attributes', 'desk-attributes'],
      ['Effect', 'desk-motion'],
      ['Record', 'desk-record'],
    ]
      .map(([label, id]) => toolBtn(label, 'jump', id))
      .join('')}</div>
    <div class="desk-composition">${fixtureRegister(ui)}${objectPools(ui)}${lookControls(ui)}${movement(ui)}</div>
    ${recordTools(ui)}<div class="desk-command-line"><span>${e(chosen ? chosen.name : 'Patch selection')} · ${p.selected.length} selected</span><div>${toolBtn('Clear values', 'clear-values', '', '', p.selected.length ? '' : 'disabled')}${toolBtn('Clear programmer', 'clear')}</div>
    <div class="desk-playback-line">${active.length ? `<span>${active.length} active · ${e(active[0].name || 'Saved playback')} · ${e(active[0].state || 'State unknown')}</span>` : '<span>Playbacks idle</span>'}${btn('Playbacks', 'nav', 'Playbacks')}</div></div></div>`;
}
export function layoutView(ui) {
  const d = ui.data,
    l = ui.layoutDraft;
  return `<div class="section-head"><h2>Selection layouts</h2>${toolBtn('New layout', 'layout-new', '', 'accent')}</div>
  ${
    l
      ? `<div class="field-grid">${deskInput('layoutName', 'Layout name', l.name)}${deskInput('layoutNum', 'Display number', l.number, 'number', 'min="1" step="1"')}</div>
  <p class="caption">Drag a fixture or select it and choose an empty cell. Positions use the fixture’s stable patch identity.</p>${grid(ui, l.positions, true)}
  <div class="field-grid">${deskSelect('placeId', 'Position fixture', choiceRow(d.fixtures, 'Choose fixture'), ui.placeId || '')}${deskInput('placeX', 'Column (1–32)', ui.placeX ?? 1, 'number', 'min="1" max="32"')}${deskInput('placeY', 'Row (1–32)', ui.placeY ?? 1, 'number', 'min="1" max="32"')}</div>
  <div class="actions">${toolBtn('Place fixture', 'place')}${toolBtn('Remove from layout', 'place-remove')}${toolBtn('Save layout', 'layout-save', '', 'accent')}${toolBtn('Cancel', 'layout-close')}${l.id ? toolBtn('Delete', 'layout-delete') : ''}</div>`
      : `<ul class="library">${(d.layouts || []).map((r) => `<li><div class="item-main"><strong>${e(numbered(r))}</strong><small>${Object.keys(r.positions).length} fixtures</small></div><div class="actions">${toolBtn('Select in programmer', 'layout-use', r.id)}${toolBtn('Edit', 'layout-edit', r.id)}</div></li>`).join('') || '<li>Create an arrangement for visual fixture selection.</li>'}</ul>`
  }`;
}
export function executorView(ui) {
  const d = ui.data,
    p = ui.execDraft,
    assign = d.executors || [],
    pages = [...new Set(assign.map((a) => a.page))];
  const current = pages.includes(ui.execPage) ? ui.execPage : pages[0] || '';
  return (
    `<div class="section-head"><h2>Playbacks</h2><div class="actions">${toolBtn('Assign executor', 'exec-new', '', 'accent')}${toolBtn('Restore normal lighting', 'restore', '', 'halt')}</div></div>
  ${p ? `<section class="record"><h3>Executor assignment</h3><div class="field-grid">${deskInput('execName', 'Executor name', p.name)}${deskInput('execNum', 'Executor number', p.number, 'number', 'min="1" step="1"')}${deskInput('execOccasion', 'Playback page / occasion', p.page)}${deskSelect('execEffect', 'Stored effect or sequence', choiceRow(d.effects, 'Choose programming'), p.effect_id)}</div><div class="actions">${toolBtn('Save assignment', 'exec-save', '', 'accent')}${toolBtn('Cancel', 'exec-close')}${p.id ? toolBtn('Delete assignment', 'exec-delete') : ''}</div></section>` : ''}
  ${pages.length ? deskSelect('execPage', 'Playback page', Object.fromEntries(pages.map((n) => [n, n])), current) : '<p class="empty">Assign a stored look, step effect or sequence to an occasion page.</p>'}
  <div class="executors">${byNumber(assign.filter((a) => a.page === current))
    .map((a) => {
      const effect = d.effects.find((o) => o.id === a.effect_id),
        live = d.playbacks.find((o) => o.id === a.effect_id);
      return `<div><small>Executor ${e(a.number)}</small><h3>${e(a.name)}</h3><p>${e(effect?.name || 'Missing programming')}</p><small>${live ? 'Running · ' + (live.cue_name ? 'Cue ' + e(live.cue_number || live.step) + ' ' + e(live.cue_name) : 'Step ' + e(live.step)) : 'Idle'}</small>
    <div class="actions">${effect?.progression === 'manual' ? toolBtn('Go', 'go', a.effect_id, 'accent') : btn('Start', 'play', a.effect_id, 'accent')}${btn('Stop', 'stop', a.effect_id, '', live ? '' : 'disabled')}${btn('Restart', 'restart', a.effect_id)}${toolBtn('Assign', 'exec-edit', a.id)}</div></div>`;
    })
    .join('')}</div>` + playbacks(ui).replace('<h2>Playbacks</h2>', '<h3>Active playbacks</h3>')
  );
}
export function sequenceView(ui) {
  const seq = byNumber(ui.data.effects.filter((o) => o.type === 'sequence'));
  return `<div class="section-head"><h2>Sequences</h2>${toolBtn('Create sequence', 'sequence-new', '', 'accent')}</div>
  ${seq.length ? `<ul class="library">${seq.map((o) => `<li><div class="item-main"><strong>${e(numbered(o))}</strong><small>${o.steps.length} cues · ${o.progression === 'manual' ? 'Manual Go' : 'Timed'}</small></div><div class="actions">${btn('Edit', 'edit-effect', o.id)}${toolBtn('Include cue', 'include', o.id)}${o.progression === 'manual' ? toolBtn('Go', 'go', o.id) : btn('Start', 'play', o.id)}</div></li>`).join('')}</ul>` : '<p class="empty">Record a cue from the Programmer or create a sequence here.</p>'}`;
}
export function objectLibrary(ui) {
  const tab = ui.libraryTab || 'Effects';
  return `<div class="section-head"><h2>Library</h2></div><div class="tabs">${['Groups', 'Presets', 'Effects'].map((t) => toolBtn(t, 'lib-tab', t, tab === t ? 'picked' : '')).join('')}</div>${tab === 'Effects' ? effectsView(ui) : library(ui, tab.toLowerCase())}`;
}
