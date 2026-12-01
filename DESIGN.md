---
name: GrandHA Programmer
description: Proposed lighting programming workstation for Home Assistant.
colors:
  canvas: "#101419"
  surface: "#181e25"
  raised: "#202832"
  rule: "#35404c"
  ink: "#eaf0f6"
  secondary: "#a8b6c5"
  selection: "#a7cef3"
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

**Proposed for owner review.** The working example is the Programmer and the effect editor opened from it. The operator should see, in the same work area, which fixtures are selected, what Home Assistant last reported, and which attributes will be stored. In a six-lamp alternate look those can be three different answers. Screenshots and acceptance evidence belong to this proposal until the owner approves its use on other surfaces. [Review](docs/design/REVIEW.md)

## Colors

The dark desk uses graphite surfaces and cool blue selection. In Home Assistant light mode the same roles resolve to pale grey, white and dark blue. Amber identifies physical audition and release. Coral identifies stop and failure. Saturated swatches represent actual colour data. Keep the colour value or white-channel reading beside the swatch. Selection uses a numbered marker, a row tint and a pressed state. A running preview explicitly names its targets. Engine connection, active saved playbacks and the Programmer's audition are separate signals. [Theme tokens](frontend/src/programmer-shell.css)

## Typography

Use the system sans for fixture names, action verbs and headings. In the register use tabular numerals for positions, fixture numbers, intensity and channel data. A padded fixture number identifies a patched light. A selection ordinal identifies its place in an ordered subset. Preserve fractional cue numbers and units on seconds, percentages and Kelvin. Keep error messages in ordinary sentence case and name the rejected value or target. Use local system fonts for both themes.

## Layout

Give the Programmer the width of the panel. At the desk, put the fixture register beside the object pools and the attribute bank beside the step-effect controls. Keep Record and recall close to the bank. Put simulation and audition in the header and keep the application Stop All within reach as the work area scrolls.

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
| Attribute bank | Pair a native intensity slider with direct numeric entry. Show controls supported by the selection and identify mixed values. An explicit Set writes to the blind buffer. Changing the selection preserves other fixtures' values. |
| Effect and simulation | Keep palette order, distribution, phase, stagger, fade and hold distinct. Show seconds and actual compiled frame timing. Manual cues wait for Go. Preview colour and transitions are screen approximations. A new compile follows an edit. |
| Store, Recall and Update | Name the object type and destination. A stored cue or look can contain multiple fixture values. Update the recalled revision through the existing confirmation. Clear selection, clear values and clear programmer have different scopes. |
| Cue sheet and executor | In the next phase extend the existing cue table and numbered page assignments. Identify the editing selection independently from the engine's current cue. Display a state or timing only when the backend supplies it. |
| Live control | Blind is the starting state. Explicit confirmation starts a bounded snapshot. Changes stay in the buffer until reapplied. Release ends the audition. Stop All uses each playback's stop policy. Restore Normal Lighting requests restoration for eligible fixtures owned by active GrandHA runs. |
| Dialogs and errors | Retain existing confirmation, conflict and reconnect paths. Show keyboard focus and a way to cancel. Pair warnings with text, including unsupported attributes and device availability. Disable commands when their prerequisites are missing. |

## Do's and Don'ts

- A red preset represents programmed red. A selected red fixture retains its red swatch and gets a separate selection ordinal.
- A stored executor assignment can exist while the engine is idle. Only a returned playback record can supply an active status.
- Use colour interpolation for an actual captured lighting effect. Keep headings, separators and ordinary action keys free of gradients.
- Give the operator the supported timing controls and the measured or compiled result. Omit controls for unimplemented masters, wings, tracking and nested effects.
- Keep meaningful repeated fixture keys and numbered pools when a generic design detector objects to their repetition. Evaluate with keyboard, touch and a populated library. [Design checks](docs/design/TOOLING.md)
