# GrandHA sidebar development

The Home Assistant panel is a local custom element. Its JavaScript modules and stylesheet build into the single file `custom_components/lighting_studio/frontend/grandha-panel.js`. Home Assistant serves that file with the integration version in its URL. This keeps installation independent of npm, fonts, external scripts and network access.

From the repository root, with Node 22 or later, build and test the panel.

```sh
node frontend/build.mjs
node frontend/build.mjs --check
node --test frontend/tests/*.test.mjs
```

The build checks syntax and verifies that the checked-in bundle matches the sources. The model suite covers empty views, escaping, required targets, selection order, supported colour modes and the display of backend-compiled frames. The simulator samples those frames using a frozen snapshot of selected fixtures. A fade on screen approximates a device's transition. RGBW, RGBWW and Kelvin appearance also depend on the physical lamp.

## Browser acceptance

Use Python 3.13 or 3.14, Node 22 or later and npm on the development computer. The browser suite starts the in-memory fixture simulator on a temporary loopback port, drives the built panel and shuts down the simulator.

```sh
cd frontend
npm ci --ignore-scripts
npm run lint
npx playwright install chromium
npm run test:browser
```

On a Linux CI runner, use `npx playwright install --with-deps chromium`. If Python is installed under a versioned name, set `PYTHON=python3.13`. To test an existing Chrome installation, set `CHROME_BIN` to its executable. To regenerate the consolidated screenshots, run `node tests/consolidated-review.mjs --screenshots` from the frontend directory. Prettier and Playwright versions are pinned in the development lockfile.

The consolidated review also checks editing across Worksheet, Layout and Split, keyboard focus, the six-pendant chase, RGBWW channel preservation, preview leases and direct executor assignment. Run `node frontend/tests/consolidated-review.mjs --screenshots` with the same browser environment to update the review images. The suite covers the professional per-fixture Store/Recall workflow, manual cues, executor assignments, saved layouts, local feedback drafts, patching, group order, presets, cue editing, saving, simulator controls, preview confirmation and expiry, playback restart, Stop All, reconnect, stale revisions and responsive layouts. It exercises the same panel and compiler shipped to Home Assistant. The demo adapter supplies synthetic fixtures for this suite. The repository's Home Assistant runtime tests exercise registration, asset serving, permissions and light commands on the HA adapter.

## Data flow

The panel uses the authenticated `hass.callWS` and `hass.connection.subscribeMessage` interfaces supplied to the custom element. The server owns the patch, library, compilation and playback. Subscriptions invalidate the local snapshot. An open editor keeps its original revision and its local unsaved values when fresh snapshots arrive. After a revision conflict, **Reload saved version** offers a confirmed discard and fetches the latest library.

Fixture selection, text editing and simulated preview never start a live action. Physical preview requires explicit confirmation and releases its playback when the user leaves the editor. The backend lease also expires when a browser is disconnected. An independently started saved effect continues until its own stop condition.

## Programmer workspace design

Groups & Presets and Attribute Controls are available alongside Worksheet, Layout and Split. Selection, patch order, per-fixture programmed attributes and reported fixture state are independent. Tile text identifies selected positions and explicitly programmed values, with **Unchanged** for fixtures whose attributes have yet to be set. Attribute controls appear for capabilities advertised in the selection. The compiler validates every effect target before live output.

**Store** records a fixed look, a step effect, an ordered group, a common preset, a new sequence or a cue for an existing sequence. **Edit steps** opens the shared step and cue editor. Full group selections can remain linked in a dynamic effect, and steps may link reusable presets. **Recall** loads fixed looks, individual sequence cues or a complete dynamic effect into the Programmer. Recording an edit back into a recalled source requires explicit **Update**.

The layout grid stores fixture UUIDs and integer cell positions. Dragging, choosing an empty cell and entering column/row coordinates are alternative ways to position a fixture. Layout selection changes only temporary programmer selection. Executor assignments reference saved effect identifiers and use the same backend as Home Assistant switches and actions. Named pages group these assignments for a season or occasion.

The default is **Blind programming**. **Live Preview** validates the staged look and asks for confirmation. **Apply live edits** asks for confirmation, releases the older lease, restores the old snapshot and starts a fresh audition. **Release** ends temporary control. Sliders and attribute entry never stream commands to the light services.

## Help and release links

**Settings → Help & Community** includes feature requests, bug reports, beta feedback, device compatibility, project guidance and reviewed environment information. The four feedback forms open the official GrandHA issue tracker when selected. Users can also edit a local draft. Copy and download require an explicit action. The browser keeps drafts in memory. Environment information uses an allowlist of version strings and counts.

The canonical repository is configured in `frontend/project-links.json`. A local build can disable external links by setting `githubRepository` to `null` and rebuilding. Links include only the selected template filename. Local drafts and environment information are never attached to an outgoing request.

Odd, even and invert operate within the current ordered selection scope. Next and Previous wrap through that same order, starting from the last selected fixture. **Select area** starts a scope in the chosen Home Assistant area’s patch order. **Select full patch** resets the scope. Selection tools preserve all per-fixture programmer values.
