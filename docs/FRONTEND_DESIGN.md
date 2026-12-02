# Sidebar and Programmer design

## Selected Programmer direction

The 0.1.1-beta.1 Programmer uses Concept A’s workstation layout, Concept B’s spatial plot and colour editing, and one shared working buffer. The separate Playbacks workspace remains the destination for executor assignments. Physical testing will inform a wider visual rollout. [Consolidated working example](design/consolidated/README.md) · [Three working studies and screenshots](design/concepts/README.md) · [Historical Programmer review](design/REVIEW.md)

## Workspace responsibilities in 0.1.1-beta.1

The integration ships one self-contained module. The desktop workspace brings numbered group and preset pools, fixture selection, attribute controls, recording and physical output controls together. Overview provides the first-run patch entry. Users can open the Programmer directly from the workspace navigation. Home Assistant supplies authentication and its theme. Labels, fixture numbers and selection ordinals accompany colour rather than relying on swatches alone.

| Workspace | Main task |
| --- | --- |
| Overview / Patch | Discover eligible lights, inspect reported state, patch deliberately, change numbering and overrides, identify a fixture. |
| Programmer | Select a group or layout, programme per-fixture attributes, store, recall, update, simulate and audition. The Blind/live indicator and Release sit near physical controls. |
| Layouts | Place fixtures into logical cells by dragging, selecting a destination or entering a row and column. |
| Library | Edit groups, presets and effect definitions, including linked group/preset references and fixed values. |
| Sequences | Find and edit ordered cues. Include a cue for adjustment in the Programmer. |
| Playbacks | Choose an occasion page, assign saved definitions to executors and operate the authoritative backend. Inspect active runs and release affected lighting. |
| Settings | Inspect engine diagnostics, adjust limits, export programming and access Help & Community. |

## State and interaction

The ordered selection, temporary values per fixture, saved source object and compiler preview have different lifetimes. Selecting a lamp changes only the selection. Each tile shows whether the fixture is selected and which values are programmed. Clear Selection keeps values, Clear Values removes the selected fixtures' temporary data, and Clear Programmer resets the temporary look. Update names the recalled destination. Saving with a stale library revision requires reviewing the stored version before reapplying an edit.

A common preset is applied to the current selection. Later per-fixture colour changes replace its colour representation and retain other programmed attributes. The sparse recording stores only touched values. Choosing a linked preset in the effect editor instead keeps the preset UUID until compilation. Controls expose supported colour and white channels and applicable timing choices. Compilation resolves the complete selection and presents warnings before live playback.

Live Preview takes an explicit snapshot of the current Programmer look. Applying revised values requires a deliberate new snapshot through the same bounded backend. A saved effect is independent of that lease. A selected executor page is passive until the operator starts a playback. The view subscribes to backend changes and retrieves authoritative state on reconnect. Playback availability, stale revisions and unavailable fixtures must remain visible even when an editing panel is open.

The tablet presentation retains large playback controls. Narrow spaces stack related controls and offer a collapsible workspace menu. Fixture layouts keep their two-dimensional positions within a horizontally scrollable grid. Text buttons and numeric placement offer alternatives to colour-only indicators and drag gestures. The synthetic browser checks cover Chromium at five widths. Independent screen-reader, touch-device and professional operator assessments remain open. [Frontend build and checks](../frontend/README.md) · [Beta testing](BETA_TESTING.md)
