# Engineering report · GrandHA beta

## Consolidated Programmer · 0.1.1-beta.1

The founder approved the consolidated implementation at `c5a4947` for the 0.1.1-beta.1 public pre-release on 2 December 2026. The release preserves the three prototype commits. It installs the production panel from the `lighting_studio` integration and adds reported RGBW/RGBWW components to the existing fixture snapshot. The storage schema, effect entity identities, service definitions, backend scheduling and restoration paths retain their beta.2 implementation.

Fresh local runs passed all 109 integration tests on each of Core 2026.11.0 and 2026.11.3, all 30 frontend tests, the full browser workflows and the installed sidebar check. The six-pendant workflow compared command counters throughout Blind edits and screen simulation, saved and recalled the same programming, assigned it to an executor and preserved a confirmed Live Preview lease across presentations. The single-file panel rebuild matched the distributed module. The manual ZIP contains 22 integration files. [Review exercise and screenshots](design/consolidated/README.md) · [Release notes and artifacts](https://github.com/danoev/GrandHA/releases/tag/0.1.1-beta.1)

A direct upgrade rehearsal on both Core versions loaded the public beta.2 installation ZIP, verified the panel served by that version and replaced the component with the 0.1.1-beta.1 installation ZIP. Six fixture identities, group order, two presets, a layout, a static look, a linked chase, a manual sequence, two executors and non-default settings survived. The version-2 programming store at revision 16 and the Home Assistant automation file stayed byte-identical. The integration config entry and nine registry identities matched across the upgrade. An automation targeting a renamed effect switch produced the same red output at 60% before and after. Two manual Go cues, integration reload and an additional cold restart passed. Startup and reload issued zero lighting commands. [Repeatable upgrade rehearsal](../tests/rehearse_upgrade.py)

Physical response, native fade timing and independent professional usability remain open. The sections below record earlier measurements from the local and first public beta.

**Local beta.1 baseline, 1 December 2026.** The local candidate is suitable for owner evaluation in the simulator and an isolated Home Assistant installation. The programming and automation paths are operational. Physical fixture qualification, independent professional usability and hosted distribution checks remain open.

## Public beta.2 validation

The initial public build adds Marketplace metadata, the official project and issue links, a local copy of the GPL for directory installation, and release artifact generation. The founder authorised the public repository and experimental beta. The pre-release and the Actions run linked from its commit identify the exact public source and verification. Sections below record the earlier, separate baseline measurements. CPU timings and the soak measurements refer to that local run. [Public beta release](https://github.com/danoev/GrandHA/releases/tag/0.1.0-beta.2) · [Hosted verification runs](https://github.com/danoev/GrandHA/actions/workflows/checks.yml)

Local beta.2 verification passed 109 tests on each of Core 2026.11.0 (45.60 s) and Core 2026.11.3 (44.25 s), with five upstream warnings in each run. All 13 frontend tests passed, along with the synthetic-fixture browser workflow, the authenticated installed-panel browser check, Ruff, mypy and bundle checks. Official Core 2026.11.0 hassfest ran all 24 validators and reported zero invalid integrations. An earlier run exposed a test timing assumption after restart: the switch can register before the owning template-light platform reports colour and transition support. The installed test now waits for fixture capability readiness before resaving its chase. The two full passes include this change.

## What was built

The installable directory contains a HA configuration flow, admin sidebar, authenticated APIs, capability-aware patch and dynamic switch platform. The Programmer stores sparse individual fixture values. The library supports groups, presets, fixed looks, linked effects and sequences. A monotonic scheduler runs compiled snapshots independently of the browser, through a shared rate-limited dispatcher. Managers can assign those definitions to event pages or use the same entities in HA automations. Named layouts store logical fixture positions. Bounded preview, Release and Restore Normal Lighting share the same ownership and command guards. [Product specification](PRODUCT_SPEC.md) · [Architecture](ARCHITECTURE.md)

A separate loopback simulator drives the same panel, compiler, repository and engine with sixteen synthetic lights. The versioned source includes editable frontend modules, tests, CI, screenshots, documentation and community reporting forms. Settings includes local drafts, reviewed environment copy and an owner-configured GitHub destination. The approved GPL-3.0-only text and project notice accompany the install archive. [Demo](../demo/README.md) · [Licensing review](LICENSING_REVIEW.md)

## Verification record

Runs used macOS arm64, Python 3.14.2, Node 24.22.3, Prettier 3.6.2, Playwright 1.57.0 for the demo, Playwright 1.65.2 for the installed sidebar, and Chrome 158.0.8127.37. Python tools were pytest 9.2.0, pytest-asyncio 1.5.0, coverage.py 7.18.0, Ruff 0.17.6 and mypy 2.4.1.

| Check | Result and scope |
| --- | --- |
| Core 2026.11.0 | **109 passed, 0 failed, 0 skipped**, 44.88 s, including authenticated clean-process tests of the locally built install ZIP. |
| Core 2026.11.3 | **109 passed, 0 failed, 0 skipped**, 44.59 s, in its own Python environment. |
| Frontend model | **13 passed, 0 failed, 0 skipped**. Includes selection order, sparse values, privacy allowlisting and validated destinations. |
| Browser, synthetic fixtures | Passed the full Chromium workflow, including store/recall/update, ten-second chase, linked presets, manual cues, executor pages, live re-audition and feedback download/copy. Tested 390, 768, 1024, 1440 and 1920 px widths. |
| Browser, installed integration | Passed in the real HA 2026.11.0 frontend using an authenticated temporary test owner. The bundled panel opened, listed discovered fixtures and patched a template light without switching it on. |
| Code checks | Ruff passed. Mypy passed across 13 component modules. Frontend formatting and bundle freshness passed. The install ZIP passed integrity, version, resource and licence checks. |
| Official metadata validation | Upstream Core 2026.11.0 hassfest executed locally. Its outstanding error is the required manifest documentation URL. Verified host/maintainer information is still needed for repository-specific metadata and hosted HACS checks. The GitHub Actions workflow has been prepared and its individual checks exercised locally. |
| Hardware, external user and hosted release | Zero physical device records, zero independent professional reviews and zero external submissions. Trial and evidence-recording instructions are provided. |

Each Core run emitted five deprecation warnings in installed HA/backoff dependencies. On this macOS host, Core's camera-related startup logged missing system ffmpeg and libturbojpeg. The installation trace checks GrandHA's own log entries for errors. The component uses neither system library. Running CI and installing through a hosted Marketplace repository require an official remote.

### Coverage and stability

Coverage on the minimum-version in-process suite was **84%**, with 1,826 statements and 812 branches in scope. Compiler 96%, dispatcher 97%, playback engine 88%, repository 93%, fixture adapter 88%, validation 85% and runtime 78%. The separate HA child processes and browser applications were outside the Python coverage collector. This accounts for low entry setup/switch coverage and 0% for the config-flow module in this metric, even though the installed test completed that flow through HTTP.

A final 120.148-second synthetic soak exercised two disjoint runs on twelve fixtures with delayed responses, 39 restarts and 16 deliberately failed calls. Of 597 attempts, 581 succeeded. The largest sampled pending queue was 11 and the largest sampled GrandHA task count was four. Stop All took 0.3 ms with the tested stop policy. No named engine tasks, in-flight requests or pending work remained at teardown. A separate clock-jump test advanced ten days and checked that the engine skipped stale output. These runs establish bounded behaviour in those conditions. Multi-day real-time memory profiling and household radio loading remain unmeasured. [Soak driver](../tests/soak_engine.py) · [Engine regressions](../tests/test_engine.py)

### What the installed tests demonstrated

- The setup flow, patch, group order and switches survived restart; the entry came back idle. An ordinary resident could not invoke admin programming/control through WebSocket or REST. The supported HA automation context could control saved programming.
- Six synthetic fixtures received alternating red/green targets at 60%. A preview restored a previously lit fixture's colour and brightness and other targets' off states. Actual HA playback continued after all programming WebSockets disconnected.
- The same saved Christmas UUID started through the assigned executor target, stopped through its HA switch and started again from a genuine time-triggered automation saved through the normal automation-editor endpoint. The backend and switch agreed.
- A three-cue sequence recorded distinct per-fixture values in Blind, played through a manual Go, HA Next Cue and a warm-white Kelvin cue, then restored the two participating template lamps. An unrelated lamp retained its state, attributes and last-changed timestamp.
- The runtime removes the sidebar on unload and rejects unavailable control paths. Changed or removed bindings, manual takeover, aggregate membership changes and late requests receive separate engine or adapter tests. References block deletion until an assigned executor is unassigned. [Full acceptance matrix](ACCEPTANCE.md)

## Decisions and remaining limits

The beta uses finite leased snapshots for live Programmer auditions. Applying edits releases the existing preview and acquires a new lease. A running saved show keeps its compiled definition until restarted. Named playback pages provide initial seasonal organisation. Static looks and sequences share the effect repository and switch implementation. Rich collection archives, UI import, distribution preset objects, masters, temporary automatic resumption, embedded dynamic cues and native effect acceleration remain in the roadmap. The logical grid stores cell positions, independently of fixture order. [Design review](GAP_ANALYSIS.md) · [Roadmap](ROADMAP.md)

The host's reported capabilities, previous state and externally attributable changes constrain restoration. Native transition shape, optical colour and real bridge performance need testing with physical lamps. A short isolated soak cannot predict indefinite memory use or device behaviour. The original provisional MIT proposal was superseded by the founder's approved GPL-3.0-only decision. The name has not been formally cleared. The subsequent publication decision is recorded in the beta.2 licensing addendum. Main catalogue submission remains a separate decision. [Compatibility register](COMPATIBILITY.md) · [Beta review rubric](BETA_TESTING.md)

## Owner handoff

Start with the [demo walkthrough](../demo/README.md). For an isolated Core installation, add the official custom Marketplace repository, enable pre-releases, install the numbered beta, restart, then add GrandHA through Devices & services. The owner walkthrough covers real-light preview, exact chase timings, an executor, an ordinary automation and returning the affected lights to household control. The next verification milestone is a small physical compatibility trial and an independent professional evaluation. [Installation and rollback](INSTALLATION.md) · [Owner walkthrough](USER_GUIDE.md) · [Reproducing the checks](DEVELOPMENT.md)
