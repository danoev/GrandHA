"""Loopback-only GrandHA demo. Python 3.11+, no HA or external packages."""

from __future__ import annotations

import argparse
import asyncio
import json
import threading
from copy import deepcopy
from functools import partial
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from uuid import uuid4

from shared.compiler import compile_effect
from shared.const import VERSION
from shared.engine import Engine
from shared.models import COLLECTION_LIMITS, validate_record
from shared.repository import Repository

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
ASSETS = {
    "/": (HERE / "index.html", "text/html; charset=utf-8"),
    "/adapter.js": (HERE / "adapter.js", "application/javascript"),
    "/grandha-panel.js": (
        ROOT / "custom_components/lighting_studio/frontend/grandha-panel.js",
        "application/javascript",
    ),
}


class MemoryStore:
    """Writes survive a browser refresh and disappear when the server exits."""

    data = None

    async def async_load(self):
        return deepcopy(self.data)

    async def async_save(self, data):
        self.data = deepcopy(data)


def fixtures():
    layout = [
        ("Kitchen", "Pendant", 6, ["rgbww", "color_temp"]),
        ("Lounge", "Accent", 4, ["rgb"]),
        ("Hall", "Tunable lamp", 2, ["color_temp"]),
        ("Bedroom", "Reading lamp", 1, ["brightness"]),
        ("Entry", "Porch light", 1, ["onoff"]),
        ("Garden", "Offline lamp", 1, ["rgb"]),
        ("Studio", "WLED strip", 1, ["rgb"]),
    ]
    result = {}
    for area, label, count, modes in layout:
        for i in range(1, count + 1):
            name = f"{label} {i:02}" if count > 1 else label
            entity = "light.demo_" + name.lower().replace(" ", "_")
            dim = "onoff" not in modes
            color = "rgb" in modes or "rgbww" in modes
            result[entity] = {
                "name": name,
                "entity_id": entity,
                "area": area,
                "integration": "wled" if area == "Studio" else "demo",
                "state": "unavailable" if area == "Garden" else "on",
                "available": area != "Garden",
                "supported_color_modes": modes,
                "brightness": 150 if dim else None,
                "color_mode": modes[0],
                "rgb_color": [250, 211, 167] if color else None,
                "rgbww_color": [250, 211, 167, 0, 0] if "rgbww" in modes else None,
                "color_temp_kelvin": 3000 if "color_temp" in modes else None,
                "min_color_temp_kelvin": 2000 if "color_temp" in modes else None,
                "max_color_temp_kelvin": 6500 if "color_temp" in modes else None,
                "supports_brightness": dim,
                "supports_color": color,
                "supports_color_temp": "color_temp" in modes,
                "supports_transition": dim,
                "transition": dim,
                "members": [],
                "effect_list": ["Solid", "Rainbow"] if area == "Studio" else [],
            }
    return result


class MockAdapter:
    def __init__(self):
        self.repo = Repository(MemoryStore())
        self.lights = fixtures()
        self.program = self.repo.snapshot()
        self.engine = Engine(self.read, self.send)
        self.lock = asyncio.Lock()

    async def setup(self, empty):
        await self.repo.load()
        if empty:
            return
        ids = []
        for entity in list(self.lights)[:6]:
            i = await self.mutate("fixtures", "save", {"entity_id": entity}, self.program["revision"])
            ids.append(i["id"])
        group = await self.mutate(
            "groups", "save", {"name": "Kitchen pendants", "fixture_ids": ids}, self.program["revision"]
        )
        steps = []
        for name, color in [("Red", [255, 0, 0]), ("Green", [0, 255, 0])]:
            p = await self.mutate(
                "presets", "save", {"name": name, "values": {"rgb_color": color}}, self.program["revision"]
            )
            steps.append({"preset_id": p["id"], "brightness_pct": 60})
        await self.mutate(
            "presets",
            "save",
            {"name": "60% intensity", "values": {"brightness_pct": 60}},
            self.program["revision"],
        )
        effect = {
            "name": "Christmas chase",
            "description": "Alternating red and green across six pendants",
            "type": "colour_chase",
            "group_id": group["id"],
            "steps": steps,
            "mode": "fade",
            "fade": 2,
            "hold": 3,
            "stagger": 0,
            "distribution": "repeat",
            "direction": "forward",
            "repeat": None,
            "max_duration": None,
            "stop": "hold",
            "compatibility": "strict",
            "power": "on",
            "unavailable": "skip",
            "step_fallback": False,
            "reverse_order": False,
        }
        saved = await self.mutate("effects", "save", effect, self.program["revision"])
        await self.mutate(
            "layouts",
            "save",
            {
                "name": "Kitchen",
                "positions": {fid: [i % 3, i // 3] for i, fid in enumerate(ids)},
            },
            self.program["revision"],
        )
        await self.mutate(
            "executors",
            "save",
            {
                "name": "Kitchen chase",
                "page": "Christmas",
                "effect_id": saved["id"],
            },
            self.program["revision"],
        )

    def resolved(self):
        return {
            key: {**self.lights[row["entity_id"]], **row} for key, row in self.program["fixtures"].items()
        }

    def read(self, key):
        row = self.resolved()[key]
        return {"state": row["state"], "attributes": row, "members": row["members"]}

    async def send(self, key, service, values):
        row = self.lights[self.program["fixtures"][key]["entity_id"]]
        if not row["available"]:
            raise ValueError("Simulated fixture is unavailable")
        row["state"] = "on" if service == "turn_on" else "off"
        row.update({k: v for k, v in values.items() if k != "transition"})
        for k in ("rgb_color", "rgbw_color", "rgbww_color", "color_temp_kelvin"):
            if k in values:
                row["color_mode"] = "color_temp" if k == "color_temp_kelvin" else k.removesuffix("_color")
                if k != "color_temp_kelvin":
                    row["rgb_color"] = values[k][:3]

    def compile(self, effect):
        validate_record("effects", {"id": "00000000-0000-0000-0000-000000000000", **effect})
        return compile_effect(
            effect,
            self.resolved(),
            self.program["groups"],
            self.program["presets"],
            self.program["settings"],
        )

    async def mutate(self, kind, op, value, revision):
        if kind not in (*COLLECTION_LIMITS, "settings") or op not in (
            "save",
            "delete",
        ):
            raise ValueError("Choose a valid collection and operation")
        key = value.get("id")
        runs = self.engine.status()
        if kind == "fixtures" and key and any(key in r["fixture_ids"] for r in runs.values()):
            raise ValueError("Stop the playback first")
        if op == "delete":
            if kind == "effects" and key in runs:
                raise ValueError("Stop the effect first")
            await self.repo.delete(kind, key, revision)
        elif kind == "settings":
            await self.repo.update_settings(value, revision)
        else:
            if kind == "fixtures":
                value = {k: v for k, v in value.items() if k != "reassign"}
                entity = value["entity_id"]
                if entity not in self.lights:
                    raise ValueError("Unknown simulated fixture")
                used = {r["number"] for r in self.program["fixtures"].values()}
                first = next(i for i in range(1, len(used) + 2) if i not in used)
                value = {"name": self.lights[entity]["name"], "number": first, **value}
            if kind == "effects":
                self.compile(value)
            key = (await self.repo.put(kind, value, revision))["id"]
        self.program = self.repo.snapshot()
        if kind == "settings":
            self.engine.update_settings(self.program["settings"])
        return {"id": key, "revision": self.program["revision"]}

    def bootstrap(self):
        resolved = self.resolved()
        patched = {row["entity_id"] for row in resolved.values()}
        return {
            "api_version": 1,
            "revision": self.program["revision"],
            "fixtures": list(resolved.values()),
            "discovered": [r for k, r in self.lights.items() if k not in patched],
            **{
                k: list(self.program[k].values())
                for k in ("groups", "presets", "effects", "executors", "layouts")
            },
            "settings": self.program["settings"],
            "playbacks": [{**r, "id": k} for k, r in self.engine.status().items()],
            "diagnostics": {
                **self.engine.diagnostics(),
                "environment": "In-memory fixture simulation",
                "schema_version": self.program["schema_version"],
                "version": VERSION,
            },
        }

    async def request(self, msg):
        async with self.lock:
            api = msg.get("type")
            if api == "lighting_studio/bootstrap":
                return self.bootstrap()
            if api == "lighting_studio/export":
                return self.repo.snapshot()
            if api == "lighting_studio/mutate":
                return await self.mutate(msg["collection"], msg["op"], msg["value"], msg["revision"])
            if api != "lighting_studio/control":
                raise ValueError("Unknown demo operation")
            action = msg["action"]
            key = msg.get("effect_id") or msg.get("playback_id")
            if action == "stop":
                await self.engine.stop(key)
                return {}
            if action in ("stop_all", "restore_normal"):
                await self.engine.stop_all(restore=action == "restore_normal")
                return {}
            if action == "go" and key in self.engine.status():
                await self.engine.advance(key)
                return {"playback_id": key}
            effect = msg.get("effect") or self.program["effects"].get(key)
            if action == "identify":
                row = self.resolved()[msg["fixture_id"]]
                if not row["available"]:
                    raise ValueError("Simulated fixture unavailable")
                effect = {
                    "name": "Identify",
                    "type": "static",
                    "fixture_ids": [row["id"]],
                    "steps": [{"brightness_pct": 20} if row["supports_brightness"] else {"power": "on"}],
                    "power": "on",
                    "max_duration": 2,
                }
            if not effect:
                raise ValueError("Select an effect")
            plan = self.compile(effect)
            if action == "simulate":
                return plan.preview()
            if action == "go" and plan.progression != "manual":
                raise ValueError("Go requires a manual sequence")
            if action not in ("identify", "preview", "start", "restart", "go"):
                raise ValueError("Unknown playback operation")
            preview = action in ("preview", "identify")
            if preview:
                key = "preview-" + uuid4().hex
            await self.engine.start(
                key, plan, preview=preview, restart=action == "restart", replace=msg.get("replace", False)
            )
            return {"playback_id": key}


class Handler(BaseHTTPRequestHandler):
    def __init__(self, *args, adapter, loop, **kwargs):
        self.adapter = adapter
        self.loop = loop
        super().__init__(*args, **kwargs)

    def respond(self, status, content, mime="application/json"):
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(content)

    def local(self):
        host = self.headers.get("Host", "")
        expected = {f"localhost:{self.server.server_port}", f"127.0.0.1:{self.server.server_port}"}
        origin = self.headers.get("Origin")
        return host in expected and (origin is None or origin == f"http://{host}")

    def do_GET(self):
        obj = ASSETS.get(urlsplit(self.path).path)
        if not self.local() or not obj:
            self.respond(404, b"{}")
        else:
            self.respond(200, obj[0].read_bytes(), obj[1])

    def do_POST(self):
        if not self.local() or self.path != "/api" or self.headers.get_content_type() != "application/json":
            self.respond(403, b"{}")
            return
        try:
            size = int(self.headers["Content-Length"])
            if not 0 < size <= 131072:
                raise ValueError("Invalid request size")
            msg = json.loads(self.rfile.read(size))
            if not isinstance(msg, dict):
                raise TypeError("Expected an object")
            future = asyncio.run_coroutine_threadsafe(self.adapter.request(msg), self.loop)
            result = future.result()
        except (ValueError, KeyError, TypeError) as exc:
            self.respond(400, json.dumps({"error": str(exc)}).encode())
        else:
            self.respond(200, json.dumps(result, allow_nan=False).encode())

    def log_message(self, *args):
        pass


async def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8787)
    parser.add_argument(
        "--empty", action="store_true", help="Start with all 16 synthetic lights unpatched."
    )
    args = parser.parse_args()
    adapter = MockAdapter()
    await adapter.setup(args.empty)
    handler = partial(Handler, adapter=adapter, loop=asyncio.get_running_loop())
    server = ThreadingHTTPServer(("127.0.0.1", args.port), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    print(f"GrandHA simulated fixtures only · http://127.0.0.1:{server.server_port}/", flush=True)
    try:
        await asyncio.Event().wait()
    finally:
        server.shutdown()
        server.server_close()
        await adapter.engine.close()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        pass
