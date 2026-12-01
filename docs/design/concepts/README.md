# Three directions for the GrandHA Programmer

Open the [local comparison](http://127.0.0.1:8794/) to try the three workstations. Each opens with six synthetic kitchen pendants reporting warm white at 59%. The blind buffer holds alternating red and green at 60%. The three even positions are selected. The initial screenshots below all use the same 1440 × 900 viewport and untouched rig.

| Study | Working surface | What to compare |
| --- | --- | --- |
| [A · Technical workstation](http://127.0.0.1:8794/?concept=a) · [Screenshot](a.png) | A fixture worksheet with a resource index, numerical channel inspector and timing lanes for individual fixtures. | Read reported and programmed values side by side. Filter to the selection or programmed rows. It offers precision at the cost of less spatial context. |
| [B · Creative studio](http://127.0.0.1:8794/?concept=b) · [Screenshot](b.png) | An interactive fixture plot, a colour mixing plane and a score that connects steps to fixture positions. | Follow the selection path, mix a colour or inspect the fade and hold. Switch the plot between Programmed and Reported to compare its two sources. |
| [C · Lighting control surface](http://127.0.0.1:8794/?concept=c) · [Screenshot](c.png) | Banks of six channel faders beside numbered object keys, with dedicated record controls and an executor. | Change one channel's intensity while the other three selection keys stay latched. More distant fixtures require changing banks. |

## Give each desk the same job

1. Clear the Programmer, then select **Kitchen pendants**, **Red**, **60% intensity**, **Even** and **Green**. Three fixtures are selected. All six carry values eligible to store.
2. Choose **Chase**, set **Fade** to **1.5 s** and **Hold** to **4 s**. Leave the repeating distribution selected. Choose **Simulate**. Each of the two steps occupies 5.5 seconds, for an 11-second cycle.
3. **Store** the chase, **Clear** the Programmer, then **Recall** and **Assign**. Assignment creates an executor and leaves it idle. **Go** asks for confirmation before starting the simulated fixtures. **Stop all** is always in the top toolbar.
4. For a fixed look, return to **Look**, give the object a new name and store it. A fixed look preserves the six individual values. Recalling a chase also restores its timing, distribution and authored steps.

Use the fixture count in the toolbar to try **24 or 50 fixtures** with **56 presets**. Each concept and rig has an independent in-memory library. Changing concept or rig keeps its blind buffer in the tab and releases any active temporary audition. A started executor belongs to the rig where it was started. Returning to that rig shows its current state. Restarting the server resets the examples.

## Operator evidence

In Chromium, the six-fixture exercise took **13 control activations in each concept**, from recalling the group through assigning the executor. Each numeric field edit counts once. The starting Clear, optional name changes, typing individual digits, and the separate tests of Go and live audition are outside that count. All three completed without a workspace change or scrolling at 1440 × 900. A makes the 59% reported reading and 60% programmed level comparable in one row. B shows the chase reversal on the plot and two representative fixture lanes, with palette presets in a filmstrip beneath the score. C allows a one-channel fader correction while preserving the current selection. The six-fixture example fits B’s 3 × 2 plot and one full bank in C unusually well. Times to completion, mouse travel and human error rates have yet to be measured.

The test compared exact fixture IDs, RGB values, intensity, fade, hold and distribution after storing and recalling. It verified an 11-second compiled simulation, unchanged command counts and reported fixtures throughout blind operation, cancellation of a live audition, release of an active lease, executor assignment, Go and Stop all. The 24- and 50-fixture checks select the complete patch and apply an intensity preset from the populated library. [Repeatable operator test](../../../frontend/tests/concept-review.mjs)

The desktop layout checks covered 1280 × 800, 1440 × 900 and 1920 × 1080. Store and Simulate were in view at all three sizes. Tests also checked narrower content widths to approximate the space occupied by Home Assistant’s sidebar and top bar. A second pass gave the content 1024 × 744, 1184 × 844 and 1664 × 1024 pixels. Store and Simulate stayed in view at all three widths. On phones, A and C use scrolling and B offers pane switches. The studies run outside Home Assistant. Physical touch, real-lamp response and independent professional familiarity remain open.

All 22 files in the install ZIP matched the preserved baseline byte for byte. The existing integration suite passed all 109 tests, the 13 frontend unit tests passed, and the original browser workflows passed. An axe-core 4.14.1 scan found zero automated WCAG A/AA violations on each starting desk at 1440 and 390 pixels wide. The scan covered the visible states and cannot certify accessibility.

## Basis for the designs

The shape brief used one operator job and three competing primary controls. A puts explicit readings and selection order in the same row. B brings the visual result next to colour and timing. C makes each channel directly adjustable while keeping an executor in reach. These are original control arrangements with system fonts, CSS and purpose-drawn fixture and timing graphics.

- grandMA3 describes the relationship between selection order, position and effects. Titan describes recalling fixture groups with a single key. These informed the ordered selection and object keys. [MA Lighting selection grid](https://help.malighting.com/grandMA3/2.5/HTML/operate_selection.html) · [Avolites fixture groups](https://manual.avolites.com/docs/controlling-fixtures/fixture-groups/)
- Ableton Live keeps transport available as the editing context changes. Resolve offers direct colour manipulation alongside numerical controls. These informed the common transport and B’s plot-side colour editor. [Ableton Live concepts](https://www.ableton.com/en/manual/live-concepts/) · [DaVinci Resolve Color](https://www.blackmagicdesign.com/products/davinciresolve/color)
- MagicQ distinguishes stored cues from assignment and active playback. That distinction informed the separate Store, Assign and Go actions and C’s executor display. [ChamSys cue stacks](https://docs.chamsys.co.uk/magicq/1.9.9.x/manual/cue_stacks.html)

The team used Impeccable’s Shape workflow, the installed project context and the rendered results to review layout, typography, state and accessibility. Its current catalogue describes Generate and Live as element-variant tools. These studies replace the complete composition and exercise the same multi-step state transitions, so they use the brief’s isolated-prototype path. The static design detector flagged palette differences against the rejected proposal. The review retained the new colours for comparison. The integration receives no preview scripts or design dependencies. [Tooling and installation record](../TOOLING.md)

## Review scope and restart

Run `python3 demo/concept_server.py` from the repository root with Python 3.13 or 3.14 to restart the comparison. The server binds only to this Mac’s loopback address and uses GrandHA’s existing repository, compiler, playback engine and browser simulation model. Its controls operate synthetic lights. The comparison covers the specified Programmer workflow. Other workspaces and full editing of the released object library remain available in the previous implementation.

The recoverable baseline is `524748a` on `codex/programmer-design-review`. The three studies are on `codex/programmer-three-concepts`. The owner’s next decision is which concept to refine. The product and design governance documents can be consolidated once a direction is approved.
