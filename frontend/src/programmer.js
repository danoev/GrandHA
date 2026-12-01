import {
  draftEffect,
  displayHex,
  colourKey,
  colours,
  channels,
  fixtureCaps,
  targetRows,
  shiftItem,
  types,
} from './model.js';
import { e, btn, field, options, capList, effectList, library, effectsView, playbacks } from './views.js';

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
  asPreset() {
    const ids = this.selected.length ? this.selected : this.ids();
    if (!ids.length) throw Error('Select programmed fixtures to store a preset.');
    const first = this.looks[ids[0]] || {};
    const common = Object.fromEntries(
      Object.entries(first).filter(([k, v]) =>
        ids.every((id) => JSON.stringify(this.looks[id]?.[k]) === JSON.stringify(v)),
      ),
    );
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
function pool(ui, title, rows, action, kind) {
  return `<section class="pool"><div class="section-head"><h3>${e(title)}</h3><span class="muted">${rows.length}</span></div>
  <div class="pool-items">${
    byNumber(rows)
      .map((row) => {
        const hex = displayHex(row.values);
        return `<button data-act="desk-${action}" data-id="${e(row.id)}" class="pool-tile" ${kind === 'group' ? `aria-pressed="${ui.desk.group === row.id}"` : ''}><span>${e(row.number ?? '·')}</span><strong>${hex ? `<i class="swatch" style="background:${hex}"></i>` : ''}${e(row.name)}</strong>${row.values?.brightness_pct != null ? `<small>${e(row.values.brightness_pct)}%</small>` : ''}</button>`;
      })
      .join('') || '<small>None stored.</small>'
  }</div></section>`;
}
function channelsLabel(v) {
  return [
    displayHex(v) ? (v.color_temp_kelvin ? v.color_temp_kelvin + ' K' : displayHex(v).toUpperCase()) : '',
    v.brightness_pct != null ? v.brightness_pct + '%' : '',
    v.power ? 'Power ' + v.power : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
function fixtureTile(ui, f, spatial = false) {
  const desk = ui.desk,
    v = desk.looks[f.id] || {},
    selected = desk.selected.indexOf(f.id),
    hex = displayHex(v) || displayHex(f) || '#d6d1bf';
  return `<button class="fixture-key" data-act="desk-fixture" data-id="${e(f.id)}" aria-pressed="${selected >= 0}"><i class="key-colour" style="background:${hex};opacity:${Math.max(0.06, (v.brightness_pct ?? (f.brightness == null ? 100 : (f.brightness * 100) / 255)) / 100)}"></i><span class="key-number">${e(f.number)} ${selected >= 0 ? '· Selected ' + (selected + 1) : ''}</span><strong>${e(f.name)}</strong><small>${e(channelsLabel(v) || 'Unchanged')}</small>${!f.available ? '<small class="caution">Unavailable</small>' : ''}${
    spatial
      ? `<small>${e(
          fixtureCaps(f)
            .map((c) => c[0])
            .join(' · '),
        )}</small>`
      : ''
  }</button>`;
}
function grid(ui, positions, editing = false) {
  const cells = Object.entries(positions)
    .map(([id, pos]) => [ui.data.fixtures.find((f) => f.id === id), pos])
    .filter(([f]) => f);
  if (!cells.length) return '<p class="empty">Patch fixtures to build a selection grid.</p>';
  const cols = Math.min(32, Math.max(3, ...cells.map(([, p]) => p[0] + (editing ? 2 : 1))));
  const rows = Math.min(32, Math.max(2, ...cells.map(([, p]) => p[1] + (editing ? 2 : 1))));
  const occupants = new Map(cells.map(([f, p]) => [p.join(','), f]));
  let out = '';
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const key = x + ',' + y,
        f = occupants.get(key);
      out += `<div class="layout-cell" ${editing ? `data-cell="${key}"` : ''}>${f ? (editing ? `<button draggable="true" data-place="${e(f.id)}" data-act="desk-place-select" data-id="${e(f.id)}" aria-pressed="${ui.placeId === f.id}">${e(numbered(f))}</button>` : fixtureTile(ui, f, true)) : editing ? toolBtn('Move here', 'place-at', key, 'empty-cell', `aria-label="Move selected fixture to column ${x + 1}, row ${y + 1}"`) : ''}</div>`;
    }
  return `<div class="layout-scroll"><div class="layout-grid" style="grid-template-columns:repeat(${cols}, minmax(100px,1fr))">${out}</div></div>`;
}
function lookControls(ui) {
  const p = ui.desk,
    selected = ui.data.fixtures.filter((f) => p.selected.includes(f.id));
  if (!selected.length)
    return '<p class="empty">Choose a group or select fixtures to programme attributes.</p>';
  const support = (mode) =>
    selected.some((f) =>
      mode === 'rgb_color'
        ? f.supports_color
        : mode === 'color_temp_kelvin'
          ? f.supports_color_temp
          : f.supported_color_modes?.includes(mode.replace('_color', '')),
    );
  const opts = Object.fromEntries(
    Object.entries(colours).filter(([key]) => key !== 'unchanged' && support(key)),
  );
  let mode = p.attrMode;
  if (!opts[mode]) mode = Object.keys(opts)[0];
  p.attrMode = mode;
  const temperatures = selected.filter((f) => f.supports_color_temp);
  const low = Math.max(500, ...temperatures.map((f) => f.min_color_temp_kelvin || 500));
  const high = Math.min(40000, ...temperatures.map((f) => f.max_color_temp_kelvin || 40000));
  const dim = selected.some((f) => f.supports_brightness);
  return `<div class="attr-bank">${dim ? `<div>${deskInput('attrPct', 'Intensity (%)', p.attrPct, 'number', 'min="0" max="100"')}${toolBtn('Set intensity', 'intensity')}</div>` : ''}
  ${mode ? `<div class="colour-bank">${deskSelect('attrMode', 'Colour attribute', opts, mode)}${mode === 'color_temp_kelvin' ? deskInput('attrKelvin', 'Kelvin', p.attrKelvin, 'number', `min="${low}" max="${high}"`) : deskInput('attrRGB', 'RGB colour', p.attrRGB, 'color')}${mode.startsWith('rgbw') ? deskInput('attrCold', mode === 'rgbww_color' ? 'Cold white' : 'White', p.attrCold, 'number', 'min="0" max="255" step="1"') : ''}${mode === 'rgbww_color' ? deskInput('attrWarm', 'Warm white', p.attrWarm, 'number', 'min="0" max="255" step="1"') : ''}${toolBtn('Set colour', 'colour')}</div>` : ''}
  <div>${deskSelect('attrPower', 'Power', { on: 'On', off: 'Off', preserve: 'Preserve' }, p.attrPower || 'on')}${toolBtn('Set power', 'power')}</div></div>`;
}
function recordTools(ui) {
  const p = ui.desk,
    rec = p.recordType,
    seqs = ui.data.effects.filter((o) => o.type === 'sequence');
  const choices = {
    static: 'Static look',
    preset: 'New preset',
    existing_preset: 'Existing preset',
    group: 'Ordered group',
    sequence: 'New sequence',
    cue: 'Append cue',
  };
  const includes = ui.data.effects;
  const chosen = includes.find((o) => o.id === p.recallId);
  return `<section class="record"><div class="section-head"><h3>Record and recall</h3><small>${p.ids().length} fixtures with programmed attributes</small></div>
  <div class="field-grid">${deskSelect('recordType', 'Store as', choices, rec)}${rec === 'existing_preset' ? deskSelect('recordDest', 'Destination preset', choiceRow(ui.data.presets, 'Choose preset'), p.recordDest) : rec === 'cue' ? deskSelect('recordDest', 'Destination sequence', choiceRow(seqs, 'Choose sequence'), p.recordDest) : ''}${rec === 'existing_preset' ? '' : deskInput('recordName', rec === 'cue' ? 'Cue name' : 'Object name', p.recordName)}${rec === 'sequence' ? deskInput('firstCue', 'First cue name', p.firstCue || 'Cue 1') : ''}</div>
  <small>Fixed fixture values · only programmed attributes are recorded.</small><div class="actions">${toolBtn('Store', 'store', '', 'accent')}${toolBtn(p.source ? 'Update ' + (ui.data.effects.find((x) => x.id === p.source.id)?.name || 'recalled source') : 'Update recalled cue / look', 'update', '', '', p.source ? '' : 'disabled')}${toolBtn('Build step effect', 'guided')}</div>
  <div class="field-grid">${deskSelect('recallId', 'Recall look, cue or effect', choiceRow(includes, 'Choose stored programming'), p.recallId)}${chosen?.type === 'sequence' ? deskSelect('recallCue', 'Cue', Object.fromEntries(chosen.steps.map((s, i) => [i, (s.number ?? i + 1) + ' ' + (s.name || 'Cue')])), p.recallCue) : ''}</div>
  <div class="actions">${toolBtn('Recall', 'recall', '', '', chosen ? '' : 'disabled')}${toolBtn('Clear selection', 'clear-selection')}${toolBtn('Clear values', 'clear-values')}${toolBtn('Clear programmer', 'clear')}</div></section>`;
}
export function deskView(ui) {
  const p = ui.desk,
    data = ui.data,
    selected = data.fixtures.filter((f) => p.selected.includes(f.id));
  const layout = data.layouts?.find((x) => x.id === p.layoutId);
  const presets = data.presets;
  return `<div class="section-head"><h2>Programmer</h2><span class="desk-mode">${ui.deskLive ? 'Live snapshot' : 'Blind programming'}</span></div>
  <div class="desk-shell"><aside class="desk-pools">${pool(ui, 'Groups', data.groups, 'group', 'group')}${pool(
    ui,
    'Colour presets',
    presets.filter((r) => colourKey(r.values) !== 'unchanged' && r.values.brightness_pct == null),
    'preset',
  )}${pool(
    ui,
    'Intensity presets',
    presets.filter((r) => colourKey(r.values) === 'unchanged'),
    'preset',
  )}${pool(
    ui,
    'Combined presets',
    presets.filter((r) => colourKey(r.values) !== 'unchanged' && r.values.brightness_pct != null),
    'preset',
  )}</aside>
  <div class="desk-body"><section><div class="section-head"><h3>Fixture selection</h3><small>${p.selected.length} selected</small></div>${data.layouts?.length ? deskSelect('layoutId', 'Selection layout', choiceRow(data.layouts, 'Patch order'), p.layoutId || '') : ''}
  <div class="actions">${toolBtn('All', 'all')}${toolBtn('Odd', 'odd')}${toolBtn('Even', 'even')}${toolBtn('Invert', 'invert')}${toolBtn('Previous', 'previous')}${toolBtn('Next', 'next')}${toolBtn('Reverse order', 'reverse')}${toolBtn('Clear selection', 'clear-selection')}</div>
  <div class="selection-areas">${deskSelect('area', 'Area', { '': 'Choose area', ...Object.fromEntries([...new Set(data.fixtures.map((f) => f.area).filter(Boolean))].map((a) => [a, a])) }, p.area || '')}${toolBtn('Select area', 'area')}${toolBtn('Select full patch', 'patch')}</div>
  ${layout ? grid(ui, layout.positions) : `<div class="fixture-pad">${data.fixtures.map((f) => fixtureTile(ui, f)).join('') || '<small>Patch lights to start programming.</small>'}</div>`}</section>
  <section><div class="section-head"><h3>Attributes</h3><small>${p.changed ? 'Modified programmer' : 'Current programmer'}</small></div>${lookControls(ui)}</section>
  ${recordTools(ui)}
  <section><h3>Live output</h3><div class="actions">${toolBtn('Preview live snapshot', 'live', '', 'live', !p.ids().length || ui.deskLive ? 'disabled' : '')}${toolBtn('Apply live edits', 'reapply', '', 'live', ui.deskLive ? '' : 'disabled')}${toolBtn('Release', 'release', '', 'halt', ui.deskLive ? '' : 'disabled')}</div><small>Apply live edits releases the current snapshot, restores its fixtures, then auditions the revised programme under a new lease.</small></section></div></div>`;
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
