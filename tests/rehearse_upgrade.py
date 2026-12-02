"""Rehearse the beta.2 upgrade in a temporary real Home Assistant installation.

From the checkout, run PYTHONPATH=. python tests/rehearse_upgrade.py --previous PATH.
Supply the previous release's official installation ZIP. Optionally pass --candidate
with the new release's installation ZIP to exercise its exact distributed bytes.
"""

import argparse
import asyncio
import hashlib
import json
from importlib.metadata import version
from pathlib import Path, PurePosixPath
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from test_homeassistant_runtime import DOMAIN, TestHome

from scripts.package_release import build

PREVIOUS = "0.1.0-beta.2"
CANDIDATE = "0.1.1-beta.1"
PREVIOUS_DIGEST = "3d15c6a4689ff1d9e148a9ec77a235bc54d61647e297b303a285264bcbc06282"
PREFIX = f"custom_components/{DOMAIN}"
BOOT = DOMAIN + "/bootstrap"
EXPORT = DOMAIN + "/export"
CONTROL = DOMAIN + "/control"
CUSTOM_SWITCH = "switch.kitchen_event_programme"
AUTOMATION = {
    "alias": "Upgrade event fixture test",
    "triggers": [{"trigger": "event", "event_type": "grandha_upgrade_check"}],
    "actions": [{"action": "switch.turn_on", "target": {"entity_id": CUSTOM_SWITCH}}],
}


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def inspect_archive(path: Path, expected: str) -> str:
    with ZipFile(path) as bundle:
        assert not bundle.testzip()
        for name in bundle.namelist():
            assert PurePosixPath(name).is_relative_to(PREFIX) and ".." not in PurePosixPath(name).parts
        assert json.loads(bundle.read(f"{PREFIX}/manifest.json"))["version"] == expected
        return sha256(bundle.read(f"{PREFIX}/frontend/grandha-panel.js"))


async def ready(home: TestHome, ws, expected: str, module_sha: str) -> dict:
    await home.wait_for(
        lambda: home.http("GET", "/api/config"), lambda cfg: cfg["state"] == "RUNNING", timeout=35
    )
    panels = await home.wait_for(lambda: home.call(ws, "get_panels"), lambda p: "grandha" in p, timeout=35)
    url = panels["grandha"]["config"]["_panel_custom"]["module_url"]
    async with home.client.get(home.url + url) as response:
        assert response.status == 200
        served = sha256(await response.read())
        assert served == module_sha, f"{url} served {served}, expected {module_sha}"
    boot = await home.call(ws, BOOT)
    assert boot["diagnostics"]["version"] == expected
    assert boot["playbacks"] == []
    assert not any(boot["diagnostics"]["commands"].values()), "GrandHA sent commands during setup/reload"
    return boot


async def create_programming(home: TestHome, ws, boot: dict) -> tuple[str, str, list[str]]:
    revision = boot["revision"]

    async def save(collection, data):
        nonlocal revision
        result = await home.call(
            ws, DOMAIN + "/mutate", op="save", collection=collection, value=data, revision=revision
        )
        revision = result["revision"]
        return result.get("id")

    names = sorted(f["entity_id"] for f in boot["discovered"])
    assert len(names) == 6
    await home.http("POST", "/api/services/light/turn_off", json={"entity_id": names})
    fixtures = [await save("fixtures", {"entity_id": name}) for name in names]
    order = [fixtures[index] for index in (3, 0, 5, 1)]
    group = await save("groups", {"name": "Ordered pendants", "number": 7, "fixture_ids": order})
    presets = [
        await save("presets", {"name": label, "number": num, "values": {"rgb_color": rgb}})
        for num, label, rgb in [(11, "Scarlet", [255, 0, 0]), (12, "Green", [0, 255, 0])]
    ]
    await save(
        "layouts",
        {
            "name": "Kitchen",
            "number": 3,
            "positions": {fixture: [i % 3, i // 3] for i, fixture in enumerate(fixtures)},
        },
    )
    chase = await save(
        "effects",
        {
            "name": "Christmas studio",
            "type": "colour_chase",
            "group_id": group,
            "mode": "step",
            "steps": [{"preset_id": preset, "brightness_pct": 60} for preset in presets],
            "fade": 0,
            "hold": 5,
            "distribution": "repeat",
            "power": "on",
            "stop": "hold",
        },
    )
    values = {
        order[0]: {"rgb_color": [254, 12, 14], "brightness_pct": 67},
        order[1]: {"color_temp_kelvin": 3100, "brightness_pct": 41},
    }
    await save(
        "effects",
        {
            "name": "Dinner",
            "type": "static",
            "fixture_ids": order[:2],
            "steps": [{"fixture_values": values}],
            "power": "on",
            "mode": "step",
            "hold": 1,
            "stop": "restore",
        },
    )
    sequence = await save(
        "effects",
        {
            "name": "Evening cues",
            "type": "sequence",
            "fixture_ids": order[:2],
            "progression": "manual",
            "steps": [
                {"name": "Doors", "fixture_values": values},
                {"name": "Dinner", "rgb_color": [0, 40, 240]},
            ],
            "power": "on",
            "mode": "step",
            "hold": 1,
            "repeat": 1,
            "stop": "restore",
        },
    )
    for num, name, effect in [(4, "Christmas row", chase), (5, "Evening", sequence)]:
        await save("executors", {"number": num, "name": name, "page": "December", "effect_id": effect})
    await save("settings", {"global_rate": 4, "fixture_rate": 1.5, "preview_timeout": 27})
    after = await home.call(ws, BOOT)
    assert after["revision"] == revision and not after["playbacks"]
    assert not any(after["diagnostics"]["commands"].values())
    switch = next(row["entity_id"] for row in after["effects"] if row["id"] == chase)
    await home.call(ws, "config/entity_registry/update", entity_id=switch, new_entity_id=CUSTOM_SWITCH)
    await home.wait_for(
        lambda: home.call(ws, BOOT),
        lambda data: any(
            row["id"] == chase and row["entity_id"] == CUSTOM_SWITCH for row in data["effects"]
        ),
    )
    await home.http("POST", "/api/config/automation/config/grandha_upgrade_test", json=AUTOMATION)
    return chase, sequence, names


async def run_saved_automation(home: TestHome, ws, chase: str, plan: dict) -> None:
    # The HA editor persists the automation before its newly scheduled reload finishes.
    await home.wait_for(
        lambda: home.call(ws, "get_states"),
        lambda states: any(
            s["entity_id"] == "automation.upgrade_event_fixture_test" and s["state"] == "on" for s in states
        ),
    )
    await home.http("POST", "/api/events/grandha_upgrade_check", json={})
    boot = await home.wait_for(lambda: home.call(ws, BOOT), lambda b: len(b["playbacks"]) == 1)
    assert boot["playbacks"][0]["id"] == chase
    assert (await home.http("GET", "/api/states/" + CUSTOM_SWITCH))["state"] == "on"
    light = next(row["entity_id"] for row in boot["fixtures"] if row["id"] == plan["fixture_ids"][0])
    expected = plan["frames"][0]["values"][0]
    received = await home.wait_for(
        lambda: home.http("GET", "/api/states/" + light),
        lambda s: s["state"] == "on" and s["attributes"].get("rgb_color") == expected["rgb_color"],
    )
    assert received["attributes"]["brightness"] == 153
    await home.http("POST", "/api/services/switch/turn_off", json={"entity_id": CUSTOM_SWITCH})
    assert (await home.call(ws, BOOT))["playbacks"] == []


def configuration(home: TestHome, entry: str) -> dict:
    data = json.loads((home.path / ".storage/core.config_entries").read_bytes())["data"]["entries"]
    entries = [row for row in data if row["domain"] == DOMAIN]
    assert len(entries) == 1 and entries[0]["entry_id"] == entry
    return entries[0]


async def registry_identity(home: TestHome, ws, fixtures: list[str]) -> dict:
    rows = await home.call(ws, "config/entity_registry/list")
    picked = [r for r in rows if r["entity_id"] in fixtures or r["platform"] == DOMAIN]
    assert len(picked) == 9 and any(r["entity_id"] == CUSTOM_SWITCH for r in picked)
    return {row["entity_id"]: (row["id"], row["unique_id"], row["config_entry_id"]) for row in picked}


async def rehearse(previous: Path, candidate: Path | None) -> None:
    assert sha256(previous.read_bytes()) == PREVIOUS_DIGEST, "Previous ZIP differs from public beta.2"
    first_asset = inspect_archive(previous, PREVIOUS)
    with TemporaryDirectory(prefix="grandha-upgrade-") as directory:
        target = Path(directory)
        home_path = target / "home"
        home_path.mkdir()
        candidate = candidate or build(target / "build")
        next_asset = inspect_archive(candidate, CANDIDATE)
        assert first_asset != next_asset
        print(
            f"Core {version('homeassistant')} · candidate SHA-256 {sha256(candidate.read_bytes())}",
            flush=True,
        )
        home = TestHome(home_path, runtime_archive=previous, colour_temperature=True)
        async with home.running():
            await home.onboard()
            entry = await home.install()
            async with home.connection() as ws:
                boot = await ready(home, ws, PREVIOUS, first_asset)
                chase, sequence, fixtures = await create_programming(home, ws, boot)
                library = await home.call(ws, EXPORT)
                registry = await registry_identity(home, ws, fixtures)
                initial_plan = await home.call(ws, CONTROL, action="simulate", effect_id=chase)
                await run_saved_automation(home, ws, chase, initial_plan)
        config = configuration(home, entry)
        storage = home_path / ".storage" / (DOMAIN + ".programming")
        storage_bytes = storage.read_bytes()
        automation_bytes = (home_path / "automations.yaml").read_bytes()

        # Only installed code is replaced; HA's config, registries, automation and programming stay in place.
        (home_path / PREFIX).rename(target / "previous-runtime")
        with ZipFile(candidate) as bundle:
            bundle.extractall(home_path)

        async def check_candidate(ws):
            boot = await ready(home, ws, CANDIDATE, next_asset)
            assert await home.call(ws, EXPORT) == library
            assert (await home.call(ws, "config_entries/get_single", entry_id=entry))["config_entry"][
                "state"
            ] == "loaded"
            assert await registry_identity(home, ws, fixtures) == registry
            automation = await home.http("GET", "/api/config/automation/config/grandha_upgrade_test")
            assert automation["actions"] == AUTOMATION["actions"]
            assert automation["triggers"] == AUTOMATION["triggers"]
            assert {item["entity_id"]: item["id"] for item in boot["fixtures"]} == {
                item["entity_id"]: item["id"] for item in library["fixtures"].values()
            }
            assert all(not item["orphaned"] for item in boot["fixtures"])
            assert {item["entity_id"] for item in boot["effects"]} == {
                key for key in registry if key.startswith("switch.")
            }

        async with home.running(), home.connection() as ws:
            await check_candidate(ws)
            await home.http("POST", "/api/services/light/turn_off", json={"entity_id": fixtures})
            plan = await home.call(ws, CONTROL, action="simulate", effect_id=chase)
            for key in ("fixture_ids", "frames", "cycle_duration", "progression"):
                assert plan[key] == initial_plan[key]
            await run_saved_automation(home, ws, chase, plan)
            seq_switch = next(
                row["entity_id"] for row in (await home.call(ws, BOOT))["effects"] if row["id"] == sequence
            )
            for cue in ("Doors", "Dinner"):
                await home.http(
                    "POST", "/api/services/lighting_studio/next_cue", json={"entity_id": seq_switch}
                )
                run = (await home.call(ws, BOOT))["playbacks"][0]
                assert run["id"] == sequence and run["cue_name"] == cue
            await home.http("POST", "/api/services/lighting_studio/stop_all", json={})
            result = await home.http("POST", f"/api/config/config_entries/entry/{entry}/reload")
            assert not result["require_restart"]
            await check_candidate(ws)
        async with home.running(), home.connection() as ws:
            await check_candidate(ws)
        assert configuration(home, entry) == config
        assert storage.read_bytes() == storage_bytes
        assert (home_path / "automations.yaml").read_bytes() == automation_bytes
        print(
            f"PASS {PREVIOUS} → {CANDIDATE} · config entry, 6 patched lights, ordered group, 2 presets, "
            f"layout, fixed look, linked chase, manual sequence, 2 executors, non-default settings, "
            f"9 registry identities, custom switch automation, two manual cues, reload and second restart. "
            f"Programming schema {library['schema_version']} revision {library['revision']} remained byte-identical."
        )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--previous", type=Path, required=True, help="Official beta.2 installation ZIP")
    parser.add_argument(
        "--candidate", type=Path, help="Candidate installation ZIP; defaults to this checkout"
    )
    args = parser.parse_args()
    asyncio.run(rehearse(args.previous, args.candidate))
