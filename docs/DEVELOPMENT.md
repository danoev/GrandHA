# Developing GrandHA

GrandHA runs in Home Assistant as `custom_components/lighting_studio`. The standalone demo runs the shipped panel against simulated lights. Both use the same compiler and playback engine. Start with the demo for interface work and use a disposable Home Assistant Core installation for integration changes. [Architecture](ARCHITECTURE.md) · [Frontend sources and build](../frontend/README.md)

## Prepare a disposable environment

From the repository root, use Python 3.14, Node.js 24 and npm. Install the minimum supported Core release first. For the other CI matrix entry, repeat the Python setup in a second virtual environment with `homeassistant==2026.11.3`.

```sh
python3.14 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements-dev.txt "homeassistant==2026.11.0"
python scripts/install_test_extras.py > .venv/grandha-ha-extras.txt
python -m pip install -r .venv/grandha-ha-extras.txt
npm --prefix frontend ci --ignore-scripts
```

The extras script reads the manifests from the installed Core release. This supplies the optional packages used by onboarding, discovery and the test frontend before running Core with `--skip-pip`. The integration itself ships its built panel and has no npm installation step.

## Open the fixture simulator

```sh
npm --prefix frontend run build
python demo/server.py --port 8787
```

Open the loopback address printed by the server. The seeded show includes simulated lights, an ordered group, presets, a layout and an executor. Start with `--empty` to practise patching. The demo keeps programming in memory until you stop it with Ctrl+C.

## Open the real Home Assistant sidebar

Use the same configuration generator and install ZIP as the process tests to create a new local home with six synthetic RGB template lights. The generator chooses an available loopback port and prints the URL for onboarding.

```sh
studio_config="$(mktemp -d)"
PYTHONPATH=tests:. python - "$studio_config" <<'PY'
import sys
from pathlib import Path
from test_homeassistant_runtime import TestHome

home = TestHome(Path(sys.argv[1]))
print(home.url, flush=True)
PY
python -m homeassistant --config "$studio_config" --skip-pip
```

Open the printed address, create a test owner for this home and complete onboarding. Under **Settings → Devices & services → Add integration**, select **GrandHA**. Open **GrandHA → Patch**, patch a test light and check its advertised capabilities. Each run of the generator copies the current packaged integration into a fresh configuration directory. After stopping Core with Ctrl+C, the temporary directory holds this home's disposable credentials and settings. Keep it private and remove it when your session is finished.

## Run checks

Run these from the repository root with the virtual environment active. Use the frontend formatter during editing and include the rebuilt panel in the same change as its sources.

```sh
ruff check custom_components scripts tests demo
mypy --follow-imports=silent custom_components/lighting_studio
npm --prefix frontend run lint
npm --prefix frontend test
npm --prefix frontend run check
python -m coverage run -m pytest -q
python -m coverage report
python scripts/package_release.py
```

The frontend lint command runs pinned Prettier. To apply its formatting, use `npm --prefix frontend run format`. Rebuild with `npm --prefix frontend run build`, then repeat `run check` to confirm that the committed asset matches the source. The Python suite exercises the compiler, dispatcher and library, starts isolated Core processes, and checks the installed integration with real authentication, synthetic entities and Home Assistant automations. The optional synthetic soak is `PYTHONPATH=. python tests/soak_engine.py --seconds 120`. [Acceptance evidence and limitations](ACCEPTANCE.md)

### Browser workflows

Set `CHROME_BIN` to your installed Chrome executable so both Playwright versions drive the same browser. For example, use `export CHROME_BIN="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"` on macOS or `export CHROME_BIN="$(command -v google-chrome)"` on Linux.

```sh
"$CHROME_BIN" --version
PYTHON="$(command -v python)" npm --prefix frontend run test:browser
PYTHONPATH=. python tests/browser_homeassistant.py
```

The first command after the version check opens the shipped panel in the local simulator. It tests recording and recalling per-fixture values, ordered chases, manual cues, layout and executor assignments, preview release, connection recovery, responsive layouts and local feedback drafts. The second provisions a temporary Core home, signs in through a disposable owner session, opens the actual sidebar panel and verifies that patching a synthetic fixture leaves it off. Both browser processes close their temporary sessions. [Frontend browser harness](../frontend/README.md)

**Verify GrandHA** runs Python tests and release packaging for Core 2026.11.0 and 2026.11.3. Its minimum-version job also runs frontend formatting, model tests, bundle verification and both browser workflows using the Chrome installation supplied by the Ubuntu 24.04 runner. Separate jobs run official hassfest and the HACS repository validator. The tagged component directory includes the compiled panel and GPL notices. [Workflow](../.github/workflows/checks.yml) · [Ubuntu runner software](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md)

## Preparing an official pre-release

The official repository is [danoev/GrandHA](https://github.com/danoev/GrandHA). The maintainer reviews the exact revision, increments the version across runtime, manifest, frontend and lockfile, rebuilds the panel, and records the test results and limitations in the changelog. The initial local candidate remains tagged 0.1.0-beta.1 in the development checkout. Public releases begin at 0.1.0-beta.2.

Review all tracked files, the history to be published and both ZIPs for sensitive material. Verify the licence, notices, links, required checks and the repository's Actions run for the exact revision. The read-only verification workflow builds artifacts. Publishing requires a separate maintainer action. Create an immutable version tag at the validated revision, prepare the release as a draft, attach the checked installation package, matching source and SHA-256 digest, then publish with the **Pre-release** flag. Keep the integration domain stable for upgrades. [Branch and tag policy](../GOVERNANCE.md) · [Licence inventory](THIRD_PARTY.md)

For the 0.1.1-beta.1 upgrade rehearsal, download the official **GrandHA-0.1.0-beta.2.zip** and run `PYTHONPATH=. python tests/rehearse_upgrade.py --previous /path/to/GrandHA-0.1.0-beta.2.zip` from the checkout in a supported Core test environment. The rehearsal checks the old ZIP against its published digest and runs both versions on the same temporary Home Assistant configuration. Pass `--candidate /path/to/GrandHA-0.1.1-beta.1.zip` to test the packaged artifact directly.

Custom-repository Marketplace installs read the tagged component directory. The manual ZIP and the source ZIP are additional release assets. Verify the version offered by Marketplace with pre-releases enabled and retain old published versions for rollback. [Installation, updates and rollback](INSTALLATION.md)
