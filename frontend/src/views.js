import {
  panelVersion,
  types,
  views,
  templates,
  colourKey,
  displayHex,
  escapeHtml,
  fixtureCaps,
  targetRows,
} from './model.js';
export const e = escapeHtml;
export function btn(label, act, id = '', cls = '', extra = '') {
  return `<button type="button" class="${e(cls)}" data-act="${e(act)}" data-id="${e(id)}" ${extra}>${e(label)}</button>`;
}
export function field(label, control, tip = '') {
  return `<label class="field"><span>${e(label)}</span>${control}${tip ? `<small>${e(tip)}</small>` : ''}</label>`;
}
export function inp(path, value, type = 'text', attrs = '') {
  return `<input data-bind="${e(path)}" type="${type}" value="${e(value)}" ${attrs}>`;
}
export function options(values, val) {
  return Object.entries(values)
    .map(
      ([k, v]) => `<option value="${e(k)}" ${String(val ?? '') === k ? 'selected' : ''}>${e(v)}</option>`,
    )
    .join('');
}
export function select(path, val, opts) {
  return `<select data-bind="${e(path)}">${options(opts, val)}</select>`;
}
export function capList(f) {
  return (
    fixtureCaps(f)
      .map(([n, tip]) => `<span class="cap" title="${e(tip)}">${e(n)}</span>`)
      .join('') || '<span class="cap">ON/OFF</span>'
  );
}
export function warningList(warnings) {
  if (!warnings?.length) return '';
  const grouped = new Map();
  for (const warning of warnings) {
    const index = warning.indexOf(': ');
    const message = index < 0 ? warning : warning.slice(index + 2);
    const names = grouped.get(message) || [];
    if (index >= 0) names.push(warning.slice(0, index));
    grouped.set(message, names);
  }
  return `<ul class="warnings">${[...grouped]
    .map(
      ([message, names]) =>
        `<li>${e(message)}${names.length ? '<small> · ' + e(names.join(', ')) + '</small>' : ''}</li>`,
    )
    .join('')}</ul>`;
}
export function targetName(effect, data) {
  return effect.group_id
    ? data.groups.find((g) => g.id === effect.group_id)?.name || 'Missing group'
    : 'Fixture selection';
}
export function swatches(steps, data) {
  return `<span class="swatches" aria-hidden="true">${steps
    .slice(0, 12)
    .map((s) => {
      const v = { ...data.presets.find((p) => p.id === s.preset_id)?.values, ...s };
      const hex = displayHex(v) || '#989d9f';
      return `<i style="background:${hex};opacity:${(v.brightness_pct ?? 100) / 100}"></i>`;
    })
    .join('')}</span>`;
}
export function listHeader(name, action, label) {
  return `<div class="section-head"><h2>${e(name)}</h2>${action ? btn(label, action, '', 'accent') : ''}</div>`;
}
export function statusChip(label, okay = true) {
  return `<span class="state ${okay ? 'normal' : 'caution'}"><i></i>${e(label)}</span>`;
}
export function overview(ui) {
  const d = ui.data,
    counts = [
      ['Patched', d.fixtures.length, 'Patch'],
      ['Available', d.fixtures.filter((f) => f.available).length, 'Patch'],
      ['Unavailable', d.fixtures.filter((f) => !f.available).length, 'Patch'],
      ['Groups', d.groups.length, 'Groups'],
      ['Presets', d.presets.length, 'Presets'],
      ['Effects', d.effects.length, 'Effects'],
    ];
  const recent = [...d.effects]
    .sort((a, b) => String(b.updated_at || '').localeCompare(String(a.updated_at || '')))
    .slice(0, 5);
  return `<div class="section-head"><h2>System overview</h2>${btn('Open playbacks', 'nav', 'Playbacks')}</div>
  ${!d.fixtures.length && !ui.skipWelcome ? `<section class="welcome"><h3>Patch your first fixtures</h3><p>Choose the Home Assistant lights you want to programme. Discovery and patching leave your lights as they are. Live preview and playback control the selected fixtures.</p>${btn('Discover fixtures', 'nav', 'Patch', 'accent')} ${btn('Skip introduction', 'skip-welcome')}</section>` : ''}
  <div class="metrics">${counts.map(([name, count, view]) => `<button data-act="nav" data-id="${view}"><strong>${count}</strong><span>${name}</span></button>`).join('')}</div>
  <div class="actions">${btn('Open programmer', 'nav', 'Programmer', 'accent')}</div><section><div class="section-head"><h3>Recently edited effects</h3>${btn('Create effect', 'new', 'effects')}</div>${recent.length ? effectList(ui, recent) : '<p class="empty">Your saved effects will appear here.</p>'}</section>
  <section><h3>Fixture patch</h3><div class="actions">${btn('Patch fixtures', 'nav', 'Patch')}${btn('Create group', 'new', 'groups')}</div></section>
  <section><h3>Engine health</h3>${statusChip(d.diagnostics.health || (d.playbacks.length ? 'Active' : 'Ready'))} ${d.playbacks.length} active playbacks${warningList(d.diagnostics.warnings)}${!d.diagnostics.warnings?.length ? '<p class="muted">No current warnings.</p>' : ''}</section>`;
}
export function filters(ui) {
  return `<div class="filterbar">${field('Search', `<input data-filter="search" type="search" value="${e(ui.search)}" placeholder="Name or entity ID">`)}${field('Filter', `<select data-filter="cap">${options({ '': 'All fixtures', patched: 'Patched', new: 'Unpatched', available: 'Available', offline: 'Unavailable', ...Object.fromEntries(['DIM', 'RGB', 'RGBW', 'RGBWW', 'CCT', 'FX', 'FADE'].map((s) => [s, s])) }, ui.cap)}</select>`)}${field('Area', `<select data-filter="area">${options({ '': 'All areas', ...Object.fromEntries([...new Set([...ui.data.discovered, ...ui.data.fixtures].map((f) => f.area).filter(Boolean))].map((n) => [n, n])) }, ui.area)}</select>`)}${field('Integration', `<select data-filter="platform">${options({ '': 'All integrations', ...Object.fromEntries([...new Set([...ui.data.discovered, ...ui.data.fixtures].map((f) => f.integration).filter(Boolean))].map((n) => [n, n])) }, ui.platform)}</select>`)}</div>`;
}
export function patch(ui) {
  const d = ui.data,
    ids = new Set(d.fixtures.map((f) => f.entity_id));
  const rows = [
    ...d.fixtures,
    ...d.discovered.filter((f) => !ids.has(f.entity_id)).map((f) => ({ ...f, id: undefined })),
  ].filter((f) => {
    const cap = ui.cap;
    return (
      (!ui.area || f.area === ui.area) &&
      (!ui.platform || f.integration === ui.platform) &&
      (!ui.search || (f.name + ' ' + f.entity_id).toLowerCase().includes(ui.search.toLowerCase())) &&
      (!cap ||
        (cap === 'patched'
          ? !!f.id
          : cap === 'new'
            ? !f.id
            : cap === 'available'
              ? f.available
              : cap === 'offline'
                ? !f.available
                : fixtureCaps(f).some((c) => c[0] === cap)))
    );
  });
  return `${listHeader('Fixture patch', 'refresh', 'Discover fixtures')}${filters(ui)}
  <p class="caption">${d.fixtures.length} patched · ${rows.length} matching fixtures. Capabilities are reported by Home Assistant.</p>
  ${rows.length ? `<div class="table-scroll"><table><thead><tr><th>No.</th><th>Fixture</th><th>Reported</th><th>Capabilities</th><th>Patch</th></tr></thead><tbody>${rows.map((f) => `<tr><td class="code">${e(f.number ?? '—')}</td><td><strong>${e(f.name)}</strong><small>${e(f.entity_id)}</small><small>${e(f.area || 'Unassigned area')}</small></td><td>${statusChip(f.available ? f.state : 'Unavailable', f.available)}<small>${displayHex(f) ? `<i class="swatch" style="background:${displayHex(f)}"></i>` : ''}${f.brightness != null ? Math.round((f.brightness * 100) / 255) + '%' : ''}</small></td><td>${capList(f)}</td><td>${f.id ? `<div class="actions">${btn('Edit', 'edit-fixture', f.id)}${btn('Identify', 'identify', f.id, '', f.available ? '' : 'disabled')}</div>` : btn('Patch', 'patch', f.entity_id)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No matching lights. Add a light integration in Home Assistant or adjust the filters, then discover again.</p>'}`;
}
export function effectList(ui, effects) {
  const d = ui.data;
  return `<ul class="library">${effects
    .map((o) => {
      const running = d.playbacks.find((p) => p.id === o.id);
      return `<li><div class="item-main"><strong>${e(o.name)}</strong><small>${e(types[o.type])} · ${e(targetName(o, d))} · ${targetRows(o, d).length} fixtures · ${o.max_duration ? e(o.max_duration) + ' s' : o.repeat ? e(o.repeat) + ' repeats' : 'Continuous'}</small>${swatches(o.steps, d)}</div><div class="actions">${btn('Edit', 'edit-effect', o.id)}${btn('Duplicate', 'duplicate-effect', o.id)}${btn(running ? 'Stop' : 'Play', running ? 'stop' : 'play', o.id, running ? 'halt' : 'accent')}</div></li>`;
    })
    .join('')}</ul>`;
}
export function effectsView(ui) {
  const rows = ui.data.effects
    .filter((o) => o.name.toLowerCase().includes(ui.search.toLowerCase()))
    .sort((a, b) =>
      ui.sort === 'recent'
        ? String(b.updated_at || '').localeCompare(String(a.updated_at || ''))
        : a.name.localeCompare(b.name),
    );
  return `${listHeader('Effect library', 'new-effect', 'Create effect')}<div class="filterbar">${field('Search effects', `<input type="search" data-filter="search" value="${e(ui.search)}">`)}${field('Order', `<select data-filter="sort">${options({ name: 'Name', recent: 'Recently edited' }, ui.sort)}</select>`)}</div>${rows.length ? effectList(ui, rows) : '<p class="empty">No matching saved effects.</p>'}`;
}
export function library(ui, kind) {
  const d = ui.data,
    group = kind === 'groups',
    noun = group ? 'group' : 'preset';
  const rows = d[kind];
  return `${listHeader(group ? 'Ordered groups' : 'Preset library', 'new-' + noun, 'Create ' + noun)}${
    rows.length
      ? `<ul class="library">${rows
          .map(
            (o) =>
              `<li><div class="item-main"><strong>${e(o.name)}</strong>${
                group
                  ? `<small>${o.fixture_ids.length} fixtures · ${o.fixture_ids.filter((id) => !d.fixtures.find((f) => f.id === id)?.available).length} unavailable</small><span class="muted">${e(o.fixture_ids.map((id) => d.fixtures.find((f) => f.id === id)?.name || 'Missing fixture').join(' · '))}</span>`
                  : `<small>${e(
                      Object.entries(o.values)
                        .map(([k, v]) =>
                          k === 'brightness_pct'
                            ? v + '%'
                            : k === 'color_temp_kelvin'
                              ? v + ' K'
                              : Array.isArray(v)
                                ? k.replace('_color', '').toUpperCase() + ' ' + v.join(', ')
                                : v,
                        )
                        .join(' · '),
                    )}</small>${swatches([o.values], d)}`
              }</div><div class="actions">${btn('Edit', 'edit-' + noun, o.id)}${btn('Duplicate', 'duplicate-' + noun, o.id)}</div></li>`,
          )
          .join('')}</ul>`
      : `<p class="empty">Create your first ${noun}.</p>`
  }`;
}
export function playbacks(ui) {
  const d = ui.data;
  return `${listHeader('Playbacks', 'refresh', 'Refresh status')}${d.playbacks.length ? `<ul class="library">${d.playbacks.map((p) => `<li><div class="item-main">${statusChip(p.state)}<strong>${e(p.name || 'Preview')}</strong><small>${p.preview ? 'Live preview' : 'Saved effect'} · ${p.fixture_ids?.length ?? 0} fixtures · Step ${e(p.step ?? 1)} · Repeat ${e(p.repeat ?? 1)}</small><small>${Math.floor(p.elapsed || 0)} s elapsed · ${p.remaining != null ? Math.ceil(p.remaining) + ' s remaining' : 'Continuous'} · ${e(p.unavailable_count ?? 0)} unavailable</small>${warningList(p.warnings)}</div><div class="actions">${!p.preview ? btn('Restart', 'restart', p.id) : ''}${btn('Stop', 'stop-id', p.id, 'halt')}</div></li>`).join('')}</ul>` : '<p class="empty">No active playbacks.</p>'}
  <section><h3>Saved effects</h3>${d.effects.length ? effectList(ui, d.effects) : '<p class="muted">Create and save an effect to play it here.</p>'}</section>`;
}
export function settings(ui) {
  const d = ui.data,
    s = ui.settingsDraft || d.settings;
  return `${listHeader('Engine settings', 'refresh', 'Refresh diagnostics')}<section class="field-grid">
  ${field('Global fixture commands / second', inp('global_rate', s.global_rate, 'number', 'min="1" max="20" step="0.1"'))}
  ${field('Commands / fixture / second', inp('fixture_rate', s.fixture_rate, 'number', 'min="0.1" max="4" step="0.1"'))}
  ${field('Preview lease (seconds)', inp('preview_timeout', s.preview_timeout, 'number', 'min="1" max="120" step="1"'))}</section><div class="actions">${btn('Save limits', 'save-settings', '', 'accent')}${btn('Export programming', 'export')}</div>
  <section><h3>Diagnostics</h3><p class="caption">Panel ${e(panelVersion)} · API v${e(d.api_version)} · Repository revision ${e(d.revision)}</p><dl class="diagnostics">${flattenDiagnostics(
    d.diagnostics,
  )
    .map(([k, v]) => `<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`)
    .join('')}</dl></section>`;
}
function flattenDiagnostics(obj, prefix = '') {
  return Object.entries(obj || {}).flatMap(([k, v]) => {
    const label = (prefix ? prefix + ' / ' : '') + k.replaceAll('_', ' ');
    return v && !Array.isArray(v) && typeof v === 'object'
      ? flattenDiagnostics(v, label)
      : [
          [
            label,
            Array.isArray(v)
              ? v.map((x) => (typeof x === 'object' ? JSON.stringify(x) : x)).join(' · ') || 'None'
              : (v ?? '—'),
          ],
        ];
  });
}
