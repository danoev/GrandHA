# GrandHA product specification

## First beta

GrandHA is a local Home Assistant programming workspace for people creating lighting for a dinner, party, seasonal display or temporary installation. A lighting programmer can work in fixture order, record a sparse look and operate cues from a tablet. A household member can start a saved programme from an ordinary automation. Everyday controls remain available between events. Installation, editing, selection and saving begin with no output.

| Object | Meaning and identity |
| --- | --- |
| Fixture | Explicitly patched HA light with a stable GrandHA UUID, fixture number, registry binding when available, capabilities and limits. |
| Group and layout | A group records fixture order. A grid positions fixtures for selection. Different layouts can share a patch. |
| Preset | A numbered, named collection of explicitly programmed intensity, power, RGB/white or Kelvin values. |
| Programmer | Temporary selection, selection order, per-fixture values and the source of a recalled cue. Clearing a selection preserves its programmed values. |
| Static look | A fixed set of fixture-specific attributes. Colour, intensity and power can be recorded independently. |
| Effect | A reusable, stored dynamic definition with ordered steps, target selection, compatibility, fade, hold, repeat and stop behaviour. References to groups and presets resolve at compilation. |
| Cue and sequence | A named, optionally numbered cue stores sparse values and timing. A sequence orders cues and defines manual or timed playback. |
| Playback and executor | The engine owns an active compiled instance. A numbered executor on a named occasion page references a saved definition, including a look or sequence. Its switch operates the same instance. |

## Operator contract

1. Patch only intended lights. Inspect advertised capabilities and check the group's fixture order.
2. Work in Blind. Select a group, apply a colour and intensity, choose even members, give them another colour, store, clear and recall the result. Unprogrammed attributes are absent from the recording.
3. Distinguish a fixed recording from a linked definition. Updating a linked preset affects the next compilation. A running definition changes on explicit restart.
4. Simulate intended output locally from the compiled plan. Confirm a separate, bounded live audition with an explicit Release. Deliberate re-audition applies later draft edits. Saved playback is independent of the panel.
5. Record named cues and use Go or elapsed timing. For a two-step chase with two-second fades and three-second holds, the cycle is ten seconds. Even phase spaces local times over the whole cycle. Alternating phase uses zero and half a cycle.
6. Assign the saved object to a named occasion page. Select pages freely. Start, restart or stop through an executor, the active-playback list, an effect switch or an appropriate HA action. Stop All applies configured stop policies. Restore Normal attempts to restore snapshots still held by active GrandHA playbacks.
7. Keep Help & Community in Settings. Prepare structured reports locally, review the environment information and deliberately choose whether to open GitHub and submit a report. Separate project governance and licence decisions from control of lighting.

## Reliability and scope

The Home Assistant server owns compiled plans, fixture leases and rate limits. Every physical request uses the same bounded dispatcher. Unavailable lights, unsupported channels, conflicting fixtures and externally controlled targets need an explicit outcome. Elapsed monotonic time governs deadlines. A missing browser cannot hold a live preview indefinitely. Saved programming survives restart and remains idle until requested.

The initial spatial workspace is a logical grid. Event organisation uses named executor pages. A fixed Programmer recording supports all explicitly modified attributes and captures individual fixture differences. A preset stores values common to its selected fixtures. There is no master fader or unrestricted whole-house dimmer. The [roadmap](ROADMAP.md) schedules deeper linking, selection mathematics, masters, temporary overrides, tracking and native optimisations. [Workflow research](research/PROFESSIONAL_WORKFLOWS.md) · [Acceptance criteria](ACCEPTANCE.md)
