# Consolidated Programmer review

The six-pendant demo opens in Blind with six synthetic kitchen pendants. Home Assistant reports all six on at 59%. The Programmer contains red on the odd pendants and green on the even pendants, all at 60%. The three green pendants are selected. The example uses the same panel and compiler as the Home Assistant integration. [Open the prepared Programmer](http://127.0.0.1:8795/?workspace=programmer&example=alternating) · [Start with an empty Programmer](http://127.0.0.1:8795/?workspace=programmer)

To restart the local preview, run `python3 demo/server.py --port 8795` at the repository root with Python 3.13 or 3.14. A server restart resets the synthetic library. The previous proposal is preserved at `524748a`, and all three studies at `6b8c502`. The consolidated work is on `codex/consolidated-programmer`. [Study comparison](../concepts/README.md) · [Selected design and outstanding decisions](../../../DESIGN.md)

## Try the six pendants

1. In **Worksheet**, choose **Kitchen pendants** under **Groups & Presets**. Selection positions 01–06 follow group order.
2. Apply **Red** and **60% intensity**, then choose **Even** and **Green**. Read the staged values alongside **HA reported**.
3. Switch to **Layout**. Pendants 02, 04 and 06 keep their selection order and staged values.
4. Change **Hex** to `#00BFFF` and press **Set colour**. Return to **Worksheet**. The three edited pendants show the new colour at 60%. Odd pendants preserve their red. Apply **Green** again to restore the original palette.
5. Open **Split** to work with the worksheet and the same plot together. A saved arrangement may span rooms. **Select row by row** deliberately changes target order. Simply viewing or moving a fixture in an arrangement preserves its identity.
6. In **Effect Timeline**, choose **Chase from look** and **Programmed** under **Targets**. For a fixed red/green starting pattern use **Christmas chase**. Choose **Repeating**, set Fade to **1.5 s** and Hold to **4 s**. The six lanes show an **11 s** cycle.
7. For individual step, phase or target edits, open **Edit steps** and choose **Use in Programmer** to bring a working chase back without storing it. Press **Simulate chase**. Switch between Worksheet, Layout and Split while the chase runs. The separate simulation readouts follow the playhead. The reported output and staged fixture values remain legible during playback.
8. Choose **Step effect** under **Store as**, enter **Kitchen alternating chase** and press **Store**. To capture just the individual fixture values, choose **Static look**.
9. Press **Clear programmer**. Choose the saved chase under **Stored programming** and press **Recall**. The targets, palette, distribution and timing return. **Update** asks for confirmation against the recalled source revision.
10. Press **Assign executor** beside the recalled programming. Confirm the effect, enter a name and playback page, and save the assignment. The executor appears idle. Starting a playback is a separate action.

Live Preview is an explicit timed snapshot of the staged look. While it runs, edits remain staged until **Apply live edits**. **Release** ends the lease. The local server sends all such operations to synthetic fixtures.

## Screenshots

| Surface | What to inspect |
| --- | --- |
| [Worksheet](programmer-worksheet.png) | Compare the reported 59% with the staged 60%, the green subset and the six compiled timing lanes. |
| [Layout](programmer-layout.png) | The same fixtures in the saved 3 × 2 Kitchen arrangement, including order marks on the selected three. |
| [Split](programmer-split.png) | Operate the same selection from either surface while the inspector stays available. |
| [Running chase](running-chase.png) | On-screen output in the worksheet and plot, an 11-second cycle, its playhead and the Blind indicator. |
| [RGBWW inspector](attribute-controls-rgbww.png) | Per-fixture white channels and intensity survive colour component edits across mixed values. |
| [Laptop](programmer-laptop.png) · [Phone](programmer-phone.png) | The 1280 × 800 working area scrolls above recording. The 390 px phone uses a section jump bar. |
| [Installed Home Assistant sidebar](home-assistant-sidebar.png) | A temporary Home Assistant instance with the sidebar open. The one synthetic light reports unavailable while its Blind value reads 42%. |

## Verification and review scope

The browser test drove all ten operations, checked exact fixture identities, stored values, revisions and the 11-second compile. It verified zero emitted light commands and zero active playbacks before deliberate Live Preview. A separate check retained the same live lease across all three views. Further checks covered mixed RGBWW, keyboard activation in Split, two arrangements referencing the same patch, and a conflicting update from a second editor. The installed sidebar ran in both supported Home Assistant Core test versions, 2026.11.0 and 2026.11.3. [Repeatable workflow](../../../frontend/tests/consolidated-review.mjs) · [Installed sidebar check](../../../tests/browser_homeassistant.py)

The fixture workspace was exercised with 50 fixtures and widths from 320 to 1920 CSS pixels. Automated accessibility checks on the fixture workspace reported zero violations in the desktop dark and narrow light states tested. Physical fixture colour, independent operator usability, touch hardware and screen-reader use still need human review. The owner approved this Programmer for beta 0.1.1-beta.1. Physical operator feedback will guide the next design changes. [Roadmap](../../ROADMAP.md)
