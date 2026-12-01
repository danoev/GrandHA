# Troubleshooting and hardware acceptance

| Observation | Check |
| --- | --- |
| GrandHA is missing from Add integration | Verify the exact integration directory, extract every file, restart Core and refresh the page. Open Settings → System → Logs and search for lighting_studio. |
| The panel is missing or access is denied | Sign in as an administrator. Check the config entry is enabled and loaded. A pre-existing custom grandha panel prevents registration. |
| Blank panel or version mismatch | Verify the bundled grandha-panel.js was copied from the same release as manifest.json. Refresh the browser after restarting Core. |
| A light is missing | Confirm an enabled light entity exists in HA. Clear the patch filters and select Discover fixtures. A power-cut bulb can show unavailable. |
| A replacement lamp does not respond | Check the current HA entity registry entry, then deliberately reassign the orphaned patch under Edit. The GrandHA UUID preserves its group references. |
| A colour or fade is rejected | Inspect advertised modes in Patch and the Kelvin limits in the light’s HA state attributes. Choose a compatible value, choose a compatibility policy, or permit a step fallback. Raw RGBWW needs RGBWW support. |
| Playback is partial or slow | Inspect Settings → Diagnostics for skipped, stale, failed or coalesced calls. Lengthen fade or hold, reduce fixture count, and check the device integration. |
| Two effects will not run together | Inspect the targets of active playbacks. Check for aggregate light groups sharing members. Stop the current playback or use separate targets. |
| Another controller changes the lights | Check wall switches, Adaptive Lighting and existing automations. Use explicit switch or stop actions to coordinate controllers. Reported states and physical states may differ. |
| An automation call is denied | Use a GrandHA effect switch or the action's effect entity selector. Direct non-admin requests are restricted. Confirm the entry and switch are enabled. |
| Saving reports a conflict | Another edit changed the library revision. Review the latest stored data and reapply your intended change. |
| Loading fails on a corrupt/newer library | Preserve the original programming file and any .corrupt copies. Check HA Repairs and logs. Restore a compatible full backup with HA stopped, or reinstall a version that understands the schema. |
| Unload failed | HA can mark a failed platform unload as requiring a restart. Restart Core and inspect logs before restarting any effects. |

## Owner hardware checklist

Record device model, firmware, owning HA integration, Core version and the start state for each test. Start with two non-critical fixtures and keep ordinary light controls accessible.

- [ ] Confirm the patch and simulation leave both lamps untouched. Identify one lamp and verify a brief change and restoration.
- [ ] Start the red/green live preview with one lamp off and one on at a known brightness. Stop it manually and verify restoration. Repeat and let the preview time out.
- [ ] Compare the apparent two-second fade on each lamp. Check RGBW or RGBWW channel order and colour-temperature limits on representative equipment. Record the behaviour of fixtures without transition support.
- [ ] Start a saved chase and close the browser. Reopen it after two steps. Check colours, switch state, direction and Stop All. Repeat with a finite cue sequence.
- [ ] Try a second effect on the same targets. Verify the conflict message and household wall-switch response. Check whether an external adjustment can be attributed to the actual device integration.
- [ ] Test a fixture becoming unavailable. Confirm the selected skip/stop policy and avoid repeatedly power-cycling devices.
- [ ] Disable and re-enable GrandHA, then restart HA with no startup automation for the effect. Check programming, entity identity and idle state.
- [ ] Run at the intended household fixture count and normal traffic levels. Record delay, dropped calls, restoration outcomes and network responsiveness before increasing command limits.

The synthetic runtime tests cannot measure photometric output, radio congestion, electrical power interruption, native device transitions or fidelity of device acknowledgements.
