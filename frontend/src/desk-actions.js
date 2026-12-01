import { draftEffect, colourKey, targetRows } from './model.js';
import { deskKelvinRange } from './programmer.js';
function editable(row) {
  const value = structuredClone(row);
  for (const k of ['entity_id', 'schema_version', 'created_at', 'updated_at']) delete value[k];
  return value;
}
function locate(rows, id, what) {
  const row = rows.find((r) => r.id === id);
  if (!row) throw Error('Choose an existing ' + what + '.');
  return row;
}
function rangeValue(value, name, min, max, integer = false) {
  if (
    value === '' ||
    !Number.isFinite(Number(value)) ||
    (integer && !Number.isInteger(Number(value))) ||
    value < min ||
    value > max
  )
    throw Error(name + ' must be between ' + min + ' and ' + max + '.');
  return Number(value);
}
export function deskInputEvent(ui, el, commit) {
  const key = el.dataset.desk;
  if (!key) return false;
  const v = el.value;
  if (key === 'fixtureFilter' || key === 'groupFilter' || key === 'presetFilter') {
    ui.desk[key] = v;
    ui.render();
    return true;
  }
  if (key === 'attrPct' || key === 'attrFader') {
    ui.desk.attrPct = v;
    const otherKey = key === 'attrPct' ? 'attrFader' : 'attrPct';
    ui.shadowRoot.querySelector('[data-desk="' + otherKey + '"]').value = v;
    return true;
  }
  if (key === 'motionTemplate') {
    if (commit) {
      ui.desk.setMotionTemplate(v);
      ui.render();
    }
    return true;
  }
  if (key === 'placeId' || key === 'execPage' || key === 'placeX' || key === 'placeY') ui[key] = v;
  else if (key.startsWith('exec')) {
    const prop = { execName: 'name', execNum: 'number', execOccasion: 'page', execEffect: 'effect_id' }[
      key
    ];
    if (key === 'execNum' && !v) delete ui.execDraft[prop];
    else ui.execDraft[prop] = key === 'execNum' ? Number(v) : v;
    ui.auxDirty = true;
  } else if (key === 'layoutName' || key === 'layoutNum') {
    if (key === 'layoutNum' && !v) delete ui.layoutDraft.number;
    else ui.layoutDraft[key === 'layoutName' ? 'name' : 'number'] = key === 'layoutName' ? v : Number(v);
    ui.auxDirty = true;
  } else {
    ui.desk[key] = v;
    if (key === 'attrRGB') {
      const readout = ui.shadowRoot.querySelector('[data-colour-readout]');
      if (readout) readout.textContent = v.toUpperCase();
    }
    if (key === 'motionFade' || key === 'motionHold') {
      ui.shadowRoot.querySelector('[data-cycle-readout]').textContent = ui.desk.motionCaption();
      ui.shadowRoot.querySelector('[data-act="desk-guided"]').disabled =
        ui.desk.motionDuration() == null || !ui.data.fixtures.length;
    }
    if (commit && key === 'recallId') ui.desk.recallCue = 0;
    if (commit && ['recordDest', 'recallId', 'recordType'].includes(key))
      ui.desk.destRevision = ui.data.revision;
  }
  if (commit && el.tagName === 'SELECT') ui.render();
  return true;
}
async function store(ui, update) {
  const p = ui.desk,
    d = ui.data;
  let kind = 'effects',
    value,
    revision = d.revision;
  if (update) {
    if (!p.source) throw Error('Recall a stored look or cue first.');
    const saved = locate(d.effects, p.source.id, 'source');
    value = editable(saved);
    revision = p.source.revision;
    if (
      !window.confirm(
        'Update ' +
          saved.name +
          (saved.type === 'sequence' ? ' · cue ' + (p.source.index + 1) : '') +
          ' with this fixed per-fixture look?',
      )
    )
      return;
    const old = value.steps[p.source.index];
    if (!old) throw Error('The stored cue changed. Recall it again.');
    const meta = Object.fromEntries(
      ['name', 'number', 'fade', 'hold'].filter((k) => old[k] != null).map((k) => [k, old[k]]),
    );
    value.steps[p.source.index] = { ...meta, fixture_values: p.values() };
    if (saved.type === 'static') {
      value.fixture_ids = p.ids();
      delete value.group_id;
    } else {
      const targets = targetRows(saved, d).map((f) => f.id);
      if (p.ids().some((id) => !targets.includes(id)) && value.group_id)
        throw Error('Add the fixtures to the linked sequence group before updating the cue.');
      if (!value.group_id) value.fixture_ids = [...new Set([...targets, ...p.ids()])];
    }
  } else {
    const type = p.recordType,
      name = p.recordName.trim();
    if (type !== 'existing_preset' && !name) throw Error('Enter an object or cue name.');
    if (type === 'static') value = p.asEffect(name);
    if (type === 'group') {
      if (!p.selected.length) throw Error('Select fixtures for this group.');
      kind = 'groups';
      value = { name, fixture_ids: [...p.selected] };
    }
    if (type === 'preset' || type === 'existing_preset') {
      kind = 'presets';
      value = { name, values: p.asPreset() };
      if (type === 'existing_preset') {
        const dst = locate(d.presets, p.recordDest, 'destination preset');
        if (!window.confirm('Replace programmed attributes in preset ' + dst.name + '?')) return;
        value = { ...editable(dst), values: value.values };
        revision = p.destRevision ?? revision;
      }
    }
    if (type === 'sequence') {
      value = { ...p.asEffect(name), type: 'sequence', progression: 'manual', repeat: 1 };
      value.steps[0].name = p.firstCue || 'Cue 1';
      value.steps[0].number = 1;
    }
    if (type === 'cue') {
      const seq = locate(
        d.effects.filter((o) => o.type === 'sequence'),
        p.recordDest,
        'sequence',
      );
      value = editable(seq);
      revision = p.destRevision ?? revision;
      const targets = targetRows(seq, d).map((f) => f.id);
      if (value.group_id && p.ids().some((id) => !targets.includes(id)))
        throw Error('This cue includes fixtures outside the linked target group.');
      if (!value.group_id) value.fixture_ids = [...new Set([...targets, ...p.ids()])];
      value.steps.push({
        name,
        number: Math.max(0, ...value.steps.map((s, i) => s.number ?? i + 1)) + 1,
        fixture_values: p.values(),
      });
    }
  }
  if (!value) throw Error('Select a recording destination.');
  const saved = await ui.mutate(kind, 'save', value, revision);
  if (kind === 'effects') {
    p.source = {
      id: saved.id,
      index: update ? p.source.index : p.recordType === 'cue' ? value.steps.length - 1 : 0,
      revision: saved.revision,
    };
    p.recallId = saved.id;
    p.recallCue = p.source.index;
  }
  p.destRevision = saved.revision;
  p.changed = false;
  ui.notice = 'Stored ' + value.name + '.';
  ui.render();
}
function position(ui, x, y) {
  if (!ui.placeId) throw Error('Select the fixture to position.');
  const pos = [rangeValue(x, 'Column', 0, 31, true), rangeValue(y, 'Row', 0, 31, true)];
  const previous = ui.layoutDraft.positions[ui.placeId];
  for (const [id, p] of Object.entries(ui.layoutDraft.positions)) {
    if (id !== ui.placeId && p[0] === pos[0] && p[1] === pos[1]) {
      if (!previous) throw Error('Choose an empty cell for this fixture.');
      ui.layoutDraft.positions[id] = previous;
      break;
    }
  }
  ui.layoutDraft.positions[ui.placeId] = pos;
  ui.placeX = pos[0] + 1;
  ui.placeY = pos[1] + 1;
  ui.auxDirty = true;
}
export async function deskAction(ui, action, id) {
  const p = ui.desk,
    d = ui.data;
  if (action === 'jump') {
    const bank = ui.shadowRoot.querySelector('.' + CSS.escape(id));
    bank?.querySelector('h3')?.focus({ preventScroll: true });
    bank?.scrollIntoView({ block: 'start' });
    return;
  }
  if (action === 'fixture') p.toggle(id);
  else if (action === 'group') {
    const g = locate(d.groups, id, 'group');
    p.select(g.fixture_ids, g.id);
  } else if (action === 'preset') p.apply(locate(d.presets, id, 'preset').values);
  else if (['all', 'odd', 'even', 'invert', 'previous', 'next', 'area', 'patch'].includes(action))
    p.selectTool(action, d.fixtures);
  else if (action === 'reverse') {
    p.selected.reverse();
    p.order.reverse();
    p.group = null;
  } else if (action === 'clear-selection') p.selected = [];
  else if (action === 'clear-values') p.clearValues();
  else if (action === 'clear') {
    if (
      p.changed &&
      !window.confirm('Clear all temporary programmer values? Stored programming stays available.')
    )
      return;
    if (ui.deskLive) await ui.control('stop', { playback_id: ui.deskLive });
    ui.deskLive = null;
    p.clear();
  } else if (action === 'intensity')
    p.apply({ brightness_pct: rangeValue(p.attrPct, 'Intensity', 0, 100) });
  else if (action === 'power') p.apply({ power: p.attrPower || 'on' });
  else if (action === 'colour') {
    const mode = p.attrMode;
    if (mode === 'color_temp_kelvin') {
      const targets = new Set(p.selected);
      const [min, max] = deskKelvinRange(d.fixtures.filter((f) => targets.has(f.id)));
      if (min > max) throw Error('No shared Kelvin range. Select a smaller group.');
      p.apply({ [mode]: rangeValue(p.attrKelvin, 'Kelvin', min, max, true) });
    } else {
      if (!['rgb_color', 'rgbw_color', 'rgbww_color'].includes(mode) || !/^#[a-f\d]{6}$/i.test(p.attrRGB))
        throw Error('Choose an RGB colour.');
      const rgb = p.attrRGB
        .slice(1)
        .match(/../g)
        .map((n) => parseInt(n, 16));
      if (mode !== 'rgb_color') rgb.push(rangeValue(p.attrCold, 'White', 0, 255, true));
      if (mode === 'rgbww_color') rgb.push(rangeValue(p.attrWarm, 'Warm white', 0, 255, true));
      p.apply({ [mode]: rgb });
    }
  } else if (action === 'store' || action === 'update') return store(ui, action === 'update');
  else if (action === 'recall') {
    const row = locate(d.effects, p.recallId, 'stored look or sequence');
    if (p.changed && !window.confirm('Replace the temporary programmer with the stored values?')) return;
    if (['static', 'sequence'].includes(row.type))
      p.recall(row, row.type === 'static' ? 0 : Number(p.recallCue) || 0, d);
    else {
      ui.begin('effects', row);
      ui.view = 'Programmer';
    }
  } else if (action === 'include') {
    ui.view = 'Programmer';
    p.recallId = id;
    p.recallCue = 0;
    ui.notice = 'Choose the cue to recall.';
  } else if (action === 'simulate-look') {
    const effect = p.asEffect(p.recordName || 'Programmer look');
    ui.begin('effects', effect);
    ui.view = 'Programmer';
    ui.render();
    await ui.simulate(effect);
    return;
  } else if (action === 'guided' || action === 'sequence-new') {
    const effect =
      action === 'sequence-new'
        ? { ...draftEffect('Bedtime fade'), name: 'New sequence', progression: 'manual' }
        : draftEffect(p.motionTemplate);
    if (action === 'guided') {
      if (!d.fixtures.length) throw Error('Patch fixtures before building an effect.');
      if (p.motionDuration() == null) throw Error(p.motionCaption());
      effect.fade = rangeValue(p.motionFade, 'Fade', 0, 86400);
      effect.hold = rangeValue(p.motionHold, 'Hold', 0, 86400);
      effect.distribution = p.motionDistribution;
      const g = d.groups.find((g) => g.id === p.group);
      if (g && JSON.stringify(g.fixture_ids) === JSON.stringify(p.selected)) {
        delete effect.fixture_ids;
        effect.group_id = g.id;
      } else effect.fixture_ids = [...p.selected];
    }
    ui.begin('effects', effect);
    if (action === 'guided') ui.view = 'Programmer';
    ui.dirty = true;
    ui.render();
    return;
  } else if (action === 'live' || action === 'reapply') {
    const effect = p.asEffect(),
      epoch = ui.stopEpoch,
      gen = ui.generation;
    const plan = await ui.api('control', { action: 'simulate', effect });
    const mode = ui.hasAttribute('demo') ? 'simulated' : 'real';
    const targets = new Set(plan.fixture_ids);
    const available = d.fixtures.filter((f) => targets.has(f.id) && f.available).length;
    const coverage = available === targets.size ? '' : ' (' + available + ' currently available)';
    if (
      epoch !== ui.stopEpoch ||
      !window.confirm(
        [
          'Audition ' +
            plan.fixture_ids.length +
            ' ' +
            mode +
            ' fixtures' +
            coverage +
            '? The snapshot expires after ' +
            d.settings.preview_timeout +
            ' seconds.',
          ...plan.warnings,
        ].join('\n'),
      )
    )
      return;
    if (action === 'reapply') {
      if (!ui.deskLive) throw Error('The preview lease has ended. Start a new preview.');
      await ui.control('stop', { playback_id: ui.deskLive });
      ui.deskLive = null;
      if (epoch !== ui.stopEpoch || gen !== ui.generation || !ui.isConnected) return;
    }
    const result = await ui.control('preview', { effect });
    if (gen !== ui.generation || !ui.isConnected || epoch !== ui.stopEpoch) {
      await ui.api('control', { action: 'stop', playback_id: result.playback_id });
      return;
    }
    ui.deskLive = result.playback_id;
  } else if (action === 'release') {
    ui.stopEpoch = (ui.stopEpoch || 0) + 1;
    if (ui.deskLive) await ui.control('stop', { playback_id: ui.deskLive });
    ui.deskLive = null;
  } else if (action === 'lib-tab') {
    ui.libraryTab = id;
    ui.search = '';
  } else if (action === 'layout-new' || action === 'layout-edit') {
    const width = Math.max(3, Math.ceil(Math.sqrt(d.fixtures.length)));
    ui.layoutDraft =
      action === 'layout-edit'
        ? editable(locate(d.layouts, id, 'layout'))
        : {
            name: '',
            positions: Object.fromEntries(
              d.fixtures.map((f, i) => [f.id, [i % width, Math.floor(i / width)]]),
            ),
          };
    ui.auxRevision = d.revision;
    ui.auxDirty = action === 'layout-new';
    ui.placeId = '';
  } else if (action === 'layout-use') {
    p.layoutId = id;
    ui.view = 'Programmer';
  } else if (action === 'place-select') {
    ui.placeId = id;
    [ui.placeX, ui.placeY] = ui.layoutDraft.positions[id].map((v) => v + 1);
  } else if (action === 'place-at') {
    position(ui, ...id.split(',').map(Number));
  } else if (action === 'place') {
    position(ui, Number(ui.placeX ?? 1) - 1, Number(ui.placeY ?? 1) - 1);
  } else if (action === 'place-remove') {
    if (ui.placeId) {
      delete ui.layoutDraft.positions[ui.placeId];
      ui.auxDirty = true;
    }
  } else if (action === 'layout-save' || action === 'exec-save') {
    const isLayout = action === 'layout-save',
      value = isLayout ? ui.layoutDraft : ui.execDraft;
    if (!value.name?.trim()) throw Error('Enter a name.');
    if (isLayout && !Object.keys(value.positions).length) throw Error('Position a fixture first.');
    if (!isLayout && (!value.page?.trim() || !value.effect_id))
      throw Error('Choose an effect and name the playback page.');
    await ui.mutate(isLayout ? 'layouts' : 'executors', 'save', value, ui.auxRevision);
    if (!isLayout) ui.execPage = value.page;
    ui.execDraft = null;
    ui.layoutDraft = null;
    ui.auxDirty = false;
  } else if (action === 'layout-delete' || action === 'exec-delete') {
    const isLayout = action === 'layout-delete',
      row = isLayout ? ui.layoutDraft : ui.execDraft;
    if (!window.confirm('Delete ' + row.name + '?')) return;
    await ui.mutate(isLayout ? 'layouts' : 'executors', 'delete', { id: row.id }, ui.auxRevision);
    ui.execDraft = null;
    ui.layoutDraft = null;
    ui.auxDirty = false;
  } else if (action === 'layout-close' || action === 'exec-close') {
    if (ui.auxDirty && !window.confirm('Discard unsaved assignment or layout changes?')) return;
    ui.execDraft = null;
    ui.layoutDraft = null;
    ui.auxDirty = false;
  } else if (action === 'exec-new' || action === 'exec-edit') {
    ui.execDraft =
      action === 'exec-edit'
        ? editable(locate(d.executors, id, 'executor'))
        : { name: '', effect_id: id || '', page: ui.execPage || 'Christmas' };
    ui.auxRevision = d.revision;
    ui.auxDirty = action === 'exec-new';
  } else if (action === 'go') {
    const epoch = ui.stopEpoch,
      gen = ui.generation;
    const run = d.playbacks.find((r) => r.id === id);
    if (!run) {
      const plan = await ui.api('control', { action: 'simulate', effect_id: id });
      if (
        !window.confirm(
          [
            'Start cue 1 on ' +
              plan.fixture_ids.length +
              (ui.hasAttribute('demo') ? ' simulated' : ' real') +
              ' fixtures?',
            ...plan.warnings,
          ].join('\n'),
        )
      )
        return;
    }
    if (gen === ui.generation && epoch === ui.stopEpoch && ui.isConnected)
      await ui.control('go', { effect_id: id });
  } else if (action === 'restore') {
    const targets = ui.targetNames(d.playbacks);
    if (
      !window.confirm(
        'Stop active GrandHA output and restore eligible fixtures to their captured states?\n\n' +
          (targets ? 'Last reported targets: ' + targets : 'No active fixtures were reported.'),
      )
    )
      return;
    ui.stopEpoch = (ui.stopEpoch || 0) + 1;
    await ui.control('restore_normal');
    ui.deskLive = null;
    ui.liveId = null;
  }
  if (
    [
      'fixture',
      'group',
      'preset',
      'all',
      'odd',
      'even',
      'invert',
      'previous',
      'next',
      'area',
      'patch',
      'recall',
      'layout-use',
    ].includes(action)
  )
    p.readSelection();
  ui.render();
}
