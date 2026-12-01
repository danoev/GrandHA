# Compatibility register

GrandHA controls explicitly patched Home Assistant light entities. Capabilities come from the light's owning integration and its reported colour modes, effects and transition flags. Identical retail models can expose different operations when paired through different integrations or firmware. Identify the complete device and software combination when reporting a result.

## Evidence as of 1 December 2026

| Evidence level | Current record | What it establishes |
| --- | --- | --- |
| Automated simulation | The standalone demo models RGBWW, RGB, colour temperature, dimming, on/off, unavailable and WLED-style entities. Compiler and engine tests exercise independently programmed fixture values, transitions, scheduling, ownership and cleanup. | Expected plans and calls on synthetic fixtures. |
| Real HA software with synthetic fixtures | Clean Home Assistant Core 2026.11.0 and 2026.11.3 test environments exercise the integration against six template lights. | Actual HA setup, authenticated API, switches, ordinary automation and light service behaviour for these test environments. |
| Community-reported physical behaviour | No physical fixture reports recorded yet. | An invited tester's observation applies to the exact named model, firmware, integration, versions and tested operation. |
| Independently verified physical behaviour | No physical fixture combinations independently verified yet. | A maintainer or second tester repeats the reported steps on a matching physical setup and records the observed light output. |

A test result may verify one operation and leave another untested. The WLED-style demo entity demonstrates capability discovery. Native WLED animation, segment behaviour and real Wi-Fi timing require separate device trials. The engineering report lists the exact environment and results for each release. [Engineering report](ENGINEERING_REPORT.md)

## What to test on a representative lamp

| Capability | Observable check |
| --- | --- |
| On/off and dimming | Start once with the lamp off and once at a known nonzero level. Test explicit power, preserve power, 0% blackout and restoration. Record caps and the final physical brightness. |
| RGB, HS or XY | Compare three primary colours and an intensity-only change. Record the advertised and active colour modes. HA may convert the colour representation. A visible colour shift can be camera- or device-dependent. |
| RGBW or RGBWW | Record the white channels individually on a light advertising that specific interface. For RGBWW the fourth component is cold white and the fifth is warm white. Check what the lamp actually does. |
| Colour temperature | Test within the advertised Kelvin range and inspect how the compiler handles an out-of-range request in the selected compatibility policy. |
| Native transition | Programme a two-second fade and three-second hold. Observe snap, fade or partial fade, duration and any discrepancy across two fixtures. Record whether step fallback or a transition override was enabled. |
| Native effects | Record the reported effect list and whether a pre-existing effect survives a preview and restoration. The beta's programmed chases run through HA light actions. |
| Network and recovery | Record connection protocol, fixture count, configured global and per-fixture command limits, unavailable policy, physical output on Stop, and results after a manual takeover. Avoid inferring protocol-wide performance from a single installation. |

## Adding a device report

The Device Compatibility form should contain manufacturer, exact model, firmware if available, HA integration and version, protocol, HA Core version, GrandHA build and date. Include supported colour modes, brightness response, native fade behaviour, advertised native effects, timing observations, fixture-specific overrides and starting state. Distinguish the action requested, the state HA reported and the change observed at the lamp. Use a generic label such as *lamp A* for household objects. [Beta testing and reporting](BETA_TESTING.md)

The maintainer records new physical entries in this table, including partial success and failures. Link the approved report or its private reference. Keep the original observation when adding independent verification or later firmware results.

| Manufacturer / model / firmware | Integration / protocol | HA / GrandHA | Operation and result | Overrides and limitations | Evidence / date / report |
| --- | --- | --- | --- | --- | --- |
| No submitted physical device results | — | — | — | — | — |

Classify each tested operation as **works as observed**, **works with stated limits**, **failed** or **untested**. Keep a single-tester result at *community-reported* until a separate reproduction with comparable equipment is documented. If two reports disagree, retain both versioned observations and request the smallest fixture, operation and configuration differences needed to investigate.
