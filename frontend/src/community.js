import { panelVersion } from './model.js';
import { e, btn } from './views.js';

const feedbackForms = {
  feature_request: {
    name: 'Request a Feature',
    title: 'Feature request',
    fields: [
      'Title',
      'Category',
      'Problem or limitation',
      'Proposed functionality',
      'Practical use case',
      'Professional workflow reference (optional)',
      'Importance',
      'Willing to beta test',
      'Related requests checked',
      'Additional information',
    ],
  },
  bug_report: {
    name: 'Report a Bug',
    title: 'Bug report',
    fields: [
      'Title',
      'GrandHA and Home Assistant versions',
      'Installation method',
      'Lighting integration',
      'Expected behaviour',
      'Actual behaviour',
      'Steps to reproduce',
      'Reproducibility',
      'Physical lighting affected',
      'Sanitised observations or logs (optional)',
    ],
  },
  beta_feedback: {
    name: 'Beta Tester Feedback',
    title: 'Beta tester feedback',
    fields: [
      'GrandHA version',
      'Lighting experience (optional)',
      'Fixtures tested',
      'Workflows attempted',
      'Patching and selection',
      'Programming and recording',
      'Playback reliability',
      'Interface clarity',
      'Unexpected lighting behaviour',
      'Most useful or frustrating functionality',
      'Missing functionality and suggestions',
    ],
  },
  device_compatibility: {
    name: 'Device Compatibility',
    title: 'Device compatibility',
    fields: [
      'Manufacturer and model',
      'Home Assistant integration',
      'Communication protocol',
      'Advertised colour modes',
      'Observed brightness behaviour',
      'Native transition behaviour',
      'Native effects',
      'Timing limitations',
      'GrandHA overrides',
      'Observation method and test version',
    ],
  },
};
const resources = {
  contribute: {
    name: 'Contribute to GrandHA',
    path: 'CONTRIBUTING.md',
    text: 'Lighting experience, fixture testing, documentation, translations and code all help shape GrandHA. Describe the household workflow, expected behaviour and how you tested it. Discuss substantial changes with the maintainers before implementation. Maintainers review contributions and the project owner approves official releases.',
  },
  roadmap: {
    name: 'Development Roadmap',
    path: 'docs/ROADMAP.md',
    text: 'The beta prioritises patch reliability, blind per-fixture programming, reusable objects, cue operation and safe release. Professional usability sessions and physical fixture validation inform the next milestones. Playback masters, advanced tracking and temporary overrides are future work.',
  },
  documentation: {
    name: 'Documentation',
    path: 'docs/USER_GUIDE.md',
    text: 'Open Patch to discover lights and patch individual fixtures. In Programmer, select fixtures or a group, apply attributes and Store a look. Use Effect Timeline to programme and simulate a chase, then store it as a step effect. Assign stored programming to an occasion page in Playbacks. Use the effect switch in Home Assistant automations. Stop All ends GrandHA output. Restore normal lighting requests restoration for the fixtures that GrandHA still controls.',
  },
  release: {
    name: 'Release Notes',
    path: 'CHANGELOG.md',
    text: 'The beta includes a numbered patch, sparse per-fixture looks, ordered groups, linked presets, step effects, cue sequences, layouts and named executor assignments. This release adds public feedback forms, installation packages and matching source. Device support and physical fade timing depend on the underlying Home Assistant integration.',
  },
  about: {
    name: 'About GrandHA',
    path: 'README.md',
    text: 'GrandHA brings lighting programming to domestic fixtures in Home Assistant. It operates locally and sends no telemetry. GrandHA is an independent community project. It has no affiliation with MA Lighting International GmbH or its grandMA product range. The software uses GPL-3.0-only. The provisional GrandHA name and official release identity are covered separately by the branding policy. Official releases and project policies are maintained in the GrandHA repository.',
  },
};
export function officialUrl(repository, path) {
  if (!repository) return null;
  let u;
  try {
    u = new URL(repository);
  } catch {
    return null;
  }
  if (
    u.protocol !== 'https:' ||
    u.host !== 'github.com' ||
    u.username ||
    u.password ||
    u.search ||
    u.hash ||
    !/^\/[\w.-]+\/[\w.-]+\/?$/.test(u.pathname)
  )
    return null;
  return u.origin + u.pathname.replace(/\/$/, '') + '/' + path;
}
export function environmentInfo(snapshot, demo) {
  const cleanVersion = (v) => {
    const release = typeof v === 'string' ? v.split('+', 1)[0] : '';
    return /^\d{1,4}\.\d{1,2}\.\d{1,3}(?:(?:-(?:alpha|beta|rc)\.?(?:\d+))|(?:(?:b|rc|dev)\d+))?$/.test(
      release,
    )
      ? release
      : 'Unavailable';
  };
  return [
    'GrandHA ' + cleanVersion(snapshot.diagnostics.version),
    'Home Assistant ' +
      (demo ? 'standalone simulator' : cleanVersion(snapshot.diagnostics.home_assistant_version)),
    'Panel ' + panelVersion,
    'Environment: ' + (demo ? 'synthetic fixtures' : 'Home Assistant integration'),
    'Patched fixture count: ' + snapshot.fixtures.length,
    'Available fixture count: ' + snapshot.fixtures.filter((f) => f.available).length,
    'Saved effect and sequence count: ' + snapshot.effects.length,
    'Active playback count: ' + snapshot.playbacks.length,
  ].join('\n');
}
function draftFor(form) {
  return '# ' + form.title + '\n\n' + form.fields.map((f) => '## ' + f + '\n\n').join('\n');
}
function anchor(label, url) {
  return `<a class="help-link" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" href="${e(url)}">${e(label)} ↗</a>`;
}
export function community(ui, repo) {
  const current = ui.helpKey,
    form = feedbackForms[current],
    guide = resources[current];
  const destination = form
    ? officialUrl(repo, 'issues/new?template=' + current + '.yml')
    : guide
      ? officialUrl(repo, 'blob/main/' + guide.path)
      : null;
  const security = officialUrl(repo, 'blob/main/SECURITY.md');
  const environment = environmentInfo(ui.data, ui.hasAttribute('demo'));
  return `<section class="community"><div class="section-head"><h3>Help &amp; Community</h3></div><div class="actions help-actions">${Object.entries(
    { ...feedbackForms, ...resources },
  )
    .map(([k, v]) => btn(v.name, 'help-open', k, k === current ? 'picked' : ''))
    .join('')}</div>
  ${
    form
      ? `<section><h4>${e(form.title)}</h4><p class="caption">Review this draft privately. Reports submitted to the public issue tracker are visible to everyone. Remove credentials, addresses, identities and household details before sharing. Use private reporting for security concerns.</p>${security ? anchor('Security reporting policy', security) : ''}${destination ? anchor('Open GitHub Issue Form', destination) : '<p class="caption">This build has no configured issue tracker. Copy or download your draft locally.</p>'}
  <label class="field"><span>Feedback draft</span><textarea data-help-draft rows="8" maxlength="24000">${e(ui.helpDrafts[current] ?? draftFor(form))}</textarea></label><div class="actions">${btn('Copy draft', 'help-copy-draft')}${btn('Download draft', 'help-download')}</div></section>`
      : guide
        ? `<section><h4>${e(guide.name)}</h4><p>${e(guide.text)}</p>${destination ? anchor('Open project document', destination) : `<small>Included in the GrandHA source repository · ${e(guide.path)}</small>`}</section>`
        : ''
  }
  <details class="help-environment" ${ui.envOpen ? 'open' : ''} data-disclosure="environment"><summary>Environment information</summary><p class="caption">Review the version information and counts below before copying.</p><pre>${e(environment)}</pre>${btn('Copy Environment Information', 'help-copy-env')}</details></section>`;
}
export async function communityAction(ui, action, id) {
  if (action === 'section') {
    ui.settingsTab = id;
    ui.render();
    return;
  }
  if (action === 'open') {
    ui.helpKey = id;
    ui.render();
    return;
  }
  const form = feedbackForms[ui.helpKey],
    content =
      action === 'copy-env'
        ? ui.shadowRoot.querySelector('.help-environment pre').textContent
        : (ui.helpDrafts[ui.helpKey] ?? draftFor(form));
  if (action === 'download') {
    const url = URL.createObjectURL(new Blob([content], { type: 'text/markdown' })),
      link = document.createElement('a');
    link.download = 'grandha-' + ui.helpKey + '.md';
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(content);
      ui.notice = 'Copied the reviewed text.';
      ui.render();
      return;
    } catch {
      /* Local HA may lack clipboard permission. */
    }
  }
  const source =
    action === 'copy-env'
      ? ui.shadowRoot.querySelector('.help-environment pre')
      : ui.shadowRoot.querySelector('[data-help-draft]');
  if (source?.select) {
    source.focus();
    source.select();
  } else if (source) {
    const range = document.createRange();
    range.selectNodeContents(source);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }
  ui.notice = 'Copy the selected text using your browser’s Copy command.';
  const feedback = ui.shadowRoot.querySelector('[role="status"]');
  feedback.hidden = false;
  feedback.textContent = ui.notice;
}
