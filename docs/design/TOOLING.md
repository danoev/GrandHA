# Impeccable development tooling

GrandHA uses Paul Bakaus's Impeccable for design context, interface assessment and advisory source checks. Its Codex skill, version **4.3.1**, was already available in the development session. Its launcher requests engine release **0.1.5**. The official binary also reports CLI version **4.0.0** with `--version`. These numbers identify different parts of the tool. [Official project](https://github.com/pbakaus/impeccable) · [Pinned engine release](https://github.com/pbakaus/impeccable/releases/tag/engine-v0.1.5)

## Installation and initialisation

The local setup adds one verified development binary under `.tools/impeccable/0.1.5/`. It uses the existing host skill. The binary, its checksums, local hook consent and session cache are Git-ignored. Home Assistant installs only `custom_components/lighting_studio/`. The manual installation ZIP follows the same boundary. The corresponding-source archive includes the development scripts and shared configuration when committed.

For another checkout, download the engine asset and its `.sha256` file for your platform from the pinned release. Keep the original asset filename under `.tools/impeccable/0.1.5/` and grant it execute permission on macOS or Linux. The adapter checks the asset's SHA-256 against the published release digest on every invocation. For the verified Apple Silicon binary the digest is `0d48b6e16aa97664fdbe607d5da9ae320e389a1843e0ff1328f8c2530530320d`. From GrandHA's root on Apple Silicon, use these commands to select the verified engine and inspect its setup.

```sh
export DO_NOT_TRACK=1
export IMPECCABLE_BIN="$PWD/.tools/impeccable/0.1.5/impeccable-darwin-arm64"
"$IMPECCABLE_BIN" install --help
"$IMPECCABLE_BIN" hooks status
"$IMPECCABLE_BIN" detect --json frontend/src
```

When the skill is absent, the upstream installer supports `npx impeccable install --providers=codex --scope=project`. Its `--no-hooks` option installs the skill alone and preserves this checkout's reviewed hook adapter. The development session checked the install flags with the pinned CLI and used the already-installed skill's launcher to load GrandHA's product context. In Codex, `$impeccable init` guides product context, `$impeccable document` records a design system, and `$impeccable critique` and `$impeccable audit` guide reviews. These are skill workflows. The approval status of the design itself is recorded in the project design documents. [Install and first steps](https://impeccable.style/tutorials/getting-started/) · [Product context](../../PRODUCT.md)

## Hooks and trust

The project's `hooks on` command enabled Impeccable in its shared config and recorded its local consent. **Codex approval is a separate operator action.** Open **Settings → Hooks** in Codex, or `/hooks` in the CLI. Review the commands and adapter, then trust the project **PostToolUse** and **Stop** entries if acceptable. A changed definition can prompt again. This setup uses the two project definitions. If Codex also offers the host plugin's original hooks, leave that duplicate pair unapproved when using this adapter. The stock plugin hooks use the upstream launcher and have different input scope and Stop behaviour. [Project definitions](../../.codex/hooks.json) · [Adapter source](../../scripts/design_hook.py) · [Codex hook trust](https://developers.openai.com/codex/hooks/) · [Impeccable hook documentation](https://impeccable.style/docs/hooks/)

| Event | What the project hook does |
| --- | --- |
| PostToolUse | After a direct edit, it selects existing JavaScript, CSS and HTML under `frontend/src/`. It passes their paths and a hashed session identifier to the local engine. Impeccable can also inspect related stylesheets. Findings appear as advice in the agent's context. |
| Stop | The engine checks the eligible files touched in that session and deduplicates its findings. The adapter reports outstanding findings as an informational message. The turn can finish normally. |

The adapter drops patch bodies, tool results, conversation text and transcript locations before invoking the engine. It launches the verified executable without inherited credentials, telemetry or proxy configuration. It does not fetch the engine on demand. With a missing engine, the project continues to work. Caches can contain local paths and finding identifiers, so they stay out of version control. Use synthetic fixtures for visual reviews. Run checks against local source to keep household data outside the detector.

Both event commands were exercised with a disposable synthetic UI edit, including a warning returned by the Stop pass. A non-UI edit produced no finding or cache. The installed-package check confirmed all 22 files in the tested runtime ZIP belonged to the integration. These command-line checks exercise the handlers. Confirm live hook dispatch in Codex after reviewing and trusting its entries.
