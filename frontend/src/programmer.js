import { draftEffect, displayHex, colourKey, colours, targetRows } from './model.js';
import { fixtureWorkspace } from './fixture-workspace.js';
import { attributeControls } from './attribute-controls.js';
import { effectTimeline } from './effect-timeline.js';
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
  }
  setMotionTemplate(name) {
    const effect = draftEffect(name === 'Chase from look' ? 'Christmas chase' : name);
    this.motionSource = null;
    if (this.motionScope === 'saved') this.motionScope = 'selection';
    this.motionTemplate = name;
    this.motionFade = effect.fade;
    this.motionHold = effect.hold;
    this.motionDistribution = effect.distribution;
  }
  motionBase() {
    if (this.motionSource) return structuredClone(this.motionSource);
    if (this.motionTemplate !== 'Chase from look') return draftEffect(this.motionTemplate);
    const effect = draftEffect();
    const values = this.ids().map((id) => this.looks[id]);
    // The shortest repeated palette preserves a six-lamp red/green look as two steps.
    const keys = values.map((value) => JSON.stringify(value, Object.keys(value).sort()));
    const period =
      keys.findIndex(
        (_, i) => values.length % (i + 1) === 0 && keys.every((k, j) => k === keys[j % (i + 1)]),
      ) + 1;
    effect.steps = structuredClone(values.slice(0, period));
    if (effect.steps.length === 1) effect.steps.push(structuredClone(effect.steps[0]));
    effect.name = 'Chase from look';
    return effect;
  }
  motionIds(data) {
    if (this.motionScope === 'saved' && this.motionSource)
      return targetRows(this.motionSource, data).map((f) => f.id);
    return this.motionScope === 'programmed' ? this.ids() : [...this.selected];
  }
  motionEffect(data, name) {
    if (this.motionDuration(data) == null) throw Error(this.motionCaption(data));
    const effect = this.motionBase();
    if (!effect.steps.length) throw Error('Programme at least one fixture for this pattern.');
    const ids = this.motionIds(data);
    if (!ids.length) throw Error('Select fixtures or choose programmed fixtures as the effect targets.');
    if (this.motionScope !== 'saved') {
      const group = data.groups.find((g) => g.id === this.group);
      delete effect.group_id;
      delete effect.fixture_ids;
      if (
        group &&
        group.fixture_ids.length === ids.length &&
        group.fixture_ids.every((id, i) => id === ids[i])
      )
        effect.group_id = group.id;
      else effect.fixture_ids = ids;
    }
    for (const key of [
      'id',
      'number',
      'entity_id',
      'schema_version',
      'created_at',
      'updated_at',
      'modified_at',
    ])
      delete effect[key];
    return {
      ...effect,
      name: name || effect.name,
      fade: Number(this.motionFade),
      hold: Number(this.motionHold),
      distribution: this.motionDistribution,
    };
  }
  setMotionSource(effect) {
    this.motionSource = structuredClone(effect);
    this.motionTemplate = 'Stored effect';
    this.motionScope = 'saved';
    this.motionFade = effect.fade ?? 0;
    this.motionHold = effect.hold ?? 1;
    this.motionDistribution = effect.distribution || 'sync';
    this.recordType = 'effect';
    this.recordName = effect.name;
  }
  useWorkingMotion(effect, data) {
    // Keep a recalled dynamic effect's revision for an explicit Update. A staged static
    // look or sequence is a different recording destination from this working effect.
    if (
      this.source &&
      !data.effects.some((row) => row.id === this.source.id && !['static', 'sequence'].includes(row.type))
    )
      this.source = null;
    this.setMotionSource(effect);
    this.changed = true;
  }
  recallMotion(effect, data, plan) {
    this.clear();
    this.setMotionSource(effect);
    this.select(
      targetRows(effect, data).map((f) => f.id),
      effect.group_id,
    );
    // Show the compiled opening targets. Keep the linked, editable source definition separately.
    for (const [index, id] of plan.fixture_ids.entries()) {
      const frame = plan.frames[0].values[index];
      if (!frame) continue;
      const values = Object.fromEntries(
        Object.entries(frame).filter(([key]) =>
          ['brightness_pct', 'power', ...Object.keys(colours)].includes(key),
        ),
      );
      if (Object.keys(values).length) this.looks[id] = values;
    }
    this.source = { id: effect.id, index: 0, revision: data.revision };
    this.recallId = effect.id;
  }
  motionTiming(data) {
    const effect = this.motionBase(),
      fade = Number(this.motionFade),
      hold = Number(this.motionHold);
    const valid = (number) => Number.isFinite(number) && number >= 0 && number <= 86400;
    const bounds = 'Set fade and hold between 0 and 86,400 s.';
    if (this.motionFade === '' || this.motionHold === '' || !valid(fade) || !valid(hold))
      return { error: bounds };
    if (!effect.steps.length) return { error: 'Programme fixtures to build a chase.' };
    const targets = data ? this.motionIds(data).length : effect.fixture_ids?.length || this.selected.length;
    const tail = (effect.stagger || 0) * Math.max(0, targets - 1);
    const seconds = [];
    for (const step of effect.steps) {
      const f = step.fade ?? fade,
        h = step.hold ?? hold;
      if (!valid(f) || !valid(h)) return { error: bounds };
      const frame = (effect.mode === 'fade' ? f : 0) + h + tail;
      if (frame < 0.05) return { error: 'Each step needs at least 0.05 s.' };
      seconds.push(frame);
    }
    if (effect.direction === 'pingpong') seconds.push(...seconds.slice(1, -1).reverse());
    return { duration: Number(seconds.reduce((sum, s) => sum + s, 0).toFixed(2)) };
  }
  motionDuration(data) {
    return this.motionTiming(data).duration ?? null;
  }
  motionCaption(data) {
    const timing = this.motionTiming(data);
    return timing.error || timing.duration + ' s cycle';
  }
  clear() {
    this.selected = [];
    this.order = [];
    this.looks = {};
    this.group = null;
    this.source = null;
    this.changed = false;
    this.motionScope = 'selection';
    this.setMotionTemplate('Christmas chase');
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
  apply(values, ids = this.selected) {
    if (!ids.length) throw Error('Select fixtures before programming attributes.');
    for (const id of ids) {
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
    this.recordType = effect.type === 'sequence' ? 'cue' : 'static';
    if (effect.type === 'sequence') this.recordDest = effect.id;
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
function grid(ui, positions) {
  const fixtures = new Map(ui.data.fixtures.map((f) => [f.id, f]));
  const cells = Object.entries(positions)
    .map(([id, pos]) => [fixtures.get(id), pos])
    .filter(([f]) => f);
  if (!cells.length) return '<p class="empty">Patch fixtures to build a selection grid.</p>';
  const cols = Math.min(32, Math.max(3, ...cells.map(([, p]) => p[0] + 2)));
  const rows = Math.min(32, Math.max(2, ...cells.map(([, p]) => p[1] + 2)));
  const occupants = new Map(cells.map(([f, p]) => [p.join(','), f]));
  let out = '';
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const key = x + ',' + y,
        f = occupants.get(key);
      out += `<div class="layout-cell" data-cell="${key}">${f ? `<button draggable="true" data-place="${e(f.id)}" data-act="desk-place-select" data-id="${e(f.id)}" aria-pressed="${ui.placeId === f.id}">${e(numbered(f))}</button>` : toolBtn('Move here', 'place-at', key, 'empty-cell', `aria-label="Move selected fixture to column ${x + 1}, row ${y + 1}"`)}</div>`;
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
  return `<aside class="object-pools" data-desk-scroll="resources" aria-label="Groups &amp; Presets">
    <h3 class="pool-heading" tabindex="-1">Groups &amp; Presets</h3>
    ${bankHead('Groups', `<small>${d.groups.length}</small>`)}
    <div class="group-pool" data-desk-scroll="groups">${d.groups.length > 10 || ui.desk.groupFilter ? searchControl('groupFilter', 'Find group', ui.desk.groupFilter) : ''}${poolButtons(ui, matchObjects(d.groups, ui.desk.groupFilter), 'group') || (d.groups.length ? '<p class="desk-empty">No matching groups.</p>' : '<p class="desk-empty">Store an ordered selection as a group.</p>')}</div>
    ${bankHead('Presets', `<small>${d.presets.length}</small>`)}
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
export function deskKelvinRange(fixtures) {
  const temperatures = fixtures.filter((f) => f.supports_color_temp);
  return [
    Math.max(500, ...temperatures.map((f) => f.min_color_temp_kelvin || 500)),
    Math.min(40000, ...temperatures.map((f) => f.max_color_temp_kelvin || 40000)),
  ];
}
function recordTools(ui) {
  const p = ui.desk,
    rec = p.recordType,
    d = ui.data;
  const choices = {
    static: 'Static look',
    effect: 'Step effect',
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
    <div class="recall-strip">${deskSelect('recallId', 'Stored programming', choiceRow(d.effects, 'Choose look, cue or effect'), p.recallId)}${chosen?.type === 'sequence' ? deskSelect('recallCue', 'Cue', Object.fromEntries(chosen.steps.map((s, i) => [i, (s.number ?? i + 1) + ' ' + (s.name || 'Cue')])), p.recallCue) : ''}${toolBtn('Recall', 'recall', '', '', chosen ? '' : 'disabled')}${toolBtn('Assign executor', 'assign-executor', '', '', chosen ? '' : 'disabled')}</div></div></section>`;
}
export function deskView(ui) {
  const p = ui.desk,
    d = ui.data,
    programmed = p.ids().length,
    live = Boolean(ui.deskLive);
  const chosen = fixtureGroup(ui);
  const active = d.playbacks.filter((run) => !run.preview);
  return `<div class="programmer-desk consolidated-desk"><header class="desk-title"><div><h2>Programmer</h2><span class="output-mode ${live ? 'audition' : ''}">${live ? 'Live Preview' : 'Blind'}</span></div>
    <div class="desk-output-actions">${toolBtn('Simulate look', 'simulate-look', '', '', programmed ? '' : 'disabled')}${live ? toolBtn('Apply live edits', 'reapply', '', 'live') + toolBtn('Release', 'release', '', 'halt') : toolBtn('Live Preview', 'live', '', '', programmed ? '' : 'disabled')}</div></header>
    ${live ? '<p class="desk-lease-note">The preview is playing the captured snapshot. Choose Apply live edits to send revised values, or Release to restore its fixtures.</p>' : ''}
    <div class="desk-bank-links" role="group" aria-label="Jump to programmer bank">${[
      ['Fixtures', 'desk-register'],
      ['Groups & Presets', 'object-pools'],
      ['Attributes', 'desk-attributes'],
      ['Effect', 'desk-motion'],
      ['Record', 'desk-record'],
    ]
      .map(([label, id]) => toolBtn(label, 'jump', id))
      .join('')}</div>
    <div class="desk-work-area" data-desk-scroll="work-area"><div class="desk-composition">${objectPools(ui)}${fixtureWorkspace(ui)}${attributeControls(ui)}</div>
    ${effectTimeline(ui)}</div>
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
  <p class="caption">Drag a fixture or select it and choose an empty cell. Positions use the fixture’s stable patch identity.</p>${grid(ui, l.positions)}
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
