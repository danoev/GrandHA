# GrandHA

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users and purpose

A lighting programmer builds an evening's looks on a desktop, operates them from a tablet, then returns the house to ordinary lighting. A Home Assistant enthusiast may start with a guided red-and-green Christmas chase, schedule it through December and recall it the following year. Both use the same fixtures, stored objects and playback engine. Other occasions include Halloween, dinners, garden events, birthdays, bedroom lighting and short household notifications.

The primary audience is lighting professionals working with their own home lights. The product must also be learnable on the first session by someone who understands their home and has never operated a console. Ordinary wall controls, scenes and household automations continue to have a role.

## Programming workflow

1. **Patch.** Choose Home Assistant light entities, give fixtures stable numbers and names, inspect their advertised attributes and organise them into ordered groups or a logical layout.
2. **Select.** Select a group, a spatial order or individual fixtures. Odd/even and reverse act on the ordered selection. The selection identifies where the next edit goes.
3. **Programme.** Set intensity, colour, temperature, white channels or power where supported. The Programmer retains each fixture's explicitly edited attributes when the selection changes. In Blind, changing these values sends no light commands.
4. **Store.** Capture a fixed look, a preset, a cue in a sequence or a step effect. A referenced preset can change future compiles. A fixed look retains the captured values. Recall brings programming back into the working buffer.
5. **Play back.** Simulate a compiled plan on screen. A separate live operation can take temporary control of real fixtures. Assign a saved definition to a numbered executor on an occasion page, start it or advance manual cues with Go. Stop All uses each run's configured stop behaviour. Restore Normal Lighting requests the captured state of eligible fixtures touched by active GrandHA runs.
6. **Automate.** Address the saved effect or sequence through its Home Assistant switch and supported actions. The backend runs independently of the browser. A revised definition takes effect on a fresh start or restart. Nobody needs to leave a tablet awake for an evening's lighting.

Selection order, programmed values, saved objects and actual output must be distinguishable. A programmer should be able to make six fixtures red at 60%, turn the even positions green and still record all six. A seasonal group should remain available after its executor stops. [Programming guide](docs/USER_GUIDE.md) · [Home Assistant automations](docs/AUTOMATIONS.md)

## Operating constraints

GrandHA uses Home Assistant light services, a bounded dispatcher and each integration's reported capabilities. Real transitions, colour matching, latency and white-channel restoration depend on the lamp and bridge. Displayed simulation is an approximation. The backend controls ownership, compatibility, timing and bounded preview leases. A manual takeover, a changed binding or an unavailable fixture can limit restoration. A browser should report what the engine knows and retain a reachable stop or release path. [Architecture](docs/ARCHITECTURE.md) · [Compatibility evidence](docs/COMPATIBILITY.md)

The installed panel uses the local authenticated Home Assistant session. The standalone development demo uses in-memory synthetic fixtures and the actual GrandHA compiler and engine. Screenshots for sharing use synthetic names, rooms and values. Issue forms and clipboard export require deliberate operator actions. [Demo](demo/README.md) · [Private reporting](SECURITY.md)

## Product principles

- **Keep the Programmer central.** Reusable presets, ordered selection, cue recording, timed effects and executor assignments should form one discoverable workflow. Each operation should name its scope and destination.
- **Make output intent explicit.** Editing, simulating, applying a temporary live look and running a saved programme have different consequences. Communicate those states using words as well as colour.
- **Support different working positions.** On desktop, inspect selection, attributes and destinations together. On tablet, provide reliable touch controls for live operation. On a phone, preserve the active selection, preview and stop controls even when panes are collapsed. Keep labels, keyboard focus and operation available without relying on swatches alone.
- **Respect household control.** Bound outgoing requests, release ownership and expose observed limitations. The operator should know which fixtures a restore can affect before requesting it.

## Identity and development direction

GrandHA is an independent GPL-3.0-only project. Industry concepts such as presets, phase, cues and executors give experienced operators a shared vocabulary. GrandHA supplies its own identity, graphics, interface arrangements and examples. Documentation records the independent-project and trademark statements. [Branding](docs/BRANDING.md) · [Licence](LICENSE)

The selected Programmer pairs a technical worksheet with a logical fixture layout and shared attribute controls. The owner approved that implementation for the 0.1.1-beta.1 public beta and physical evaluation. Future work can extend approved patterns across Patch, layouts, the object library, cue sheets, executor pages and diagnostics. Richer effects, recipe-like reuse and masters require separate engine research and validation. Physical compatibility and professional familiarity depend on independent observation. [Roadmap](docs/ROADMAP.md) · [Beta testing](docs/BETA_TESTING.md)
