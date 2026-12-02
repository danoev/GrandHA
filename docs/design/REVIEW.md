# GrandHA Programmer owner review

**Historical review of commit `524748a`.** The owner rejected this visual direction. The [three subsequent Programmer studies](concepts/README.md) are the current comparison. The proposed Programmer lets you compare what each lamp reports with what you have staged, record distinct values for an ordered selection, and inspect the timing of a chase before assigning it to playback. The review uses synthetic fixtures and the GrandHA backend. [Open the six-pendant example](http://127.0.0.1:8793/?workspace=programmer&example=alternating)

## Operate the desk

1. **Read the look.** The verified handoff opens in Blind with zero playbacks. All six synthetic lamps report on at 59%, while their programmed values are 60%. The three even positions are selected and green. In the fixture register, compare the selection numbers, **HA output** and **Programmer** columns. Choose **Simulate look** to inspect the result on screen.
2. **Record and recall.** Return to the Programmer. Under **Record and recall**, choose a static look, name it and press **Store**. Clear the Programmer, choose the stored look and press **Recall**. Confirm the six recorded values return. To build the look from scratch, select Kitchen pendants, Red and 60% intensity, then Even and Green. [Start a blank working Programmer](http://127.0.0.1:8793/?workspace=programmer)
3. **Check a chase.** Select Kitchen pendants again to target all six. In **Step effect**, choose Christmas chase, a 2 s fade and a 3 s hold. The desk should show **10 s cycle**. Build the step effect, simulate it, save it and assign the saved definition to an executor on a named playback page.
4. **Try the tablet controls.** Start the executor and identify the active run. **Stop All** follows each run's configured stop policy. **Restore normal lighting** lists the last reported targets before asking to restore eligible fixtures to their captured states. The example server sends these operations to its in-memory lamps.

If the local preview has stopped, run `python3 demo/server.py --port 8793` from the repository root with Python 3.13 or 3.14. Restarting the demo server clears its library. [Detailed walkthrough](../../demo/README.md)

## Compare the workspaces

| View | Released beta.2 | Proposed Programmer | What to inspect |
| --- | --- | --- | --- |
| Desktop · 1440 × 900 | [Before](before-programmer-desktop.png) | [After](after-programmer-desktop.png) | Trace a selected fixture from its patch number and observed output to its staged values. Find the simulation action before editing. |
| Tablet · 768 × 1024 | [Before](before-programmer-tablet.png) | [After](after-programmer-tablet.png) | Change the selection, adjust an attribute and return to the same fixture. Check whether touch controls leave enough room to work. |
| Phone · 390 × 844 | [Before](before-programmer-phone.png) | [After](after-programmer-phone.png) | In beta.2 the first fixture started at y=670, Attributes at y=885 and Store at y=1,345. The proposed desk provides direct jumps to Fixtures, Pools, Attributes, Effect and Record. |
| Step effect | [Before](before-effect-editor.png) | [After](after-effect-editor.png) | Change fade, hold or distribution and compare the displayed timing with the compiled simulation. |
| Larger library | [Before](before-larger-library.png) | [After](after-larger-library.png) | Filter the 16-fixture register or search the preset pool. Confirm that editing a value preserves the selection and that the rest of the workspace stays reachable. |

The register separates observed and programmed values because selecting three fixtures can leave six eligible to store. The bounded pools keep a long colour library from pushing intensity presets through the page. Bringing simulation and live audition into the header makes the output intent visible before an operator applies a change. The complete baseline includes the other workspaces, a prioritised audit and the professional-console research. [Baseline inventory, captures and comparisons](AUDIT.md) · [Proposed design system](../../DESIGN.md)

## Verification and limits

| Check | Observed outcome |
| --- | --- |
| Home Assistant integration | 109 Python tests passed on Core 2026.11.0 and 109 on 2026.11.3. In a disposable Core installation, the browser patched a synthetic lamp and set 42% in Blind. The reported state and lighting command count stayed unchanged. [Core tests](../../tests/) |
| Frontend and simulation | All 13 frontend unit tests passed. The browser suite passed static store/recall, cue Go, linked presets, executor operation, interrupted connections, the direct example after a group rename and a 16-fixture library with 48 additional presets. All seven guided templates matched the backend's compiled cycle. [Frontend tests](../../frontend/tests/) |
| Fixture capability and output | Synthetic RGBWW and Kelvin values survived compilation. A Kelvin edit outside the advertised range was rejected before staging. With one reachable fixture and one offline, the acknowledgement reported both counts and only the reachable lamp received a simulated command. |
| Return to normal | On a tablet-sized executor page, Restore named the six active pendants. All six recovered their captured power, intensity, colour mode and channel values. The seventh patched light kept its original state and received zero commands. |
| Large cue sheets | At widths of 1440, 390 and 320 px, the keyboard reached the final cues in a 128-cue sequence with 120-character names. Focus held and the page fit its width. At 320 px the cue sheet occupied about 21,795 vertical pixels. Finding a cue by eye on a phone is a priority for the proposed Sequences pass. |
| Accessibility | axe-core 4.14.1 found zero automated violations in 16 desktop workspace/theme scans and seven Programmer viewport and selection cases. The lowest sampled Programmer text contrast was 7.16:1 in dark mode and 6.93:1 in light mode. Keyboard focus, touch emulation and 2× pinch magnification were checked in Chrome. Physical touch devices and VoiceOver or TalkBack remain to be evaluated. |

Lamp response, colour accuracy, transition timing and restoration still depend on the real integration and bridge. The sequence model supports sparse manual or timed cues. A dynamic chase can have its own executor, or be represented by explicit colour cues. Nesting a running chase inside a cue remains a future engine feature. An independent grandMA3, Titan or MagicQ operator has yet to complete the eight-task familiarity review in scenario G. [Scenario rubric](AUDIT.md#owner-review-and-independent-professional-check) · [Device evidence](../COMPATIBILITY.md)

## Change and governance record

- **Product and design.** The product record establishes the audience, working model and constraints. The proposed design and surface brief cover reusable registers, pools, controls and status treatments. Project instructions preserve output safety and verification expectations. [Product](../../PRODUCT.md) · [Design](../../DESIGN.md) · [Surface brief](../../.impeccable/surfaces/frontend-src-programmer-js.md) · [Project instructions](../../AGENTS.md)
- **Implementation.** Changes cover the Programmer and step editor, desk actions, responsive shell and focus handling, the frontend build and generated panel, the demo entry point, and browser regressions. The existing Python compiler, dispatcher and playback model provide the execution path. [Panel sources](../../frontend/src/) · [Build](../../frontend/build.mjs) · [Bundled panel](../../custom_components/lighting_studio/frontend/grandha-panel.js) · [Demo adapter](../../demo/adapter.js)
- **Impeccable.** The development setup uses Codex skill 4.3.1 and a verified project-local 0.1.5 engine. Review the **PostToolUse** and **Stop** entries in Codex Settings → Hooks for this project and approve them if you want automatic advisory checks. Local engine consent and app-level hook trust are separate. [Installation, privacy and exact approval steps](TOOLING.md)
- **Release and licensing.** The proposal lives on the local `codex/programmer-design-review` branch. Its baseline is the public `0.1.0-beta.2` tag. The new UI uses local system fonts, the existing GrandHA mark and original interface code. The install ZIP contains the integration, its GPL-3.0-only licence and notice. The design engine, its configuration and the review images stay outside that ZIP. The next release version will be chosen against the published tags after approval. [Licence review](../LICENSING_REVIEW.md) · [Release process](../DEVELOPMENT.md#preparing-an-official-pre-release)

## Owner decision

**Approve the Programmer direction for wider adoption, or identify the interaction you want revised first.** Following approval, the next pass can apply the register and pool patterns to Patch, layouts and the library, then address cue-sheet order, tablet executor controls, diagnostics and Help & Community. A release or deployment requires a separate decision.
