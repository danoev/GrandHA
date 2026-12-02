# Third-party inventory and attribution

Review date 2 December 2026. Scope includes the installable component, checked-in frontend bundle, artwork, development checkout, research and both release archives. The [licensing decision](LICENSING_REVIEW.md) records the founder's approval and its boundaries.

| Item | Relationship to GrandHA | Licence or attribution |
| --- | --- | --- |
| Home Assistant Core 2026.11.0 / 2026.11.3 | Independently installed host. Imports provide configuration, registries, entity, panel, storage, event and service interfaces. | Apache-2.0 for Core, with its own upstream notices and separately licensed components. [Core licence](https://github.com/home-assistant/core/blob/2026.11.0/LICENSE.md) |
| probatio 0.13.0 | Installed with the tested Core, imported for HA schema validation. | MIT, copyright 2026 Franck Nijhof, as recorded in the installed distribution. [Project](https://pypi.org/project/probatio/0.13.0/) |
| HA frontend, browser and Python standard library | Supplied by the host. The panel uses browser APIs and the local HA session. | Their respective original notices apply to their distributions. [HA frontend](https://github.com/home-assistant/frontend) · [Python licence](https://docs.python.org/3/license.html) |
| Panel sources, stylesheet, demo, screenshots, four-bar icon and runtime | Developed for GrandHA. Build concatenates project-owned modules and CSS. Screenshots are of the local synthetic demo. Fonts resolve from the host. | GPL-3.0-only for original project material. [Project notice](../custom_components/lighting_studio/NOTICE) |
| Playwright 1.57.0 (Node) / 1.65.2 (Python), Playwright Core | Development browser automation. Browsers and drivers are installed separately. | Apache-2.0 for Playwright. See its own package notices for transitive code. [Playwright](https://github.com/microsoft/playwright) |
| Prettier 3.6.2, optional fsevents | Development-only formatter and optional Node dependency | MIT as identified in the [lockfile](../frontend/package-lock.json). |
| pytest, pytest-asyncio, coverage.py, Ruff, mypy, PyYAML, aiohttp | Test, QA and host dependencies. Each environment installs its own pinned versions or the Core-selected requirements. | Installed metadata records MIT for pytest, Ruff, mypy and PyYAML, Apache-2.0 for pytest-asyncio and coverage.py, and Apache-2.0 AND MIT for aiohttp. Upstream distributions retain their notices. |
| Impeccable by Paul Bakaus, host skill 4.3.1 and engine 0.1.5 | Separately installed design and review tooling. The tracked source contains GrandHA’s adapter, settings and design records. The engine, skill and local caches are excluded from both ZIPs. | Apache-2.0 at the reviewed tag, copyright 2025 Paul Bakaus. [Pinned upstream licence](https://github.com/pbakaus/impeccable/blob/engine-v0.1.5/LICENSE) · [Tool manifest and provenance](design/TOOLING.md) |
| GitHub Actions, hassfest, HACS validator | Referenced by immutable commit in CI. Executed in the development pipeline. | Each action retains its own licence. [Workflow and source revisions](../.github/workflows/checks.yml) |
| GNU GPL text | The licence document is included verbatim with its FSF notice. | [Official GNU text](https://www.gnu.org/licenses/gpl-3.0.txt) |
| Developer Certificate of Origin | Contributor certification referenced in the contribution guide. | [Official DCO 1.1](https://developercertificate.org/) |

## Research-only sources

The competitive analysis pins the exact revisions, root licensing evidence and relevant source paths for HA LightFX, Scene Studio, Aqara Advanced Lighting, Scene Presets, Adaptive Lighting, WLED, LedFx and HA scenes. GrandHA incorporates no code, palettes, photographs, logos, fonts, protocols or notices from these comparison projects. In particular, Scene Studio's NOTICE credits Hypfer and describes upstream imagery, WLED includes an EUPL-licensed firmware implementation, and the reviewed LightFX revision describes MIT in its README without a separate licence file. Their code or artwork would need a fresh review before reuse. GrandHA's technical descriptions and programming examples were independently written. [Integration research](research/EXISTING_INTEGRATIONS.md) · [Console manuals and workflow research](research/PROFESSIONAL_WORKFLOWS.md)

An external contributor must identify any new dependency or copied/adapted material, its precise revision, licence, copyright, provenance and required notices. Preserve upstream notices alongside that material before packaging. Rerun the inventory when the contents of a release change.
