import { displayHex, templates } from './model.js';
import { e, btn, field, options } from './views.js';

function timelineSelect(key, label, values, value) {
  return field(label, `<select data-desk="${key}">${options(values, value)}</select>`);
}
function seconds(n) {
  return Number(n.toFixed(2)) + ' s';
}
// Project the compiler's frame boundaries into the first cycle, including fixture phase and stagger.
export function timelineSegments(plan, index) {
  const cycle = plan.cycle_duration;
  if (!cycle) return [];
  const shift = index * plan.stagger - (plan.phase_offsets?.[index] || 0);
  const segments = [];
  for (const frame of plan.frames) {
    const start = frame.at + shift;
    for (const offset of [0, cycle]) {
      const at = start + offset;
      const from = Math.max(0, at),
        to = Math.min(cycle, at + frame.duration);
      if (to > from)
        segments.push({
          from,
          to,
          elapsed: from - at,
          step: frame.step,
          values: frame.values[index] || {},
        });
    }
  }
  return segments.sort((a, b) => a.from - b.from);
}
function timelineLane(plan, index, fixture, sample) {
  const bars = timelineSegments(plan, index)
    .map(({ from, to, elapsed, step, values }) => {
      const level = values.power === 'off' ? 0 : values.brightness_pct;
      const colour = displayHex(values);
      const duration = to - from,
        fade = values.transition ?? 0;
      const height = level == null ? 0.68 : Math.max(0.055, level / 100);
      const label = [
        `Step ${step}`,
        colour,
        level == null ? '' : level + '%',
        fade ? seconds(fade) + ' fade' : 'Step',
        seconds(from) + '–' + seconds(to),
      ]
        .filter(Boolean)
        .join(' · ');
      return `<span class="time-block" title="${e(label)}" aria-label="${e(label)}" style="left:${(100 * from) / plan.cycle_duration}%;width:${(100 * duration) / plan.cycle_duration}%;--lane-colour:${colour || 'var(--desk-select)'};--level:${height * 100}%;--fade:${100 * Math.min(1, Math.max(0, fade - elapsed) / duration)}%"><i></i>${duration / plan.cycle_duration >= 0.16 ? `<small>${e([colour?.toUpperCase(), level == null ? '' : level + '%'].filter(Boolean).join(' '))}</small>` : ''}</span>`;
    })
    .join('');
  return `<div class="time-fixture" data-timeline-fixture="${e(fixture.id)}"><span class="time-name" title="${e(fixture.name)}"><b>${e(String(fixture.number ?? '–').padStart(3, '0'))}</b> ${e(fixture.name)}</span><div class="time-rail">${bars}</div>${sample ? '<span class="time-reading" data-tile><i class="tile-emitter"></i><span data-pct></span></span>' : ''}</div>`;
}
export function effectTimeline(ui) {
  const p = ui.desk;
  const kinds = Object.keys(templates).filter((k) => !['sequence', 'static'].includes(templates[k].type));
  kinds.unshift('Chase from look');
  if (p.motionSource) kinds.unshift('Stored effect');
  const targeted = p.motionIds(ui.data);
  const active = ui.simOrigin === 'desk' && ui.plan;
  const plan = active || ui.timelinePlan;
  const fixtures = new Map(ui.data.fixtures.map((f) => [f.id, f]));
  const scopes = {
    selection: 'Selected · ' + p.selected.length,
    programmed: 'Programmed · ' + p.ids().length,
  };
  if (p.motionSource) scopes.saved = p.motionSource.id ? 'Stored targets' : 'Effect targets';
  const ready = targeted.length && p.motionDuration(ui.data) != null;
  const timingField = (key, label, value) =>
    field(
      label,
      `<input type="number" min="0" max="86400" step="any" data-desk="${key}" value="${e(value)}">`,
    );
  const cycles = plan?.cycle_duration || 0;
  const warnings = plan?.warnings || [];
  const conversion = warnings.every((w) =>
    w.endsWith('Home Assistant converts RGB to its advertised colour mode'),
  );
  const warningLabel = warnings.some((w) => w.includes('exceeds command limits'))
    ? 'Timing exceeds command limits'
    : conversion
      ? 'Home Assistant colour conversion'
      : 'Timing and compatibility';
  const clock = active ? '<span data-sim-state role="timer">Running</span>' : '';
  return `<section class="desk-motion effect-timeline" data-desk-timeline aria-label="Effect Timeline"><div class="timeline-heading"><h3 tabindex="-1">Effect Timeline</h3><span>${active ? (ui.previewDefinition.type === 'static' ? 'Look simulation' : 'Chase simulation') : 'Step effect'} · <span data-cycle-readout>${e(plan ? seconds(cycles) + ' cycle' : p.motionCaption(ui.data))}</span></span>${clock}</div>
  <div class="timeline-body"><div class="timing-sheet" data-desk-scroll="timeline">
  ${plan ? `<div class="time-ruler"><span>Fixture</span><div>${[0, 0.25, 0.5, 0.75, 1].map((pos) => `<span>${seconds(pos * cycles)}</span>`).join('')}</div>${active ? '<span>Screen</span>' : ''}</div>${plan.fixture_ids.map((id, i) => timelineLane(plan, i, fixtures.get(id) || { id, name: 'Missing fixture' }, !!active)).join('')}` : `<p class="timeline-empty">${e(ui.timelineError || (ready ? 'Preparing fixture timing…' : targeted.length ? p.motionCaption(ui.data) : 'Select fixtures to see their timing lanes.'))}</p>`}</div>
  <div class="timing-controls">${timelineSelect('motionTemplate', 'Pattern', Object.fromEntries(kinds.map((k) => [k, k === 'Stored effect' ? p.motionSource.name : k])), p.motionTemplate)}${timelineSelect('motionScope', 'Targets', scopes, p.motionScope)}
  ${timingField('motionFade', 'Fade (s)', p.motionFade)}${timingField('motionHold', 'Hold (s)', p.motionHold)}${timelineSelect('motionDistribution', 'Distribution', { repeat: 'Repeating', spread: 'Spread', sync: 'Synchronised' }, p.motionDistribution)}
  <div class="timing-actions">${btn('Simulate chase', 'desk-simulate-motion', '', 'write-key', ready ? '' : 'disabled')}${btn('Edit steps', 'desk-guided', '', '', ready ? '' : 'disabled')}</div>
  ${active ? `<div class="simulation-transport">${ui.simPlaying ? btn('Pause', 'pause-sim') : !ui.simCompleted ? btn('Resume', 'simulate') : ''}${btn('Restart', 'restart-sim')}${btn('Stop simulation', 'stop-sim')}</div>` : ''}</div></div>
  ${warnings.length ? `<details class="timeline-warnings" data-disclosure="timeline-warnings" ${ui.timelineWarningsOpen ? 'open' : ''}><summary>${warningLabel} · ${warnings.length} ${warnings.length === 1 ? 'advisory' : 'advisories'}</summary><ul>${warnings.map((w) => `<li>${e(w)}</li>`).join('')}</ul></details>` : ''}</section>`;
}
// Refresh compiled readouts without replacing the input receiving a pointer or keyboard focus.
export function refreshTimeline(ui) {
  const current = ui.shadowRoot.querySelector('[data-desk-timeline]');
  if (!current) return;
  const next = document.createElement('template');
  next.innerHTML = effectTimeline(ui);
  for (const selector of [
    '.timeline-heading',
    '.timing-sheet',
    '.timeline-warnings',
    '.simulation-transport',
  ]) {
    const old = current.querySelector(selector),
      replacement = next.content.querySelector(selector);
    if (old && replacement) {
      if (selector === '.timing-sheet') {
        const y = old.scrollTop;
        old.replaceChildren(...replacement.childNodes);
        old.scrollTop = y;
      } else old.replaceWith(replacement);
    } else if (old) old.remove();
    else if (replacement)
      (selector === '.simulation-transport' ? current.querySelector('.timing-controls') : current).append(
        replacement,
      );
  }
  for (const action of ['desk-guided', 'desk-simulate-motion']) {
    const selector = '[data-act="' + action + '"]';
    current.querySelector(selector).disabled = next.content.querySelector(selector).disabled;
  }
}
// All lanes come from the same read-only compiler used for explicit screen simulation.
export function prepareTimeline(ui) {
  const p = ui.desk;
  let effect;
  try {
    effect = p.motionEffect(ui.data);
  } catch {
    effect = null;
  }
  const capabilities =
    effect &&
    ui.data.fixtures.map((f) => [
      f.id,
      f.available,
      f.supported_color_modes,
      f.transition,
      f.min_color_temp_kelvin,
      f.max_color_temp_kelvin,
      f.members,
    ]);
  const key = JSON.stringify([ui.data.revision, effect, capabilities, ui.generation]);
  if (key === ui.timelineKey) return;
  clearTimeout(ui.timelineTimer);
  ui.timelineKey = key;
  ui.timelinePlan = null;
  ui.timelineError = '';
  if (!effect) return;
  ui.timelineTimer = setTimeout(async () => {
    try {
      const plan = await ui.api('control', { action: 'simulate', effect });
      if (ui.timelineKey !== key) return;
      ui.timelinePlan = plan;
    } catch (err) {
      if (ui.timelineKey !== key) return;
      ui.timelineError = err.message || 'Fixture timing is unavailable.';
    }
    if (ui.isConnected && ui.view === 'Programmer' && !ui.draft && ui.simOrigin !== 'desk')
      refreshTimeline(ui);
  }, 150);
}
