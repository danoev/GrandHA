# Changelog

## 0.1.1-beta.1 · 2 December 2026

The consolidated Programmer is an opt-in public beta for physical evaluation. Worksheet and Layout share the ordered fixture selection, staged values, timing, working effect and Live Preview lease. Split shows both presentations. Fixture rows distinguish Home Assistant’s reported output from the programmed colour and intensity.

- Edit HSV, HEX, RGB, RGBW, RGBWW or Kelvin according to fixture capability. Adjust RGB value and fixture intensity independently.
- Inspect per-fixture compiled timing lanes, simulate a chase on screen, return detailed step edits to the Programmer, and store, recall or update programming before assigning it to a playback page.
- Retain existing effect switches, automation actions, the version-2 programming library and four Help & Community feedback paths. Existing patch, configuration and entity IDs carry over from 0.1.0-beta.2.
- The redesign covers the Programmer. Overview, Patch, the standalone Layouts editor, Library, Sequences, Playbacks and Settings keep their previous visual treatment. Playback intensity and speed masters remain future work. Native transition accuracy, physical synchronisation and independent professional usability require practical testing.

[Demonstrated workflows and screenshots](docs/design/consolidated/README.md) · [Update and rollback](docs/INSTALLATION.md) · [Official release](https://github.com/danoev/GrandHA/releases/tag/0.1.1-beta.1)

## 0.1.0-beta.2 · 1 December 2026

First official GitHub pre-release, distributed as a custom repository in Home Assistant Marketplace. Back up Home Assistant, add the GrandHA repository, enable **Include pre-releases** and select the numbered beta. The tagged component directory supplies the compiled panel, GPL-3.0-only licence and project notice. The release includes a manual installation ZIP, matching source and checksums. No programming migration is required from beta.1.

- Point configuration, Help & Community, issue forms, code review and private security reporting at the official repository.
- Prepare release artifacts from the tested revision. A maintainer approves each publication.
- Preserve the original beta.1 local baseline. The new version identifies the changed public build.
- Physical hardware compatibility and independent professional usability remain unverified. Start with the simulator and a small test group. [Installation and rollback](docs/INSTALLATION.md) · [Verification](docs/ENGINEERING_REPORT.md)

## 0.1.0-beta.1 · 1 December 2026

First local beta candidate. Installation uses the HA configuration flow and a bundled sidebar. External distribution awaits a separate decision by the founder.

- Patch registered lights, order them in groups and place them on reusable selection grids. Programme sparse per-fixture values in Blind and store or recall a fixed look.
- Reuse numbered presets, record manual or timed cues, build multi-step effects and distribute colours or timing phase over a selection. Assign saved definitions to named executor pages.
- Run the same backend playback from an executor, HA switch or integration action. Use bounded live previews, Release, Stop All and Restore Normal Lighting.
- Limit command rates, detect ownership conflicts and group membership changes, preserve valid programming across restarts, and surface stale edits, failed calls and restore outcomes. Schema v2 migrates the original local library in place.
- Review or export local programming and rehearse with the standalone simulator.
- Add Help & Community with four structured feedback paths and deliberate sharing, GitHub Issue Forms, a compatibility register and maintainer-led contribution policies.
- Adopt GPL-3.0-only with the founder's approval after the licensing and dependency review. Bundle the licence and project notice with the installation archive. [Licensing record](docs/LICENSING_REVIEW.md)

[Installation and rollback](docs/INSTALLATION.md) · [Test results and open validation](docs/ENGINEERING_REPORT.md)
