# GrandHA acceptance evidence

GrandHA has three software test environments. Component tests exercise the compiler, dispatcher, storage and playback policies with controlled failures. The standalone browser suite drives the panel against six simulated RGBWW kitchen pendants. The Home Assistant Core suite installs the integration in a clean temporary home and observes actual service calls, registry entries and states backed by template lights. Physical-device observations and an independent lighting programmer's review remain open. [Compatibility register](COMPATIBILITY.md) · [Beta test protocol](BETA_TESTING.md)

## Original engineering scenarios

| Scenario | Observable result and evidence |
| --- | --- |
| A · Installation | The clean Core setup lists GrandHA as a config-flow handler and accepts configuration without YAML. The panel registers, serves its bundle and opens in the authenticated HA frontend. Initial playback is empty, the synthetic lamps stay off and the runtime test checks component error logs. [Core runtime] · [HA browser] |
| B · Fixture patch | Patch rows expose registry identity and capability hints. Component tests cover on/off, dimming, RGB, Kelvin and raw white channels, unsupported values and transition fallback. An actual bulb's advertised capabilities and visible response still need device-level observation. [HA adapters] · [Panel model] · [Engine] |
| C · Christmas chase | Six ordered fixtures alternate red/green at 60% brightness. Two seconds of fade and three seconds of hold per step produce a ten-second cycle. Tests inspect the compiled frame order, transition arguments, ongoing playback, subsequent colour and Stop. Physical fade shape and synchronisation await device testing. [Core runtime] · [Engine] · [Programmer browser] |
| D · Browser independence | The test closes every programming WebSocket, observes the next palette step through HA, reconnects and finds the same running effect. [Core runtime] |
| E · Automation | HA switch services start and stop a saved effect. An automation saved through the HA editor's configuration endpoint starts it from an actual time trigger. [Core runtime] · [Automation instructions](AUTOMATIONS.md) |
| F · Finite playback | A finite effect reaches completion and its HA switch returns to off. Scheduler tests check that completed effects stop issuing commands and held static values avoid repeat sends. [Core runtime] · [Engine] |
| G · Conflict prevention | Overlapping starts obey the reject or replace policy. Tests also cover aggregate/member overlap, simultaneous disjoint runs, failed replacement and Stop All during an in-progress replacement. [Core runtime] · [Engine] |
| H · State restoration | A live preview restores one previously lit target's colour and brightness and returns the other targets to off. Tests protect manual overrides and changed bindings from stale restoration. Actual device convergence and white-channel fidelity require hardware observation. [Core runtime] · [HA adapters] · [Engine] |
| I · Unavailable fixture | Injected loss exercises skip-fixture and stop-playback policies. Tests also exercise a target becoming incompatible, aggregate membership changing, a stalled service call and removal of its queued work. [Engine] · [HA adapters] |
| J · Restart and persistence | A full Core restart retains the ordered group and saved switch identity, with playback idle. Storage tests reload sparse values, linked references, layout coordinates and seasonal executor assignments. [Core runtime] · [Store] |
| K · Integration unload | Disabling the entry during playback removes the panel and rejects later control. Adapter and engine tests cancel queued and in-flight operations, release ownership and check for surviving GrandHA tasks after repeated stops. A command already accepted by an external bridge can complete at that bridge. [Core runtime] · [HA adapters] · [Engine] |
| L · Network limits | An infeasible schedule raises a compile warning. Transport tests exercise global and per-target pacing, coalescing, deduplication, fairness and expiry. The timed overload run checks bounded pending/in-flight work and clean shutdown under delayed service and injected failures. Its measurements describe software dispatch. [Engine] · [Overload run] |

### Persistence and dispatch checks

The store tests race two writes at one library revision and check that precisely one wins. They simulate a failed disk save, verify that memory still reflects the stored revision, migrate earlier data with stable UUIDs, preserve unreadable or future data and reject deletion of referenced objects. The dispatcher tests include jump-ahead scheduling after a long event-loop delay, command cancellation on unload and restoration paced through the shared queue. [Store] · [Engine] · [Dispatcher source]

## Professional workflow scenarios

| Scenario | Observable result and evidence |
| --- | --- |
| A · Static look | In the browser, select the Kitchen group, apply red and 60% presets, apply green to even fixtures, store, clear and recall. Each fixture retains its programmed colour and intensity. [Programmer browser] · [Engine] |
| B · Dynamic effect | The browser's Christmas workflow uses the six simulated RGBWW pendants, previews the ten-second alternating chase, stores it, assigns an executor and operates playback. The real Core trace independently checks the transition, service and stop behaviour with template lights. [Programmer browser] · [Core runtime] |
| C · Reusable programming | After editing a linked preset, a fresh compile or restart uses the changed value. An existing run continues its originally compiled values. [Programmer browser] · [Engine] |
| D · Blind programming | Programme, store and recall a look while the simulator command counts stay unchanged. The Core test records per-fixture values and compiles the plan while the target HA states remain off and no playback exists. [Programmer browser] · [Programmer runtime] |
| E · Cue recording | Record Arrival, Party and Warm White as three sparse cues. Browser Go advances the numbered cues. Engine tests exercise both manual Go and timed progression, ownership, finite completion and carry-forward of intentionally omitted values. [Programmer browser] · [Programmer runtime] · [Engine] |
| F · Manual and automation agreement | In one installed-Core trace the backend starts the Christmas executor’s assigned programme, its HA switch reports on, the switch stops it, and a real time-triggered HA automation starts the same UUID again. The panel snapshot and switch agree. A separate Chrome run drives the actual executor control against the simulator. [Programmer runtime] · [Core runtime] · [Beta script](BETA_TESTING.md) |
| G · Seasonal operation | The Christmas executor page stores its assignment. Restore Normal Lighting releases its affected fixtures. The Core test compares an unrelated light's state, attributes and last-changed timestamp before and after. [Store] · [Programmer browser] · [Programmer runtime] |
| H · Professional usability | **Awaiting an independent reviewer.** The beta rubric covers fixture selection, programmed versus live values, record/recall, preset discovery, cues versus effects, playback and safe release. Record unprompted completion, assistance and recovery at each step. [Review rubric](BETA_TESTING.md) |

## Community and feedback

Settings → Help & Community provides a private draft, local Markdown download and a separately reviewed environment summary. The browser checks the downloaded filename, visible summary, clipboard contents and absence of external feedback links in the unconfigured build. Unit tests check canonical repository URLs and the removal of private fields and local version suffixes. The repository includes separate feature, bug, beta feedback and device compatibility forms. In the configured public build the form targets use the official repository. Actual issue submission requires the operator to review the form and deliberately submit through GitHub. [Community browser] · [Community unit tests] · [Issue forms] · [Governance](../GOVERNANCE.md)

[Core runtime]: ../tests/test_homeassistant_runtime.py
[HA browser]: ../tests/browser_homeassistant.py
[HA adapters]: ../tests/test_ha_adapters.py
[Store]: ../tests/test_repository.py
[Engine]: ../tests/test_engine.py
[Dispatcher source]: ../custom_components/lighting_studio/dispatcher.py
[Overload run]: ../tests/soak_engine.py
[Panel model]: ../frontend/tests/model.test.mjs
[Programmer browser]: ../frontend/tests/professional.mjs
[Programmer runtime]: ../tests/test_programmer_runtime.py
[Community browser]: ../frontend/tests/browser.mjs
[Community unit tests]: ../frontend/tests/programmer.test.mjs
[Issue forms]: ../.github/ISSUE_TEMPLATE/
