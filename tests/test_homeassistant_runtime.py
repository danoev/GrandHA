"""Run a fresh HA process using its production HTTP, auth, registry and light stack."""

from __future__ import annotations

import asyncio
import os
import secrets
import socket
import sys
import time
from contextlib import asynccontextmanager
from datetime import UTC, datetime, timedelta
from pathlib import Path
from zipfile import ZipFile

import aiohttp
import pytest
import yaml

from scripts.package_release import build

ROOT = Path(__file__).resolve().parents[1]
DOMAIN = "lighting_studio"


class TestHome:
    __test__ = False

    def __init__(
        self, path: Path, *, colour_temperature: bool = False, runtime_archive: Path | None = None
    ) -> None:
        self.path = path
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            self.port = sock.getsockname()[1]
        self.url = f"http://127.0.0.1:{self.port}"
        self.headers: dict[str, str] = {}
        self.seq = 0
        self.token = ""
        self.events: list[dict] = []
        # Exercise the same archive layout the project owner installs.
        with ZipFile(runtime_archive or build(path / "release")) as artifact:
            artifact.extractall(path)
        lights = [
            {
                "name": f"Studio Lamp {i}",
                "unique_id": f"sample_{i}",
                "optimistic": True,
                "turn_on": [],
                "turn_off": [],
                "set_level": [],
                "set_rgb": [],
                "supports_transition": "true",
            }
            for i in range(1, 7)
        ]
        if colour_temperature:
            for light in lights:
                light["set_temperature"] = []
        config = {
            "homeassistant": {
                "name": "GrandHA test",
                "latitude": 0,
                "longitude": 0,
                "time_zone": "UTC",
                "unit_system": "metric",
                "country": "GB",
            },
            "http": {"server_host": "127.0.0.1", "server_port": self.port},
            "logger": {"default": "info"},
            "person": {},
            "frontend": {},
            "automation": [
                {
                    "alias": "Test stage cue",
                    "triggers": [{"trigger": "event", "event_type": "grandha_test_cue"}],
                    "actions": [
                        {
                            "action": "switch.turn_on",
                            "target": {"entity_id": "switch.grandha_christmas_studio"},
                        }
                    ],
                }
            ],
            "template": [{"light": lights}],
        }
        (path / "automations.yaml").write_text(yaml.safe_dump(config.pop("automation")))
        (path / "configuration.yaml").write_text(
            yaml.safe_dump(config) + "automation: !include automations.yaml\n"
        )

    @asynccontextmanager
    async def running(self):
        log_path = self.path / "process.log"
        with log_path.open("a") as log:
            proc = await asyncio.create_subprocess_exec(
                sys.executable,
                "-m",
                "homeassistant",
                "-c",
                str(self.path),
                "--skip-pip",
                cwd=self.path,
                # Exercise the installed ZIP, even with the checkout on the test runner's PYTHONPATH.
                env={key: value for key, value in os.environ.items() if key != "PYTHONPATH"},
                stdout=log,
                stderr=log,
                stdin=asyncio.subprocess.DEVNULL,
            )
            try:
                async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=60)) as self.client:
                    for _ in range(400):
                        if proc.returncode is not None:
                            pytest.fail(log_path.read_text()[-4000:])
                        try:
                            async with self.client.get(self.url + "/api/onboarding") as r:
                                if r.status in (200, 401):
                                    break
                        except aiohttp.ClientConnectionError:
                            pass
                        await asyncio.sleep(0.15)
                    else:
                        pytest.fail("HA startup timed out. " + log_path.read_text()[-3500:])
                    yield
            finally:
                if proc.returncode is None:
                    proc.terminate()
                    try:
                        await asyncio.wait_for(proc.wait(), 12)
                    except TimeoutError:
                        proc.kill()
                        await proc.wait()

    async def http(self, method, path, **kwargs):
        async with self.client.request(method, self.url + path, headers=self.headers, **kwargs) as r:
            if r.status >= 400:
                raise AssertionError(f"{method} {path}: HTTP {r.status} {(await r.text())[:500]}")
            return await r.json()

    async def onboard(self):
        data = await self.http(
            "POST",
            "/api/onboarding/users",
            json={
                "name": "Test operator",
                "username": "operator",
                "password": secrets.token_urlsafe(30),
                "language": "en",
                "client_id": self.url + "/",
            },
        )
        tokens = await self.http(
            "POST",
            "/auth/token",
            data={
                "grant_type": "authorization_code",
                "code": data["auth_code"],
                "client_id": self.url + "/",
            },
        )
        self.browser_tokens = {
            **tokens,
            "hassUrl": self.url,
            "clientId": self.url + "/",
            "expires": int((time.time() + tokens["expires_in"]) * 1000),
        }
        self.token = tokens["access_token"]
        self.headers = {"Authorization": "Bearer " + self.token}
        await self.wait_for(
            lambda: self.http("GET", "/api/config"), lambda cfg: cfg["state"] == "RUNNING", timeout=45
        )

    @asynccontextmanager
    async def connection(self):
        async with self.client.ws_connect(self.url + "/api/websocket") as ws:
            assert (await ws.receive_json())["type"] == "auth_required"
            await ws.send_json({"type": "auth", "access_token": self.token})
            assert (await ws.receive_json())["type"] == "auth_ok"
            yield ws

    async def request(self, ws, command, **fields):
        self.seq += 1
        seq = self.seq
        await ws.send_json({"id": seq, "type": command, **fields})
        while True:
            result = await ws.receive_json(timeout=20)
            if result["type"] == "event":
                self.events.append(result)
                continue
            assert result["id"] == seq
            return result

    async def call(self, ws, command, **fields):
        result = await self.request(ws, command, **fields)
        assert result["success"], (command, result.get("error"))
        return result["result"]

    async def install(self):
        handlers = await self.http("GET", "/api/config/config_entries/flow_handlers")
        assert DOMAIN in handlers
        flow = await self.http("POST", "/api/config/config_entries/flow", json={"handler": DOMAIN})
        assert flow["type"] == "form"
        created = await self.http("POST", f"/api/config/config_entries/flow/{flow['flow_id']}", json={})
        assert created["type"] == "create_entry"
        return created["result"]["entry_id"]

    async def wait_for(self, read, predicate, timeout=8):
        until = time.monotonic() + timeout
        while True:
            result = await read()
            if predicate(result):
                return result
            assert time.monotonic() < until, "Timed out waiting for " + str(predicate)
            await asyncio.sleep(0.1)


@pytest.mark.asyncio
async def test_clean_core_fixture_and_auth(tmp_path):
    home = TestHome(tmp_path)
    async with home.running():
        await home.onboard()
        async with home.client.ws_connect(home.url + "/api/websocket") as ws:
            assert (await ws.receive_json())["type"] == "auth_required"
            await ws.send_json({"type": "auth", "access_token": "invalid-test-token"})
            assert (await ws.receive_json())["type"] == "auth_invalid"
        async with home.connection() as ws:
            states = await home.call(ws, "get_states")
            lights = [s for s in states if s["entity_id"].startswith("light.studio_lamp_")]
            assert len(lights) == 6
            assert not any(s["state"] == "on" for s in lights)
            assert DOMAIN in await home.http("GET", "/api/config/config_entries/flow_handlers")
            assert "grandha" not in await home.call(ws, "get_panels")


@pytest.mark.asyncio
async def test_installed_programming_playback_and_restart(tmp_path):
    home = TestHome(tmp_path)
    get_boot = DOMAIN + "/bootstrap"
    ctl = DOMAIN + "/control"
    async with home.running():
        await home.onboard()
        entry_id = await home.install()
        async with home.connection() as ws:
            panels = await home.wait_for(lambda: home.call(ws, "get_panels"), lambda p: "grandha" in p)
            panel = panels["grandha"]
            assert panel["require_admin"]
            module = panel["config"]["_panel_custom"]["module_url"]
            async with home.client.get(home.url + module) as res:
                assert res.status == 200 and "customElements.define" in await res.text()
            boot = await home.call(ws, get_boot)
            assert len(boot["discovered"]) == 6 and boot["fixtures"] == [] and boot["playbacks"] == []
            rev = boot["revision"]

            async def save(collection, value):
                nonlocal rev
                result = await home.call(
                    ws, DOMAIN + "/mutate", op="save", collection=collection, revision=rev, value=value
                )
                rev = result["revision"]
                return result["id"]

            names = sorted(f["entity_id"] for f in boot["discovered"])
            fixture_ids = [await save("fixtures", {"entity_id": entity}) for entity in names]
            group = await save("groups", {"name": "Studio row", "fixture_ids": fixture_ids})
            red = await save("presets", {"name": "Red", "values": {"rgb_color": [255, 0, 0]}})
            green = await save("presets", {"name": "Green", "values": {"rgb_color": [0, 255, 0]}})
            chase = {
                "name": "Christmas studio",
                "type": "colour_chase",
                "group_id": group,
                "steps": [{"preset_id": p, "brightness_pct": 60} for p in (red, green)],
                "mode": "fade",
                "power": "on",
                "fade": 2,
                "hold": 3,
                "distribution": "repeat",
                "repeat": None,
                "stop": "hold",
            }
            plan = await home.call(ws, ctl, action="simulate", effect=chase)
            assert plan["cycle_duration"] == 10
            assert plan["fixture_ids"] == fixture_ids
            assert [v["rgb_color"] for v in plan["frames"][0]["values"]] == [[255, 0, 0], [0, 255, 0]] * 3
            assert all(v["transition"] == 2 for v in plan["frames"][0]["values"])
            effect = await save("effects", chase)
            await save("executors", {"name": "Kitchen row", "page": "Christmas", "effect_id": effect})
            states = await home.call(ws, "get_states")
            assert all(s["state"] != "on" for s in states if s["entity_id"] in names)
            switch = "switch.grandha_christmas_studio"
            await home.http("POST", "/api/services/light/turn_off", json={"entity_id": names})
            await home.http(
                "POST",
                "/api/services/light/turn_on",
                json={"entity_id": names[0], "rgb_color": [10, 20, 255], "brightness": 110},
            )
            before = await home.http("GET", "/api/states/" + names[0])

            # Live preview owns targets. Compilation and storage above sent no actions.
            preview = await home.call(ws, ctl, action="preview", effect=chase)
            await home.wait_for(
                lambda: home.http("GET", "/api/states/" + names[-1]), lambda s: s["state"] == "on"
            )
            denied = await home.request(ws, ctl, action="start", effect_id=effect)
            assert not denied["success"]
            await home.call(ws, ctl, action="stop", playback_id=preview["playback_id"])
            restored = await home.http("GET", "/api/states/" + names[0])
            assert restored["attributes"]["rgb_color"] == before["attributes"]["rgb_color"]
            assert restored["attributes"]["brightness"] == 110
            assert all(
                s["state"] == "off"
                for s in await home.call(ws, "get_states")
                if s["entity_id"] in names[1:]
            )
            await home.http("POST", "/api/services/switch/turn_on", json={"entity_id": switch})
        # All programming sockets have closed. The next palette step must still arrive.
        received = await home.wait_for(
            lambda: home.http("GET", "/api/states/" + names[0]),
            lambda s: s["attributes"].get("rgb_color") == [0, 255, 0],
        )
        assert received["attributes"]["brightness"] == 153
        assert (await home.http("GET", "/api/states/" + switch))["state"] == "on"
        async with home.connection() as ws:
            boot = await home.call(ws, get_boot)
            assert boot["playbacks"][0]["id"] == effect
            await home.http("POST", "/api/services/switch/turn_off", json={"entity_id": switch})
            assert (await home.http("GET", "/api/states/" + switch))["state"] == "off"
            finite = await save(
                "effects",
                {
                    **chase,
                    "name": "Finite",
                    "mode": "step",
                    "hold": 0.6,
                    "group_id": None,
                    "fixture_ids": fixture_ids[:1],
                    "repeat": 1,
                },
            )
            await home.call(ws, ctl, action="start", effect_id=finite)
            await home.wait_for(lambda: home.call(ws, get_boot), lambda b: not b["playbacks"])
            assert (await home.http("GET", "/api/states/switch.grandha_finite"))["state"] == "off"

            # Use the same endpoint as the HA automation editor and let a genuine
            # time trigger start the saved effect in HA's trusted automation context.
            assignment = (await home.call(ws, get_boot))["executors"][0]
            await home.call(ws, ctl, action="start", effect_id=assignment["effect_id"])
            assert (await home.http("GET", "/api/states/" + switch))["state"] == "on"
            await home.http("POST", "/api/services/switch/turn_off", json={"entity_id": switch})
            assert not (await home.call(ws, get_boot))["playbacks"]
            at = (datetime.now(UTC) + timedelta(seconds=5)).strftime("%H:%M:%S")
            await home.http(
                "POST",
                "/api/config/automation/config/studio_clock",
                json={
                    "alias": "Studio clock",
                    "triggers": [{"trigger": "time", "at": at}],
                    "actions": [{"action": "switch.turn_on", "target": {"entity_id": switch}}],
                },
            )
            active = await home.wait_for(
                lambda: home.call(ws, get_boot), lambda b: len(b["playbacks"]) == 1, timeout=12
            )
            assert active["playbacks"][0]["id"] == assignment["effect_id"]
            assert (await home.http("GET", "/api/states/" + switch))["state"] == "on"
            await home.call(ws, "config_entries/disable", entry_id=entry_id, disabled_by="user")
            assert "grandha" not in await home.call(ws, "get_panels")
            assert not (await home.request(ws, ctl, action="start", effect_id=effect))["success"]
            await home.call(ws, "config_entries/disable", entry_id=entry_id, disabled_by=None)
            boot = await home.call(ws, get_boot)
            assert boot["playbacks"] == [] and boot["groups"][0]["fixture_ids"] == fixture_ids
            await home.call(ws, ctl, action="start", effect_id=effect)
    async with home.running(), home.connection() as ws:
        await home.wait_for(lambda: home.call(ws, "get_panels"), lambda p: "grandha" in p)
        boot = await home.call(ws, get_boot)
        assert boot["playbacks"] == [] and boot["revision"] == rev
        assert boot["groups"][0]["fixture_ids"] == fixture_ids
        row = next(r for r in boot["effects"] if r["id"] == effect)
        assert row["entity_id"] == switch
        await home.wait_for(
            lambda: home.call(ws, "get_states"),
            lambda states: any(s["entity_id"] == switch and s["state"] == "off" for s in states),
        )
        assert (await home.http("GET", "/api/states/" + switch))["state"] == "off"
        # Saving the complete definition checks its live target capabilities.
        # Core can restore the GrandHA switch before the template platform is ready.
        await home.wait_for(
            lambda: home.call(ws, get_boot),
            lambda data: (
                len(data["fixtures"]) == len(fixture_ids)
                and all(
                    f["available"] and f["supports_color"] and f["supports_transition"]
                    for f in data["fixtures"]
                )
            ),
        )
        await save("effects", {**chase, "id": effect, "name": "Renamed studio"})
        await home.wait_for(
            lambda: home.http("GET", "/api/states/" + switch),
            lambda s: s["attributes"].get("friendly_name") == "GrandHA Renamed studio",
        )
        refused = await home.request(
            ws, DOMAIN + "/mutate", op="delete", collection="effects", revision=rev, value={"id": effect}
        )
        assert not refused["success"] and "Kitchen row" in refused["error"]["message"]
        unassigned = await home.call(
            ws,
            DOMAIN + "/mutate",
            op="delete",
            collection="executors",
            revision=rev,
            value={"id": assignment["id"]},
        )
        rev = unassigned["revision"]
        await home.call(
            ws, DOMAIN + "/mutate", op="delete", collection="effects", revision=rev, value={"id": effect}
        )
        await home.wait_for(
            lambda: home.call(ws, "get_states"),
            lambda states: all(s["entity_id"] != switch for s in states),
        )
        registry = await home.call(ws, "config/entity_registry/list")
        assert not any(row["entity_id"] == switch for row in registry)
    log = (tmp_path / "process.log").read_text()
    assert not any(
        " ERROR " in line and "[custom_components.lighting_studio" in line for line in log.splitlines()
    )
