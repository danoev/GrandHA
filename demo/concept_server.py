"""Serve the three Programmer design studies on loopback with isolated simulated rigs."""

import argparse
import asyncio
import re
import threading
from copy import deepcopy
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from time import monotonic

from server import ASSETS, ROOT, Handler, MockAdapter

DIRECTORY = Path(__file__).parent / "concepts"
for filename in ("index.html", "desk.js", "shell.css", "a.js", "a.css", "b.js", "b.css", "c.js", "c.css"):
    mime = {".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css"}[
        Path(filename).suffix
    ]
    ASSETS["/" + filename] = (DIRECTORY / filename, mime)
ASSETS["/"] = ASSETS["/index.html"]
for module in ("views", "model", "programmer", "fixture-workspace", "attribute-controls", "effect-timeline"):
    ASSETS["/" + module + ".js"] = (ROOT / "frontend" / "src" / (module + ".js"), "text/javascript")
for concept in "abc":
    ASSETS["/" + concept + ".png"] = (
        ROOT / "docs" / "design" / "concepts" / (concept + ".png"),
        "image/png",
    )


async def rig(size):
    adapter = MockAdapter()
    await adapter.setup(False)
    seed = next(iter(adapter.lights.values()))

    async def save(collection, **values):
        return await adapter.mutate(collection, "save", values, adapter.program["revision"])

    for index in range(7, size + 1):
        room = ("Gallery", "Dining", "Terrace", "Studio")[(index - 7) // 12]
        name = f"{room} {index:02}"
        entity = f"light.study_{index:02}"
        adapter.lights[entity] = {**deepcopy(seed), "area": room, "entity_id": entity, "name": name}
        await save("fixtures", entity_id=entity)
    rows = list(adapter.program["fixtures"])
    for name, ids in (("Odd pendants", rows[:6:2]), ("Even pendants", rows[1:6:2])):
        await save("groups", name=name, fixture_ids=ids)
    for room in ("Gallery", "Dining", "Terrace", "Studio"):
        ids = [fid for fid, row in adapter.resolved().items() if row["area"] == room]
        if ids:
            await save("groups", name=room, fixture_ids=ids)
    for name, colour in (
        ("Amber", [255, 148, 50]),
        ("Ice", [115, 190, 255]),
        ("Violet", [159, 102, 235]),
        ("White", [255, 255, 255]),
    ):
        await save("presets", name=name, values={"rgb_color": colour})
    if size > 6:
        for level in range(2, 99, 2):
            await save("presets", name=f"Intensity {level:02}", values={"brightness_pct": level})
    return adapter


class Sessions:
    def __init__(self):
        self.rigs = {}
        self.lock = asyncio.Lock()

    async def request(self, message):
        session, concept, size = (message.get(key) for key in ("session", "concept", "size"))
        if not isinstance(session, str) or not re.fullmatch(r"[a-f0-9-]{36}", session):
            raise ValueError("Open a concept to start a local review session.")
        if concept not in ("a", "b", "c") or size not in (6, 24, 50):
            raise ValueError("Choose a review rig.")
        key = (session, concept, size)
        async with self.lock:
            now = monotonic()
            if key not in self.rigs:
                for expired, (old, touched) in list(self.rigs.items()):
                    if now - touched > 7200:
                        await old.engine.close()
                        del self.rigs[expired]
                if len(self.rigs) >= 96:
                    raise ValueError("Review session limit reached. Restart the local simulator.")
                self.rigs[key] = (await rig(size), now)
            adapter, _ = self.rigs[key]
            self.rigs[key] = adapter, now
        return await adapter.request(message)


async def serve():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--port", type=int, default=8794)
    port = args.parse_args().port
    sessions = Sessions()
    handler = partial(Handler, adapter=sessions, loop=asyncio.get_running_loop())
    server = ThreadingHTTPServer(("127.0.0.1", port), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    print(f"GrandHA design comparison · http://127.0.0.1:{server.server_port}/", flush=True)
    try:
        await asyncio.Event().wait()
    finally:
        server.shutdown()
        server.server_close()
        for adapter, _ in sessions.rigs.values():
            await adapter.engine.close()


if __name__ == "__main__":
    try:
        asyncio.run(serve())
    except KeyboardInterrupt:
        pass
