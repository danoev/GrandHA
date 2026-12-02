---
name: GrandHA Programmer
description: Technical lighting programming workstation for Home Assistant.
colors:
  canvas: "#191d1c"
  surface: "#222624"
  raised: "#2b302e"
  rule: "#444c48"
  ink: "#eef1ee"
  secondary: "#b0bbb5"
  selection: "#a8cbd6"
  live: "#f2bd76"
  stop: "#ffaea6"
typography:
  interface: { fontFamily: "system-ui, -apple-system, sans-serif", fontSize: "14px", lineHeight: 1.45 }
  section: { fontFamily: "system-ui, sans-serif", fontSize: "16px", fontWeight: 650 }
  reading: { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontFeature: "tabular-nums" }
spacing: { small: "4px", control: "8px", related: "12px", panel: "16px", column: "24px" }
rounded: { key: "3px", status: "2px" }
components:
  object-key: { backgroundColor: "{colors.raised}", textColor: "{colors.ink}", rounded: "{rounded.key}" }
  selection: { textColor: "{colors.selection}", rounded: "{rounded.status}" }
---
## Overview

The owner selected Concept A as GrandHA’s visual foundation. The Programmer combines its numbered technical worksheet with Concept B’s spatial fixture view and contextual colour controls. Concept C is the reference for a separate live Playback wing. The owner approved this direction for 0.1.1-beta.1. The release demonstrates it on the same six-pendant patch as the studies. [Consolidated Programmer and screenshots](docs/design/consolidated/README.md) · [Preserved studies](docs/design/concepts/README.md)

## Colors

The dark desk uses graphite surfaces and cool blue selection. In Home Assistant light mode the same roles resolve to pale grey, white and dark blue. Amber identifies Live Preview and Release. Coral identifies stop and failure. Saturated swatches represent actual colour data. Keep the colour value or white-channel reading beside the swatch. Selection uses a numbered marker, a row tint and a pressed state. A running preview explicitly names its targets. Engine connection, active saved playbacks and the Programmer's preview lease are separate signals. [Theme tokens](frontend/src/programmer-shell.css)

## Typography

Use the system sans for fixture names, action verbs and headings. In the register use tabular numerals for positions, fixture numbers, intensity and channel data. A padded fixture number identifies a patched light. A selection ordinal identifies its place in an ordered subset. Preserve fractional cue numbers and units on seconds, percentages and Kelvin. Keep error messages in ordinary sentence case and name the rejected value or target. Use local system fonts for both themes.

## Layout

Use the available Home Assistant panel width. On a desktop, Groups & Presets occupies the left rail, the fixture register the centre and Attribute Controls the right rail. Keep fixture numbers, selection order, HA reported output and programmed values aligned. Long group and preset names wrap. Effect Timeline sits immediately below the register. Keep recording controls in reach as the work area scrolls. On a phone the register comes first and the jump bar links directly to recording.

Worksheet, Layout and Split share one ordered selection, sparse fixture data, working effect and physical preview lease. The browser remembers the presentation preference. Split places the surfaces side by side when the central workspace is wide enough. A named layout places patch UUIDs on a logical grid and may span multiple HA areas. Selecting **Select row by row** explicitly derives an order from the coordinates. Effect distribution follows its ordered targets.

Use an extra row of workspace navigation on tablets and a keyboard-operable menu on phones. Use the available panel width, including when the Home Assistant sidebar is open. Reflow controls before shrinking their labels. Long registers, pools and spatial layouts can scroll locally. Preserve their scroll position and keyboard focus after selection or a backend refresh. Use visible labels and 44 px touch targets where practical.

## Elevation & Depth

Use fine rules or a change in surface to identify the working areas. Reserve a persistent, explicitly labelled banner for an active preview. A layout coordinate, a bank of physical-style keys and the active selection can justify an outline. Shadows, glow and ornamental nested cards compete with the output colours.

## Shapes

Use square-ended tracks, 3 px corners on keys and a clear focus outline. Keep the original GrandHA mark. A meaningful fixture row or preset can repeat dozens of times. Distinguish objects by their number and name. Preserve null, unsupported, unavailable and genuine zero as separate values.

## Components

| Pattern | Operator contract |
| --- | --- |
| Fixture register and layout | Show number, name, selection order, reported state, blind attributes and any active playback ownership. Preserve ordered selection and keyboard toggling. A reported value is the latest Home Assistant observation. |
| Group and preset pools | A group recalls an ordered selection. Applying a preset writes its attributes into the current blind selection. Show relevant intensity, white or colour and keep other objects quiet. Search must preserve the selection outside the results. |
| Attribute Controls | Show common or mixed values and the number of compatible targets. A colour picker, HSV, RGB and HEX edit the RGB component. V scales RGB channels. Intensity writes Home Assistant brightness independently. Preserve untouched RGBW/RGBWW white channels per fixture. Kelvin uses advertised limits. Set writes to the Blind buffer. |
| Effect Timeline | Render each fixture’s target colour, level and timing from the backend compiler. The ruler measures seconds. Screen simulation uses the same plan across the worksheet and plot. Distinguish the look being staged from an independent chase pattern and its chosen targets. |
| Detailed effect editor | Keep palette order, distribution, phase, stagger, fade and hold distinct. Show seconds and actual compiled frame timing. Manual cues wait for Go. Preview colour and transitions are screen approximations. A new compile follows an edit. |
| Store, Recall and Update | Name the object type and destination. A stored cue or look can contain multiple fixture values. Update the recalled revision through the existing confirmation. Clear selection, clear values and clear programmer have different scopes. |
| Cue sheet and executor | In the next phase extend the existing cue table and numbered page assignments. Identify the editing selection independently from the engine's current cue. Display a state or timing only when the backend supplies it. |
| Live control | Blind is the starting state. Explicit confirmation starts a bounded snapshot. Changes stay in the buffer until reapplied. Release ends the preview. Stop All uses each playback's stop policy. Restore Normal Lighting requests restoration for eligible fixtures owned by active GrandHA runs. |
| Dialogs and errors | Retain existing confirmation, conflict and reconnect paths. Show keyboard focus and a way to cancel. Pair warnings with text, including unsupported attributes and device availability. Disable commands when their prerequisites are missing. |

## Do's and Don'ts

- A red preset represents programmed red. A selected red fixture retains its red swatch and gets a separate selection ordinal.
- A stored executor assignment can exist while the engine is idle. Only a returned playback record can supply an active status.
- Use colour interpolation for an actual captured lighting effect. Keep headings, separators and ordinary action keys free of gradients.
- Give the operator the supported timing controls and the measured or compiled result. Omit controls for unimplemented masters, wings, tracking and nested effects.
- Keep meaningful repeated fixture keys and numbered pools when a generic design detector objects to their repetition. Evaluate with keyboard, touch and a populated library. [Design checks](docs/design/TOOLING.md)

## Playback and outstanding decisions

Playbacks already assigns stored looks, effects and sequences to numbered executors on named pages. It exposes Start or Go, Stop, run status and cue information from the engine. Concept C guides a later visual treatment here. The primary Programmer uses a contextual intensity control.

Playback intensity and speed masters are roadmap items. A recorded 60% fixture at a future 50% intensity master would request 30%. The master must scale only the active GrandHA-owned targets and respect command limits, takeover and restoration. The saved values retain their recorded level.

The owner approved the consolidated Programmer for public beta 0.1.1-beta.1 on 2 December 2026. Physical fixture trials should inform the next review of Split beside the Home Assistant sidebar and whether operators need adjustable widths. Overview, Patch, the standalone Layouts editor, Library, Sequences, Playbacks and Settings retain their previous visual treatment. A wider redesign and future publications require their own review. [Development roadmap](docs/ROADMAP.md)
