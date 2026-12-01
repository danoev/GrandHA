const bankSize = 6;
const pad = (value, width = 2) => String(value).padStart(width, '0');
const number = (value) => Math.round(Number(value) || 0);
const percent = (value) => (value == null ? '—' : number(value) + '%');

function heading(label, meta = '', id = '') {
  return (
    '<header class="c-heading"><h2' +
    (id ? ' id="' + id + '"' : '') +
    '>' +
    label +
    '</h2>' +
    meta +
    '</header>'
  );
}

function selectedCount(s) {
  return s.selected.length + ' selected';
}

function channel(s, h, f) {
  const v = h.fixture(f);
  const active = v.selected ? ' c-selected' : '';
  const absent = !f.available;
  const dimmable = f.supports_brightness !== false;
  const level = v.level == null ? v.reportedLevel : v.level;
  const colour = v.colour || 'transparent';
  const colourText = v.colour || '—';
  const id = h.e(f.id);
  const name = h.e(f.name);
  const fixtureNo = h.e(pad(f.number, 3));
  const output = absent
    ? 'Offline'
    : f.state === 'off'
      ? 'Off'
      : dimmable
        ? percent(v.reportedLevel)
        : h.e(f.state);
  return (
    '<article class="c-channel' +
    active +
    '" aria-label="' +
    name +
    '">' +
    '<div class="c-channel-screen"><div class="c-channel-name" title="' +
    name +
    '">' +
    name +
    '</div>' +
    '<div class="c-gel" style="--c-gel:' +
    h.e(colour) +
    '"></div>' +
    '<div class="c-channel-data"><span>Blind</span><b>' +
    percent(v.level) +
    '</b>' +
    '<small>' +
    h.e(colourText.toUpperCase()) +
    '</small></div>' +
    (s.preview
      ? '<div class="c-sim-readout" data-sim-fixture="' +
        id +
        '"><i></i><span>Screen</span><output></output></div>'
      : '') +
    '</div>' +
    '<div class="c-rail-area' +
    (v.level == null ? ' c-unset' : '') +
    '">' +
    (dimmable
      ? '<div class="c-scale" aria-hidden="true"><i>100</i><i>75</i><i>50</i><i>25</i><i>0</i></div>' +
        '<input class="c-vertical-fader" type="range" min="0" max="100" step="1" value="' +
        number(level) +
        '" data-bind="fixtureLevel" data-id="' +
        id +
        '" aria-label="' +
        name +
        ' blind intensity" title="' +
        name +
        ' blind intensity" aria-orientation="vertical">'
      : '<span class="c-no-fader">On/off</span>') +
    '</div><div class="c-reported"><span class="c-reported-chip" style="--c-chip:' +
    h.e(absent || f.state === 'off' ? 'transparent' : v.reportedColour || 'transparent') +
    '"></span><span>HA</span> <b>' +
    output +
    '</b></div>' +
    '<button type="button" data-action="fixture" data-id="' +
    id +
    '" aria-pressed="' +
    v.selected +
    '" aria-description="' +
    name +
    '" class="c-select-key"><strong>' +
    fixtureNo +
    '</strong><span>' +
    (v.selected ? 'Sel ' + pad(v.ordinal) : 'Select') +
    '</span></button></article>'
  );
}

function channelBank(s, h) {
  const pages = Math.max(1, Math.ceil(s.fixtures.length / bankSize));
  const bank = Math.min(Math.max(0, s.cBank || 0), pages - 1);
  const fixtures = s.fixtures.slice(bank * bankSize, (bank + 1) * bankSize);
  const title =
    '<div class="c-bank-picker">' +
    (pages === 1
      ? '<span>Bank 01</span>'
      : h.select(
          'c-bank',
          Array.from({ length: pages }, (_, n) => [
            String(n),
            'Bank ' +
              pad(n + 1) +
              ' · ' +
              (n * bankSize + 1) +
              '–' +
              Math.min((n + 1) * bankSize, s.fixtures.length),
          ]),
          String(bank),
          'Channel bank',
        )) +
    '<span class="c-slash"></span><span>' +
    s.fixtures.length +
    ' patched</span></div>';
  return (
    '<section class="c-bay c-channels" aria-labelledby="c-faders">' +
    heading('Channel faders', title, 'c-faders') +
    (fixtures.length
      ? '<div class="c-channel-bank" style="--c-channels:' +
        fixtures.length +
        '">' +
        fixtures.map((f) => channel(s, h, f)).join('') +
        '</div>'
      : '<p class="c-empty">Patch fixtures to operate the channel faders.</p>') +
    '<div class="c-selection"><strong>Selection</strong>' +
    ['all', 'odd', 'even', 'invert', 'reverse', 'deselect']
      .map((op, index) =>
        h.key(op, ['All', 'Odd', 'Even', 'Invert', 'Reverse', 'Deselect'][index], {
          className: 'c-dark-key',
          disabled: !s.fixtures.length,
        }),
      )
      .join('') +
    '<output>' +
    selectedCount(s) +
    '</output></div></section>'
  );
}

function poolKey(s, h, row, kind) {
  const group = kind === 'group';
  const colours = row.values?.rgb_color;
  const level = row.values?.brightness_pct;
  const colour = colours ? h.hex(colours) : null;
  const groupSelected =
    group &&
    row.fixture_ids.length === s.selected.length &&
    row.fixture_ids.every((id, index) => s.selected[index] === id);
  const details = group
    ? row.fixture_ids.length + ' fixtures'
    : colour
      ? colour.toUpperCase()
      : level != null
        ? 'DIM ' + percent(level)
        : 'Attributes';
  return (
    '<button type="button" class="c-pool-key" data-action="' +
    kind +
    '" data-id="' +
    h.e(row.id) +
    '"' +
    (group ? ' aria-pressed="' + groupSelected + '"' : '') +
    (!group && !s.selected.length ? ' disabled' : '') +
    '><span class="c-key-line"><span>' +
    (group ? 'G' : 'P') +
    pad(row.number) +
    '</span>' +
    (colour ? '<i style="--c-chip:' + h.e(colour) + '"></i>' : '') +
    '</span>' +
    '<strong>' +
    h.e(row.name) +
    '</strong><small>' +
    h.e(details) +
    '</small></button>'
  );
}

function objectKeys(s, h) {
  const query = (s.cSearch || '').toLowerCase();
  const matches = (row) => !query || (row.number + ' ' + row.name).toLowerCase().includes(query);
  return (
    '<section class="c-bay c-objects" aria-labelledby="c-objects">' +
    heading('Object keys', '', 'c-objects') +
    (s.groups.length + s.presets.length > 12 || query
      ? '<label class="c-search">Find object' +
        h.field('c-search', s.cSearch || '', { type: 'search', label: 'Find group or preset' }) +
        '</label>'
      : '') +
    [
      ['Group', s.groups, 'group'],
      ['Preset', s.presets, 'preset'],
    ]
      .map(
        ([name, rows, kind]) =>
          '<div class="c-pool-zone"><h3>' +
          name +
          ' bank <span>' +
          pad(rows.length) +
          '</span></h3><div class="c-pool-matrix">' +
          (rows
            .filter(matches)
            .map((row) => poolKey(s, h, row, kind))
            .join('') ||
            '<p class="c-empty">' +
              (query ? 'No matching objects.' : 'No ' + name.toLowerCase() + 's stored.') +
              '</p>') +
          '</div></div>',
      )
      .join('') +
    '</section>'
  );
}

function masters(s, h) {
  const selected = s.selected.map((id) => s.fixtures.find((f) => f.id === id)).filter(Boolean);
  const states = selected.map((f) => h.fixture(f));
  const fixtureNos = selected.map((f) => pad(f.number, 3));
  const scope =
    fixtureNos.slice(0, 8).join(' · ') + (fixtureNos.length > 8 ? ' · +' + (fixtureNos.length - 8) : '');
  const levels = [...new Set(states.map((v) => v.level))];
  const colours = [...new Set(states.map((v) => v.colour))];
  const levelText = !states.length ? '—' : levels.length > 1 ? 'Mixed' : percent(levels[0]);
  const colourText = !states.length
    ? '—'
    : colours.length > 1
      ? 'Mixed'
      : (colours[0] || '—').toUpperCase();
  const currentLevel = number(levels.length === 1 && levels[0] != null ? levels[0] : s.level);
  const currentColour = colours.length === 1 && colours[0] ? colours[0] : s.colour;
  return (
    '<section class="c-bay c-masters" aria-labelledby="c-masters">' +
    heading('Attribute masters', '<span class="c-meta">' + selectedCount(s) + '</span>', 'c-masters') +
    '<fieldset class="c-attribute-body"' +
    (states.length ? '' : ' disabled') +
    '><div class="c-attr-row">' +
    '<label for="c-master-range">Dimmer</label><input id="c-master-range" data-bind="level" type="range" min="0" max="100" value="' +
    currentLevel +
    '" aria-label="Selected fixtures blind intensity"><label class="c-num">' +
    '<input type="number" min="0" max="100" data-bind="level" value="' +
    currentLevel +
    '" aria-label="Selected intensity percentage">%</label></div>' +
    '<div class="c-attr-row"><label for="c-colour-master">Colour</label><div class="c-colour-master">' +
    '<input id="c-colour-master" data-bind="colour" type="color" value="' +
    h.e(currentColour) +
    '" aria-label="Selected fixtures blind colour">' +
    '<output>' +
    h.e(colourText) +
    '</output></div></div></fieldset>' +
    '<div class="c-master-foot"><span>Blind edit targets</span><output title="' +
    h.e(fixtureNos.join(', ')) +
    '">' +
    h.e(scope || 'None') +
    (levels.length > 1 ? ' · ' + h.e(levelText) + ' intensity' : '') +
    '</output></div></section>'
  );
}

function effects(s, h) {
  const chase = s.work === 'chase';
  const steps = h.steps();
  const times = [
    ['fade', 'Fade'],
    ['hold', 'Hold'],
  ]
    .map(
      ([field, label]) =>
        '<label>' +
        label +
        '<span class="c-num">' +
        h.field(field, s[field], { type: 'number', min: 0, step: 0.1, label: label + ' seconds' }) +
        's</span></label>',
    )
    .join('');
  return (
    '<section class="c-bay c-effects" aria-labelledby="c-effects">' +
    heading(
      'Effect keys',
      '<span class="c-meta">' + (chase ? 'Chase' : 'Static look') + '</span>',
      'c-effects',
    ) +
    '<div class="c-mode">' +
    h.key('look', 'Static look', { pressed: !chase, className: 'c-dark-key' }) +
    h.key('chase', 'Alternating chase', { pressed: chase, className: 'c-dark-key' }) +
    '</div>' +
    '<div class="c-timing">' +
    times +
    '<label>Distribution' +
    h.select(
      'distribution',
      [
        ['repeat', 'Repeat'],
        ['sync', 'In sync'],
        ['spread', 'Spread'],
      ],
      s.distribution,
      'Step distribution',
    ) +
    '</label></div><ol class="c-step-line" aria-label="Chase step palette">' +
    steps
      .map((step, i) => {
        const value = step.rgb_color ? h.hex(step.rgb_color) : null;
        return (
          '<li><i style="--c-chip:' +
          h.e(value || 'transparent') +
          '"></i> ' +
          pad(i + 1) +
          ' · ' +
          h.e(value ? value.toUpperCase() : percent(step.brightness_pct)) +
          '</li>'
        );
      })
      .join('') +
    '</ol></section>'
  );
}

function record(s, h) {
  const stored = s.effects.map((row) => [row.id, pad(row.number) + ' · ' + row.name]);
  return (
    '<section class="c-bay c-record" aria-labelledby="c-record">' +
    heading(
      'Record',
      '<span class="c-meta">' + Object.keys(s.looks).length + ' programmed</span>',
      'c-record',
    ) +
    '<label class="c-memory-field"><span>Object name</span>' +
    h.field('name', s.name, { label: 'Object name' }) +
    '</label>' +
    '<label class="c-memory-field"><span>Memory</span>' +
    h.select(
      'recallId',
      [['', 'Choose stored object'], ...stored],
      s.recallId || s.savedId || '',
      'Stored programming',
    ) +
    '</label>' +
    '<div class="c-record-keys">' +
    h.key('store', 'Store', { className: 'c-record-key' }) +
    h.key('recall', 'Recall', { className: 'c-light-key', disabled: !stored.length }) +
    h.key('clear', 'Clear Programmer', { className: 'c-dark-key' }) +
    '</div></section>'
  );
}

function transport(s, h) {
  const executors = s.executors;
  const selected = executors.find((row) => row.id === s.executorId) || executors.at(-1);
  const active = selected && s.playbacks.some((p) => p.id === selected.effect_id);
  const live = s.playbacks.some((p) => p.preview);
  const execOptions = executors.map((row) => [row.id, pad(row.number) + ' · ' + row.name]);
  const cue = selected && s.effects.find((row) => row.id === selected.effect_id);
  return (
    '<section class="c-bay c-transport" aria-labelledby="c-executors">' +
    heading(
      'Executor',
      '<span class="c-meta">' + h.e(selected?.page || 'Unassigned') + '</span>',
      'c-executors',
    ) +
    '<div class="c-exec-body"><div class="c-exec-display' +
    (active ? ' c-running' : '') +
    '"><b>' +
    (selected ? pad(selected.number) : '—') +
    '</b>' +
    '<div><span role="status">' +
    (active ? 'Running' : 'Standby') +
    '</span>' +
    h.select(
      'executorId',
      execOptions.length ? execOptions : [['', 'No assigned executors']],
      selected?.id || '',
      'Executor destination',
    ) +
    '<small>' +
    h.e(cue?.name || 'Assign a stored object') +
    '</small></div></div>' +
    '<div class="c-exec-keys">' +
    h.key('go', 'Go', { className: 'c-go-key', disabled: !selected || active }) +
    h.key('stop', 'Stop', { className: 'c-dark-key', disabled: !selected }) +
    h.key('assign', 'Assign', { className: 'c-dark-key', disabled: !s.savedId && !s.recallId }) +
    '</div></div>' +
    '<div class="c-preview"><div class="c-playclock"><span>Screen</span><output data-clock>' +
    Number(s.time || 0).toFixed(1) +
    ' s</output><i data-playhead></i></div>' +
    h.key(s.preview ? 'stop-sim' : 'simulate', s.preview ? 'End simulation' : 'Simulate', {
      className: 'c-light-key',
    }) +
    h.key(live ? 'release' : 'live', live ? 'Release' : 'Live preview', {
      className: 'c-dark-key c-live-key',
    }) +
    '</div></section>'
  );
}

export function render(s, h) {
  return (
    '<div class="c-console"><div class="c-upper">' +
    channelBank(s, h) +
    objectKeys(s, h) +
    '</div><div class="c-mid">' +
    masters(s, h) +
    effects(s, h) +
    '</div><div class="c-lower">' +
    record(s, h) +
    transport(s, h) +
    '</div></div>'
  );
}

export function paint(s, h, root) {
  for (const node of root.querySelectorAll('.c-sim-readout')) {
    const colour = node.style.getPropertyValue('--sim-colour').trim();
    const text = colour ? colour.toUpperCase() : '—';
    const output = node.querySelector('output');
    if (output.textContent !== text) output.textContent = text;
  }
}

export function change(bind, value, s) {
  if (bind === 'c-bank') {
    s.cBank = Number(value);
    return true;
  }
  if (bind === 'c-search') {
    s.cSearch = value;
    return true;
  }
  return false;
}
