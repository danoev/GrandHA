// Technical workstation. The shared runtime owns fixture identity, editing and playback.
const n3 = (value) => String(value).padStart(3, '0');
const tenths = (value) => (Number.isFinite(Number(value)) ? Number(value).toFixed(1) : '–');
const safeColour = (colour) => (/^#[\da-f]{6}$/i.test(colour || '') ? colour : null);
const levelText = (value) => (Number.isFinite(value) ? Math.round(value) + '%' : '–');

function objectRow(h, action, row, label, mark, selected) {
  return `<button class="a-object" type="button" data-action="${action}" data-id="${h.e(row.id)}"${action === 'group' ? ` aria-pressed="${selected}"` : ''}>
    <span class="a-object-no">${h.e(n3(row.number ?? 0))}</span>${mark}<span class="a-object-label">${h.e(label)}</span>
  </button>`;
}

function resourceIndex(s, h) {
  const groups = s.groups
    .map((row) => {
      const selected =
        row.fixture_ids.length > 0 &&
        row.fixture_ids.length === s.selected.length &&
        row.fixture_ids.every((id, i) => id === s.selected[i]);
      return objectRow(
        h,
        'group',
        row,
        row.name,
        '<span class="a-tree-icon" aria-hidden="true"></span>',
        selected,
      );
    })
    .join('');
  const query = String(s.aPresetQuery || '').toLowerCase();
  const presets = s.presets.filter(
    (r) => !query || (r.name + ' ' + r.number).toLowerCase().includes(query),
  );
  const values = presets
    .map((row) => {
      const color = safeColour(row.values?.rgb_color && h.hex(row.values.rgb_color));
      const level = row.values?.brightness_pct;
      const mark = color
        ? `<i class="a-object-swatch" aria-hidden="true" style="--lamp:${color}"></i>`
        : `<i class="a-object-level" aria-hidden="true" style="--level:${Number(level ?? 0)}%"></i>`;
      return objectRow(h, 'preset', row, row.name, mark, false);
    })
    .join('');
  return `<aside class="a-index" aria-label="Resource index">
    <div class="a-index-caption"><h2>Resource index</h2></div>
    <section><header class="a-subhead"><h3>Fixture groups</h3><span>${s.groups.length}</span></header>
      <div class="a-object-list" data-scroll="a-groups">${groups || '<p class="a-empty">No groups stored.</p>'}</div></section>
    <section><header class="a-subhead"><h3>Presets</h3><span>${s.presets.length}</span></header>
      ${s.presets.length > 8 ? `<input type="search" data-bind="a-preset-query" aria-label="Filter presets" placeholder="Filter presets" value="${h.e(s.aPresetQuery || '')}">` : ''}
      <div class="a-object-list a-presets" data-scroll="a-presets">${values || '<p class="a-empty">No matching presets.</p>'}</div></section>
    <div class="a-resource-total"><strong>${n3(s.fixtures.length)}</strong><span>patched fixtures</span></div>
  </aside>`;
}

function lampSample(h, colour, level, state) {
  const color = safeColour(colour);
  return `<span class="a-sample">${color ? `<i aria-hidden="true" style="--lamp:${color}"></i><span>${h.e(color.toUpperCase())}</span>` : `<span>${h.e(state || '–')}</span>`}</span>
    <span class="a-value">${levelText(level)}</span>`;
}

function fixtureRow(f, h, preview) {
  const d = h.fixture(f);
  const state = f.available === false ? 'Offline' : f.state || 'Unknown';
  const live = f.available !== false && f.state === 'on';
  const staged = d.programmed
    ? lampSample(h, d.colour, d.level, 'Unchanged')
    : '<span class="a-untouched">Unchanged</span><span class="a-value">–</span>';
  const id = h.e(f.id);
  const ordinal = d.selected ? String(d.ordinal).padStart(2, '0') : '';
  const rowLabel = d.selected ? `Selection ${ordinal}, fixture` : 'Select fixture';
  const indicator = preview
    ? `<i class="a-output-chip" data-sim-fixture="${id}" title="Simulated lamp output"></i>`
    : `<i class="a-meter" style="--lamp:${safeColour(d.colour) || 'var(--a-blue)'};--level:${d.level ?? 0}%" title="Programmed intensity ${levelText(d.level)}"></i>`;
  return `<tr class="${d.selected ? 'a-picked' : ''}">
    <td><button class="a-row-key" type="button" data-action="fixture" data-id="${id}" aria-label="${rowLabel} ${h.e(f.number)} ${h.e(f.name)}" aria-pressed="${Boolean(d.selected)}">${ordinal || '<i class="a-idle-key" aria-hidden="true"></i>'}</button></td>
    <th scope="row"><span class="a-fixture-no">${n3(f.number)}</span><strong>${h.e(f.name)}</strong></th>
    <td class="a-reported"><div title="Home Assistant reports ${h.e(state)}">${lampSample(h, live ? d.reportedColour : null, f.available !== false ? d.reportedLevel : null, state)}</div></td>
    <td class="a-programmed"><div>${staged}</div></td>
    <td class="a-signal">${indicator}</td>
  </tr>`;
}

function sheet(s, h) {
  const view = s.aScope || 'all',
    query = String(s.aQuery || '').toLowerCase();
  const rows = s.fixtures.filter((r) => {
    if (view === 'selected' && !s.selected.includes(r.id)) return false;
    if (view === 'programmed' && !h.fixture(r).programmed) return false;
    return !query || (n3(r.number) + ' ' + r.name + ' ' + (r.area || '')).toLowerCase().includes(query);
  });
  const count = s.fixtures.filter((r) => h.fixture(r).programmed).length;
  const scope = [
    ['all', 'Patch', s.fixtures.length],
    ['selected', 'Selected', s.selected.length],
    ['programmed', 'Programmed', count],
  ];
  return `<section class="a-sheet" aria-label="Fixture worksheet">
    <div class="a-sheet-title"><h1>Fixture worksheet</h1><span>${count} programmed</span></div>
    <div class="a-sheet-tools"><div class="a-scopes">${scope.map(([id, label, num]) => h.key('a-scope', label + ' ' + num, { id, pressed: id === view })).join('')}</div>
      ${s.fixtures.length > 10 ? `<input type="search" data-bind="a-query" aria-label="Filter fixture worksheet" placeholder="Filter fixtures" value="${h.e(s.aQuery || '')}">` : ''}</div>
    <div class="a-sheet-scroll" data-scroll="a-fixtures"><table><caption class="a-sr">Fixture selection, Home Assistant output and programmed values</caption>
      <thead><tr><th scope="col">Sel.</th><th scope="col">Fixture</th><th scope="col">HA output <span>/ level</span></th><th scope="col">Programmer <span>/ level</span></th><th scope="col" class="a-signal">${s.preview ? 'Simulation' : 'Intensity'}</th></tr></thead>
      <tbody>${rows.map((r) => fixtureRow(r, h, s.preview)).join('')}</tbody></table>${rows.length ? '' : '<p class="a-empty">No fixtures in this view.</p>'}</div>
    <div class="a-selection-line"><strong>Selection</strong><div>${[
      ['all', 'All'],
      ['odd', 'Odd'],
      ['even', 'Even'],
      ['invert', 'Invert'],
      ['reverse', 'Reverse'],
      ['deselect', 'Deselect'],
    ]
      .map(([k, l]) => h.key(k, l))
      .join('')}</div></div>
  </section>`;
}

function inspector(s, h) {
  const count = s.selected.length,
    disabled = count === 0 ? ' disabled' : '';
  const common = s.commonValues();
  const selected = s.selected.map((id) => s.looks[id] || {});
  const level = common.brightness_pct;
  const levelState = !count
    ? 'No selection'
    : selected.some((v) => v.brightness_pct != null)
      ? 'Mixed'
      : 'Unchanged';
  const colour = safeColour(common.rgb_color && h.hex(common.rgb_color));
  const colourState = !count ? 'No selection' : selected.some((v) => v.rgb_color) ? 'Mixed' : 'Unchanged';
  const rgb = colour ? common.rgb_color : ['–', '–', '–'];
  return `<aside class="a-inspector" aria-label="Edit selected fixtures">
    <div class="a-index-caption"><h2>Channel editor</h2><span>${count} selected</span></div>
    <fieldset${disabled}><legend>Intensity${level == null ? ` <span>${levelState}</span>` : ''}</legend><div class="a-level-pair"><input type="number" data-bind="level" aria-label="Selection intensity percent" min="0" max="100" step="1" value="${level ?? ''}" placeholder="–"><span>%</span></div>
      <input type="range" data-bind="level" aria-label="Selection intensity fader" min="0" max="100" step="1" value="${level ?? 50}"${level == null ? ` class="a-unset-fader" aria-valuetext="${levelState}; set a new intensity"` : ''}>
      <div class="a-scale" aria-hidden="true"><span>0</span><span>50</span><span>100</span></div></fieldset>
    <fieldset${disabled}><legend>Colour</legend><div class="a-spectrum"><input type="color" data-bind="colour" aria-label="Selection RGB colour"${colour ? '' : ' class="a-unset-colour"'} value="${colour || safeColour(s.colour) || '#ffffff'}"><strong>${colour ? colour.toUpperCase() : colourState}</strong></div>
      <div class="a-rgb" role="group" aria-label="RGB channel values">${['R', 'G', 'B'].map((ch, i) => `<span><b>${ch}</b>${rgb[i]}</span>`).join('')}</div></fieldset>
  </aside>`;
}

function lanes(s, h) {
  const steps = h.steps(),
    fade = Number(s.fade) || 0,
    hold = Number(s.hold) || 0;
  const duration = (fade + hold) * steps.length;
  const programmed = s.ids();
  const ids = programmed.length ? programmed : s.selected;
  const targets = ids.map((id) => s.fixtures.find((r) => r.id === id)).filter(Boolean);
  const colours = steps.map((st) => safeColour(st.rgb_color && h.hex(st.rgb_color)) || '#aab4bc');
  const stepNames = colours.map(
    (colour) =>
      s.presets.find(
        (p) => p.values?.rgb_color && h.hex(p.values.rgb_color).toLowerCase() === colour.toLowerCase(),
      )?.name || colour.toUpperCase(),
  );
  const fadePct = fade + hold ? (fade / (fade + hold)) * 100 : 0;
  const lane = (f, i) => {
    const offset =
      s.distribution === 'sync'
        ? 0
        : s.distribution === 'spread'
          ? Math.round((i * (steps.length - 1)) / Math.max(1, targets.length - 1))
          : i;
    const sequence = steps.map((_, j) => (j + offset) % steps.length);
    const description = `Fixture ${f.number}, ${sequence.map((n) => stepNames[n]).join(' then ')}`;
    return `<div class="a-lane" role="img" aria-label="${h.e(description)}" title="${h.e(description)}"><span>${n3(f.number)}</span><div>${sequence.map((n) => `<i style="--target:${colours[n]};--fade:${fadePct}%"><b></b><em>${n + 1}</em></i>`).join('')}</div></div>`;
  };
  return `<section class="a-timing" aria-label="Chase timing">
    <div class="a-timing-head"><div><h2>Chase timing</h2><span>${steps.length} steps · ${tenths(duration)} s cycle</span></div>
    <div class="a-step-key">${stepNames.map((name, i) => `<span><i style="--target:${colours[i]}" aria-hidden="true"></i>${i + 1} ${h.e(name)}</span>`).join('')}</div>
    <div class="a-work-switch" role="group" aria-label="Programming source">${h.key('look', 'Look', { pressed: s.work === 'look' })}${h.key('chase', 'Chase', { pressed: s.work === 'chase' })}</div></div>
    <div class="a-timing-body"><div class="a-time-panel"><div class="a-ruler"><span>Fixture</span><div>${[0, 0.25, 0.5, 0.75, 1].map((p) => `<b>${tenths(p * duration)} s</b>`).join('')}</div></div>
    <div class="a-trackset" data-scroll="a-timing"${targets.length > 6 ? ' tabindex="0" role="region" aria-label="Fixture timing lanes"' : ''}>${targets.map(lane).join('') || '<p class="a-empty">Select fixtures to see the chase order.</p>'}</div>${s.preview && s.work === 'chase' ? '<div class="a-playhead-track" aria-hidden="true"><i data-playhead></i></div>' : ''}</div>
    <div class="a-time-controls"><div class="a-timing-inputs"><label>Fade <span>${h.field('fade', s.fade, { type: 'number', min: 0, max: 86400, step: 0.1, label: 'Fade seconds' })}<i>s</i></span></label>
    <label>Hold <span>${h.field('hold', s.hold, { type: 'number', min: 0, max: 86400, step: 0.1, label: 'Hold seconds' })}<i>s</i></span></label></div>
    <label>Distribution${h.select(
      'distribution',
      [
        ['repeat', 'Alternating repeat'],
        ['sync', 'Synchronised'],
        ['spread', 'Spread'],
      ],
      s.distribution,
      'Fixture distribution',
    )}</label>
    <div class="a-transport">${h.key(s.preview ? 'stop-sim' : 'simulate', s.preview ? 'Stop simulation' : 'Simulate ' + (s.work === 'chase' ? 'chase' : 'look'), { className: 'a-primary' })}<output data-clock>${tenths(s.time || 0)} s</output></div></div></div>
  </section>`;
}

function recording(s, h) {
  const fx = s.effects || [],
    exec = s.executors || [];
  return `<footer class="a-record" aria-label="Recording and playback">
    <div class="a-record-source"><h2>Record</h2><small>${s.work === 'chase' ? 'Step chase' : 'Static look'}</small></div>
    <div class="a-store"><label>Object name${h.field('name', s.name || '', { type: 'text', label: 'Stored object name' })}</label>${h.key('store', 'Store', { className: 'a-write' })}</div>
    <div class="a-recall"><label>Stored programming${h.select('recallId', [['', 'Select stored object'], ...fx.map((o) => [o.id, o.name])], s.recallId || s.savedId || '', 'Stored programming')}</label>${h.key('recall', 'Recall', { disabled: !fx.length })}</div>
    <div class="a-executor"><label>Executor${h.select('executorId', [['', 'Choose executor'], ...exec.map((o) => [o.id, o.name])], s.executorId || '', 'Executor')}</label><div>${h.key('assign', 'Assign', { disabled: !(s.recallId || s.savedId) })}${h.key('go', 'Go', { disabled: !exec.length })}${h.key('stop', 'Stop', { disabled: !exec.length })}</div></div>
    <div class="a-buffer-actions">${h.key('clear', 'Clear programmer')}${h.key('live', 'Live audition')}${h.key('release', 'Release')}</div></footer>`;
}

export function render(s, h) {
  return `<div class="a-workbench"><div class="a-upper">${resourceIndex(s, h)}${sheet(s, h)}${inspector(s, h)}</div>${lanes(s, h)}${recording(s, h)}</div>`;
}

export function mount(_state, _helpers, root, bridge) {
  root.querySelector('.a-sheet tbody').onclick = (event) => {
    if (event.target.closest('button')) return;
    const key = event.target.closest('tr')?.querySelector('.a-row-key');
    if (key) bridge.dispatch('fixture', key.dataset.id);
  };
}

export function handle(action, id, s) {
  if (action !== 'a-scope') return false;
  s.aScope = id;
  return true;
}

export function change(bind, value, s) {
  if (bind === 'a-query') {
    s.aQuery = value;
    return true;
  }
  if (bind === 'a-preset-query') {
    s.aPresetQuery = value;
    return true;
  }
  return false;
}
