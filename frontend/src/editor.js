import {
  types,
  templates,
  colours,
  colourKey,
  channels,
  displayHex,
  escapeHtml,
  fixtureCaps,
  targetRows,
} from './model.js';
import { e, inp, field, btn, capList, statusChip, options, select, warningList } from './views.js';
function numeric(path, value, min, max, step = 'any', placeholder = '') {
  return inp(
    path,
    value,
    'number',
    `min="${min}" max="${max}" step="${step}" placeholder="${e(placeholder)}"`,
  );
}
function tick(path, label, checked) {
  return `<label class="check"><input type="checkbox" data-bind="${e(path)}" ${checked ? 'checked' : ''}>${e(label)}</label>`;
}
function commonIdentity(o) {
  return `<div class="field-grid">${field('Pool number', numeric('number', o.number, 1, 99999, 1, 'Automatic'))}${field('Name', inp('name', o.name, 'text', 'maxlength="100" required'))}${field('Description', inp('description', o.description, 'text', 'maxlength="500"'))}</div>`;
}
function selection(ui, ids) {
  const { fixtures } = ui.data;
  const caps = Object.fromEntries(
    [...new Set(fixtures.flatMap((f) => fixtureCaps(f).map((c) => c[0])))].map((c) => [c, c]),
  );
  const areas = Object.fromEntries(
    [...new Set(fixtures.map((f) => f.area).filter(Boolean))].map((a) => [a, a]),
  );
  const matching = fixtures.filter(
    (f) =>
      (!ui.selectionCap || fixtureCaps(f).some(([c]) => c === ui.selectionCap)) &&
      (!ui.selectionArea || f.area === ui.selectionArea) &&
      (!ui.selectionSearch ||
        (f.name + ' ' + f.entity_id).toLowerCase().includes(ui.selectionSearch.toLowerCase())),
  );
  const ordered = ids.map((id) => fixtures.find((f) => f.id === id)).filter(Boolean);
  return `<details class="selection" ${ui.selectionOpen ? 'open' : ''} data-disclosure="selection"><summary>Individual fixture selection <b>${ids.length}</b></summary>
  <div class="filterbar">${field('Find', `<input data-filter="selectionSearch" type="search" value="${e(ui.selectionSearch)}">`)}${field('Area', `<select data-filter="selectionArea">${options({ '': 'All areas', ...areas }, ui.selectionArea)}</select>`)}${field('Capability', `<select data-filter="selectionCap">${options({ '': 'All capabilities', ...caps }, ui.selectionCap)}</select>`)}</div>
  <div class="actions">${btn('Select visible', 'select-all', matching.map((f) => f.id).join(','))}${btn('Invert visible', 'invert', matching.map((f) => f.id).join(','))}${btn('Clear', 'clear-selection')}</div>
  <div class="fixture-checks">${matching.map((f) => `<label><input type="checkbox" data-member="${e(f.id)}" ${ids.includes(f.id) ? 'checked' : ''}><span>${e(f.number ?? '')} ${e(f.name)}<small>${e(f.available ? 'Available' : 'Unavailable')}</small></span></label>`).join('') || '<p class="muted">No matching fixtures.</p>'}</div>
  ${ordered.length ? `<ol class="ordered">${ordered.map((f, i) => `<li draggable="true" data-order="${i}"><strong>${e(f.name)}</strong>${btn('↑', 'member-up', String(i), '', `aria-label="Move ${e(f.name)} up" ${i === 0 ? 'disabled' : ''}`)}${btn('↓', 'member-down', String(i), '', `aria-label="Move ${e(f.name)} down" ${i === ordered.length - 1 ? 'disabled' : ''}`)}</li>`).join('')}</ol>` : ''}</details>`;
}
function targetEditor(ui) {
  const d = ui.draft,
    data = ui.data;
  return `<div>${field('Target', select('group_id', d.group_id || '', { '': 'Individual fixtures', ...Object.fromEntries(data.groups.map((g) => [g.id, g.name + ' · ' + g.fixture_ids.length + ' fixtures'])) }))}
  ${d.group_id ? '' : selection(ui, d.fixture_ids || [])}${!data.fixtures.length ? '<p class="notice">Patch fixtures before saving or previewing an effect.</p>' : ''}</div>`;
}
function attributes(ui, look, path) {
  const mode = colourKey(look),
    color = channels[mode] ? displayHex({ rgb_color: look[mode].slice(0, 3) }) : '#ffffff';
  const set = (name) => path + '.' + name;
  const fixtures = ui.kind === 'effects' ? targetRows(ui.draft, ui.data) : [];
  let modes = { ...colours };
  // Retain existing values so an incompatible patch can be repaired or adapted.
  if (fixtures.length) {
    const supported = (k, f) =>
      k === 'rgb_color'
        ? f.supports_color
        : k === 'color_temp_kelvin'
          ? f.supports_color_temp
          : f.supported_color_modes?.includes(k.replace('_color', ''));
    modes = Object.fromEntries(
      Object.entries(colours).filter(
        ([k]) =>
          k === 'unchanged' ||
          mode === k ||
          fixtures.some((f) => supported(k, f)) ||
          ui.draft.compatibility === 'adapt',
      ),
    );
  }
  const intensityOnly = ['intensity_chase', 'pulse'].includes(ui.draft.type);
  const cctFixtures = fixtures.filter((f) => f.supports_color_temp);
  const bounded = ui.kind === 'effects' && ui.draft.compatibility === 'strict' && cctFixtures.length;
  const kelvinMin = bounded ? Math.max(...cctFixtures.map((f) => f.min_color_temp_kelvin || 500)) : 500;
  const kelvinMax = bounded ? Math.min(...cctFixtures.map((f) => f.max_color_temp_kelvin || 40000)) : 40000;
  const allowDim =
    !fixtures.length || look.brightness_pct != null || fixtures.some((f) => f.supports_brightness);
  return `<div class="field-grid attributes">${intensityOnly ? '' : field('Colour attribute', `<select data-mode="${e(path)}">${options(modes, mode)}</select>`)}
  ${
    !intensityOnly && channels[mode]
      ? `<label class="field"><span>Colour picker</span><input aria-label="Colour picker" type="color" data-color="${e(set(mode))}" value="${color}"></label>${field('HEX', `<input type="text" maxlength="7" pattern="#[0-9A-Fa-f]{6}" data-hex="${e(set(mode))}" value="${color.toUpperCase()}">`)}${[
          'Red',
          'Green',
          'Blue',
          'White',
          'Warm white',
        ]
          .slice(0, channels[mode])
          .map((c, i) =>
            field(
              mode === 'rgbww_color' && i === 3 ? 'Cold white' : c,
              numeric(set(mode) + '.' + i, look[mode][i], 0, 255, 1),
            ),
          )
          .join('')}`
      : ''
  }
  ${!intensityOnly && mode === 'color_temp_kelvin' ? field('Temperature (K)', numeric(set(mode), look[mode], kelvinMin, kelvinMax, 1), bounded ? 'Selected range ' + kelvinMin + '–' + kelvinMax + ' K' : '') : ''}
  ${!allowDim ? '' : field('Intensity (%)', numeric(set('brightness_pct'), look.brightness_pct, 0, 100, 1, 'Unchanged'), !look.brightness_pct && look.brightness_pct !== 0 ? 'Blank preserves intensity' : '')}
  ${field('Power', select(set('power'), look.power || '', { '': 'Use effect default', preserve: 'Preserve power', on: 'Turn on', off: 'Turn off' }))}
  </div>`;
}
function stepsEditor(ui) {
  const d = ui.draft,
    seq = d.type === 'sequence',
    selected = (ui.stepIndex = Math.min(ui.stepIndex, Math.max(d.steps.length - 1, 0))),
    look = d.steps[selected];
  const title = seq
    ? 'Cue list'
    : d.type === 'static'
      ? 'Programmed look'
      : d.type === 'colour_chase'
        ? 'Colour palette'
        : 'Intensity steps';
  return `<section><div class="section-head"><h3>${title}</h3>${d.type !== 'static' ? btn(seq ? 'Add cue' : 'Add step', 'add-step') : ''}</div><div class="table-scroll"><table class="step-table"><thead><tr><th>${seq ? 'Cue' : 'Step'}</th><th>${seq ? 'Look / preset' : 'Value / preset'}</th><th>Intensity</th>${seq ? '<th>Fade / hold</th>' : ''}</tr></thead><tbody>${d.steps
    .map((s, i) => {
      const preset = ui.data.presets.find((p) => p.id === s.preset_id),
        v = { ...preset?.values, ...s },
        hex = displayHex(v);
      return `<tr class="${i === selected ? 'selected' : ''}"><td>${btn(String(s.number ?? i + 1).padStart(2, '0'), 'step', String(i), i === selected ? 'picked' : '', `aria-label="Edit ${seq ? 'cue' : 'step'} ${i + 1}"`)}</td><td>${hex ? `<i class="swatch" style="background:${hex}"></i>` : ''}${e(s.name || preset?.name || (v.color_temp_kelvin ? v.color_temp_kelvin + ' K' : hex?.toUpperCase()) || 'Unchanged')}</td><td>${e(v.brightness_pct == null ? 'Unchanged' : v.brightness_pct + '%')}</td>${seq ? `<td>${e(s.fade ?? d.fade)} s / ${e(s.hold ?? d.hold)} s</td>` : ''}</tr>`;
    })
    .join('')}</tbody></table></div>${
    look
      ? `<div class="step-detail"><div class="section-head"><h4>${seq ? 'Cue' : 'Step'} ${selected + 1}</h4><div class="actions">${d.type !== 'static' ? `${btn('↑', 'step-up', '', '', 'aria-label="Move step up" ' + (selected === 0 ? 'disabled' : ''))}${btn('↓', 'step-down', '', '', 'aria-label="Move step down" ' + (selected === d.steps.length - 1 ? 'disabled' : ''))}${btn('Duplicate', 'duplicate-step')}${btn('Remove', 'remove-step', '', '', d.steps.length === 1 ? 'disabled' : '')}` : ''}</div></div>
  <div class="field-grid">${seq ? field('Cue name', inp('steps.' + selected + '.name', look.name)) : ''}${field('Preset reference', select('steps.' + selected + '.preset_id', look.preset_id || '', { '': 'None', ...Object.fromEntries(ui.data.presets.map((p) => [p.id, p.name])) }))}</div>
  ${attributes(ui, look, 'steps.' + selected)}${seq ? `<div class="field-grid">${field('Cue fade (s)', numeric('steps.' + selected + '.fade', look.fade, 0, 86400, 'any', 'Use effect fade'))}${field('Cue hold (s)', numeric('steps.' + selected + '.hold', look.hold, 0, 86400, 'any', 'Use effect hold'))}${field('Cue number', numeric('steps.' + selected + '.number', look.number, 0.01, 99999, 'any', String(selected + 1)))}</div>` : ''}
  <div class="actions">${btn('Clear values', 'clear-values')}${btn('Store as preset', 'store-look')}${seq ? btn('Simulate cue', 'simulate-cue') : ''}</div></div>`
      : ''
  }</section>`;
}
function compiledTiming(plan) {
  if (!plan || plan.type === 'static' || !plan.frames.length) return '';
  const manual = plan.progression === 'manual';
  const format = (seconds) => Number(seconds.toFixed(2)) + ' s';
  return `<figure class="compiled-timing"><figcaption>${manual ? 'Manual cues · advance with Go' : 'Cycle timing'}<span>${manual ? 'Nominal durations' : format(plan.cycle_duration)}</span></figcaption>
    <ol>${plan.frames
      .map((frame) => {
        const label = plan.type === 'sequence' ? 'Cue ' + frame.cue_number : 'Step ' + frame.step;
        const description =
          label +
          ' · ' +
          (manual ? '' : format(frame.at) + ' → ') +
          format(manual ? frame.duration : frame.at + frame.duration);
        return `<li style="flex-grow:${Number(frame.duration)}" title="${e(description)}" aria-label="${e(description)}"><span>${e(label)}</span></li>`;
      })
      .join('')}</ol></figure>`;
}
export function simulation(ui) {
  const d = ui.draft,
    rows = targetRows(d, ui.data),
    plan = ui.plan;
  const order = plan
    ? plan.fixture_ids.map((id) => ui.data.fixtures.find((f) => f.id === id)).filter(Boolean)
    : d.reverse_order
      ? [...rows].reverse()
      : rows;
  return `<section class="sim"><div class="section-head"><div><h3>Fixture preview</h3><small>Simulation · approximate colour and timing</small></div><span class="sim-label" data-sim-state>Stopped</span></div>
  <div class="tile-grid">${
    order
      .map(
        (f, i) =>
          `<div class="tile" data-tile="${i}"><div class="tile-emitter" style="background:${displayHex(f) || '#e7e8df'}"></div><div class="tile-head"><b>${e(String(f.number ?? i + 1).padStart(2, '0'))}</b><span data-pct>—</span></div><strong>${e(f.name)}</strong><small>${e(
            f.available
              ? fixtureCaps(f)
                  .map((c) => c[0])
                  .join(' · ') || 'ON/OFF'
              : 'Unavailable',
          )}</small></div>`,
      )
      .join('') || '<p class="muted">Select fixtures to preview.</p>'
  }</div>${ui.view === 'Programmer' ? compiledTiming(plan) : ''}
  <div class="actions">${btn('Simulate', 'simulate', '', 'accent')}${plan?.progression === 'manual' ? btn('Go next simulated cue', 'sim-go') : ''}${btn('Pause', 'pause-sim', '', '', ui.simPlaying ? '' : 'disabled')}${btn('Stop simulation', 'stop-sim', '', '', plan ? '' : 'disabled')}${btn('Restart', 'restart-sim', '', '', plan ? '' : 'disabled')}</div>${plan && ui.view !== 'Programmer' ? '<small>Cycle ' + e(plan.cycle_duration) + ' s · ' + (d.group_id ? 'Linked group' : 'Fixed fixtures') + '</small>' : ''}${warningList(plan?.warnings)}</section>`;
}
export function inspector(ui) {
  const d = ui.draft,
    rows = targetRows(d, ui.data);
  return `<aside class="inspector"><details ${ui.inspectorOpen ? 'open' : ''} data-disclosure="inspector"><summary>Playback parameters</summary><div class="inspector-fields">
  ${field('Mode', select('mode', d.mode, { step: 'Step', fade: 'Fade' }))}
  ${d.mode === 'fade' ? field('Fade (s)', numeric('fade', d.fade, 0, 86400)) : ''}${field('Hold (s)', numeric('hold', d.hold, 0, 86400))}
  ${d.type === 'sequence' ? field('Cue progression', select('progression', d.progression || 'timed', { timed: 'Timed · fade + hold', manual: 'Manual Go' })) : ''}
  ${!['static', 'sequence'].includes(d.type) ? field('Cycle phase', select('phase', d.phase || 'none', { none: 'None', even: 'Evenly spread 0–360°', alternate: 'Alternating 0° / 180°' })) : ''}
  ${!d.phase || d.phase === 'none' ? field('Stagger per fixture (s)', numeric('stagger', d.stagger, 0, 60)) : ''}
  ${field('Distribution', select('distribution', d.distribution, d.type === 'sequence' || (d.phase && d.phase !== 'none') ? { sync: 'Synchronised' } : { sync: 'Synchronised', repeat: 'Repeating', spread: 'Spread' }))}
  ${field('Direction', select('direction', d.direction, { forward: 'Forward', reverse: 'Reverse', pingpong: 'Ping-pong' }))}
  ${tick('reverse_order', 'Reverse fixture order', d.reverse_order)}
  ${d.type !== 'static' ? field('Repeat count', numeric('repeat', d.repeat, 1, 10000, 1, 'Continuous')) : ''}
  ${field('Maximum duration (s)', numeric('max_duration', d.max_duration, 0.05, 604800, 'any', 'No limit'))}
  ${field('Power intent', select('power', d.power, { on: 'Turn targets on', preserve: 'Preserve power' }))}
  ${field('On stop', select('stop', d.stop, { hold: 'Hold current look', restore: 'Restore prior state', off: 'Turn targets off' }))}
  ${field('Compatibility', select('compatibility', d.compatibility, { strict: 'Strict', compatible: 'Compatible fixtures only', adapt: 'Adapt where possible' }))}
  ${d.mode === 'fade' ? tick('step_fallback', 'Allow stepped fallback', d.step_fallback) : ''}
  ${field('Unavailable fixture', select('unavailable', d.unavailable, { skip: 'Skip unavailable', stop: 'Stop playback' }))}
  <h4>Selection capabilities</h4>${rows.map((f) => `<div class="cap-row">${e(f.name)}<div>${capList(f)}</div></div>`).join('') || '<small>No fixtures selected.</small>'}
  </div></details></aside>`;
}
export function editView(ui) {
  const d = ui.draft,
    k = ui.kind,
    isEffect = k === 'effects';
  const canUseInProgrammer =
    ui.programmerEffectEditor && isEffect && !['static', 'sequence'].includes(d.type);
  const noun = { effects: 'effect', fixtures: 'fixture', groups: 'group', presets: 'preset' }[k];
  let contents = '';
  if (isEffect) {
    const type = field('Effect type', select('type', d.type, types));
    const template = field(
      'Load template',
      `<select data-template><option value="">Select a template…</option>${options(Object.fromEntries(Object.keys(templates).map((k) => [k, k])), '')}</select>`,
    );
    if (ui.view === 'Programmer') {
      const metadata = `<details class="effect-details" data-disclosure="effect-meta" ${ui.effectMetaOpen ? 'open' : ''}><summary>Object details</summary><div class="field-grid">${field('Pool number', numeric('number', d.number, 1, 99999, 1, 'Automatic'))}${field('Description', inp('description', d.description, 'text', 'maxlength="500"'))}${template}</div></details>`;
      contents = `<div class="effect-identity">${field('Name', inp('name', d.name, 'text', 'maxlength="100" required'))}${type}</div>${metadata}${targetEditor(ui)}${simulation(ui)}${stepsEditor(ui)}`;
    } else {
      contents = `${commonIdentity(d)}<div class="field-grid">${type}${template}</div>${targetEditor(ui)}${simulation(ui)}${stepsEditor(ui)}`;
    }
  }
  if (k === 'groups')
    contents = `${commonIdentity(d)}<section><h3>Fixture order</h3>${selection(ui, d.fixture_ids)}</section>`;
  if (k === 'presets')
    contents = `${commonIdentity(d)}<section><h3>Programmed attributes</h3>${attributes(ui, d.values, 'values')}<small>A referenced preset supplies its stored values. Explicit step attributes take precedence.</small></section>`;
  if (k === 'fixtures') {
    const f = ui.data.fixtures.find((f) => f.id === d.id);
    contents = `<div class="field-grid">${field('Display name', inp('name', d.name))}${field('Fixture number', numeric('number', d.number, 1, 99999, 1))}${field('Assigned light', select('entity_id', d.entity_id, Object.fromEntries([f, ...ui.data.discovered].filter(Boolean).map((f) => [f.entity_id, f.entity_id]))))}${field('Notes', inp('notes', d.notes))}</div>
    ${f.orphaned ? '<p class="notice">This fixture lost its original Home Assistant registry entry. Select a replacement light and explicitly enable rebinding to reuse its programming.</p>' + tick('reassign', 'Bind replacement light', d.reassign) : ''}
    <section><h3>Advertised capabilities</h3>${capList(f)}<p class="caption">${e((f.supported_color_modes || []).join(' · '))}</p>${f.members?.length ? `<p>Group members · ${e(f.members.join(', '))}</p>` : ''}<p class="caption">Some integrations do not report group membership. Avoid patching a group alongside its individual lamps.</p></section>
    <section><h3>Fixture limits</h3><div class="field-grid">${field('Maximum brightness (%)', numeric('overrides.max_brightness_pct', d.overrides?.max_brightness_pct, 1, 100, 1, '100'))}${field('Minimum command interval (s)', numeric('overrides.min_interval', d.overrides?.min_interval, 0, 60, 'any', 'Use engine limit'))}</div>${tick('overrides.disable_transition', 'Disable native transitions', d.overrides?.disable_transition)}</section>`;
  }
  return `<div class="workspace ${isEffect ? 'with-inspector' : ''}"><article class="editor"><div class="section-head"><h2>${e(d.id ? 'Edit ' + noun : 'New ' + noun)}</h2><span class="muted" data-dirty>${ui.dirty ? 'Unsaved changes' : 'Saved definition'}</span></div>${ui.view === 'Programmer' && isEffect ? '<p class="edit-output-mode">Blind editor · changes stay in the draft</p>' : ''}${contents}
  <div class="editor-actions actions">${canUseInProgrammer ? btn('Use in Programmer', 'use-in-programmer', '', 'accent') : ''}${btn('Save ' + noun, 'save', '', canUseInProgrammer ? '' : 'accent')}${btn('Cancel', 'cancel')}${isEffect ? btn('Live preview', 'live', '', 'live') : ''}${ui.liveId ? btn('Stop live preview', 'stop-live', '', 'halt') : ''}${d.id ? btn('Delete', 'delete', '', 'danger-link') : ''}</div></article>${isEffect ? inspector(ui) : ''}</div>`;
}
