# Architecture

## From patch to playback

1. **Integration lifecycle.** The UI config flow creates one entry. Process-scoped handlers expose an authenticated WebSocket API and six actions. Each loaded entry creates a runtime, initialises subscriptions and switches, then exposes the ready runtime and its admin sidebar panel. The panel loads a versioned, bundled module from Home Assistant's HTTP server. Reload discards runtime ownership and recreates entities from storage.
2. **Fixture resolution.** The patch holds GrandHA UUIDs and, where available, Home Assistant entity registry IDs. Resolution combines entity, device and area metadata with current state and advertised colour modes. It also expands known light-group membership. Registry-bound lights survive renames. Removed bindings become orphaned and require deliberate reassignment. A state-only entity can only be tracked by its entity ID.
3. **Programming repository.** `Repository` uses a Home Assistant `Store` with atomic writes. Its schema-v2 document contains a revision, settings and UUID maps for fixtures, groups, presets, effects (including sequences), layouts and executor assignments. Both the HA Store envelope and individual record envelopes remain at version one. Group and per-fixture references are validated together. An executor references an effect UUID. Its display number is unique within its named page. Writes validate types, references and bounds, require the expected revision, and verify readback before acknowledgement. A referenced object cannot be deleted. A malformed record or unknown schema prevents library activation and preserves the file for recovery. Loading a valid original schema-v1 library assigns missing pool numbers and initialises the two new collections. It persists the migration once, preserving UUIDs and incrementing the revision.
4. **Compilation.** The pure-Python compiler resolves a target group and referenced presets at start time. It returns a single-cycle plan and the compatibility and timing warnings. Running playbacks retain their compiled targets and values through later edits. Physical capability and availability are checked again at dispatch where relevant.
5. **Scheduling and output.** One engine serves normal switches, actions, Identify and live preview. It acquires all selected fixture identities and known aliases, captures reported starting values and schedules against the event loop's monotonic clock. Each output passes through the one bounded dispatcher and Home Assistant's standard light actions.
6. **Frontend.** A native custom element receives HA's authenticated `hass` object. The editor holds draft data, selection order and simulation position locally. It subscribes to backend invalidations and obtains authoritative snapshots on changes and reconnects. The simulator visualises compiled frames. Playback continues on the server when the panel closes.
7. **Demo.** A separate loopback-only process binds the panel to an in-memory fixture adapter. Its synthetic lights and transport are outside the installation folder. No demo mode exists in the installed control path.

## Effect timing

The first step is eligible at playback start. A fade step schedules a native transition and reserves fade time plus hold time. Step mode reserves only hold time. A stagger adds `(fixture_count − 1) × stagger` to the step so the last member has time to complete. Each requested frame has an absolute deadline. A late scheduler moves to the current frame. Superseded or expired output is discarded.

For a palette with P entries, repeating distribution uses `(position + fixture_index) mod P`. Synchronised output uses a common position. Spread places the endpoints at the first and last fixture, with offset `floor(i × (P − 1) / (F − 1) + 0.5)` for F > 1 and zero for one fixture. Direction controls the order of time positions. Fixture-order reversal is independent. Ping-pong traverses back to the beginning without duplicating endpoints.

A chase repeat means a complete progression through its configured direction cycle. A sequence repeat traverses its cues. A static look holds without periodic refresh. A maximum duration caps the run. Finite completion applies the same stop policy as a regular stop. A preview attempts restoration on its touched, still-owned fixtures and uses the preview time limit. Stop All uses each active programme’s policy. Restore Normal explicitly requests snapshot restoration for active programmes, including those configured to hold or turn off. Previously stopped runs have already released their snapshots.

A sequence carries the most recent programmed colour, intensity and power in cue order, including across repeat boundaries. Initially omitted attributes come from the fixture. When a cue is missed, the next cue can apply the intended values. The dispatcher suppresses redundant changes. The frontend fade is a visual approximation. Devices choose their own native interpolation.

## Programmer, manual cues and phase

A static look or cue can contain a common attribute map and sparse per-fixture overrides keyed by fixture UUID. The compiler overlays a linked preset, the step and each fixture's own attributes in that order. A new colour representation replaces the previous one. A fixture that has no programming in the entire sequence is excluded from ownership. A fixed recording keeps its fixture identities and sparse values. Linked group and preset changes take effect on the next compile. Sequences use the same execution plan and lease as effects.

Manual Go on an idle sequence activates cue one. Later Go actions advance from the current cue. Each cue holds until Go, the maximum duration or Stop. Go after the final cue releases a finite sequence at its repeat limit. A looping sequence wraps. In a timed sequence the next cue begins after the preceding fade, hold and any reserved stagger interval. Separate fade/hold values can be set for each cue.

Even phase advances fixture index i by i × T / N seconds for N fixtures and a cycle of T seconds. Alternating phase advances odd-indexed fixtures (index starting at zero) by T / 2. With a ten-second cycle and six fixtures, even phase gives 0, 1⅔, 3⅓, 5, 6⅔ and 8⅓ seconds. Alternating phase gives 0, 5, 0, 5, 0, 5. These options use a synchronised palette with zero stagger. The plan locates the frame at each fixture’s local time. A fixture starting mid-fade receives the frame target with the remaining native transition. In a hold it receives the target immediately. Physical response can trail the plan under rate limits. Fixtures excluded after loss are considered again on the next start.

## Limits and failure handling

| Resource | Default or bound |
| --- | --- |
| Global rate | 5 fixture targets/s, adjustable from 1 to 20 |
| Per fixture | 1 target/s, adjustable from 0.1 to 4 |
| In-flight calls | 2 across the integration |
| Pending work | At most 128 targets, one replaceable pending command per target |
| Playback | 16 simultaneous playbacks, 64 fixtures per effect, 128 total active fixture targets |
| Programme | 128 steps per effect, 10,000 finite repeats, maximum duration 7 days |
| Library | 256 fixtures, 256 groups, 512 presets, 256 effects, 64 layouts, 512 executor assignments |
| Preview | 60 seconds, adjustable from 1 to 120 |
| API writes | 128 KiB per programming request |

Known aggregate members count toward rate accounting. Immediately before dispatch or restoration, a changed entity identity or changed aggregate membership invalidates the captured binding. Per-fixture limits may further restrict a light. A call failure marks that fixture unavailable for the run. The effect either continues with remaining targets or stops according to its policy. An identified external takeover stops the affected playback and protects the manually changed lamp from restoration. Unattributed telemetry is insufficient to reconstruct a user's intent. An already-sent device transition can outlive the scheduler. Stop cleanup has a 15-second deadline and individual in-flight service calls have an eight-second timeout. Unload cancels work and relinquishes ownership. The beta does not resume output on startup.

## Versioned interfaces

The `lighting_studio/` WebSocket namespace has `bootstrap`, `subscribe`, `mutate`, `control` and `export` commands. The bootstrap response contains `api_version`, `revision`, resolved fixtures, discovered lights, programming, active playbacks, settings and diagnostics. Mutations name a collection, supply save/delete and carry the expected revision. Control accepts specific operations and validated payloads. The export format preserves schema version, object IDs and references. An import/merge endpoint is deferred.

All programming commands require a Home Assistant administrator. Switches and HA actions validate the caller separately. Trusted internal automation contexts can control saved effects. Code never accepts a caller-selected Home Assistant service or an arbitrary entity as an effect target. Downloadable diagnostics omit household identifiers. Programming exports retain them.

## Home Assistant interface verification

Core 2026.11 uses `probatio` schemas. The adapter uses `panel_custom.async_register_panel`, `StaticPathConfig`, `async_register_static_paths`, supported WebSocket decorators, data on the config entry, HA entity and area registries, and `Store`. Scope-dependent HA access lives in the adapter. The switch uses the current entity service context for authorisation. Some HA Store failures are logged internally, so GrandHA checks saved data after writing.

The installed Core inventory has no integration named `lighting_studio`; the clean runtime had no `grandha` panel before setup. The public HACS defaults list was also checked for the proposed names. Arbitrary private integrations can register custom routes, so setup checks for an occupied route before registering it.

[Config entries](https://contributors.home-assistant.io/core/integrations/config-entries/) · [Light capabilities](https://contributors.home-assistant.io/core/entities/light/) · [Integration actions](https://contributors.home-assistant.io/core/integrations/actions/) · [Custom panels](https://contributors.home-assistant.io/frontend/custom-ui/panel/) · [Extending the WebSocket API](https://contributors.home-assistant.io/frontend/extending/websocket-api/) · [Core 2026.11.0 panel implementation](https://github.com/home-assistant/core/blob/2026.11.0/homeassistant/components/panel_custom/__init__.py) · [Core storage helper](https://github.com/home-assistant/core/blob/2026.11.0/homeassistant/helpers/storage.py)
