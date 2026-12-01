import { Programmer } from './programmer.js';
import { draftEffect, displayHex, escapeHtml as e, fixtureSample, targetRows } from './model.js';

const titles = { a: 'Technical workstation', b: 'Creative studio', c: 'Lighting control surface' };
const descriptions = {
  a: 'Trace fixture order, reported output and blind values through a numerical worksheet.',
  b: 'Select pendants on a lighting plot, mix their colour and edit the chase against a time ruler.',
  c: 'Ride individual channel faders and operate the selection, record and executor keys from one surface.',
};
const params = new URLSearchParams(location.search);
const concept = Object.hasOwn(titles, params.get('concept')) ? params.get('concept') : '';
const size = [6, 24, 50].includes(Number(params.get('size'))) ? Number(params.get('size')) : 6;
const url = (direction, count = size) => '/?concept=' + direction + '&size=' + count;
const logo =
  '<a class="wordmark" href="/" aria-label="GrandHA concept comparison"><span class="mark" aria-hidden="true"><i style="--h:8px"></i><i style="--h:16px"></i><i style="--h:12px"></i><i style="--h:5px"></i></span>GrandHA</a>';
const app = document.querySelector('#app');
const nav = Object.entries(titles)
  .map(
    ([id, title]) =>
      '<a href="' +
      url(id) +
      '"' +
      (id === concept ? ' aria-current="page"' : '') +
      '><b>' +
      id.toUpperCase() +
      '</b> <span>' +
      e(title) +
      '</span></a>',
  )
  .join('');
if (!concept) {
  app.innerHTML =
    '<div class="reviewbar">' +
    logo +
    '</div><main class="gallery"><header><h1>Programmer studies</h1><p>Three working designs. Each opens on the same six pendants with alternate red and green values staged in Blind.</p></header><div class="studies">' +
    Object.entries(titles)
      .map(
        ([id, title]) =>
          '<article><a href="' +
          url(id) +
          '"><figure><img src="/' +
          id +
          '.png" alt="Screenshot of the ' +
          e(title) +
          ' Programmer"></figure><h2><b>' +
          id.toUpperCase() +
          '</b> ' +
          title +
          '</h2></a><p>' +
          descriptions[id] +
          '</p></article>',
      )
      .join('') +
    '</div></main>';
} else {
  document.body.className = 'operating';
  document.title = titles[concept] + ' · GrandHA';
  document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="/' + concept + '.css">');
  app.innerHTML =
    '<header class="reviewbar">' +
    logo +
    '<nav class="concepts-nav" aria-label="Programmer studies">' +
    nav +
    '</nav><label class="rig"><span>Simulated rig</span><select aria-label="Simulated fixture count">' +
    [6, 24, 50].map((n) => '<option ' + (n === size ? 'selected' : '') + '>' + n + '</option>').join('') +
    '</select></label><span class="output-state">Blind</span><button class="all-stop" data-action="stop-all">Stop all</button></header><main id="desk" class="concept-' +
    concept +
    '" aria-label="' +
    titles[concept] +
    '"></main><div id="feedback" role="status">Opening local simulator…</div>';
  try {
    await start(await import('./' + concept + '.js'));
  } catch (error) {
    const bar = document.querySelector('#feedback');
    bar.className = 'error';
    bar.textContent = 'Could not open this study. ' + error.message;
  }
}

async function start(view) {
  const root = document.querySelector('#desk');
  const feedback = document.querySelector('#feedback');
  const indicator = document.querySelector('.output-state');
  const s = Object.assign(new Programmer(), {
    fixtureScale: size,
    work: 'look',
    fade: 2,
    hold: 3,
    distribution: 'repeat',
    level: 60,
    colour: '#00ff00',
    name: 'Alternating pendants',
    savedId: '',
    executorId: '',
    preview: false,
    time: 0,
    frame: 0,
  });
  const sessionKey = 'grandha-studies-session';
  const session = sessionStorage.getItem(sessionKey) || crypto.randomUUID();
  sessionStorage.setItem(sessionKey, session);
  const bufferKey = 'grandha-desk-' + concept + '-' + size;
  let started = 0,
    animation = 0,
    displayed = new Map(),
    compiledEffect,
    pointerDown = false,
    pendingDraw = false;
  const cacheKeys = [
    'order',
    'selected',
    'looks',
    'group',
    'work',
    'fade',
    'hold',
    'distribution',
    'level',
    'colour',
    'name',
    'recallId',
    'savedId',
    'executorId',
    'recalledSteps',
  ];
  function persist() {
    sessionStorage.setItem(
      bufferKey,
      JSON.stringify({ rig: s.fixtures[0].id, ...Object.fromEntries(cacheKeys.map((k) => [k, s[k]])) }),
    );
  }
  async function api(op, payload = {}) {
    const r = await fetch('/api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session, concept, size, type: 'lighting_studio/' + op, ...payload }),
    });
    const body = await r.json();
    if (!r.ok) throw Error(body.error || 'The simulator could not complete the request.');
    return body;
  }
  const control = (action, args = {}) => api('control', { action, ...args });
  const mutate = (collection, value) =>
    api('mutate', { collection, op: 'save', revision: s.revision, value });
  async function boot() {
    Object.assign(s, await api('bootstrap'));
  }
  await boot();
  const cached = JSON.parse(sessionStorage.getItem(bufferKey) || 'null');
  if (cached?.rig === s.fixtures[0].id) {
    for (const key of cacheKeys) if (cached[key] !== undefined) s[key] = cached[key];
  } else {
    const kitchen = s.groups.find((g) => g.name === 'Kitchen pendants');
    s.select(kitchen.fixture_ids, kitchen.id);
    s.apply({ rgb_color: [255, 0, 0], brightness_pct: 60 });
    s.subset('even');
    s.apply({ rgb_color: [0, 255, 0] });
    s.recallId = s.effects[0].id;
    s.executorId = s.executors[0].id;
  }
  const hex = (rgb) => displayHex({ rgb_color: rgb });
  function fixture(f) {
    const v = s.looks[f.id] || {};
    return {
      selected: s.selected.includes(f.id),
      ordinal: s.selected.indexOf(f.id) + 1,
      programmed: Object.keys(v).length > 0,
      colour: displayHex(v) || null,
      level: v.brightness_pct ?? null,
      reportedColour: displayHex(f),
      reportedLevel: f.state === 'off' ? 0 : Math.round(((f.brightness ?? 255) * 100) / 255),
      previewColour: displayed.get(f.id)?.color || null,
    };
  }
  function steps() {
    if (s.recalledSteps) return s.recalledSteps;
    const values = [],
      defaults = draftEffect().steps;
    for (const id of s.ids()) {
      const row = s.looks[id];
      if (!row.rgb_color || values.some((v) => hex(v.rgb_color) === hex(row.rgb_color))) continue;
      values.push({ rgb_color: row.rgb_color, brightness_pct: row.brightness_pct ?? s.level });
      if (values.length === 2) return values;
    }
    for (const row of defaults) {
      if (values.length < 2 && !values.some((v) => hex(v.rgb_color) === hex(row.rgb_color)))
        values.push(row);
    }
    return values;
  }
  const h = {
    e,
    hex,
    fixture,
    steps,
    key: (action, label, o = {}) =>
      '<button type="button" data-action="' +
      e(action) +
      '"' +
      (o.id != null ? ' data-id="' + e(o.id) + '"' : '') +
      (o.className ? ' class="' + e(o.className) + '"' : '') +
      (o.title ? ' title="' + e(o.title) + '"' : '') +
      (o.pressed != null ? ' aria-pressed="' + Boolean(o.pressed) + '"' : '') +
      (o.disabled ? ' disabled' : '') +
      '>' +
      e(label) +
      '</button>',
    field: (bind, value, o = {}) =>
      '<input data-bind="' +
      e(bind) +
      '" type="' +
      e(o.type || 'text') +
      '" value="' +
      e(value) +
      '" aria-label="' +
      e(o.label || bind) +
      '"' +
      ['min', 'max', 'step']
        .filter((k) => o[k] != null)
        .map((k) => ' ' + k + '="' + e(o[k]) + '"')
        .join('') +
      '>',
    select: (bind, opts, current, label) =>
      '<select data-bind="' +
      e(bind) +
      '" aria-label="' +
      e(label || bind) +
      '">' +
      opts
        .map(
          ([v, t]) =>
            '<option value="' +
            e(v) +
            '"' +
            (String(v) === String(current) ? ' selected' : '') +
            '>' +
            e(t) +
            '</option>',
        )
        .join('') +
      '</select>',
  };
  function note(message, error = false) {
    feedback.className = error ? 'error' : '';
    feedback.textContent = message;
  }
  function stopSim() {
    cancelAnimationFrame(animation);
    s.preview = false;
    s.time = 0;
    s.frame = 0;
    s.plan = null;
    displayed.clear();
  }
  function syncAttributes() {
    const common = s.commonValues();
    if (common.brightness_pct != null) s.level = common.brightness_pct;
    if (displayHex(common)) s.colour = displayHex(common);
  }
  function draft() {
    const name = String(s.name).trim();
    if (!name) throw Error('Enter an object name.');
    if (s.work === 'look') return s.asEffect(name);
    const fixture_ids = s.ids().length ? s.ids() : s.selected;
    if (!fixture_ids.length) throw Error('Select the fixtures for the chase.');
    return {
      ...draftEffect(),
      name,
      fixture_ids,
      steps: structuredClone(steps()),
      fade: s.fade,
      hold: s.hold,
      distribution: s.distribution,
    };
  }
  function render() {
    if (pointerDown) {
      pendingDraw = true;
      return;
    }
    pendingDraw = false;
    const focused = document.activeElement;
    const token = (el) =>
      JSON.stringify([
        el.tagName,
        el.dataset.bind,
        el.dataset.action,
        el.dataset.id,
        el.getAttribute('aria-label'),
        el.getAttribute('type'),
      ]);
    const focusToken = root.contains(focused) ? token(focused) : null;
    const caret =
      focusToken && focused.selectionStart != null ? [focused.selectionStart, focused.selectionEnd] : null;
    const offsets = [...root.querySelectorAll('*')]
      .filter((el) => el.scrollTop || el.scrollLeft)
      .map((el) => [el.className, el.id, el.scrollTop, el.scrollLeft]);
    root.innerHTML = view.render(s, h);
    view.mount?.(s, h, root, bridge);
    for (const [cls, id, top, left] of offsets) {
      const el = id
        ? document.getElementById(id)
        : typeof cls === 'string' && cls
          ? root.getElementsByClassName(cls)[0]
          : null;
      if (el) {
        el.scrollTop = top;
        el.scrollLeft = left;
      }
    }
    if (focusToken) {
      const next = [...root.querySelectorAll('button,input,select,[tabindex]')].find(
        (el) => token(el) === focusToken,
      );
      next?.focus({ preventScroll: true });
      if (next && caret) next.setSelectionRange(...caret);
    }
    const live = s.playbacks.some((run) => run.preview);
    indicator.textContent =
      (live ? 'Live audition' : 'Blind') +
      (s.playbacks.length ? ' · ' + s.playbacks.length + ' active' : '');
    indicator.classList.toggle('active', Boolean(s.playbacks.length));
  }
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function paint() {
    if (!s.preview) return;
    const elapsed = (performance.now() - started) / 1000,
      period = s.plan.cycle_duration || 1;
    s.time = elapsed % period;
    s.frame = Math.max(
      0,
      s.plan.frames.findLastIndex((frame) => frame.at <= s.time),
    );
    displayed.clear();
    s.plan.fixture_ids.forEach((id, i) => {
      const f = s.fixtures.find((row) => row.id === id);
      if (f) displayed.set(id, fixtureSample(s.plan, i, elapsed, f, compiledEffect, reduceMotion.matches));
    });
    for (const el of root.querySelectorAll('[data-sim-fixture]')) {
      const sample = displayed.get(el.dataset.simFixture);
      if (sample) el.style.setProperty('--sim-colour', sample.color);
    }
    for (const el of root.querySelectorAll('[data-clock]')) el.textContent = s.time.toFixed(1) + ' s';
    for (const el of root.querySelectorAll('[data-playhead]'))
      el.style.setProperty('--progress', String(s.time / period));
    view.paint?.(s, h, root);
    animation = requestAnimationFrame(paint);
  }
  async function dispatch(action, id, event) {
    if (await view.handle?.(action, id, s, event, bridge)) {
      render();
      return;
    }
    const selectAction = [
      'group',
      'fixture',
      'all',
      'even',
      'odd',
      'invert',
      'reverse',
      'deselect',
    ].includes(action);
    if (selectAction) {
      if (action === 'group') {
        const g = s.groups.find((g) => g.id === id);
        s.select(g.fixture_ids, g.id);
      } else if (action === 'fixture') s.toggle(id);
      else if (action === 'deselect') s.selected = [];
      else if (action === 'reverse') {
        s.order.reverse();
        s.selected = s.order.filter((key) => s.selected.includes(key));
      } else if (action === 'all') s.selectTool('patch', s.fixtures);
      else s.selectTool(action, s.fixtures);
      syncAttributes();
      note(s.selected.length + ' selected · ' + s.ids().length + ' programmed');
    } else if (action === 'preset') {
      stopSim();
      s.apply(s.presets.find((p) => p.id === id).values);
      s.recalledSteps = null;
      syncAttributes();
      note('Applied to ' + s.selected.length + ' fixtures in Blind.');
    } else if (action === 'look' || action === 'chase') {
      stopSim();
      s.work = action;
      note(
        action === 'look'
          ? 'Recording a static look.'
          : 'Two-step chase · ' + (s.fade + s.hold) * steps().length + ' s cycle',
      );
    } else if (action === 'clear') {
      stopSim();
      const recall = s.recallId;
      s.clear();
      s.recallId = recall;
      s.recalledSteps = null;
      s.work = 'look';
      note('Programmer cleared. Stored objects are available to recall.');
    } else if (action === 'simulate') {
      const effect = draft(),
        plan = await control('simulate', { effect });
      stopSim();
      s.plan = plan;
      compiledEffect = effect;
      s.preview = true;
      started = performance.now();
      note(
        'Screen simulation · ' +
          plan.fixture_ids.length +
          ' fixtures · ' +
          plan.cycle_duration +
          ' s' +
          (plan.warnings.length ? ' · ' + plan.warnings.join(' ') : ''),
      );
      render();
      paint();
    } else if (action === 'stop-sim') {
      stopSim();
      note('Screen simulation stopped.');
    } else if (action === 'store') {
      const effect = draft();
      const result = await mutate('effects', effect);
      await boot();
      s.savedId = s.recallId = result.id;
      note('Stored ' + effect.name + ' · ' + s.work + '.');
    } else if (action === 'recall') {
      const fx = s.effects.find((row) => row.id === (s.recallId || s.savedId));
      if (!fx) throw Error('Choose a stored object.');
      const plan = await control('simulate', { effect_id: fx.id });
      stopSim();
      s.recall(fx, 0, s);
      s.savedId = s.recallId = fx.id;
      s.name = fx.name;
      s.work = fx.type === 'static' ? 'look' : 'chase';
      s.recalledSteps = null;
      if (s.work === 'chase') {
        s.fade = fx.fade;
        s.hold = fx.hold;
        s.distribution = fx.distribution;
        s.recalledSteps = fx.steps.map((step) => ({
          ...s.presets.find((p) => p.id === step.preset_id)?.values,
          ...step,
        }));
        for (const [i, f] of targetRows(fx, s).entries()) {
          const v = plan.frames[0].values[i];
          s.looks[f.id] = Object.fromEntries(
            Object.entries(v).filter(([key]) => ['rgb_color', 'brightness_pct', 'power'].includes(key)),
          );
        }
      }
      syncAttributes();
      note('Recalled ' + fx.name + ' into Blind.');
    } else if (action === 'assign') {
      const fx = s.effects.find((row) => row.id === (s.recallId || s.savedId));
      if (!fx) throw Error('Store or select an object to assign.');
      const assigned = await mutate('executors', { name: fx.name, page: 'Studies', effect_id: fx.id });
      await boot();
      s.executorId = assigned.id;
      note(
        'Assigned ' +
          fx.name +
          ' to executor ' +
          s.executors.find((row) => row.id === assigned.id).number +
          '.',
      );
    } else if (action === 'live' || action === 'go') {
      const exec = s.executors.find((row) => row.id === s.executorId);
      if (action === 'go' && !exec) throw Error('Choose an assigned executor.');
      const args = action === 'go' ? { effect_id: exec.effect_id } : { effect: draft() };
      const plan = await control('simulate', args);
      const names = plan.fixture_ids.map((key) => s.fixtures.find((f) => f.id === key)?.name).join(', ');
      if (
        !window.confirm(
          (action === 'go' ? 'Start executor' : 'Start bounded live audition') +
            ' on ' +
            plan.fixture_ids.length +
            ' simulated fixtures?\n' +
            names +
            (plan.warnings.length ? '\n' + plan.warnings.join('\n') : ''),
        )
      )
        return;
      await control(action === 'go' ? 'start' : 'preview', args);
      await boot();
      note(
        action === 'go'
          ? 'Executor running on simulated fixtures.'
          : 'Simulated audition active. Release to restore.',
      );
    } else if (action === 'release' || action === 'stop' || action === 'stop-all') {
      if (action === 'stop-all') {
        stopSim();
        await control('stop_all');
      } else if (action === 'release') {
        for (const run of s.playbacks.filter((r) => r.preview))
          await control('stop', { playback_id: run.id });
      } else {
        const exec = s.executors.find((row) => row.id === s.executorId);
        if (exec) await control('stop', { effect_id: exec.effect_id });
      }
      await boot();
      note('Active simulated runs: ' + s.playbacks.length + '.');
    } else return;
    persist();
    render();
  }
  function set(bind, value, id, event) {
    if (view.change?.(bind, value, s, event, bridge)) {
      render();
      return;
    }
    if (['level', 'fixtureLevel', 'fade', 'hold'].includes(bind)) {
      if (value === '' || !Number.isFinite(Number(value))) throw Error('Enter a number.');
      value = Number(value);
      const limit = ['level', 'fixtureLevel'].includes(bind) ? 100 : 86400;
      if (
        value < 0 ||
        value > limit ||
        ((bind === 'level' || bind === 'fixtureLevel') && !Number.isInteger(value))
      )
        throw Error('Enter a value between 0 and ' + limit + '.');
    }
    if (bind === 'level' || bind === 'colour' || bind === 'fixtureLevel') {
      if (bind === 'colour' && !/^#[0-9a-f]{6}$/i.test(value)) throw Error('Choose an RGB colour.');
      if (bind === 'fixtureLevel') {
        if (!s.fixtures.some((f) => f.id === id)) throw Error('Choose a patched fixture.');
        s.looks[id] = { ...s.looks[id], brightness_pct: value };
      } else
        s.apply(
          bind === 'level'
            ? { brightness_pct: value }
            : {
                rgb_color: value
                  .slice(1)
                  .match(/../g)
                  .map((x) => parseInt(x, 16)),
              },
        );
      s.recalledSteps = null;
      stopSim();
      syncAttributes();
      note('Updated blind values · ' + s.ids().length + ' programmed.');
    } else if (['name', 'fade', 'hold', 'distribution', 'recallId', 'executorId'].includes(bind)) {
      s[bind] = value;
      if (['fade', 'hold', 'distribution'].includes(bind)) stopSim();
    } else return;
    persist();
    if (bind !== 'name') render();
  }
  let pending = Promise.resolve();
  const run = (fn) => {
    pending = pending.then(fn).catch((err) => {
      note(err.message || String(err), true);
      render();
    });
    return pending;
  };
  const bridge = {
    set: (key, value, id) => set(key, value, id),
    dispatch: (act, id) => run(() => dispatch(act, id)),
    refresh: render,
  };
  function leave(destination) {
    return run(async () => {
      for (const run of s.playbacks.filter((row) => row.preview))
        await control('stop', { playback_id: run.id });
      location.assign(destination);
    });
  }
  app.addEventListener('click', (event) => {
    const link = event.target.closest('.reviewbar a');
    if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      leave(link.href);
      return;
    }
    const button = event.target.closest('[data-action]');
    if (button) run(() => dispatch(button.dataset.action, button.dataset.id, event));
  });
  app.addEventListener('change', (event) => {
    const input = event.target;
    if (input.matches('.rig select')) {
      leave(url(concept, Number(input.value)));
      return;
    }
    if (input.dataset.bind) run(() => set(input.dataset.bind, input.value, input.dataset.id, event));
  });
  app.addEventListener('input', (event) => {
    const target = event.target;
    if (target.dataset.bind === 'name') {
      s.name = target.value;
      persist();
    } else if (target.type === 'search' && target.dataset.bind) {
      set(target.dataset.bind, target.value, target.dataset.id, event);
    }
  });
  document.addEventListener(
    'pointerdown',
    () => {
      pointerDown = true;
    },
    true,
  );
  const releasePointer = () => {
    pointerDown = false;
    if (pendingDraw)
      setTimeout(() => {
        if (pendingDraw) render();
      }, 0);
  };
  document.addEventListener('pointerup', releasePointer, true);
  document.addEventListener('pointercancel', releasePointer, true);
  render();
  note('Local simulator · ' + s.selected.length + ' selected · ' + s.ids().length + ' programmed');
  setInterval(() => {
    if (s.playbacks.length && document.visibilityState === 'visible')
      run(async () => {
        await boot();
        if (!root.contains(document.activeElement) || !document.activeElement.matches('input,select'))
          render();
      });
  }, 1000);
}
