/* Bundle the local ES modules and stylesheet into a single, offline HA panel. */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import path from 'node:path';
import { panelVersion } from './src/model.js';

const base = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(base, '../custom_components/lighting_studio/frontend/grandha-panel.js');
const modules = [
  'model',
  'views',
  'editor',
  'programmer',
  'fixture-workspace',
  'attribute-controls',
  'effect-timeline',
  'desk-actions',
  'community',
  'panel',
];
const { githubRepository } = JSON.parse(await readFile(path.join(base, 'project-links.json'), 'utf8'));
if (githubRepository !== null && !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(githubRepository))
  throw Error('Configure a canonical HTTPS GitHub repository URL or null');
const styles = (
  await Promise.all(
    [
      'panel.css',
      'programmer-shell.css',
      'consolidated.css',
      'fixture-workspace.css',
      'attribute-controls.css',
    ].map((file) => readFile(path.join(base, 'src', file), 'utf8')),
  )
).join('\n');
const { version } = JSON.parse(await readFile(path.join(base, 'package.json'), 'utf8'));
const lock = JSON.parse(await readFile(path.join(base, 'package-lock.json'), 'utf8'));
if (panelVersion !== version || lock.version !== version || lock.packages[''].version !== version)
  throw Error('Panel source, package and lockfile versions must agree');
let result = '// GrandHA ' + version + ' | Built with node frontend/build.mjs\n(() => {\n"use strict";\n';
result += 'const officialRepository = ' + JSON.stringify(githubRepository) + ';\n';
result += 'const panelStyles = ' + JSON.stringify(styles) + ';\n';
for (const name of modules) {
  const source = await readFile(path.join(base, 'src/' + name + '.js'), 'utf8');
  // These modules use named exports and only import other modules in the bundle.
  result +=
    source
      .replace(
        /^import \{[^}]+\} from '\.\/(?:model|views|editor|programmer|attribute-controls|fixture-workspace|effect-timeline|desk-actions|community)\.js';\n/gm,
        '',
      )
      .replace(/^export (?=(?:const|class|(?:async )?function) )/gm, '') + '\n';
}
result += '})();\n';
new Script(result, { filename: output });
if (process.argv.includes('--check')) {
  if ((await readFile(output, 'utf8')) !== result)
    throw Error('Run node frontend/build.mjs to update the panel asset');
} else {
  await mkdir(path.dirname(output), { recursive: true });
  await writeFile(output, result);
}
