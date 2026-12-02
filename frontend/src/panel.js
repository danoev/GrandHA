import {
  views,
  draftEffect,
  templates,
  numberValue,
  validatedDraft,
  fixtureSample,
  targetRows,
  colourKey,
  colours,
  channels,
  shiftItem,
  displayHex,
} from './model.js';
import { e, btn, overview, patch, library, effectsView, playbacks, settings } from './views.js';
import { editView } from './editor.js';

import {
  Programmer,
  deskView,
  layoutView,
  sequenceView,
  executorView,
  objectLibrary,
} from './programmer.js';
import { deskInputEvent, deskAction } from './desk-actions.js';
import { attributeAction, attributeInput, mountAttributeControls } from './attribute-controls.js';
import { paintFixtureWorkspace } from './fixture-workspace.js';
import { prepareTimeline } from './effect-timeline.js';
import { community, communityAction } from './community.js';
class GrandHAPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.view = 'Overview';
    this.desk = new Programmer();
    this.helpDrafts = {};
    this.libraryTab = 'Effects';
    this.resetFilters();
    this.sort = 'name';
    this.stepIndex = 0;
    this.inspectorOpen = true;
    this.selectionOpen = true;
    this.onNavigate = (event) => {
      if (
        (this.dirty || this.desk.changed || this.auxDirty) &&
        event.cancelable &&
        event.destination?.sameDocument &&
        new URL(event.destination.url).pathname !== location.pathname &&
        !window.confirm('Discard your unsaved changes?')
      )
        event.preventDefault();
    };
    this.beforeUnload = (event) => {
      if (this.dirty || this.settingsDraft || this.desk.changed || this.auxDirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    this.reconnect = () => this.reload().catch((err) => this.fail(err));
    this.disconnect = () => {
      this.error = 'Disconnected from Home Assistant. Reconnecting…';
      this.offline = true;
      this.render();
    };
    this.shadowRoot.addEventListener('click', (event) => {
      const b = event.target.closest('[data-act]');
      if (b && !b.disabled) this.run(b.dataset.act, b.dataset.id);
    });
    this.shadowRoot.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.mobileNav) {
        this.mobileNav = false;
        this.render();
        this.shadowRoot.querySelector('[data-act="menu"]').focus();
      }
    });
    this.shadowRoot.addEventListener('input', (ev) => {
      try {
        this.input(ev.target, false);
      } catch (err) {
        this.fail(err);
      }
    });
    this.shadowRoot.addEventListener('change', (ev) => {
      try {
        this.input(ev.target, true);
      } catch (err) {
        this.fail(err);
      }
    });
    this.shadowRoot.addEventListener(
      'toggle',
      (ev) => {
        if (ev.target.dataset.disclosure === 'environment') this.envOpen = ev.target.open;
        if (ev.target.dataset.disclosure === 'inspector') this.inspectorOpen = ev.target.open;
        if (ev.target.dataset.disclosure === 'selection') this.selectionOpen = ev.target.open;
        if (ev.target.dataset.disclosure === 'timeline-warnings')
          this.timelineWarningsOpen = ev.target.open;
        if (ev.target.dataset.disclosure === 'effect-meta') this.effectMetaOpen = ev.target.open;
      },
      true,
    );
    this.shadowRoot.addEventListener('dragstart', (ev) => {
      const tile = ev.target.closest('[data-place]');
      if (tile) {
        this.placeId = tile.dataset.place;
        ev.dataTransfer.setData('text/plain', tile.dataset.place);
      }
    });
    this.shadowRoot.addEventListener('dragover', (ev) => {
      if (this.layoutDraft && ev.target.closest('[data-cell]')) ev.preventDefault();
    });
    this.shadowRoot.addEventListener('drop', (ev) => {
      const cell = ev.target.closest('[data-cell]');
      if (this.layoutDraft && cell && ev.dataTransfer.getData('text/plain') === this.placeId) {
        ev.preventDefault();
        this.run('desk-place-at', cell.dataset.cell);
      }
    });
    this.shadowRoot.addEventListener('dragstart', (ev) => {
      const li = ev.target.closest('[data-order]');
      if (li) {
        ev.dataTransfer.setData('text/plain', li.dataset.order);
        this.dragIndex = Number(li.dataset.order);
      }
    });
    this.shadowRoot.addEventListener('dragover', (ev) => {
      if (this.dragIndex != null && ev.target.closest('[data-order]')) ev.preventDefault();
    });
    this.shadowRoot.addEventListener('drop', (ev) => {
      const li = ev.target.closest('[data-order]');
      if (li && this.dragIndex != null) {
        ev.preventDefault();
        shiftItem(this.draft.fixture_ids, this.dragIndex, Number(li.dataset.order) - this.dragIndex);
        this.mark();
        this.render();
      }
      this.dragIndex = null;
    });
    this.shadowRoot.addEventListener('dragend', () => {
      this.dragIndex = null;
    });
  }
  resetFilters() {
    this.search = '';
    this.area = '';
    this.cap = '';
    this.platform = '';
    this.selectionArea = '';
    this.selectionCap = '';
    this.selectionSearch = '';
  }
  set hass(hass) {
    const changed = this._hass?.connection !== hass.connection;
    this._hass = hass;
    if (typeof hass.themes?.darkMode === 'boolean')
      this.style.colorScheme = hass.themes.darkMode ? 'dark' : 'light';
    if (changed && this.isConnected) this.connect();
  }
  connectedCallback() {
    this.inspectorOpen = window.innerWidth > 1000;
    window.addEventListener('beforeunload', this.beforeUnload);
    window.navigation?.addEventListener('navigate', this.onNavigate);
    this.render();
    if (this._hass) this.connect();
  }
  disconnectedCallback() {
    this.generation = (this.generation || 0) + 1;
    window.removeEventListener('beforeunload', this.beforeUnload);
    window.navigation?.removeEventListener('navigate', this.onNavigate);
    this.detach();
    this.haltSim();
    if (this.deskLive) {
      this.api('control', { action: 'stop', playback_id: this.deskLive }).catch(() => {});
      this.deskLive = null;
    }
    if (this.liveId) {
      this.api('control', { action: 'stop', playback_id: this.liveId }).catch(() => {});
      this.liveId = null;
    }
  }
  detach() {
    this.unsub?.().catch?.(() => {});
    this.unsub = null;
    this.boundConnection?.removeEventListener?.('ready', this.reconnect);
    this.boundConnection?.removeEventListener?.('disconnected', this.disconnect);
    this.boundConnection = null;
    clearTimeout(this.invalidateTimer);
    clearInterval(this.playTimer);
    this.playTimer = null;
  }
  async connect() {
    this.detach();
    const gen = (this.generation = (this.generation || 0) + 1);
    const c = (this.boundConnection = this._hass.connection);
    c?.addEventListener?.('ready', this.reconnect);
    c?.addEventListener?.('disconnected', this.disconnect);
    try {
      const un = await c.subscribeMessage(
        (event) => {
          if (gen !== this.generation) return;
          if (event.kind === 'unloaded') {
            this.error = 'GrandHA has been unloaded. Reload the integration, then reconnect.';
            this.offline = true;
            this.render();
            return;
          }
          clearTimeout(this.invalidateTimer);
          this.invalidateTimer = setTimeout(() => this.reload().catch((err) => this.fail(err)), 160);
        },
        { type: 'lighting_studio/subscribe' },
      );
      if (gen !== this.generation) {
        await un();
        return;
      }
      this.unsub = un;
      await this.reload();
    } catch (err) {
      if (gen === this.generation) {
        this.offline = true;
        this.fail(err);
      }
    }
  }
  async api(command, data = {}) {
    if (!this._hass) throw Error('Home Assistant connection is unavailable.');
    return await this._hass.callWS({ type: 'lighting_studio/' + command, ...data });
  }
  async reload(force = false) {
    const serial = (this.fetchSerial = (this.fetchSerial || 0) + 1);
    const gen = this.generation;
    let data;
    try {
      data = await this.api('bootstrap');
    } catch (err) {
      if (serial !== this.fetchSerial || gen !== this.generation || !this.isConnected) return;
      this.offline = true;
      throw err;
    }
    if (serial !== this.fetchSerial || gen !== this.generation || !this.isConnected) return;
    if (data.api_version !== 1)
      throw Error('This panel needs API version 1. Reload Home Assistant and refresh the browser.');
    const wasOffline = this.offline;
    this.offline = false;
    if (wasOffline) {
      this.error = '';
      this.timelineKey = null;
    }
    this.data = data;
    const expired = this.liveId && !data.playbacks.some((p) => p.id === this.liveId);
    if (expired) this.liveId = null;
    if (this.deskLive && !data.playbacks.some((p) => p.id === this.deskLive)) this.deskLive = null;
    if (this.view === 'Playbacks' && data.playbacks.length && !this.playTimer)
      this.playTimer = setInterval(() => this.reload().catch((err) => this.fail(err)), 2000);
    if (this.view !== 'Playbacks' || !data.playbacks.length) {
      clearInterval(this.playTimer);
      this.playTimer = null;
    }
    const reviewingHelp = this.view === 'Settings' && this.settingsTab === 'community';
    const adjusting = this.shadowRoot.querySelector('input[type="range"]:active');
    if (
      (!this.draft && !this.settingsDraft && !reviewingHelp && !adjusting) ||
      force ||
      wasOffline ||
      expired
    )
      this.render();
    else this.updateStatus();
  }
  fail(err) {
    this.error = err?.message || String(err);
    this.conflict = err?.code === 'revision_conflict' || this.error.includes('library changed');
    this.render();
  }
  updateStatus() {
    const badge = this.shadowRoot.querySelector('[data-active]');
    if (badge) badge.textContent = this.data.playbacks.length + ' active';
    const foot = this.shadowRoot.querySelector('[data-foot-active]');
    if (foot) foot.textContent = this.data.playbacks.length + ' playbacks';
    const live = this.shadowRoot.querySelector('[data-live-banner]');
    if (live) {
      live.hidden = !this.data.playbacks.some((p) => p.preview);
      live.querySelector('[data-preview-targets]').textContent = this.targetNames(
        this.data.playbacks.filter((run) => run.preview),
      );
    }
  }
  targetNames(runs) {
    const ids = new Set(runs.flatMap((run) => run.fixture_ids));
    const names = new Map((this.data?.fixtures || []).map((fixture) => [fixture.id, fixture.name]));
    return [...ids].map((id) => names.get(id) || id).join(', ');
  }
  render() {
    const demo = this.hasAttribute('demo');
    const programmer = this.view === 'Programmer';
    const icons = ['◫', '▦', '≋', '⊞', '☷', '▷', '◈', '⚙'];
    const d = this.data;
    const key = this.view + ' / ' + (this.kind || '') + ' / ' + (this.draft?.id || '');
    const sameView = key === this.displayKey;
    this.displayKey = key;
    const focus = this.shadowRoot.activeElement;
    const identity = focus?.getAttributeNames().filter((a) => a.startsWith('data-')) || [];
    const selector = identity.length
      ? focus.tagName +
        identity.map((a) => '[' + a + '="' + CSS.escape(focus.getAttribute(a)) + '"]').join('')
      : null;
    const caret = focus?.selectionStart;
    const scroll = this.shadowRoot.querySelector('main')?.scrollTop || 0;
    const deskScroll = new Map(
      [...this.shadowRoot.querySelectorAll('[data-desk-scroll]')].map((el) => [
        el.dataset.deskScroll,
        [el.scrollLeft, el.scrollTop],
      ]),
    );
    if (d && programmer && !this.draft) prepareTimeline(this);
    let page = '';
    if (!d)
      page = `<div class="loading">${this.error ? 'Connection unavailable' : 'Connecting to GrandHA…'}</div>`;
    else if (this.draft) page = editView(this);
    else {
      const pages = {
        Overview: overview,
        Patch: patch,
        Programmer: deskView,
        Layouts: layoutView,
        Sequences: sequenceView,
        Library: objectLibrary,
        Playbacks: executorView,
        Settings: () =>
          '<div class="tabs">' +
          btn(
            'Engine & diagnostics',
            'help-section',
            'engine',
            this.settingsTab === 'community' ? '' : 'picked',
          ) +
          btn(
            'Help & Community',
            'help-section',
            'community',
            this.settingsTab === 'community' ? 'picked' : '',
          ) +
          '</div>' +
          (this.settingsTab === 'community' ? community(this, officialRepository) : settings(this)),
      };
      page = `<article class="page">${pages[this.view](this)}</article>`;
    }
    const nav = `<nav id="workspaces" aria-label="Workspace" class="${this.mobileNav ? 'show' : ''}"><div class="nav-head">Workspace</div>${!demo ? '<button class="mobile-home" data-act="ha-menu">Home Assistant menu</button>' : ''}${views.map((v, i) => `<button data-act="nav" data-id="${v}" ${this.view === v ? 'aria-current="page"' : ''}>${programmer ? '' : `<span aria-hidden="true">${icons[i]}</span>`}${v}</button>`).join('')}</nav>`;
    this.shadowRoot.innerHTML = `<style>${panelStyles}</style><div class="shell${programmer ? ' programmer-workspace' : ''}">
    <header class="mast"><button class="mobile-menu" aria-label="Toggle navigation" aria-controls="workspaces" data-act="menu" aria-expanded="${!!this.mobileNav}">☰</button>
    ${!demo ? '<button data-act="ha-menu" class="ha-menu" aria-label="Open Home Assistant menu">☰</button>' : ''}
    <div class="brand"><i aria-hidden="true"><b></b><b></b><b></b><b></b></i>GrandHA${demo ? '<small class="demo-short">Demo</small>' : ''}</div><span class="environment">${demo ? 'Demo simulation' : 'Lighting studio'}</span>
    ${programmer ? nav : ''}<div class="mast-actions"><span class="health" data-connected="${!!d && !this.offline}"><i></i>${this.offline ? 'Disconnected' : d ? 'Engine ' + e(d.diagnostics.health || (d.playbacks.length ? 'active' : 'ready')) : 'Connecting'}</span><span class="active" data-active>${d?.playbacks?.length ?? 0} active</span>${btn('■ Stop All', 'stop-all', '', 'stopall', d ? '' : 'disabled')}</div></header>
    <div class="body">${programmer ? '' : nav}
    <main><div class="banner-error" role="alert" ${this.error ? '' : 'hidden'}>${e(this.error || '')}${this.conflict ? btn('Reload saved version', 'reload-draft') : this.offline || !d ? btn('Retry connection', 'reconnect') : ''}${btn('Dismiss', 'dismiss')}</div>
    <div class="banner-live" data-live-banner ${d?.playbacks?.some((p) => p.preview) ? '' : 'hidden'}><strong>${demo ? 'Simulated live preview active' : 'Live preview controls real fixtures'}</strong><span data-preview-targets>${e(this.targetNames(d?.playbacks.filter((run) => run.preview) || []))}</span>${btn('Open playbacks', 'nav', 'Playbacks')} ${btn('Stop previews', 'stop-previews', '', 'halt')}</div>
    <div role="status" class="notice" ${this.notice ? '' : 'hidden'}>${e(this.notice || '')}</div>${page}</main></div>
    <footer><span class="footer-brand">GRANDHA</span><span>${e(this.view)}</span><span>${this.draft?.fixture_ids?.length ?? (this.draft?.group_id && d ? targetRows(this.draft, d).length : this.desk.selected.length)} selected</span><span data-foot-active>${d?.playbacks?.length ?? 0} playbacks</span></footer></div>`;
    if (d && programmer && !this.draft) mountAttributeControls(this);
    const heading = this.shadowRoot.querySelector('main h2');
    if (heading) {
      heading.tabIndex = -1;
      heading.setAttribute('data-page-heading', '');
    }
    if (sameView) {
      this.shadowRoot.querySelector('main').scrollTop = scroll;
      for (const el of this.shadowRoot.querySelectorAll('[data-desk-scroll]')) {
        const position = deskScroll.get(el.dataset.deskScroll);
        if (position) el.scrollTo(...position);
      }
      const replacement = selector ? this.shadowRoot.querySelector(selector) : null;
      if (replacement && !replacement.disabled) {
        replacement.focus({ preventScroll: true });
        if (caret != null && replacement.setSelectionRange) replacement.setSelectionRange(caret, caret);
      }
    }
    if (this.plan) this.paint();
  }
  haltSim() {
    this.simRequest = (this.simRequest || 0) + 1;
    this.simOrigin = null;
    cancelAnimationFrame(this.animation);
    this.animation = 0;
    this.simPlaying = false;
    this.simTime = 0;
    this.plan = null;
  }
  mark() {
    this.dirty = true;
    this.editVersion = (this.editVersion || 0) + 1;
    this.notice = '';
    this.haltSim();
    const label = this.shadowRoot.querySelector('[data-dirty]');
    if (label) label.textContent = 'Unsaved changes';
    const sim = this.shadowRoot.querySelector('[data-sim-state]');
    if (sim) sim.textContent = 'Changed · simulate again';
    this.shadowRoot.querySelector('.compiled-timing')?.remove();
  }
  setPath(path, value) {
    const parts = path.split('.'),
      key = parts.pop();
    let obj = this.draft || this.settingsDraft;
    for (const p of parts) {
      obj[p] ??= {};
      obj = obj[p];
    }
    if (value === undefined || value === '') delete obj[key];
    else obj[key] = value;
  }
  input(el, commit) {
    if (el.hasAttribute('data-help-draft')) {
      this.helpDrafts[this.helpKey] = el.value;
      return;
    }
    if (attributeInput(this, el, commit) || deskInputEvent(this, el, commit)) return;
    if (el.dataset.filter) {
      if (el.tagName === 'SELECT' && !commit) return;
      this[el.dataset.filter] = el.value;
      this.render();
      return;
    }
    if (!this.draft && this.view !== 'Settings') return;
    if (el.hasAttribute('data-template') && commit && el.value) {
      const original = this.draft;
      this.draft = {
        ...draftEffect(el.value),
        id: original.id,
        ...(original.group_id
          ? { group_id: original.group_id }
          : { fixture_ids: original.fixture_ids || [] }),
      };
      if (this.draft.group_id) delete this.draft.fixture_ids;
      this.stepIndex = 0;
      this.mark();
      this.render();
      return;
    }
    if (el.dataset.member && commit) {
      const ids = this.draft.fixture_ids;
      const id = el.dataset.member;
      if (el.checked && !ids.includes(id)) ids.push(id);
      else if (!el.checked) this.draft.fixture_ids = ids.filter((i) => i !== id);
      this.mark();
      this.render();
      return;
    }
    if (el.dataset.mode && commit) {
      const obj = this.objectAt(el.dataset.mode),
        mode = el.value,
        old = obj[colourKey(obj)];
      for (const k of Object.keys(colours)) delete obj[k];
      if (channels[mode])
        obj[mode] = Array.from({ length: channels[mode] }, (_, i) =>
          Array.isArray(old) ? (old[i] ?? 0) : i < 3 ? 255 : 0,
        );
      else if (mode === 'color_temp_kelvin') obj[mode] = 2700;
      this.mark();
      this.render();
      return;
    }
    const colorPath = el.dataset.color || el.dataset.hex;
    if (colorPath && commit) {
      if (!/^#[a-f0-9]{6}$/i.test(el.value)) throw Error('Enter a six-digit HEX colour beginning with #.');
      const arr = this.objectAt(colorPath);
      arr.splice(
        0,
        3,
        ...el.value
          .slice(1)
          .match(/../g)
          .map((x) => parseInt(x, 16)),
      );
      this.mark();
      this.render();
      return;
    }
    const path = el.dataset.bind;
    if (!path) return;
    if (!this.draft && !this.settingsDraft) {
      this.settingsRevision = this.data.revision;
      this.settingsDraft = structuredClone(this.data.settings);
    }
    const val =
      el.type === 'checkbox' ? el.checked : el.type === 'number' ? numberValue(el.value) : el.value;
    this.setPath(path, val);
    if (this.draft) this.mark();
    if (commit && path.endsWith('.preset_id') && val) {
      const step = this.objectAt(path.substring(0, path.lastIndexOf('.')));
      const values = this.data.presets.find((p) => p.id === val)?.values || {};
      if (colourKey(values) !== 'unchanged') for (const k of Object.keys(colours)) delete step[k];
      for (const k of ['power', 'brightness_pct']) if (k in values) delete step[k];
    }
    if (commit && path === 'phase' && val !== 'none') {
      this.draft.stagger = 0;
      this.draft.distribution = 'sync';
    }
    if (commit && path === 'type') {
      const d = this.draft;
      if (val === 'static') d.steps = d.steps.slice(0, 1);
      if (val === 'sequence') {
        d.distribution = 'sync';
        delete d.phase;
      } else delete d.progression;
      if (['colour_chase', 'intensity_chase', 'pulse'].includes(val) && d.steps.length === 1)
        d.steps.push(structuredClone(d.steps[0]));
      if (val === 'intensity_chase' || val === 'pulse')
        d.steps = d.steps.map((s, i) => ({ brightness_pct: s.brightness_pct ?? (i % 2 ? 75 : 25) }));
      this.stepIndex = 0;
    }
    if (commit && path === 'entity_id' && this.kind === 'fixtures') {
      const prior = this.data.fixtures.find((f) => f.id === this.draft.id);
      if (prior && !prior.orphaned) this.draft.reassign = val !== prior.entity_id;
    }
    if (commit && path === 'group_id') {
      if (val) delete this.draft.fixture_ids;
      else this.draft.fixture_ids = [];
    }
    if (commit && ['repeat', 'max_duration'].includes(path) && val == null) this.setPath(path, null);
    if (commit && (el.tagName === 'SELECT' || el.type === 'checkbox' || /^steps\.|^values\./.test(path)))
      this.render();
  }
  objectAt(path) {
    return path.split('.').reduce((o, k) => o[k], this.draft);
  }
  async abandon() {
    if (
      (this.dirty || this.settingsDraft || this.auxDirty) &&
      !window.confirm('Discard your unsaved changes?')
    )
      return false;
    if (this.deskLive) await this.api('control', { action: 'stop', playback_id: this.deskLive });
    this.deskLive = null;
    this.auxDirty = false;
    this.layoutDraft = null;
    this.execDraft = null;
    if (this.liveId) await this.api('control', { action: 'stop', playback_id: this.liveId });
    this.liveId = null;
    this.closeEditor();
    this.settingsDraft = null;
    this.notice = '';
    this.error = '';
    return true;
  }
  closeEditor() {
    this.haltSim();
    this.draft = null;
    this.kind = null;
    this.programmerEffectEditor = false;
    this.conflict = false;
    this.dirty = false;
  }
  begin(kind, row, dupe = false, programmerEffect = false) {
    this.kind = kind;
    this.programmerEffectEditor = programmerEffect;
    this.draftRevision = this.data.revision;
    this.view = programmerEffect
      ? 'Programmer'
      : kind === 'fixtures'
        ? 'Patch'
        : kind === 'effects' && row?.type === 'sequence'
          ? 'Sequences'
          : 'Library';
    this.libraryTab = { effects: 'Effects', groups: 'Groups', presets: 'Presets' }[kind] || 'Effects';
    this.draft = row
      ? structuredClone(row)
      : kind === 'effects'
        ? draftEffect()
        : kind === 'groups'
          ? { name: '', fixture_ids: [] }
          : { name: '', values: { rgb_color: [255, 0, 0] } };
    // Only editable fields go back to the server.
    for (const key of ['created_at', 'updated_at', 'modified_at', 'schema_version', 'entity_id'])
      if (key !== 'entity_id' || kind !== 'fixtures') delete this.draft[key];
    if (dupe) {
      delete this.draft.id;
      delete this.draft.number;
      this.draft.name += ' copy';
    }
    this.dirty = !row || dupe || programmerEffect;
    this.stepIndex = 0;
    this.selectionOpen = true;
    this.resetFilters();
    this.render();
  }
  async mutate(collection, op, value, revision = this.data.revision) {
    const result = await this.api('mutate', { collection, op, value, revision });
    await this.reload();
    return result;
  }
  async control(action, props = {}) {
    const result = await this.api('control', { action, ...props });
    await this.reload(true);
    return result;
  }
  async simulate(effect = this.draft, origin = 'editor') {
    validatedDraft(effect, 'effects');
    const version = this.editVersion;
    const request = (this.simRequest = (this.simRequest || 0) + 1);
    effect = structuredClone(effect);
    const plan = await this.api('control', { action: 'simulate', effect });
    if (
      request !== this.simRequest ||
      version !== this.editVersion ||
      (origin === 'desk' ? this.view !== 'Programmer' || this.draft : !this.draft)
    )
      return;
    this.haltSim();
    this.plan = plan;
    this.simOrigin = origin;
    const fixtures = new Map(this.data.fixtures.map((f) => [f.id, f]));
    this.previewFixtures = plan.fixture_ids.map((id) => structuredClone(fixtures.get(id)));
    this.previewDefinition = structuredClone(effect);
    this.simTime = 0;
    this.simCue = 0;
    this.manualCycle = 0;
    this.manualTotal = 0;
    this.simCompleted = false;
    this.simPlaying = true;
    this.simStart = performance.now();
    this.render();
    this.tickSim();
  }
  paint() {
    if (!this.plan) return;
    const clock = this.simTime + (this.simPlaying ? (performance.now() - this.simStart) / 1000 : 0);
    const cue = this.plan.progression === 'manual' ? this.plan.frames[this.simCue || 0] : null;
    const elapsed = cue
      ? this.manualCycle * this.plan.cycle_duration +
        cue.at +
        Math.min(clock, Math.max(0, cue.duration - 0.00001))
      : clock;
    const samplePlan = cue ? { ...this.plan, max_duration: null } : this.plan;
    const sampleDefinition = cue
      ? { ...this.previewDefinition, repeat: null, max_duration: null }
      : this.previewDefinition;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const samples = new Map();
    for (const [i, id] of this.plan.fixture_ids.entries()) {
      if (this.previewFixtures[i])
        samples.set(
          id,
          fixtureSample(samplePlan, i, elapsed, this.previewFixtures[i], sampleDefinition, reduced),
        );
    }
    if (this.simOrigin === 'desk') paintFixtureWorkspace(this.shadowRoot, samples);
    this.shadowRoot.querySelectorAll('[data-tile]').forEach((el, i) => {
      const sample = samples.get(this.plan.fixture_ids[i]);
      if (!sample) return;
      const emitter = el.querySelector('.tile-emitter');
      emitter.style.backgroundColor = sample.color;
      emitter.style.opacity = sample.on ? Math.max(0.04, sample.brightness / 100) : 0.03;
      el.querySelector('[data-pct]').textContent = sample.on ? sample.brightness + '%' : 'Off';
    });
    const reachedLimit = cue
      ? this.plan.max_duration != null && this.manualTotal + clock >= this.plan.max_duration
      : samples.values().next().value?.done;
    if (reachedLimit && this.simPlaying) {
      this.simCompleted = true;
      this.simPlaying = false;
      this.simTime = clock;
      this.render();
      return;
    }
    const status = this.shadowRoot.querySelector('[data-sim-state]');
    const track = this.shadowRoot.querySelector('.compiled-timing ol');
    const cycle = this.plan.cycle_duration;
    const position = cycle > 0 ? elapsed % cycle : 0;
    const frame = cue ?? this.plan.frames.findLast((f) => f.at <= position);
    const lanes = this.shadowRoot.querySelector('.timing-sheet');
    if (lanes && cycle > 0) lanes.style.setProperty('--playhead', (100 * position) / cycle + '%');
    if (track && cycle > 0) track.style.setProperty('--position', (100 * position) / cycle + '%');
    if (status)
      status.textContent =
        (this.simCompleted ? 'Complete' : this.simPlaying ? 'Running' : 'Paused') +
        ' · Step ' +
        (frame?.step ?? 1) +
        ' · ' +
        Math.floor(cue ? this.manualTotal + clock : elapsed) +
        ' s';
  }
  tickSim() {
    if (!this.lastPaint || performance.now() - this.lastPaint >= 100) {
      this.paint();
      this.lastPaint = performance.now();
    }
    if (this.simPlaying) this.animation = requestAnimationFrame(() => this.tickSim());
  }
  async run(action, id) {
    // Emergency stop remains available while an unrelated request is pending.
    if (
      this.busy &&
      !['stop-all', 'stop-live', 'stop-previews', 'stop-id', 'desk-release', 'desk-restore'].includes(
        action,
      )
    )
      return;
    const token = Symbol();
    this.busy = token;
    try {
      this.error = '';
      await this.act(action, id);
    } catch (err) {
      this.fail(err);
    } finally {
      if (this.busy === token) this.busy = null;
    }
  }
  async act(action, id) {
    if (['desk-colour', 'desk-power', 'desk-intensity'].includes(action)) this.haltSim();
    if (attributeAction(this, action)) return;
    if (action.startsWith('help-')) return communityAction(this, action.slice(5), id);
    if (action.startsWith('desk-')) return deskAction(this, action.slice(5), id);
    const d = this.draft,
      data = this.data;
    if (action === 'menu') {
      this.mobileNav = !this.mobileNav;
      this.render();
      return;
    }
    if (action === 'ha-menu') {
      this.dispatchEvent(new CustomEvent('hass-toggle-menu', { bubbles: true, composed: true }));
      return;
    }
    if (action === 'dismiss') {
      this.error = '';
      this.render();
      return;
    }
    if (action === 'reconnect') {
      await this.connect();
      this.render();
      return;
    }
    if (action === 'nav' || action === 'cancel') {
      if (!(await this.abandon())) return;
      if (action === 'nav') {
        if (['Groups', 'Presets', 'Effects'].includes(id)) {
          this.view = 'Library';
          this.libraryTab = id;
        } else this.view = id;
      }
      this.mobileNav = false;
      this.settingsDraft = null;
      this.resetFilters();
      this.render();
      this.shadowRoot.querySelector('[data-page-heading]')?.focus({ preventScroll: true });
      await this.reload();
      return;
    }
    if (action === 'skip-welcome') {
      this.skipWelcome = true;
      this.render();
      return;
    }
    if (action === 'refresh') {
      await this.reload(true);
      return;
    }
    if (action === 'reload-draft') {
      const { kind, draft } = this;
      if (!(await this.abandon())) return;
      await this.reload(true);
      if (kind && draft?.id) {
        const latest = this.data[kind].find((r) => r.id === draft.id);
        if (latest)
          await this.act(
            'edit-' + { fixtures: 'fixture', groups: 'group', presets: 'preset', effects: 'effect' }[kind],
            latest.id,
          );
      } else if (kind) this.begin(kind);
      this.conflict = false;
      this.render();
      return;
    }
    if (action === 'stop-all') {
      this.stopEpoch = (this.stopEpoch || 0) + 1;
      await this.control('stop_all');
      this.liveId = null;
      this.notice = 'All GrandHA playbacks stopped.';
      this.render();
      return;
    }
    if (action === 'new' || action.startsWith('new-')) {
      this.begin(
        action === 'new'
          ? id
          : { 'new-effect': 'effects', 'new-group': 'groups', 'new-preset': 'presets' }[action],
      );
      return;
    }
    if (action === 'patch') {
      await this.mutate('fixtures', 'save', { entity_id: id });
      return;
    }
    if (action === 'identify') {
      if (
        window.confirm('Identify this fixture with a brief lighting change and restore its reported state?')
      )
        await this.control('identify', { fixture_id: id });
      return;
    }
    if (action.startsWith('edit-') || (action.startsWith('duplicate-') && action !== 'duplicate-step')) {
      const kind = { effect: 'effects', group: 'groups', preset: 'presets', fixture: 'fixtures' }[
        action.split('-')[1]
      ];
      let row = data[kind].find((r) => r.id === id);
      if (kind === 'fixtures')
        row = Object.fromEntries(
          ['id', 'entity_id', 'name', 'number', 'notes', 'overrides']
            .filter((k) => row[k] != null)
            .map((k) => [k, row[k]]),
        );
      this.begin(kind, row, action.startsWith('duplicate'));
      return;
    }
    if (action === 'delete') {
      if (!window.confirm('Delete “' + d.name + '”? Referenced programming must be updated first.')) return;
      await this.mutate(this.kind, 'delete', { id: d.id }, this.draftRevision);
      this.dirty = false;
      await this.abandon();
      this.render();
      return;
    }
    if (action === 'save' || action === 'use-in-programmer') {
      const inProgrammer = action === 'use-in-programmer';
      if (
        inProgrammer &&
        (!this.programmerEffectEditor || this.kind !== 'effects' || ['static', 'sequence'].includes(d.type))
      )
        throw Error('Use Save for static looks and sequences.');
      const invalid = this.shadowRoot.querySelector('input:invalid');
      if (invalid) {
        invalid.reportValidity();
        return;
      }
      const value = structuredClone(validatedDraft(d, this.kind));
      const version = this.editVersion,
        gen = this.generation;
      if (this.kind === 'effects') await this.api('control', { action: 'simulate', effect: value });
      if (!this.isConnected || gen !== this.generation || !this.draft) return;
      if (this.draft !== d || version !== this.editVersion) {
        this.notice = inProgrammer
          ? 'Draft changed during validation. Choose Use in Programmer again.'
          : 'Draft changed during validation. Save again to use the latest values.';
        this.render();
        return;
      }
      if (inProgrammer) {
        const lease = this.liveId;
        if (lease) {
          await this.control('stop', { playback_id: lease });
          if (this.liveId === lease) this.liveId = null;
          if (
            !this.isConnected ||
            gen !== this.generation ||
            this.draft !== d ||
            version !== this.editVersion
          ) {
            if (this.draft) {
              this.notice = 'Draft changed while releasing Live Preview. Choose Use in Programmer again.';
              this.render();
            }
            return;
          }
        }
        this.desk.useWorkingMotion(value, this.data);
        this.closeEditor();
        this.notice =
          'Using ' + value.name + ' in the Programmer. Store to keep this effect in the Library.';
        this.render();
        this.shadowRoot.querySelector('[data-page-heading]')?.focus({ preventScroll: true });
        return;
      }
      const saved = await this.mutate(this.kind, 'save', value, this.draftRevision);
      if (version !== this.editVersion) {
        this.draft.id = saved.id;
        this.draftRevision = saved.revision;
        this.notice = 'Saved the submitted version. Your newer changes remain in the editor.';
        this.render();
        return;
      }
      this.dirty = false;
      await this.abandon();
      this.notice = 'Saved ' + value.name + '.';
      this.render();
      return;
    }
    if (action === 'save-settings') {
      const invalid = this.shadowRoot.querySelector('input:invalid');
      if (invalid) {
        invalid.reportValidity();
        return;
      }
      await this.mutate(
        'settings',
        'save',
        this.settingsDraft || data.settings,
        this.settingsDraft ? this.settingsRevision : data.revision,
      );
      this.settingsDraft = null;
      this.notice = 'Engine settings saved.';
      this.render();
      return;
    }
    if (action === 'export') {
      const backup = await this.api('export');
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }),
      );
      const a = document.createElement('a');
      a.href = url;
      a.download = 'grandha-programming.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }
    if (['select-all', 'invert', 'clear-selection'].includes(action)) {
      const visible = id ? id.split(',') : [];
      d.fixture_ids =
        action === 'clear-selection'
          ? []
          : action === 'select-all'
            ? [...new Set([...d.fixture_ids, ...visible])]
            : [
                ...d.fixture_ids.filter((i) => !visible.includes(i)),
                ...visible.filter((i) => !d.fixture_ids.includes(i)),
              ];
      this.mark();
      this.render();
      return;
    }
    if (action.startsWith('member-')) {
      shiftItem(d.fixture_ids, Number(id), action === 'member-up' ? -1 : 1);
      this.mark();
      this.render();
      return;
    }
    if (action === 'step') {
      this.stepIndex = Number(id);
      this.render();
      return;
    }
    if (action === 'sim-go') {
      if (this.plan?.progression !== 'manual' || this.simCompleted) return;
      this.manualTotal += this.simTime + (this.simPlaying ? (performance.now() - this.simStart) / 1000 : 0);
      if (this.simCue + 1 >= this.plan.frames.length) {
        if (this.plan.repeat != null && this.manualCycle + 1 >= this.plan.repeat) {
          this.simCompleted = true;
          this.simPlaying = false;
          cancelAnimationFrame(this.animation);
          this.simTime = 0;
          this.render();
          return;
        }
        this.manualCycle++;
      }
      this.simCue = (this.simCue + 1) % this.plan.frames.length;
      this.simTime = 0;
      this.simStart = performance.now();
      this.render();
      return;
    }
    if (action === 'simulate-cue') {
      const s = d.steps[this.stepIndex];
      await this.simulate({
        ...d,
        type: 'static',
        progression: 'timed',
        steps: [s],
        mode: d.mode,
        fade: s.fade ?? d.fade,
        hold: s.hold ?? d.hold,
      });
      return;
    }
    if (action === 'simulate') {
      if (this.plan && !this.simPlaying && !this.simCompleted) {
        this.simStart = performance.now();
        this.simPlaying = true;
        this.render();
        this.tickSim();
      } else await this.simulate();
      return;
    }
    if (action === 'stop-sim') {
      this.haltSim();
      this.render();
      return;
    }
    if (action === 'pause-sim') {
      this.simTime += (performance.now() - this.simStart) / 1000;
      this.simPlaying = false;
      cancelAnimationFrame(this.animation);
      this.render();
      return;
    }
    if (action === 'restart-sim') {
      this.simCue = 0;
      this.manualCycle = 0;
      this.manualTotal = 0;
      this.simCompleted = false;
      cancelAnimationFrame(this.animation);
      this.simTime = 0;
      this.simStart = performance.now();
      this.simPlaying = true;
      this.render();
      this.tickSim();
      return;
    }
    if (action === 'live' || action === 'play' || action === 'restart')
      return this.startPlayback(action, id);
    if (action === 'stop-previews') {
      await Promise.all(
        data.playbacks
          .filter((p) => p.preview)
          .map((p) => this.api('control', { action: 'stop', playback_id: p.id })),
      );
      this.liveId = null;
      await this.reload(true);
      return;
    }
    if (['stop', 'stop-id', 'stop-live'].includes(action)) {
      await this.control(
        'stop',
        action === 'stop' ? { effect_id: id } : { playback_id: action === 'stop-live' ? this.liveId : id },
      );
      if (action === 'stop-live') this.liveId = null;
      this.render();
      return;
    }
    const index = this.stepIndex;
    if (action === 'add-step') {
      d.steps.push(
        d.type === 'sequence'
          ? { name: 'Cue ' + (d.steps.length + 1), brightness_pct: 60 }
          : d.type === 'colour_chase'
            ? { rgb_color: [255, 180, 0] }
            : { brightness_pct: 50 },
      );
      this.stepIndex = d.steps.length - 1;
    } else if (action === 'duplicate-step') {
      d.steps.splice(index + 1, 0, structuredClone(d.steps[index]));
      this.stepIndex++;
    } else if (action === 'remove-step') {
      d.steps.splice(index, 1);
      this.stepIndex = Math.min(index, d.steps.length - 1);
    } else if (action === 'step-up' || action === 'step-down') {
      const dx = action === 'step-up' ? -1 : 1;
      shiftItem(d.steps, index, dx);
      this.stepIndex += dx;
    } else if (action === 'clear-values') {
      const s = d.steps[index];
      for (const k of ['preset_id', 'power', 'brightness_pct', ...Object.keys(colours)]) delete s[k];
    } else if (action === 'store-look') {
      const s = d.steps[index],
        values = { ...data.presets.find((p) => p.id === s.preset_id)?.values, ...s };
      for (const k of ['preset_id', 'name', 'number', 'fade', 'hold']) delete values[k];
      const name = window.prompt('Name this preset');
      if (!name?.trim()) return;
      const saved = await this.mutate(
        'presets',
        'save',
        validatedDraft({ name, values }, 'presets'),
        this.draftRevision,
      );
      this.draftRevision = saved.revision;
      this.notice = 'Preset saved.';
      this.render();
      return;
    } else return;
    this.mark();
    this.render();
  }
  async startPlayback(action, id) {
    const data = this.data;
    const d = this.draft;
    const epoch = this.stopEpoch;
    const generation = this.generation;
    const version = this.editVersion;
    const effect =
      action === 'live'
        ? structuredClone(validatedDraft(d, 'effects'))
        : data.effects.find((o) => o.id === id);
    if (!effect) throw Error('The saved effect is unavailable.');
    const plan = await this.api(
      'control',
      action === 'live' ? { action: 'simulate', effect } : { action: 'simulate', effect_id: id },
    );
    const wording = this.hasAttribute('demo') ? 'simulated fixtures' : 'real fixtures';
    const confirmation =
      (action === 'live'
        ? 'Start live preview'
        : action === 'restart'
          ? 'Restart playback'
          : 'Start playback') +
      ' on ' +
      plan.fixture_ids.length +
      ' ' +
      wording +
      '?';
    const details =
      action === 'live'
        ? 'Preview restores reported states and expires after ' +
          data.settings.preview_timeout +
          ' seconds.'
        : 'On stop: ' + effect.stop + '.';
    if (
      epoch !== this.stopEpoch ||
      generation !== this.generation ||
      (action === 'live' && version !== this.editVersion) ||
      !window.confirm([confirmation, details, ...(plan.warnings || [])].join('\n'))
    )
      return;
    const operation = action === 'live' ? 'preview' : action === 'play' ? 'start' : 'restart';
    const args = action === 'live' ? { effect } : { effect_id: id };
    let result;
    try {
      result = await this.control(operation, args);
    } catch (err) {
      const reason = err?.message || String(err);
      if (epoch !== this.stopEpoch || !reason.startsWith('Fixtures already owned by ')) throw err;
      if (
        !window.confirm(
          reason +
            '. Stop the overlapping playbacks and start this one? Their stop policies also affect their other fixtures.',
        )
      )
        throw err;
      result = await this.control(operation, { ...args, replace: true });
    }
    if (action === 'live') {
      if (!this.isConnected || this.generation !== generation || epoch !== this.stopEpoch) {
        await this.api('control', { action: 'stop', playback_id: result.playback_id });
        return;
      }
      this.liveId = result.playback_id;
    }
    this.render();
  }
}
if (!customElements.get('grandha-panel')) customElements.define('grandha-panel', GrandHAPanel);
