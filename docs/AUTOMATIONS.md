# Calling saved effects from Home Assistant

Every saved effect has a switch. Select it in the automation editor to start or stop its backend playback. Finite completion turns the switch off. Use the actual entity ID shown by Home Assistant. The examples below assume a saved effect called *Christmas Kitchen*.

```yaml
alias: Christmas Kitchen Lighting Start
triggers:
  - trigger: time
    at: "16:00:00"
actions:
  - action: switch.turn_on
    target:
      entity_id: switch.grandha_christmas_kitchen
mode: single
```

```yaml
alias: Christmas Kitchen Lighting Stop
triggers:
  - trigger: time
    at: "22:30:00"
actions:
  - action: switch.turn_off
    target:
      entity_id: switch.grandha_christmas_kitchen
mode: single
```

Looks and sequences also have switches. For a manual sequence, the switch turns on at cue one. Use `lighting_studio.next_cue` with its switch in the `entity_id` data field to advance. Calling Next Cue on an idle manual sequence starts cue one. A confirmed Restore Normal Lighting operation or the fieldless `lighting_studio.restore_normal` action requests restoration for touched fixtures still owned by active playbacks. A previous Stop has already released that playback.

GrandHA also provides `lighting_studio.start_effect`, `lighting_studio.restart_effect` and `lighting_studio.stop_effect`. These actions take the saved effect switch in the `entity_id` **data** field. The action selector filters the choices to GrandHA switches. `lighting_studio.stop_all` takes no fields. For example, a script action can explicitly recompile a running effect after a saved edit:

```yaml
action: lighting_studio.restart_effect
data:
  entity_id: switch.grandha_christmas_kitchen
```

For a bedtime automation, create a finite cue sequence with a warm look, a lower intensity and a final off cue. Use Hold as its stop policy so that the final blackout remains. Trigger the switch from an ordinary time, schedule or button automation.

For a doorbell notification, programme a short finite intensity effect with Restore. Trigger its switch from a doorbell event. A conflicting effect on the same fixtures is rejected by default. An automation can explicitly stop the existing effect before starting the notification. Automatic resumption of the interrupted effect is outside this beta.

Administration is required for direct operator calls through a GrandHA switch, action or programming WebSocket. Home Assistant automations can run using HA's trusted internal context. Review who can configure or trigger those automations. For Adaptive Lighting, use its own documented controls in your automation to coordinate fixture changes around playback.
