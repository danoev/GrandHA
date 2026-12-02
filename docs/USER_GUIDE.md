# First rehearsal and owner walkthrough

This walkthrough covers 0.1.1-beta.1. The [six-pendant exercise and screenshots](design/consolidated/README.md) follow a look from Worksheet to Layout, through chase simulation and into a playback page.

Allow about fifteen minutes for the two exercises. The [standalone demo](../demo/README.md) starts with six RGBWW pendants patched, Red, Green and 60% intensity presets, a Kitchen layout and a Christmas executor. On physical equipment start with two non-critical lamps and check Release before extending the group.

## Prepare the patch

1. On a disposable Home Assistant installation, follow the [installation guide](INSTALLATION.md), add the integration and open **GrandHA** in the sidebar as an administrator.
2. Choose **Discover fixtures** on Overview. In **Patch**, filter or search by name. Select **Patch** for the intended lamps. Check their advertised brightness, colour and transition capabilities. **Edit** lets you set a label, fixture number, brightness cap or minimum interval. Patching leaves the lights alone.
3. Open **Library → Groups → Create group**. Name it *Kitchen pendants*. Choose the fixtures in physical order. Check the numbered list, reorder it if needed and save.
4. Open **Library → Presets → Create preset**. Name it *Red*, select RGB and enter HEX `#FF0000`. Leave intensity unprogrammed. Repeat for *Green* with `#00FF00`. Make a third preset named *60% intensity*, with intensity 60 and colour unchanged.

## Record and recall a fixed look

1. Open **Programmer**. Select *Kitchen pendants* in the group pool. Choose **Red**, then **60% intensity**. The tiles show both programmed attributes.
2. Choose **Even**, then **Green**. Invert selects the complement within the current scope. Previous and Next move through that scope. Selecting an area or the full patch establishes a new scope. Only positions 2, 4 and 6 acquire green. The odd fixtures retain their red and every recorded fixture retains its intensity.
3. Under **Record and recall**, choose **Static look**, enter *Christmas table* as the object name and select **Store**. Choose **Clear programmer**, confirm if prompted, choose *Christmas table* in the recall picker and select **Recall**. Check the alternating colours and six 60% values.
4. **Clear selection** deselects fixtures and keeps their values. **Clear values** removes temporary values on the selected fixtures. **Update** names the recalled destination. Use **Store** with a new name when you want an independent look.
5. If you want off lamps to turn on during this look, select the intended fixtures, set **Power** to **On** and select **Set power**. A fixed Programmer look defaults to preserving each fixture's power when no power is programmed. Choose **Live Preview** and confirm to audition. Release restores the touched fixtures where possible. Reapplying an edited live snapshot releases the old lease and starts a new bounded one. The demo directs these actions to simulated lamps.

## Build a linked Christmas chase

1. In **Programmer**, select the complete Kitchen group, then **Effect Timeline → Edit steps**. The guided editor can also be opened under **Library → Effects**. Choose the Christmas chase template and check the **Target**. A linked group follows its saved order on the next compile.
2. Use two steps. On each choose **Clear values**, select the **Preset reference** (Red then Green), and enter **60** for intensity. Set the power intent to turn the targets on.
3. Choose **Fade**, a two-second fade, a three-second hold, repeating palette distribution, forward direction, zero stagger and continuous playback. For this example leave time phase off. Allow a step fallback only if you are willing for a light without native fades to jump.
4. Choose **Simulate**. The first intended targets alternate red/green across the row. At five seconds the next transition begins, reaching the reversed arrangement at seven seconds. The cycle begins again at ten seconds. Review the warnings and target count.
5. Choose **Live preview** and confirm. Stop the preview or wait for the backend lease (60 seconds by default). Check the starting state of an on lamp and an off lamp after release. Select **Save effect**.
6. Open **Playbacks → Assign executor**. Enter *Kitchen chase* for the executor, *Christmas* for the page, and select the saved chase. Save the assignment. Start the executor and confirm. Close the browser, let the next colour step arrive, then reopen the panel. The active executor and Home Assistant switch report the same backend run.
7. In **Settings → Devices & services → Entities**, find the effect switch. Toggle it off and on. Edits to linked groups and presets affect the next start. **Restart** compiles the latest definition immediately.
8. In HA **Settings → Automations & scenes**, add a **Time** trigger for **16:00** and a switch turn-on action targeting the effect. Create another at **22:30** to turn it off. Disable test schedules afterwards. [Automation examples](AUTOMATIONS.md)
9. Use **Stop All** to apply each active run's configured hold, off or restore policy. To return active GrandHA-controlled lighting to its captured states at the end of an event, use **Restore normal lighting** while the run still owns those fixtures. A run that has already stopped and released ownership has also released its snapshot.
10. Open GrandHA **Settings** to review queue depth, limits, command counters and recent outcomes. Record observed results on real equipment. [Compatibility checklist](COMPATIBILITY.md)

## Sequence, layout and phase

- **Record a sequence.** Programme an arrival look. Choose **New sequence**, enter the sequence and first cue names, then **Store**. Change fixture values for the second look. Choose **Append cue**, pick the destination and name the cue. Repeat with warm white on Kelvin-capable fixtures. Open **Sequences** to edit cue numbers, names and times. Recall a single cue to update it.
- **Run cues.** A manually recorded sequence waits for Go. The first Go starts cue one, later Go actions advance it. At its finite repeat limit a final Go releases it. In timed mode, the next cue begins after fade and hold plus any reserved stagger. Set the final cue's power explicitly for a blackout and use Hold if it should stay black.
- **Select by position.** Use **Layouts** to place fixtures on a logical grid. Save it, then choose it in the Programmer. Selection order and grid positions serve different purposes. A fixture can occur in multiple layouts.
- **Programme timing phase.** In the step editor use synchronised palette distribution and zero stagger, then choose even or alternating phase. Over ten seconds, six evenly phased fixtures advance by about 1.67 seconds each. Alternating phase advances every other fixture by exactly five seconds. A lamp starting within a fade receives the target and remaining native transition.
- **Other effects.** Intensity chases and breathing steps can preserve colour. Zero intensity requests blackout. A static look sends once and can hold or have a maximum duration.
- **Coordinate other controls.** Overlapping GrandHA fixtures are rejected by default. An identifiable manual takeover excludes that lamp from restoration. Hidden vendor groups and unattributed physical changes may evade detection. HA state represents what the owning integration reports.
- **Resolve an edit conflict.** If another client saved first, review the latest stored revision before reapplying your edit. Referenced objects identify the dependent programming to change before deletion.
- **Send feedback deliberately.** Under **Settings → Help & Community**, choose the report type, review its draft and the displayed environment fields, then copy or download what you intend to share. The official GitHub form opens only when chosen. GitHub issues may be public. [Beta guide](BETA_TESTING.md)
