# Beta testing

GrandHA 0.1.1-beta.1 is an experimental GitHub pre-release for controlled household trials. Start with the standalone simulator. For a physical trial, use the numbered Marketplace installation and its matching release notes, a Home Assistant backup and two non-critical lamps. Keep their ordinary controls accessible. Lighting experience is optional. The professional workflow review below specifically calls for someone who programmes lighting. [Installation and rollback](INSTALLATION.md) · [First demonstration](USER_GUIDE.md)

## Which build to test

| Build | Intended use |
| --- | --- |
| Development | A source revision for engineering work. Identify it by commit when reporting results. |
| Experimental | An explicitly opted-in trial of a named change. Record its build identifier and any migration requirements. |
| Public beta | A numbered GitHub pre-release. Opt in to pre-releases on the custom Marketplace repository and check the selected version. |
| Stable | An owner-approved distribution after compatibility and operational review. Public distribution is a separate release decision. |

## Operator acceptance run

Record the candidate version, HA Core version, installation method, interface used, fixture count and relevant fixture models. Use *passed*, *failed*, *partial* or *untested* for each step. If a result differs, describe the first unexpected action and whether the light itself changed. First run the six-lamp examples using the seeded simulator. Expand physical testing only after verifying release and restoration on the small patch.

| Test | Task | Evidence to record |
| --- | --- | --- |
| A. Static look | Programme six kitchen lamps red at 60%. Select the even members of the ordered row and set green. Store, clear and recall. | Inspect each fixture's recorded intensity and colour. Selection changes should retain values already recorded on the other lamps. |
| B. Dynamic effect | Give a two-step red/green chase two-second fades and three-second holds. Use alternating colours, save, assign to an executor, start and stop. | Confirm a ten-second cycle and opposite colours on neighbouring fixtures. Record any rate warnings and the difference between requested times and observed light movement. |
| C. Linked programming | Save a chase with a preset reference, start it and edit the source preset. Explicitly restart. | The running colours should retain their original values through the edit. The next start should use the new preset. Check that a separately stored fixed look retains its recorded values. |
| D. Blind programming | Select fixtures, edit intensity and colour, record a look, recall it and run simulation while observing the lamps. | Record whether any physical light changed. Capture the state of the live-preview control if output changed unexpectedly. |
| E. Three cues | Record arrival, party and warm-white cues on compatible fixtures. Run a manual sequence and leave each cue waiting before pressing Go. Repeat using timed progression. | Note the cue shown on the executor, its values, when the next cue begins and whether a skipped or unavailable fixture is reported. |
| F. Two control paths | Start from an executor, stop from HA, then start using a saved ordinary automation. Close and reopen the panel during playback. | Record executor state, effect-switch state and lamp behaviour. Confirm both controls refer to the same playback. |
| G. End of occasion | Put assigned playbacks on a named occasion page. Start a look, then use Restore Normal Lighting while it is still active. Leave another lamp outside the patch unchanged. | Compare reported and observed power, colour and intensity before and after. Record manual takeovers, applied brightness caps and any restore failures. |
| H. Professional review | Ask a lighting programmer familiar with grandMA3, Titan or MagicQ to complete A, E and G without being shown the control sequence. | Complete the rubric below. A developer completing the scripted test does not supply the independent operator's assessment. |

The hardware checklist adds fixture unavailability, competing controls, native fades, restart and integration unload. Record each test's scope. Completing a demo task verifies the programming interaction with simulated fixtures. [Hardware checklist](TROUBLESHOOTING.md) · [Compatibility evidence](COMPATIBILITY.md)

## Professional review rubric

For each item, mark **independent**, **needed a prompt**, **could not complete** or **not attempted**. Note the operator's first expectation and which action resolved the difficulty. Familiar console family and professional role are useful optional context.

- Find and select an ordered group, then select only even fixtures.
- Identify the differences between a selected fixture, a recorded value, reported light state and simulated output.
- Store a fixed look, clear the programmer and recall that look for an edit. Identify the destination of Update before using it.
- Explain which future runs will use an updated linked preset.
- Predict the next cue, operate Go and Stop from a tablet or desktop, and verify the corresponding HA switch.
- Release the controlled lights and explain what happens to a fixture deliberately taken over by another control.

Ask which part felt familiar, which step caused the most friction, which missing capability mattered to this occasion and which wording might mislead a first-time HA user. Record observations in the tester's own words. Professional evaluation and owner hardware sign-off are still outstanding.

## Reporting and triage

Open Settings → Help & Community and deliberately choose whether to send feedback using the official Issue Forms. Beta Tester Feedback captures operator experience. Use Report a Bug for reproducible failures, Device Compatibility for model-specific observations and Request a Feature for a proposed change. Submitted GitHub Issue Forms create public issues. Review any copied environment information before sharing it. Remove household names, identities, entity IDs, network addresses, tokens and other identifiers from logs or screenshots. For a security or privacy finding, use the project's private security process. [Security reporting](../SECURITY.md)

A maintainer starts with `needs-triage`, identifies the affected subsystem, and requests a minimal reproduction or missing model and version details with `needs-information`. Unexpected physical output, failure to stop, or failure to respect manual takeover warrants prompt review before expanding the affected trial. A reproducible compiler issue can become an automated regression. A device-specific observation belongs in the compatibility register with its evidence level. Link duplicates to the existing report and tell the tester which candidate contains a proposed fix. Ask them to repeat the same task before marking the hardware outcome verified. The owner decides acceptance, milestone and release. [Governance](../GOVERNANCE.md) · [Roadmap](ROADMAP.md)
