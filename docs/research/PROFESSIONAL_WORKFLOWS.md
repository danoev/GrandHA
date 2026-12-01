# Professional lighting programming workflows

An operator should be able to select six kitchen pendants, set them to red at 60%, change the even pendants to green and then decide where to store the result. That exercise tests the most important distinction in a programmer. The current selection can change while previously programmed attributes remain available for recording.

This review draws on manufacturer manuals accessed on 1 December 2026. The observations below describe documented workflows. No commercial console, show file or manufacturer artwork was used to implement or test GrandHA.

## grandMA3

**Patch, selection and recording.** grandMA3 adds fixtures to the show and associates them with types and modes. Its selection grid gives selected fixtures a relative spatial order. The programmer distinguishes selection, active values eligible for storage and retained inactive values. Blind editing has separate output behaviour. GrandHA can use the same operator distinction with a much smaller patch model. A patched HA entity supplies advertised attributes, an ordered selection identifies the targets for the next edit, and sparse fixture values identify what to record. [Patch and Fixture Setup](https://help.malighting.com/grandMA3/2.5/HTML/patch.html) · [Selection Grid](https://help.malighting.com/grandMA3/2.5/HTML/operate_selection.html) · [The Programmer](https://help.malighting.com/grandMA3/2.5/HTML/operate_programmer.html)

**Reuse and execution.** A grandMA3 cue can reference a preset. Recipes bring selection and referenced values together. Its executor assignments connect controls to objects, and its masters can alter timing or level. For GrandHA, the useful relationship is a saved fixture group and a saved colour referenced by a chase. At start, the backend resolves both and retains a snapshot. Updating the red preset affects the next run. A fixed party look records individual lamp values instead. A virtual executor needs only a reference to the stored definition. [Presets](https://help.malighting.com/grandMA3/2.5/HTML/presets.html) · [Recipe Editor](https://help.malighting.com/grandMA3/2.5/HTML/recipe-sheet.html) · [Executor assignments](https://help.malighting.com/grandMA3/2.5/HTML/executor_assign.html) · [Masters](https://help.malighting.com/grandMA3/2.5/HTML/masters.html)

**Dynamic attributes.** The grandMA3 Phaser documentation describes stepped values with timing and phase, including independently controlled attributes. The GrandHA beta uses absolute targets, fade and hold in seconds, and optional offsets around one complete cycle. Curves, independent attribute speeds and relative modulation would require a more expressive compiler and a tested output strategy for low-bandwidth lights. [Phasers](https://help.malighting.com/grandMA3/2.5/HTML/phaser.html)

## Avolites Titan

**Order changes the result.** Titan 19 groups can carry layout and fixture order. Its shape tools use the ordered fixtures to distribute a changing attribute, and Key Frame Shapes can use palettes to define steps. Cue timing can also offset the start of a fade across fixtures. GrandHA needs three distinct controls here. Repeating distribution chooses palette entries across the row. Phase chooses the point each lamp occupies in a repeating cycle. Stagger delays when each lamp begins. [Fixture groups](https://manual.avolites.com/docs/controlling-fixtures/fixture-groups/) · [Shape Generator](https://manual.avolites.com/docs/effects/shape-generator/) · [Key Frame Shapes](https://manual.avolites.com/docs/effects/key-frame-shapes/) · [Cue timing](https://manual.avolites.com/docs/cues/cue-timing/)

**Record scope and competing output.** Titan offers recording modes and attribute masks so an operator can capture changes selectively. It also defines how simultaneous playbacks combine intensity and other attributes. A home can have wall controls, Adaptive Lighting and vendor automations operating independently. GrandHA records sparse changes, grants one active playback ownership of a fixture, and yields on an identifiable external takeover. This keeps ownership and release understandable when an evening's programming ends. [Creating a cue](https://manual.avolites.com/docs/cues/creating-a-cue/) · [Cue playback](https://manual.avolites.com/docs/cues/cue-playback/)

## ChamSys MagicQ

**Recall has a destination.** MagicQ's Include workflow brings stored cue information back to the programmer. Its Update operations distinguish possible destinations such as cues and palettes. GrandHA should show which stored object is being edited and require an explicit store or update. Recalling last December's look should leave the household lights alone. [Editing cues, MagicQ 1.9.9.x](https://docs.chamsys.co.uk/magicq/manual/editing_cues.html)

**A cue list is useful both live and unattended.** MagicQ cue stacks give cues an order, timing and playback state. An operator can run a chase on time or advance a theatre sequence with Go. Blind visualisation lets programming or an inactive playback be examined independently of real output. GrandHA's manual sequence holds a cue until Go. A timed sequence advances after its scheduled fade, hold and any fixture stagger. The same backend owns both, and the panel can visualise the compiled plan before physical playback. [Cue stacks, MagicQ 1.9.9.x](https://docs.chamsys.co.uk/magicq/1.9.9.x/manual/cue_stacks.html) · [Quick start](https://docs.chamsys.co.uk/magicq/manual/quick_start.html) · [Blind visualisation, MagicQ 1.9.7.x](https://docs.chamsys.co.uk/magicq/1.9.7.x/manual/blind_visualisation.html)

## Vocabulary and domestic equivalents

| Industry concept | GrandHA meaning |
| --- | --- |
| Patch, fixture, group | An explicitly enrolled HA light, its stable fixture ID, and a reusable ordered selection. A dimmer-only lamp receives intensity controls. |
| Programmer, blind, live | Temporary recorded or modified values stay distinct from selection and HA feedback. A simulated look uses compiled values. A physical preview requires deliberate activation and expires. |
| Palette or preset | A named colour, intensity or combined value. Colour-only programming leaves intensity unprogrammed. |
| Look, cue, sequence | A static look stores fixture values. A cue records changes for one point in a sequence. The sequence defines order and advancement. |
| Chase, fade, hold, phase | Targets change through ordered steps. A two-second fade plus a three-second hold gives a five-second step. Two such steps give a ten-second cycle. At 180° a lamp starts five seconds ahead. |
| Playback, executor, release | Playback is a backend run. An executor addresses that run through its saved definition. Release ends temporary control and applies the relevant cleanup policy. |
| Master | A level or time adjustment with an explicit scope. A future GrandHA master must operate only on owned fixtures through the dispatcher. |

Use manufacturer-specific vocabulary when discussing the original systems. MA calls its selection tool **MAtricks** and its dynamic attribute system **Phasers**. Titan uses **Key Frame Shapes** and **Shape Generator**. MagicQ calls its ordered cue object a **Cue Stack** and its recall operation **Include**. GrandHA uses **selection tools**, **step effects**, **sequences** and **recall**. These mappings describe operator intent and do not imply file, command or feature compatibility. [MAtricks](https://help.malighting.com/grandMA3/2.5/HTML/matricks.html) · [Titan effects](https://manual.avolites.com/docs/effects/key-frame-shapes/) · [MagicQ editing cues](https://docs.chamsys.co.uk/magicq/manual/editing_cues.html)

## Implementation priorities

1. **Record the six-lamp look first.** Fixture identity, selection order, per-fixture attributes, blind recall and an explicit storage destination are the foundation. The recorded even lamps must retain green after clearing the programmer.
2. **Run it as an operator would.** Build a red and green chase, inspect the ten-second plan, store it and operate it through an executor or HA switch. Test a three-cue party sequence in both manual and timed modes. Use the same ownership, cancellation and restoration paths for all entry points.
3. **Keep domestic output bounded.** Prefer a light's native transition. Rate-limit every physical command, discard obsolete steps and make an explicit restore available for the fixtures GrandHA actually touched. Device-reported state and radio latency limit physical accuracy.
4. **Defer features that require a different guarantee.** Multi-playback attribute mixing needs deterministic arbitration and external-control handling. Relative shapes, dense pixel rendering and continuously moving faders need a defensible command budget. Automated show timing, advanced 3D grids, dockable workspaces and full console file or command compatibility add little to the initial seasonal-lighting workflow.

The professional usability test remains an owner acceptance activity. Have a lighting programmer store the six-lamp look, change only its green fixtures, recall it in blind, advance the party sequence and return the controlled lamps to their earlier states. Record where the operator expected a change to affect a draft, a stored object or a live fixture.
