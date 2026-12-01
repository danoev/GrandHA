# Install, update and recover GrandHA

**Public beta 0.1.0-beta.2** targets Home Assistant Core 2026.11.0 and later. Core 2026.11.0 and 2026.11.3 are the tested versions. Use an administrator account and make a full Home Assistant backup before the first trial. Keep a copy outside the installation. GrandHA starts with an empty patch and controls only the fixtures you select.

## Install with the Home Assistant Marketplace

GrandHA is distributed as a **custom Integration repository**. Use the following link to open the repository on your own Home Assistant instance and confirm adding it. [Open GrandHA in your Marketplace](https://my.home-assistant.io/redirect/marketplace_repository/?owner=danoev&repository=GrandHA&category=integration)

1. Alternatively, open **Settings → Marketplace → Add from link**. Enter `https://github.com/danoev/GrandHA` and select **Add**. If Marketplace asks for a type, select **Integration**. Complete the Marketplace GitHub connection if prompted. Home Assistant uses GitHub's device sign-in to read public repository data.
2. Open **GrandHA** in Marketplace. From the upper-right three-dot menu choose **Include pre-releases**, then confirm **Include**. With a beta-only repository, the initial version display may show a commit or the default branch.
3. From the same menu, select **Install another version**. Choose the explicit release **0.1.0-beta.2**, marked **Pre-release**, and select **Install**. Check the version before confirming. If the tag is missing, verify that it appears as a published pre-release on the official release page and that Marketplace has its GitHub connection. The versioned ZIP below is the fallback. [GrandHA releases](https://github.com/danoev/GrandHA/releases)
4. Accept the community-software notice if prompted. On a first installation, choose **Set up** when offered, or open **Settings → Devices & services → Add integration**, search for **GrandHA**, and confirm. If Home Assistant asks for a restart, follow the prompt and continue setup when it returns.
5. Open **GrandHA** in the sidebar. Go to **Patch**, choose your test fixtures and follow the owner walkthrough. [First programming session](USER_GUIDE.md)

Marketplace is built into Home Assistant starting with 2026.11. It takes over existing HACS repositories and supports older `hacs_repository` links. Systems running an earlier Core release with legacy HACS need a Core upgrade to meet GrandHA's minimum. Adding GrandHA by link is independent of inclusion in the default catalog. [Home Assistant Marketplace](https://www.home-assistant.io/integrations/marketplace/) · [Repository links and catalog inclusion](https://contributors.home-assistant.io/marketplace/guides/catalog/)

## Install a versioned ZIP manually

1. From the official pre-release, download `GrandHA-0.1.0-beta.2.zip` and `GrandHA-0.1.0-beta.2-SHA256SUMS`. The manual install archive includes the bundled panel, licence and notice. A separate `GrandHA-0.1.0-beta.2-source.zip` contains the matching editable source. [Beta 0.1.0-beta.2 release](https://github.com/danoev/GrandHA/releases/tag/0.1.0-beta.2)
2. To verify the install ZIP, run `shasum -a 256 GrandHA-0.1.0-beta.2.zip` on macOS or `sha256sum GrandHA-0.1.0-beta.2.zip` on Linux. Compare all 64 hexadecimal characters with the line for that filename in `GrandHA-0.1.0-beta.2-SHA256SUMS`. If you downloaded both ZIPs, place them alongside the checksum file and use `shasum -a 256 -c GrandHA-0.1.0-beta.2-SHA256SUMS` on macOS or `sha256sum -c GrandHA-0.1.0-beta.2-SHA256SUMS` on Linux to verify both together.
3. Extract the ZIP. Copy its complete `custom_components/lighting_studio/` folder into the corresponding location in your Home Assistant configuration directory. Create `custom_components` if needed. On Home Assistant OS the installed paths include `/config/custom_components/lighting_studio/manifest.json` and `/config/custom_components/lighting_studio/frontend/grandha-panel.js`.
4. Restart Home Assistant. Open **Settings → Devices & services → Add integration → GrandHA** and confirm. Open **GrandHA** in the sidebar.

Use one installation method per instance. Marketplace reads the integration folder from the selected GitHub release tag. The manual ZIP is for direct copying. Developers can reproduce it with `python scripts/package_release.py`. [Development guide](DEVELOPMENT.md)

## Updates and beta opt-in

1. Pause automations that start GrandHA effects. Use **Stop All** in GrandHA and wait for zero active playbacks. It applies each playback's configured stop policy. To request restoration of snapshots for all active playbacks instead, use **Restore normal lighting** while they are active. A command already accepted by a lamp may continue its transition.
2. Create a full Home Assistant backup. For a manual install also retain the previous integration directory and its exact version.
3. For Marketplace installs, read the release notes under **Settings → Updates**, install the selected version and restart Home Assistant to load the updated integration. A connected Marketplace checks custom repositories for updates every 48 hours. For manual installs, verify the new versioned ZIP, stop Home Assistant, replace the complete integration directory and restart.
4. Check fixture bindings, group order, saved programming and effect switches before re-enabling automations. Saved effect switches start off after a restart.

The beta opt-in belongs to this repository. To stop receiving prerelease updates, choose **Exclude pre-releases** from GrandHA's Marketplace menu. The installed beta stays in place until a newer stable release is available. The repository's **Pre-release** switch can also be managed from its device page under **Settings → Devices & services → Marketplace**. Enable the entity first if it is disabled. [Marketplace updates](https://www.home-assistant.io/integrations/marketplace/#keeping-installations-up-to-date) · [Release channels](https://contributors.home-assistant.io/marketplace/guides/releases/)

## Backups, rollback and removal

GrandHA stores the patch, groups, layouts, presets, effects, cue sequences, executor assignments and settings in `/config/.storage/lighting_studio.programming`. Home Assistant stores the config entry and entity registry separately. A full Home Assistant backup preserves these together, including customised switch IDs and automation references. **GrandHA → Settings → Export programming** downloads versioned JSON for inspection. UI import is a future feature. Exported names, areas and entity IDs can identify a household.

- **Roll back after an update.** Preserve a separate copy of any newer programming you need, then restore the full backup taken before the update. The storage schema v2 migration upgrades v1 in place and retains object UUIDs. An older integration may be unable to read the upgraded file. The Marketplace version picker installs code and cannot restore the matching library and registry. [Home Assistant backup and restore](https://www.home-assistant.io/common-tasks/general/#backups)
- **Temporarily disable.** Stop playback, then choose **Disable** on the GrandHA config entry in **Settings → Devices & services**. Re-enable it to use the saved programming again.
- **Uninstall.** Stop playback and take a backup. In Marketplace, open GrandHA's menu and select **Uninstall**. Remove the integration setup when prompted and restart if requested. For a manual install, remove the config entry, stop Home Assistant, remove `custom_components/lighting_studio/` and restart. Entry removal can remove associated Home Assistant entities and their registry entries. GrandHA preserves its programming file.
- **Start with an empty library.** Back up first. Remove or disable GrandHA, stop Home Assistant and deliberately delete only `.storage/lighting_studio.programming`. Start Home Assistant and set up or re-enable GrandHA. Check automation references before removing any remaining unavailable switches from **Settings → Devices & services → Entities**.
