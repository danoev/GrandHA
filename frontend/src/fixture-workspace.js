import { colourKey, displayHex } from './model.js';
import { e, btn, options } from './views.js';

const fixtureViews = { worksheet: 'Worksheet', layout: 'Layout', split: 'Split' };
const fixtureViewKey = 'grandha.programmer.fixtureView';

function preferredFixtureView(desk) {
  if (Object.hasOwn(fixtureViews, desk.fixtureView)) return desk.fixtureView;
  try {
    const preferred = globalThis.localStorage?.getItem(fixtureViewKey);
    if (Object.hasOwn(fixtureViews, preferred)) return preferred;
  } catch {
    // A restricted browser still supports view changes for the current panel.
  }
  return 'worksheet';
}

function fwSorted(rows) {
  return [...rows].sort(
    (a, b) => (a.number ?? Infinity) - (b.number ?? Infinity) || a.name.localeCompare(b.name),
  );
}

function fwValidPosition(pos) {
  return (
    Array.isArray(pos) && pos.length === 2 && pos.every((n) => Number.isInteger(n) && n >= 0 && n <= 31)
  );
}

function fwArrangement(ui) {
  const fixtures = fwSorted(ui.data.fixtures);
  const layouts = fwSorted(ui.data.layouts || []);
  const selectedId = ui.desk.layoutId ?? layouts[0]?.id;
  const layout = layouts.find((l) => l.id === selectedId);
  const width = Math.max(1, Math.ceil(Math.sqrt(fixtures.length)));
  const positions = layout
    ? layout.positions || {}
    : Object.fromEntries(fixtures.map((f, i) => [f.id, [i % width, Math.floor(i / width)]]));
  const placed = fixtures
    .filter((f) => fwValidPosition(positions[f.id]))
    .map((f) => ({ f, x: positions[f.id][0], y: positions[f.id][1] }));
  placed.sort((a, b) => a.y - b.y || a.x - b.x || a.f.number - b.f.number);
  const patched = new Set(fixtures.map((f) => f.id));
  return {
    layouts,
    layout,
    placed,
    unplaced: fixtures.filter((f) => !fwValidPosition(positions[f.id])),
    missing: Object.keys(positions).filter((id) => !patched.has(id)).length,
    cols: Math.max(1, ...placed.map((r) => r.x + 1)),
    rows: Math.max(1, ...placed.map((r) => r.y + 1)),
    removed: selectedId && !layout,
  };
}

export function fixtureWorkspaceAction(ui, action, id) {
  const p = ui.desk;
  if (action === 'workspace-view' && Object.hasOwn(fixtureViews, id)) {
    p.fixtureView = id;
    try {
      globalThis.localStorage?.setItem(fixtureViewKey, id);
    } catch {
      /* In-memory view remains usable. */
    }
  } else if (action === 'layout-use') {
    if (!ui.data.layouts.some((l) => l.id === id)) throw Error('Choose an existing layout.');
    p.layoutId = id;
    p.fixtureView = 'layout';
    ui.view = 'Programmer';
  } else if (action === 'layout-order') {
    const { placed } = fwArrangement(ui);
    if (!placed.length) throw Error('Place fixtures in the layout before selecting by row.');
    if (ui.simOrigin === 'desk') ui.haltSim();
    p.select(placed.map((r) => r.f.id));
    p.readSelection();
  } else if (action === 'workspace-layer' && ['programmed', 'reported', 'simulation'].includes(id)) {
    p.fixtureLayer = id;
  } else if (action === 'workspace-unplaced') {
    p.fixtureUnplacedOpen = !p.fixtureUnplacedOpen;
  } else if (action === 'workspace-layouts') {
    ui.view = 'Layouts';
  } else return false;
  ui.render();
  if (action === 'workspace-layouts' || action === 'layout-use')
    ui.shadowRoot?.querySelector('[data-page-heading]')?.focus({ preventScroll: true });
  return true;
}

export function fixtureWorkspaceInput(ui, el, commit) {
  if (el.dataset.desk !== 'layoutId') return false;
  if (commit) {
    ui.desk.layoutId = el.value;
    ui.desk.fixtureUnplacedOpen = false;
    ui.render();
  }
  return true;
}

function fwButton(label, action, id = '', attrs = '') {
  return btn(label, 'desk-' + action, id, 'fw-key', attrs);
}
function fwSwitch(choices, action, selected, label) {
  return `<div class="fw-switch" role="group" aria-label="${e(label)}">${Object.entries(choices)
    .map(([id, name]) => fwButton(name, action, id, `aria-pressed="${id === selected}"`))
    .join('')}</div>`;
}
function fwChannel(value) {
  const mode = colourKey(value);
  if (mode === 'unchanged') return '';
  if (mode === 'color_temp_kelvin') return value[mode] + ' K';
  if (mode === 'rgb_color') return displayHex(value).toUpperCase();
  return (mode === 'rgbw_color' ? 'RGBW ' : 'RGBWW ') + value[mode].join('/');
}
function fwSwatch(values) {
  const hex = displayHex(values);
  return hex ? `<i class="fw-swatch" aria-hidden="true" style="--sample:${hex}"></i>` : '';
}
function fwRecord(ui, f, index) {
  const values = ui.desk.looks[f.id] || {};
  // HA may also provide converted RGB values for a native white or temperature mode.
  const sourceKey = { color_temp: 'color_temp_kelvin', rgbww: 'rgbww_color', rgbw: 'rgbw_color' }[
    f.color_mode
  ];
  const reportedValues = sourceKey && f[sourceKey] != null ? { [sourceKey]: f[sourceKey] } : f;
  const state = f.available ? f.state || 'Unknown' : 'Unavailable';
  const reportedLevel =
    state === 'off'
      ? 0
      : state === 'on' && f.brightness != null
        ? Math.round((f.brightness * 100) / 255)
        : null;
  const reportedColour = state === 'on' ? fwChannel(reportedValues) : '';
  const reported = [state, reportedLevel == null ? '' : reportedLevel + '%'].filter(Boolean).join(' ');
  const staged = [fwChannel(values), values.power ? 'Power ' + values.power : '']
    .filter(Boolean)
    .join(' · ');
  const level = values.brightness_pct;
  return {
    f,
    values,
    state,
    reportedLevel,
    reportedColour,
    reportedValues,
    reported,
    staged,
    level,
    ordinal: index.order.get(f.id),
    owner: index.owners.get(f.id),
    simulated: index.simulated.has(f.id),
  };
}
function fwOrdinal(n) {
  return n == null ? '–' : String(n).padStart(2, '0');
}
function fwIdentity(record) {
  const f = record.f;
  return `<span class="fw-identity"><span class="fw-number">${e(String(f.number ?? '–').padStart(3, '0'))}</span><strong>${e(f.name)}</strong></span>`;
}
function fwReading(r, kind) {
  if (kind === 'reported')
    return `<span class="fw-reading fw-reported"><span>${r.state === 'on' ? fwSwatch(r.reportedValues) : ''}${e(r.reported)}</span>${r.reportedColour ? `<small>${e(r.reportedColour)}</small>` : ''}${r.owner ? `<small>${e(r.owner)}</small>` : ''}</span>`;
  return `<span class="fw-reading fw-programmed"><span>${fwSwatch(r.values)}${e(r.staged || (r.level == null ? 'Unchanged' : ''))}${r.level != null ? `<b>${e(r.level)}%</b>` : ''}</span></span>`;
}
function fwSelectionDescription(r) {
  return [
    r.ordinal == null ? 'Unselected' : 'Selection position ' + r.ordinal,
    'Home Assistant ' + r.reported,
    r.reportedColour,
    'Programmer ' +
      ([r.staged, r.level == null ? '' : r.level + '%'].filter(Boolean).join(' at ') || 'unchanged'),
    r.owner,
  ]
    .filter(Boolean)
    .join('. ');
}
function fwSimReadout(id) {
  return `<span class="fw-sim-readout" data-fw-sample="${e(id)}"><i aria-hidden="true"></i><span data-fw-percent>–</span></span>`;
}
function fwRow(r, hasSim) {
  return `<button type="button" class="fw-row" data-fixture-surface="worksheet" data-act="desk-fixture" data-id="${e(r.f.id)}" aria-pressed="${r.ordinal != null}" aria-description="${e(fwSelectionDescription(r))}"><span class="fw-ordinal">${fwOrdinal(r.ordinal)}</span>${fwIdentity(r)}${fwReading(r, 'reported')}${fwReading(r, 'programmed')}<span class="fw-meter" aria-hidden="true"><i style="--level:${Number(r.level) || 0}%;--sample:${displayHex(r.values) || 'var(--desk-select)'}"></i></span>${hasSim ? (r.simulated ? fwSimReadout(r.f.id) : '<span class="fw-no-sim">–</span>') : ''}</button>`;
}
function fwWorksheet(ui, records, hasSim) {
  const query = ui.desk.fixtureFilter?.trim().toLowerCase();
  const filtered = query
    ? records.filter(({ f }) =>
        [f.number, f.name, f.area].some((v) =>
          String(v ?? '')
            .toLowerCase()
            .includes(query),
        ),
      )
    : records;
  return `<section class="fw-sheet${hasSim ? ' fw-with-sim' : ''}" aria-label="Fixture worksheet">${records.length > 12 || query ? `<label class="fw-search"><input type="search" data-desk="fixtureFilter" aria-label="Find fixture" placeholder="Find fixture" value="${e(ui.desk.fixtureFilter || '')}"></label>` : ''}
    <div class="fw-sheet-scroll" role="group" aria-label="Worksheet fixture selection" data-desk-scroll="register"><div class="fw-column-head" aria-hidden="true"><span>Sel.</span><span>Fixture</span><span>HA reported</span><span>Programmed</span><span class="fw-meter-label">Level</span>${hasSim ? '<span>Sim.</span>' : ''}</div>${filtered.map((r) => fwRow(r, hasSim)).join('') || (records.length ? '<p class="desk-empty">No matching fixtures.</p>' : `<div class="desk-empty">No fixtures patched. ${btn('Open Patch', 'nav', 'Patch')}</div>`)}</div></section>`;
}
function fwPlotNode(r, x, y, layer) {
  const programmed = layer === 'programmed';
  const simulate = layer === 'simulation';
  const level = programmed ? r.level : r.reportedLevel;
  const hex = programmed ? displayHex(r.values) : r.state === 'on' ? displayHex(r.reportedValues) : '';
  const lit = programmed ? r.values.power !== 'off' && level !== 0 : r.state === 'on';
  const pigment = simulate
    ? 'var(--desk-raised)'
    : lit
      ? hex || (level != null ? 'var(--desk-muted)' : 'var(--desk-raised)')
      : 'var(--desk-bg)';
  const opacity = !lit && !simulate ? 0 : level == null || simulate ? 1 : Math.max(0.05, level / 100);
  const reading = simulate
    ? r.simulated
      ? fwSimReadout(r.f.id)
      : 'Outside simulation'
    : programmed
      ? [r.staged, level == null ? '' : level + '%'].filter(Boolean).join(' · ') || 'Unchanged'
      : [r.reported, r.reportedColour].filter(Boolean).join(' · ');
  return `<button type="button" class="fw-node" data-fixture-surface="plot" style="grid-column:${x + 2};grid-row:${y + 2}" data-act="desk-fixture" data-id="${e(r.f.id)}" aria-pressed="${r.ordinal != null}" aria-description="${e(fwSelectionDescription(r))}" title="${e(fwSelectionDescription(r))}"><span class="fw-symbol" style="--sample:${pigment};--level:${opacity}"${simulate && r.simulated ? ` data-fw-emitter="${e(r.f.id)}"` : ''}><i aria-hidden="true"></i><b>${e(String(r.f.number ?? '–').padStart(2, '0'))}</b>${r.ordinal != null ? `<em>${fwOrdinal(r.ordinal)}</em>` : ''}</span><strong>${e(r.f.name)}</strong><small>${simulate && r.simulated ? reading : e(reading)}</small>${!r.f.available && layer !== 'reported' ? '<small>Unavailable</small>' : ''}${r.owner ? `<small>${e(r.owner)}</small>` : ''}</button>`;
}
function fwColumn(x) {
  return x < 26 ? String.fromCharCode(65 + x) : 'A' + String.fromCharCode(65 + x - 26);
}
function fwPlot(ui, records, arrangement, hasSim) {
  const { layout, layouts, placed, unplaced, missing, cols, rows, removed } = arrangement;
  const layer =
    ui.desk.fixtureLayer === 'reported'
      ? 'reported'
      : hasSim && ui.desk.fixtureLayer !== 'programmed'
        ? 'simulation'
        : 'programmed';
  const choices = {
    programmed: 'Programmed',
    reported: 'Reported',
    ...(hasSim ? { simulation: 'Simulation' } : {}),
  };
  const index = new Map(records.map((r) => [r.f.id, r]));
  const named = Object.fromEntries(layouts.map((l) => [l.id, l.name]));
  return `<section class="fw-plot" aria-label="Fixture layout"><div class="fw-plot-controls"><label>Arrangement <select data-desk="layoutId">${options({ '': 'Patch grid', ...named }, layout?.id || '')}</select></label>${fwSwitch(choices, 'workspace-layer', layer, 'Spatial readout')}</div>${removed ? '<p class="desk-empty">The saved layout was removed. Showing the patch grid.</p>' : ''}
    ${placed.length ? `<div class="fw-plot-scroll" tabindex="0" role="region" aria-label="${e((layout?.name || 'Patch grid') + ' fixture positions')}" data-desk-scroll="fixture-plot"><div class="layout-grid fw-plot-grid" style="--cols:${cols};--rows:${rows}">${Array.from({ length: cols }, (_, i) => `<span class="fw-axis" aria-hidden="true" style="grid-column:${i + 2};grid-row:1">${fwColumn(i)}</span>`).join('')}${Array.from({ length: rows }, (_, i) => `<span class="fw-axis" aria-hidden="true" style="grid-column:1;grid-row:${i + 2}">${fwOrdinal(i + 1)}</span>`).join('')}${placed.map(({ f, x, y }) => fwPlotNode(index.get(f.id), x, y, layer)).join('')}</div></div>` : `<p class="desk-empty">${records.length ? 'This layout has no patched fixture positions.' : 'Patch fixtures to create a layout.'}</p>`}
    ${
      unplaced.length
        ? `<div class="fw-unplaced">${fwButton('Outside this layout · ' + unplaced.length, 'workspace-unplaced', '', `aria-expanded="${!!ui.desk.fixtureUnplacedOpen}"`)}${
            ui.desk.fixtureUnplacedOpen
              ? `<div>${unplaced
                  .map((f) => {
                    const r = index.get(f.id);
                    return fwButton(
                      f.name,
                      'fixture',
                      f.id,
                      `data-fixture-surface="unplaced" aria-pressed="${r.ordinal != null}"`,
                    );
                  })
                  .join('')}</div>`
              : ''
          }</div>`
        : ''
    }
    ${missing ? `<p class="desk-empty">${missing} saved ${missing === 1 ? 'position references a fixture' : 'positions reference fixtures'} missing from the patch.</p>` : ''}
    <div class="fw-plot-footer">${fwButton('Select row by row', 'layout-order', '', placed.length ? 'title="Select every placed fixture, left to right and then top to bottom"' : 'disabled')}${fwButton('Manage layouts', 'workspace-layouts')}</div></section>`;
}
export function fixtureWorkspace(ui) {
  const d = ui.data,
    p = ui.desk,
    mode = preferredFixtureView(p);
  const order = new Map(p.selected.map((id, i) => [id, i + 1])),
    owners = new Map();
  for (const run of d.playbacks || [])
    for (const id of run.fixture_ids || [])
      owners.set(
        id,
        [run.preview ? 'Live Preview' : run.name || 'Playback', run.state].filter(Boolean).join(' · '),
      );
  const simulated = new Set(ui.simOrigin === 'desk' ? ui.plan?.fixture_ids || [] : []);
  const index = { order, owners, simulated };
  const records = fwSorted(d.fixtures).map((f) => fwRecord(ui, f, index));
  const areas = [...new Set(d.fixtures.map((f) => f.area).filter(Boolean))].sort();
  return `<section class="desk-register fw-workspace" aria-label="Fixture register"><div class="fw-heading"><h3 tabindex="-1">Fixture register</h3>${fwSwitch(fixtureViews, 'workspace-view', mode, 'Programmer presentation')}</div>
    <div class="fw-views fw-mode-${mode}">${mode !== 'layout' ? fwWorksheet(ui, records, simulated.size > 0) : ''}${mode !== 'worksheet' ? fwPlot(ui, records, fwArrangement(ui), simulated.size > 0) : ''}</div>
    <div class="fw-selection"><div role="group" aria-label="Ordered selection">${Object.entries({
      all: 'All',
      odd: 'Odd',
      even: 'Even',
      invert: 'Invert',
      previous: 'Previous',
      next: 'Next',
      reverse: 'Reverse order',
      'clear-selection': 'Clear selection',
    })
      .map(([act, label]) => fwButton(label, act))
      .join(
        '',
      )}</div><div class="fw-area">${areas.length ? `<label>Area <select data-desk="area">${options({ '': 'Choose area', ...Object.fromEntries(areas.map((a) => [a, a])) }, p.area || '')}</select></label>${fwButton('Select area', 'area', '', p.area ? '' : 'disabled')}` : ''}${fwButton('Select full patch', 'patch')}</div></div></section>`;
}
export function paintFixtureWorkspace(root, samples) {
  for (const el of root.querySelectorAll('[data-fw-sample]')) {
    const s = samples.get(el.dataset.fwSample);
    if (!s) continue;
    el.style.setProperty('--sample', s.on ? s.color : 'var(--desk-bg)');
    el.querySelector('[data-fw-percent]').textContent = s.on ? s.brightness + '%' : 'Off';
  }
  for (const el of root.querySelectorAll('[data-fw-emitter]')) {
    const s = samples.get(el.dataset.fwEmitter);
    if (!s) continue;
    el.style.setProperty('--sample', s.on ? s.color : 'var(--desk-bg)');
    el.style.setProperty('--level', s.on ? Math.max(0.05, s.brightness / 100) : 0);
  }
}
