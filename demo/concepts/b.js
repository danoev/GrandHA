/* Creative Studio. The plot reads the same patch and blind buffer as the other concepts. */
const BOX = '0 0 100 100';
const TABS = [
  ['plot', 'Plot'],
  ['colour', 'Colour'],
  ['score', 'Motion'],
  ['assets', 'Library'],
  ['record', 'Record'],
];

function bounded(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}
function displayTime(v) {
  return Number(Number(v).toFixed(2)) + ' s';
}
function padded(n) {
  return String(n ?? '–').padStart(2, '0');
}
function key(h, action, text, options) {
  return h.key(action, text, options);
}
function icon(path) {
  return `<svg class="b-icon" aria-hidden="true" viewBox="0 0 20 20"><path d="${path}"/></svg>`;
}
const icons = {
  plot: 'M3 3h14v14H3z M8 3v14 M3 9h14',
  colour: 'M10 2c0 0-6 6-6 10a6 6 0 1 0 12 0c0-4-6-10-6-10z',
  assets: 'M2 5h6l2 2h8v9H2z',
  score: 'M2 14h5V7h6v4h5 M2 17h16',
  output: 'M4 6h12v8H4z M8 17h4 M10 14v3',
};
function heading(h, label, name, tail = '') {
  return `<header class="b-head">${icon(icons[name])}<h2>${h.e(label)}</h2>${tail}</header>`;
}
function rgb(h) {
  const hex = /^#[\da-f]{6}$/i.test(h) ? h : '#000000';
  return [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16) / 255);
}
function fromRgb(hex, lastHue) {
  const [r, g, b] = rgb(hex),
    max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    d = max - min;
  const angle =
    d === 0
      ? lastHue
      : ((max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360;
  return { h: angle, s: max === 0 ? 0 : d / max, v: max };
}
function toRgb({ h, s, v }) {
  const c = v * s,
    h6 = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((h6 % 2) - 1)),
    m = v - c;
  const vals = [
    [c, x, 0],
    [x, c, 0],
    [0, c, x],
    [0, x, c],
    [x, 0, c],
    [c, 0, x],
  ][Math.floor(h6)];
  return (
    '#' +
    vals
      .map((n) =>
        Math.round((n + m) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
function hsv(s) {
  if (s.bPicker?.hex === s.colour) return s.bPicker;
  return fromRgb(s.colour, s.bPicker?.h ?? 0);
}
function displayColour(colour) {
  return /^#[\da-f]{6}$/i.test(colour) ? colour : 'transparent';
}
function textColour(fill) {
  const linear = rgb(fill).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722 > 0.18 ? '#101214' : '#f1f4f7';
}
function sourceFixture(s, h, f, mode) {
  const a = h.fixture(f);
  const reportedOn = f.available && f.state === 'on';
  const colour = mode === 'reported' ? (reportedOn ? a.reportedColour : null) : a.colour;
  const level =
    mode === 'reported' ? (reportedOn ? a.reportedLevel : f.state === 'off' ? 0 : null) : a.level;
  return { a, colour, level, reportedOn };
}
function positionPad(h, f, items, mode) {
  const { a, colour, level, reportedOn, owner } = items;
  const normalized = colour ? displayColour(colour) : 'transparent';
  const output =
    mode === 'reported'
      ? !f.available
        ? 'Unavailable'
        : reportedOn
          ? level == null
            ? 'On'
            : level + '%'
          : 'Off'
      : [level == null ? '' : `${Math.round(level)}%`, !a.programmed ? 'Unchanged' : '']
          .filter(Boolean)
          .join(' ');
  const description = [
    'Fixture ' + f.number,
    f.name,
    a.selected ? 'Selection position ' + a.ordinal : 'Unselected',
    mode === 'reported'
      ? 'Reported ' + (f.available ? f.state : 'unavailable')
      : 'Programmer ' +
        (a.programmed ? (colour || '') + ' ' + (level == null ? '' : level + '%') : 'unchanged'),
    owner,
    !f.available ? 'Unavailable' : '',
  ]
    .filter(Boolean)
    .join('. ');
  return `<button type="button" data-action="fixture" data-id="${h.e(f.id)}" aria-pressed="${a.selected}" aria-description="${h.e(description)}" title="${h.e(description)}" class="b-fixture ${owner ? 'b-owned' : ''}" style="--b-fill:${normalized};--b-on-fill:${colour ? textColour(colour) : 'var(--b-muted)'};--b-angle:${level == null ? 0 : bounded(level, 0, 100) * 3.6}deg">
    <span class="b-glyph" ${mode === 'look' ? `data-sim-fixture="${h.e(f.id)}"` : ''}><span class="b-bezel"><span class="b-lens">${h.e(padded(f.number))}</span></span>
    ${a.selected ? `<span class="b-order" title="Selection position">${h.e(padded(a.ordinal))}</span>` : ''}</span>
    <span class="b-qname">${h.e(f.name)}</span><span class="b-level">${h.e(output || (colour ? colour.toUpperCase() : 'Unchanged'))}${owner ? ' · ' + h.e(owner) : ''}</span>
    </button>`;
}
function stage(s, h) {
  const count = s.fixtures.length,
    cols = Math.min(Math.max(1, count), count <= 6 ? 3 : count <= 24 ? 6 : 10);
  const rows = Math.max(1, Math.ceil(count / cols));
  const colLabel = (i) => String.fromCharCode(65 + i);
  const mode = s.bSource || 'look';
  const index = new Map(s.fixtures.map((f, i) => [f.id, i]));
  const route = s.selected.map((id) => index.get(id)).filter((i) => i !== undefined);
  const pts = route
    .map((i) => [(((i % cols) + 0.5) / cols) * 100, ((Math.floor(i / cols) + 0.5) / rows) * 100].join(','))
    .join(' ');
  const owners = new Map();
  for (const run of s.playbacks || [])
    for (const id of run.fixture_ids || []) owners.set(id, run.preview ? 'Live preview' : 'Playback');
  const fixtureText = count + ' fixture' + (count === 1 ? '' : 's');
  return `<section class="b-stage" data-b-pane="plot">${heading(
    h,
    'Fixture plot',
    'plot',
    `<div class="b-switch">${key(h, 'b-source', 'Programmed', { id: 'look', pressed: mode === 'look' })}${key(h, 'b-source', 'Reported', { id: 'reported', pressed: mode === 'reported' })}</div>`,
  )}
   <div class="b-plot-tools"><span>${h.e(fixtureText)}</span><div>${[
     ['all', 'All'],
     ['odd', 'Odd'],
     ['even', 'Even'],
     ['invert', 'Invert'],
     ['reverse', 'Reverse'],
   ]
     .map(([a, t]) => key(h, a, t))
     .join('')}</div></div>
   <div class="b-map-window" data-preserve-scroll="b-plot"><div class="b-map ${count > 6 ? 'dense' : ''}" style="--b-cols:${cols};--b-rows:${rows};--b-min-w:${cols * (count > 6 ? 64 : 74) + 36}px;--b-min-h:${rows * (count > 6 ? 70 : 94) + 42}px;">
    <div class="b-x-guide" aria-hidden="true">${Array.from({ length: cols }, (_, i) => `<span>${colLabel(i)}</span>`).join('')}</div>
    <div class="b-y-guide" aria-hidden="true">${Array.from({ length: rows }, (_, i) => `<span>${padded(i + 1)}</span>`).join('')}</div>
    <div class="b-board" role="group" aria-label="Select fixtures by patch position">${s.bTrace !== false && route.length > 1 ? `<svg class="b-path" viewBox="${BOX}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" vector-effect="non-scaling-stroke"/></svg>` : ''}
    ${s.fixtures.map((f) => positionPad(h, f, { ...sourceFixture(s, h, f, mode), owner: owners.get(f.id) }, mode)).join('') || '<p>Patch is empty.</p>'}</div>
   </div></div>
   <div class="b-plot-foot"><span>${s.selected.length} selected · ${cols} × ${rows} patch grid${s.preview && mode === 'look' ? ' · Simulated colour' : ''}</span>${key(h, 'b-trace', 'Selection path', { pressed: s.bTrace !== false })}</div>
   </section>`;
}
function lib(s, h) {
  const query = (s.bQuery || '').trim().toLowerCase();
  const matches = (r) =>
    !query ||
    String(r.name + ' ' + (r.number ?? ''))
      .toLowerCase()
      .includes(query);
  const objects = (rows, kind) =>
    rows
      .filter(matches)
      .map((row) => {
        const c = row.values?.rgb_color ? h.hex(row.values.rgb_color) : '';
        const meta =
          kind === 'group'
            ? row.fixture_ids.length + ' fx'
            : row.values?.brightness_pct == null
              ? ''
              : row.values.brightness_pct + '%';
        const selected =
          kind === 'group' &&
          row.fixture_ids?.length === s.selected.length &&
          row.fixture_ids.every((id, i) => s.selected[i] === id);
        return `<button type="button" data-action="${kind}" data-id="${h.e(row.id)}" class="b-object" ${kind === 'group' ? `aria-pressed="${selected}"` : ''}><span class="b-object-id">${h.e(padded(row.number))}</span>
      ${c ? `<i aria-hidden="true" class="b-chip" style="--b-colour:${displayColour(c)}"></i>` : ''}<span class="b-object-name">${h.e(row.name)}</span><small>${h.e(meta)}</small></button>`;
      })
      .join('') || '<small class="b-empty">No matches</small>';
  return `<aside class="b-assets" data-b-pane="assets" aria-label="Resources">
   ${s.groups.length + s.presets.length > 12 ? `<input type="search" data-bind="b-query" value="${h.e(s.bQuery || '')}" aria-label="Filter library" placeholder="Filter resources">` : ''}
   <div class="b-bin"><h3>Groups <small>${s.groups.length}</small></h3><div class="b-reel" id="b-resource-groups">${objects(s.groups, 'group')}</div></div>
   <div class="b-bin"><h3>Preset palette <small>${s.presets.length}</small></h3><div class="b-reel" id="b-resource-presets">${objects(s.presets, 'preset')}</div></div>
   <div class="b-saved"><h3>Saved programming</h3>${h.select('recallId', [['', 'Choose object'], ...s.effects.map((row) => [row.id, row.name])], s.recallId, 'Saved programming')}${key(h, 'recall', 'Recall', { disabled: !(s.recallId || s.savedId) })}</div>
   </aside>`;
}
function sampledColours(s, h) {
  const colours = new Map();
  for (const f of s.fixtures) {
    const col = h.fixture(f).colour;
    if (col) colours.set(col, (colours.get(col) || 0) + 1);
  }
  if (!colours.size) return '';
  return `<div class="b-sample"><h3>Sample from look</h3><div aria-label="Programmed colours">${[...colours]
    .map(
      ([col, count]) =>
        `<button type="button" data-action="b-sample" data-id="${h.e(col)}" title="Apply ${h.e(col)} to selection" ${s.selected.length ? '' : 'disabled'}><i style="--b-colour:${displayColour(col)}"></i><span>${h.e(col.toUpperCase())}</span><small>${count} fx</small></button>`,
    )
    .join('')}</div></div>`;
}
function inspector(s, h) {
  const v = hsv(s),
    hue = Math.round(v.h) % 360,
    sat = Math.round(v.s * 100),
    value = Math.round(v.v * 100);
  const disabled = s.selected.length ? '' : 'disabled';
  const selection = s.fixtures.filter((f) => s.selected.includes(f.id)).map(h.fixture);
  const mixedColour = new Set(selection.map((f) => f.colour)).size > 1;
  const mixedLevel = new Set(selection.map((f) => f.level)).size > 1;
  const field = (label, k, val, max) =>
    `<label><span>${label}</span><input type="number" inputmode="numeric" min="0" max="${max}" step="1" data-b-hsv="${k}" value="${val}" aria-label="${{ h: 'Hue degrees', s: 'Saturation percent', v: 'RGB value percent' }[k]}" ${disabled}></label>`;
  return `<section class="b-inspector" data-b-pane="colour">${heading(h, 'Colour inspector', 'colour', `<small>${s.selected.length} selected</small>`)}
    <div class="b-colour-block">${mixedColour ? '<div class="b-mixed">Mixed colours in selection</div>' : ''}
      <div class="b-sv-wrap"><div class="b-sv" role="group" aria-label="Saturation and value field; use numeric controls below for keyboard input" data-b-sv style="--b-hue:${hue};--b-x:${sat}%;--b-y:${100 - value}%;"><i aria-hidden="true"></i></div>
      <label class="b-hue-rail"><span class="b-sr">Hue</span><input aria-label="Hue" type="range" min="0" max="359" step="1" value="${hue}" data-b-hue ${disabled}></label></div>
     <div class="b-hsv-fields">${field('H °', 'h', hue, 359)}${field('S %', 's', sat, 100)}${field('V %', 'v', value, 100)}</div>
     <label class="b-hex"><span>Hex</span><i class="b-chip" style="--b-colour:${displayColour(s.colour)}"></i><input data-bind="colour" type="text" aria-label="Hex colour" maxlength="7" value="${h.e(s.colour.toUpperCase())}" spellcheck="false" ${disabled}></label>
    </div>
    <div class="b-dim">${mixedLevel ? '<div class="b-mixed">Mixed intensities in selection</div>' : ''}<label><span>Intensity</span>${h.field('level', s.level, { type: 'number', min: 0, max: 100, step: 1, label: 'Intensity percent' })}<span>%</span></label>${h.field('level', s.level, { type: 'range', min: 0, max: 100, step: 1, label: 'Intensity fader' })}<div aria-hidden="true"><span>0</span><span>50</span><span>100</span></div></div>
    ${sampledColours(s, h)}</section>`;
}
function score(s, h) {
  const steps = h.steps(),
    n = Math.max(1, steps.length),
    fade = Number(s.fade) || 0,
    hold = Number(s.hold) || 0,
    unit = fade + hold,
    total = unit * n;
  const makeStep = (t, i) => {
    const colour = t.rgb_color ? h.hex(t.rgb_color) : '#adb7bf';
    return `<div class="b-region" title="Step ${padded(i + 1)} · ${h.e(t.rgb_color ? colour.toUpperCase() : 'Unchanged colour')}" style="--b-step:${displayColour(colour)};--b-fade:${unit ? (fade / unit) * 100 : 0}%"><span>${padded(i + 1)} <em>${h.e(t.rgb_color ? colour.toUpperCase() : 'Unchanged')}</em></span><small>${h.e(t.brightness_pct == null ? '' : t.brightness_pct + '%')}</small></div>`;
  };
  const targets = s.ids().length ? s.ids() : s.selected;
  const track = (id, index) => {
    const target = s.fixtures.find((f) => f.id === id);
    const offset =
      s.distribution === 'repeat'
        ? index
        : s.distribution === 'spread' && targets.length > 1
          ? Math.round((index * (n - 1)) / (targets.length - 1))
          : 0;
    return `<div class="b-track"><span title="${h.e(target?.name || '')}">${target ? 'Fx ' + h.e(padded(target.number)) : 'Step'}</span><div class="b-clips" role="group" aria-label="${h.e(target?.name || 'Programmed steps')}">${steps
      .map((_, step) => {
        const i = (step + offset) % n;
        return makeStep(steps[i], i);
      })
      .join('')}</div></div>`;
  };
  const lanes = targets.length ? targets.slice(0, 2).map(track).join('') : track(null, 0);
  const input = (label, bind) =>
    `<label><span>${label}</span>${h.field(bind, s[bind], { type: 'number', min: 0, max: 86400, step: 0.1, label: label + ' seconds' })}<small>s</small></label>`;
  return `<section class="b-score" data-b-pane="score">${heading(h, 'Motion score', 'score', `<div class="b-switch">${key(h, 'look', 'Look', { pressed: s.work === 'look' })}${key(h, 'chase', 'Chase', { pressed: s.work === 'chase' })}</div><div class="b-transport"><span data-clock>${displayTime(s.time || 0)}</span>${key(h, s.preview ? 'stop-sim' : 'simulate', s.preview ? 'Stop simulation' : 'Simulate', { className: 'b-go' })}</div>`)}
   <div class="b-score-body"><div class="b-time-edit">${input('Fade', 'fade')}${input('Hold', 'hold')}<label class="b-dist"><span>Distribution</span>${h.select(
     'distribution',
     [
       ['repeat', 'Alternate'],
       ['sync', 'Together'],
       ['spread', 'Spread'],
     ],
     s.distribution,
     'Distribution',
   )}</label></div>
    <div class="b-timeline"><div class="b-ticks"><span></span><div>${Array.from({ length: n + 1 }, (_, i) => `<span>${displayTime(i * unit)}</span>`).join('')}</div></div>
    ${lanes}
    <div class="b-track b-gates"><span>Timing</span><div class="b-interv" style="--b-fade:${unit ? (fade / unit) * 100 : 0}%">${steps.map(() => `<span>${fade > 0 ? `<b>Fade</b>` : ''}${hold > 0 ? '<i>Hold</i>' : ''}</span>`).join('')}</div></div>
    ${s.preview && s.work === 'chase' ? `<div class="b-time-overlay"><div data-playhead style="--progress:${total ? ((s.time || 0) % total) / total : 0}"></div></div>` : ''}
    <div class="b-score-meta"><span>${steps.length} steps · ${displayTime(total)} cycle</span><span>${s.work === 'chase' ? 'Chase' : 'Chase timing'}</span></div></div></div></section>`;
}
function dock(s, h) {
  const executor = s.executors.find((e) => e.id === s.executorId);
  const active = executor && s.playbacks.some((p) => p.id === executor.effect_id);
  return `<section class="b-dock" data-b-pane="record"><div class="b-record"><label><span>Record</span>${h.field('name', s.name, { type: 'text', label: 'Object name' })}</label>${key(h, 'store', 'Store ' + (s.work === 'chase' ? 'chase' : 'look'), { className: 'b-store' })}${key(h, 'clear', 'Clear')}</div>
   <div class="b-executor"><label><span>Executor</span>${h.select('executorId', [['', 'Choose executor'], ...s.executors.map((x) => [x.id, x.name])], s.executorId, 'Executor')}</label>${key(h, 'assign', 'Assign', { disabled: !(s.recallId || s.savedId) })}${key(h, 'go', 'Go', { disabled: !executor || active })}${key(h, 'stop', 'Stop', { disabled: !active })}</div>
   <div class="b-live">${key(h, 'live', 'Live audition')}${key(h, 'release', 'Release', { disabled: !s.playbacks.some((p) => p.preview) })}</div></section>`;
}
export function render(s, h) {
  return `<div class="b-studio" data-b-current="${h.e(s.bPane || 'plot')}">
   <div class="b-mobile-tabs" role="group" aria-label="Studio tools">${TABS.map(([id, name]) => key(h, 'b-pane', name, { id, pressed: (s.bPane || 'plot') === id })).join('')}</div>
   ${lib(s, h)}${stage(s, h)}${inspector(s, h)}${score(s, h)}${dock(s, h)}</div>`;
}
export function handle(action, id, s, event, api) {
  if (action === 'b-sample' && /^#[\da-f]{6}$/i.test(id)) {
    api.set('colour', id);
    return true;
  }
  if (action === 'b-pane') s.bPane = id;
  else if (action === 'b-source') s.bSource = id;
  else if (action === 'b-trace') s.bTrace = s.bTrace === false;
  else return false;
  return true;
}
export function change(bind, value, s) {
  if (bind !== 'b-query') return false;
  s.bQuery = value;
  return true;
}
export function mount(s, h, root, api) {
  const plane = root.querySelector('[data-b-sv]');
  if (!plane) return;
  const hue = root.querySelector('[data-b-hue]'),
    entries = [...root.querySelectorAll('[data-b-hsv]')];
  const hex = root.querySelector('.b-hex input'),
    sample = root.querySelector('.b-hex .b-chip');
  let colour = { ...hsv(s) },
    captured = null;
  const update = (next, commit = false) => {
    if (!s.selected.length) return;
    colour = next;
    const hexValue = toRgb(next);
    plane.style.setProperty('--b-hue', String(next.h));
    plane.style.setProperty('--b-x', next.s * 100 + '%');
    plane.style.setProperty('--b-y', (1 - next.v) * 100 + '%');
    hue.value = Math.round(next.h) % 360;
    entries.forEach(
      (el) => (el.value = el.dataset.bHsv === 'h' ? hue.value : Math.round(next[el.dataset.bHsv] * 100)),
    );
    hex.value = hexValue.toUpperCase();
    sample.style.setProperty('--b-colour', hexValue);
    if (commit) {
      s.bPicker = { ...next, hex: hexValue };
      api.set('colour', hexValue);
    }
  };
  const point = (e, commit = false) => {
    const r = plane.getBoundingClientRect();
    if (r.width && r.height)
      update(
        {
          ...colour,
          s: bounded((e.clientX - r.left) / r.width, 0, 1),
          v: 1 - bounded((e.clientY - r.top) / r.height, 0, 1),
        },
        commit,
      );
  };
  plane.onpointerdown = (e) => {
    if (!s.selected.length || e.button !== 0) return;
    captured = e.pointerId;
    plane.setPointerCapture(captured);
    point(e);
  };
  plane.onpointermove = (e) => {
    if (e.pointerId === captured) point(e);
  };
  plane.onpointerup = (e) => {
    if (e.pointerId === captured) {
      captured = null;
      point(e, true);
    }
  };
  plane.onpointercancel = () => {
    captured = null;
    update(hsv(s));
  };
  hue.oninput = () => update({ ...colour, h: Number(hue.value) });
  hue.onchange = () => update(colour, true);
  for (const el of entries)
    el.onchange = () => {
      if (el.value === '' || !el.validity.valid) {
        el.reportValidity();
        return;
      }
      const k = el.dataset.bHsv;
      update(
        {
          ...colour,
          [k]: k === 'h' ? Number(el.value) : Number(el.value) / 100,
        },
        true,
      );
    };
}
