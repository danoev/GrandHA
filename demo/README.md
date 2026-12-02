# Standalone fixture simulation

Run `python3 demo/server.py` from the repository root and open [the local programmer](http://127.0.0.1:8787/). Use Python 3.13 or 3.14. Use `--port 8788` if the default port is occupied or `--empty` to practise patching all 16 synthetic lights from scratch.

The sample patch contains six RGBWW kitchen pendants. Ten additional simulated lights appear in **Patch**. Live preview, Identify, executor Go and playback all target this server’s in-memory fixtures. The standalone adapter has no Home Assistant connection. It uses the integration’s actual repository, compiler, engine and dispatcher. Reloading the browser preserves saved programming and active playbacks. Exiting the server clears the demo.

The three preserved design studies run separately with `python3 demo/concept_server.py`. [Compare the working studies](http://127.0.0.1:8794/) · [Review guide](../docs/design/concepts/README.md)

For the consolidated Programmer, open [the six-pendant blind example](http://127.0.0.1:8787/?workspace=programmer&example=alternating) or [start with an empty programmer](http://127.0.0.1:8787/?workspace=programmer). These links use the default port. The example loads temporary red and green values at 60% into your browser. Select **Simulate look** to audition them on screen, or **Store** to keep the look in the local demo session. [Design review and screenshots](../docs/design/consolidated/README.md)

## Record and recall an alternating look

1. Open **Programmer** and select **Kitchen pendants** in the group pool.
2. Apply **Red**, then **60% intensity**. Each fixture row shows its reported output alongside its programmed colour and intensity.
3. Select **Even** and apply **Green**. The odd fixtures retain their red values.
4. In **Record and recall**, choose **Static look**, name it **Christmas alternating look**, then select **Store**. The fixed look contains an independent set of programmed attributes for each fixture.
5. Select **Clear programmer**, choose your look under **Stored programming**, then select **Recall**. The six rows recover their red/green pattern at 60%.
6. Select an individual fixture and change its intensity. **Update** names the stored destination in its confirmation. **Clear selection** retains values. **Clear values** removes programmed values from the selected fixtures.
7. To audition, select **Live Preview** and confirm. Edits remain in the blind buffer. **Apply live edits** releases the old audition and starts the revised snapshot under a fresh lease. **Release** returns the affected simulated fixtures to their captured state.

## Programme a chase and operate a page

1. Select the **Kitchen pendants** group. In **Effect Timeline**, choose **Christmas chase**. The editable Christmas chase begins with two-second fades, three-second holds, a red/green palette and repeating distribution. **Simulate chase** plays its ten-second cycle on screen. A directly selected complete group remains linked when stored.
2. Choose **Store as → Step effect**, enter a name and select **Store**. Use **Assign executor** beside the stored programming. Enter an executor name and playback page, such as **Christmas 2026**. Save the assignment, then use **Start** and **Stop**.
3. To conclude an occasion while its effects are still running, choose **Restore normal lighting**. The engine requests restoration for the fixtures controlled by those active playbacks. The seeded **Christmas** page offers an existing chase to operate immediately.

## Record cues

In **Programmer**, prepare an arrival look and choose **Store as → New sequence**. Supply a sequence name and first cue name. For the next look, select **Append cue**, choose the destination sequence, enter a cue name and select **Store**. **Sequences → Go** starts the first manual cue, then advances one cue per press. Edit **Cue progression** to select timed operation. **Layouts** stores fixture positions and opens the saved grid for blind selection.
