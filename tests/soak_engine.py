"""Run a wall-clock playback soak on synthetic fixtures (no HA service calls)."""

from __future__ import annotations

import argparse
import asyncio
import json
import tracemalloc

from custom_components.lighting_studio.compiler import compile_effect
from custom_components.lighting_studio.engine import Engine


async def exercise(seconds: int) -> None:
    loop = asyncio.get_running_loop()
    start = loop.time()
    rows = {
        str(i): {"id": str(i), "entity_id": f"light.demo_{i}", "supported_color_modes": ["rgb"]}
        for i in range(12)
    }
    states = {fid: {"state": "on", "attributes": {"brightness": 80}} for fid in rows}
    calls = 0

    async def send(fid, service, data):
        nonlocal calls
        calls += 1
        await asyncio.sleep(0.008)
        if calls % 37 == 0:
            raise OSError("Synthetic device failure")
        states[fid]["state"] = "on" if service == "turn_on" else "off"
        states[fid]["attributes"].update(data)

    engine = Engine(states.get, send)
    plans = []
    for ids in (list(rows)[:6], list(rows)[6:]):
        plans.append(
            compile_effect(
                {
                    "name": "Load test",
                    "fixture_ids": ids,
                    "type": "intensity_chase",
                    "steps": [{"brightness_pct": 10}, {"brightness_pct": 65}],
                    "hold": 0.18,
                    "distribution": "repeat",
                    "power": "on",
                },
                rows,
            )
        )
    tracemalloc.start()
    peak_pending = peak_tasks = peak_inflight = restarts = 0
    warm_allocation = None
    await engine.start("first", plans[0])
    await engine.start("second", plans[1])
    try:
        while (elapsed := loop.time() - start) < seconds:
            await asyncio.sleep(0.25)
            if elapsed >= (restarts + 1) * 3:
                await engine.start("second", plans[1], restart=True)
                restarts += 1
            if "first" not in engine.status():
                await engine.start("first", plans[0])
            stats = engine.diagnostics()
            peak_pending = max(peak_pending, stats["pending"])
            peak_inflight = max(peak_inflight, stats["inflight"])
            peak_tasks = max(
                peak_tasks, sum(t.get_name().startswith("GrandHA") for t in asyncio.all_tasks())
            )
            assert stats["pending"] <= 12 and stats["inflight"] <= 2
            if warm_allocation is None and elapsed >= min(10, seconds / 2):
                warm_allocation = tracemalloc.get_traced_memory()[0]
    finally:
        stop_start = loop.time()
        await engine.stop_all()
        stop_duration = loop.time() - stop_start
        await engine.close()
    final, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    assert not engine.status() and not engine.dispatcher.inflight and not engine.dispatcher.pending
    assert not [t for t in asyncio.all_tasks() if t.get_name().startswith("GrandHA")]
    print(
        json.dumps(
            {
                "elapsed_seconds": round(loop.time() - start, 3),
                "fixtures": len(rows),
                "synthetic_calls": calls,
                "restarts": restarts,
                "peak_pending": peak_pending,
                "peak_inflight_sampled": peak_inflight,
                "peak_named_tasks_sampled": peak_tasks,
                "warm_traced_bytes": warm_allocation,
                "final_traced_bytes": final,
                "peak_traced_bytes": peak,
                "stop_all_seconds": round(stop_duration, 4),
                "counters": engine.diagnostics()["commands"],
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--seconds", type=int, default=120)
    opts = parser.parse_args()
    if opts.seconds < 1:
        parser.error("--seconds must be positive")
    asyncio.run(exercise(opts.seconds))
