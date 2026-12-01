# Changelog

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
