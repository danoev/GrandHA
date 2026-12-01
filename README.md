# GrandHA

**For lighting programmers who can't leave work at work.**

GrandHA is a local lighting programmer for Home Assistant. Select six kitchen pendants, give them 60% intensity, colour the even ones green, and store the look. Recall it for dinner or give it a place in a party sequence. An ordinary Home Assistant scene recalls a state. GrandHA can also run timed chases and manual cues, expose their running state as switches and return the controlled lights to their previous state.

> GrandHA is an independent, community-developed lighting control and automation project for Home Assistant. It is not affiliated with, endorsed by, sponsored by or associated with MA Lighting International GmbH or its grandMA product range.

**Experimental beta 0.1.0-beta.2 · GPL-3.0-only.** Designed for Home Assistant Core 2026.11.0 or newer. The tested versions are 2026.11.0 and 2026.11.3 with synthetic lights. Physical fixture testing and independent professional usability assessment are outstanding. The project name remains provisional. [Release notes](https://github.com/danoev/GrandHA/releases/tag/0.1.0-beta.2) · [Compatibility](docs/COMPATIBILITY.md) · [Licensing and branding](docs/LICENSING_REVIEW.md)

## Local Programmer design review

![Proposed GrandHA Programmer showing the six kitchen pendants, their selection order, reported output and blind values](docs/design/after-programmer-desktop.png)

The proposed Programmer is available in this checkout for owner review. Run the local demo and open the six-pendant example to try the fixture register, attribute controls and step-effect editor. Marketplace installs the released **0.1.0-beta.2** interface. Extending the proposal to other workspaces or publishing it requires owner approval. [Review and screenshots](docs/design/REVIEW.md) · [Six-pendant demo](http://127.0.0.1:8787/?workspace=programmer&example=alternating) · [Released Programmer screenshot](docs/screenshots/programmer-desktop.png)

## Try the Programmer

Run `python3 demo/server.py` from the checkout and open [the local demo](http://127.0.0.1:8787/). Choose **Programmer → Kitchen pendants → Red → 60% intensity → Even → Green**. Set **Store as** to **Static look**, give it a name and select **Store**. Clear the Programmer and recall the look. The demo runs the same panel and engine using synthetic fixtures. [Demo guide](demo/README.md)

## Install in a test Home Assistant

1. Back up Home Assistant. As an administrator, open **Settings → Marketplace → Add from link** and enter `https://github.com/danoev/GrandHA`. Choose **Integration** if prompted. You can also [open GrandHA in My Home Assistant](https://my.home-assistant.io/redirect/marketplace_repository/?owner=danoev&repository=GrandHA&category=integration).
2. Connect Marketplace to GitHub if prompted. On the GrandHA repository page open **⋮ → Include pre-releases** and confirm. Select **0.1.0-beta.2** under **Install another version** if the main install button does not show the numbered beta.
3. Install the beta. If Home Assistant asks for a restart, follow the prompt. Select **Settings → Devices & services → Add integration → GrandHA**. Open the sidebar, patch the intended fixtures and use the Programmer in Blind.
4. Future eligible pre-releases appear under **Settings → Updates** when the repository includes pre-releases and GitHub is connected. Physical trials should start with two non-critical fixtures.

[Installation, upgrade and rollback](docs/INSTALLATION.md) · [Owner walkthrough](docs/USER_GUIDE.md) · [Automation examples](docs/AUTOMATIONS.md)

## What the candidate includes

- Registry-aware fixture patching, capability checks, ordered groups, selection layouts and numbered preset pools.
- Blind per-fixture programming, fixed looks, linked effects, recorded cues and manual or timed sequences. RGB, RGBW, RGBWW, Kelvin, brightness and power are independently recordable where supported.
- Step and native fade modes, hold times, stagger, spatial palette distribution and actual time phase. The simulator exposes intended timing and the engine reports feasibility warnings.
- Named executor pages for events or seasons, backend playback, HA switches and actions, explicit temporary live preview and Release, Stop All and Restore Normal Lighting.
- Bounded command dispatch, conflict detection, atomic storage and migration, programming export and diagnostics. The default household limits are five fixture targets per second overall and one per fixture per second.
- **Settings → Help & Community** for feature requests, bugs, beta feedback, device compatibility, documentation and release information. Review an editable draft, copy or download it, or deliberately open the appropriate GitHub Issue Form. Environment information is shared only when you choose to do so.

Actual lamp response, native fades, hidden group memberships and detection of external changes depend on the device and its owning integration. [Compatibility register](docs/COMPATIBILITY.md) · [Troubleshooting](docs/TROUBLESHOOTING.md)

## Project and community

[Engineering and test report](docs/ENGINEERING_REPORT.md) · [Acceptance evidence](docs/ACCEPTANCE.md) · [Product specification](docs/PRODUCT_SPEC.md) · [Architecture](docs/ARCHITECTURE.md) · [Workspace design](docs/FRONTEND_DESIGN.md) · [Development instructions](docs/DEVELOPMENT.md) · [Roadmap](docs/ROADMAP.md) · [Release notes](CHANGELOG.md)

Lighting programmers, home users, testers, translators, designers and developers can contribute. The founder and designated maintainers guide the official project. [Contributing](CONTRIBUTING.md) · [Beta testing](docs/BETA_TESTING.md) · [Governance](GOVERNANCE.md) · [Conduct](CODE_OF_CONDUCT.md) · [Private security reporting](SECURITY.md) · [Third-party inventory](docs/THIRD_PARTY.md)

The integration domain is `lighting_studio`. Its sidebar route is `grandha`. Marketplace installs the tagged integration directory including its compiled panel. The official development and release repository is [danoev/GrandHA](https://github.com/danoev/GrandHA).
