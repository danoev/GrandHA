"""Compiler vectors and async lifecycle tests with simulated Home Assistant state."""

from __future__ import annotations

import asyncio
from copy import deepcopy

import pytest

from custom_components.lighting_studio.compiler import compile_effect, validate_values
from custom_components.lighting_studio.dispatcher import Command, Dispatcher
from custom_components.lighting_studio.engine import Engine, light_command, restore_command

RED = [255, 0, 0]
GREEN = [0, 255, 0]


def patch(count=6):
    return {
        str(i): {
            "id": str(i),
            "name": f"Lamp {i}",
            "entity_id": f"light.lamp_{i}",
            "supported_color_modes": ["rgb"],
            "transition": True,
        }
        for i in range(count)
    }


def christmas(**kwargs):
    return {
        "name": "Christmas",
        "type": "colour_chase",
        "fixture_ids": list(patch()),
        "steps": [{"rgb_color": RED, "brightness_pct": 60}, {"rgb_color": GREEN, "brightness_pct": 60}],
        "mode": "fade",
        "fade": 2,
        "hold": 3,
        "distribution": "repeat",
        "power": "on",
        **kwargs,
    }


def static_plan(fixtures, **kwargs):
    return compile_effect(
        {
            "type": "static",
            "fixture_ids": list(fixtures),
            "steps": [{"brightness_pct": 60}],
            "power": "on",
            **kwargs,
        },
        fixtures,
    )


def test_christmas_exact_plan_and_snapshot():
    raw = christmas()
    plan = compile_effect(raw, patch())
    assert plan.cycle_duration == 10
    assert [f.at for f in plan.frames] == [0, 5]
    assert [[v["rgb_color"] for v in f.values] for f in plan.frames] == [[RED, GREEN] * 3, [GREEN, RED] * 3]
    assert plan.frames[1].values[3] == {
        "rgb_color": RED,
        "brightness_pct": 60,
        "power": "on",
        "transition": 2,
    }
    assert plan.locate(100005) == (10000, 1)
    assert plan.warnings == ()
    raw["steps"][0]["rgb_color"] = [1, 2, 3]
    plan.preview()["frames"][0]["values"][0]["rgb_color"][0] = 0
    assert plan.frames[0].values[0]["rgb_color"] == RED


@pytest.mark.parametrize(
    ("n", "distribution", "direction", "expected"),
    [
        (5, "repeat", "forward", [0, 1, 2, 3, 0]),
        (3, "spread", "forward", [0, 2, 3]),
        (1, "spread", "forward", [0]),
        (3, "sync", "reverse", [3, 3, 3]),
        (4, "repeat", "reverse", [3, 0, 1, 2]),
    ],
)
def test_distribution(n, distribution, direction, expected):
    plan = compile_effect(
        christmas(
            fixture_ids=list(patch(n)),
            distribution=distribution,
            direction=direction,
            steps=[{"rgb_color": [i, 0, 0]} for i in range(4)],
        ),
        patch(n),
    )
    assert [v["rgb_color"][0] for v in plan.frames[0].values] == expected


def test_referenced_sequence_order_stagger_and_timing():
    effect = {
        "name": "Sequence",
        "group_id": "g",
        "type": "sequence",
        "mode": "fade",
        "direction": "pingpong",
        "reverse_order": True,
        "repeat": 3,
        "max_duration": 20,
        "steps": [
            {"preset_id": "p", "fade": 2, "hold": 3},
            {"brightness_pct": 25},
            {"power": "off", "fade": 1, "hold": 2},
        ],
        "stagger": 0.25,
    }
    presets = {"p": {"values": {"rgb_color": RED}}}
    p = compile_effect(effect, patch(), {"g": {"fixture_ids": ["0", "2", "1"]}}, presets)
    assert p.fixture_ids == ("1", "2", "0")
    assert [f.step for f in p.frames] == [1, 2, 3, 2]
    assert [f.duration for f in p.frames] == [5.5, 1.5, 3.5, 1.5]
    assert p.frames[1].values[0] == {"brightness_pct": 25, "power": "preserve", "rgb_color": RED}
    assert p.duration == 20
    presets["p"]["values"]["rgb_color"] = GREEN
    assert p.frames[0].values[0]["rgb_color"] == RED


@pytest.mark.parametrize(
    "values",
    [
        {"brightness_pct": True},
        {"brightness_pct": float("nan")},
        {"brightness_pct": 101},
        {"rgb_color": [0, 0, 256]},
        {"rgbww_color": [1, 2, 3, 4]},
        {"rgbw_color": [1, 2, 3, 3.5]},
        {"rgb_color": RED, "color_temp_kelvin": 2700},
        {"color_temp_kelvin": -1},
        {"effect": "unsafe"},
    ],
)
def test_invalid_attribute_values(values):
    with pytest.raises(ValueError):
        validate_values(values)


@pytest.mark.parametrize(
    "overrides",
    [
        {"fixture_ids": []},
        {"fixture_ids": ["missing"]},
        {"group_id": "missing"},
        {"steps": []},
        {"steps": [{"preset_id": "missing"}]},
        {"repeat": False},
        {"repeat": 0},
        {"stagger": float("inf")},
        {"fade": -1},
        {"mode": "step", "hold": 0},
        {"distribution": "bogus"},
        {"step_fallback": "true"},
        {"type": "static"},
        {"type": "pulse"},
        {"schema_version": 2},
        {"unknown": True},
    ],
)
def test_invalid_effects(overrides):
    with pytest.raises(ValueError):
        compile_effect(christmas(**overrides), patch())


def test_compatibility_and_fade_fallback():
    rows = patch(3)
    rows["1"]["supported_color_modes"] = ["brightness"]
    rows["2"].update(transition=False, overrides={"max_brightness_pct": 40})
    with pytest.raises(ValueError, match="rgb_color"):
        compile_effect(christmas(fixture_ids=list(rows)), rows)
    p = compile_effect(
        christmas(fixture_ids=list(rows), compatibility="compatible", step_fallback=True), rows
    )
    assert p.fixture_ids == ("0", "2")
    assert p.frames[0].values[1]["brightness_pct"] == 40
    assert "transition" not in p.frames[0].values[1]
    assert len(p.warnings) == 3


def test_cct_adaptation_and_raw_white_channels():
    rows = patch(1)
    rows["0"].update(
        supported_color_modes=["color_temp"], min_color_temp_kelvin=2200, max_color_temp_kelvin=5000
    )
    with pytest.raises(ValueError, match="2200"):
        static_plan(rows, steps=[{"color_temp_kelvin": 6000}])
    p = static_plan(rows, steps=[{"color_temp_kelvin": 6000}], compatibility="adapt")
    assert p.frames[0].values[0]["color_temp_kelvin"] == 5000
    for mode, length in (("rgbw", 4), ("rgbww", 5)):
        rows["0"]["supported_color_modes"] = [mode]
        key = mode + "_color"
        values = {key: list(range(length))}
        assert static_plan(rows, steps=[values]).frames[0].values[0][key] == values[key]


def test_aggregate_overlap_and_rate_warning():
    rows = patch(2)
    rows["0"]["members"] = [rows["1"]["entity_id"]]
    with pytest.raises(ValueError, match="overlap"):
        static_plan(rows)
    p = compile_effect(christmas(mode="step", hold=0.1), patch())
    assert p.warnings and p.frames[0].duration == 0.1


def test_power_separation_and_restoration():
    f = patch(1)["0"]
    before = {
        "state": "on",
        "attributes": {
            "brightness": 80,
            "color_mode": "rgb",
            "rgb_color": RED,
            "hs_color": [0, 100],
            "xy_color": [0.7, 0.3],
            "effect": "rainbow",
        },
    }
    now = {"state": "on", "attributes": {"effect_list": ["rainbow"]}}
    assert restore_command(before, now, f) == (
        "turn_on",
        {"brightness": 80, "rgb_color": RED, "effect": "rainbow"},
    )
    assert restore_command({"state": "off"}, now, f) == ("turn_off", {})
    assert light_command({"rgb_color": RED}, {"state": "off"}, f) is None
    assert light_command({"brightness_pct": 0, "transition": 2}, now, f) == ("turn_off", {"transition": 2})
    assert light_command({"brightness_pct": 50}, now, f) == ("turn_on", {"brightness": 128})
    assert light_command({"rgb_color": RED}, now, f) == ("turn_on", {"rgb_color": RED})


class Rig:
    def __init__(self, n=2):
        self.fixtures = patch(n)
        self.states = {
            fid: {"state": "off", "attributes": {"supported_color_modes": ["rgb"]}} for fid in self.fixtures
        }
        self.calls = []
        self.fail = set()
        self.engine = Engine(self.states.get, self.send, settings={"global_rate": 20, "fixture_rate": 4})

    async def send(self, fid, service, data):
        if fid in self.fail:
            raise OSError("Simulated light failure")
        self.calls.append((asyncio.get_running_loop().time(), fid, service, deepcopy(data)))
        state = self.states[fid]
        state["state"] = "on" if service == "turn_on" else "off"
        state["attributes"].update(data)

    def plan(self, *ids, **kwargs):
        return static_plan({fid: self.fixtures[fid] for fid in ids}, **kwargs)


async def until(check, timeout=3):
    async with asyncio.timeout(timeout):
        while not check():
            await asyncio.sleep(0.005)


async def test_atomic_start_overlap_disjoint_and_stop_all():
    rig = Rig(4)
    e = rig.engine
    results = await asyncio.gather(
        e.start("a", rig.plan("0", "1")), e.start("b", rig.plan("1", "2")), return_exceptions=True
    )
    assert sum(isinstance(r, ValueError) for r in results) == 1
    assert list(e.status()) == ["a"]
    await e.start("c", rig.plan("2", "3"))
    await until(lambda: len(rig.calls) == 4)
    assert set(e.status()) == {"a", "c"}
    await e.stop_all()
    await e.stop_all()
    assert e.status() == {}
    assert e.diagnostics()["owned"] == e.diagnostics()["pending"] == 0
    await e.close()


async def test_finite_and_static_no_resend():
    rig = Rig(1)
    e = rig.engine
    p = compile_effect(
        {
            "type": "pulse",
            "fixture_ids": ["0"],
            "mode": "step",
            "hold": 0.28,
            "repeat": 1,
            "steps": [{"brightness_pct": 20}, {"brightness_pct": 80}],
            "power": "on",
        },
        rig.fixtures,
    )
    await e.start("pulse", p)
    await until(lambda: not e.status())
    assert [c[3] for c in rig.calls] == [{"brightness": 51}, {"brightness": 204}]
    await e.start("look", rig.plan("0"))
    await until(lambda: len(rig.calls) == 3)
    await asyncio.sleep(0.3)
    assert len(rig.calls) == 3
    assert "look" in e.status()
    await e.close()
    with pytest.raises(ValueError, match="unloading"):
        await e.start("look", rig.plan("0"))


async def test_preview_restoration_and_manual_takeover():
    rig = Rig(2)
    e = rig.engine
    rig.states["1"] = {
        "state": "on",
        "attributes": {
            "brightness": 10,
            "color_mode": "rgb",
            "rgb_color": [2, 4, 6],
            "supported_color_modes": ["rgb"],
        },
    }
    await e.start("preview", rig.plan("0", "1"), preview=True)
    await until(lambda: len(rig.calls) == 2)
    await e.stop("preview")
    assert rig.calls[-2][1:] == ("0", "turn_off", {})
    assert rig.calls[-1][1:] == ("1", "turn_on", {"brightness": 10, "rgb_color": [2, 4, 6]})
    await e.start("preview", rig.plan("0", "1"), preview=True)
    await until(lambda: len(rig.calls) == 6)
    await e.external_override("1")
    assert rig.calls[-1][1:] == ("0", "turn_off", {})
    assert len(rig.calls) == 7
    await e.close()


async def test_preview_expiry_and_unavailable_policies():
    rig = Rig(2)
    e = rig.engine
    e.update_settings({"preview_timeout": 1, "global_rate": 20, "fixture_rate": 4})
    await e.start("preview", rig.plan("0"), preview=True)
    await until(lambda: not e.status())
    assert [c[2] for c in rig.calls] == ["turn_on", "turn_off"]
    rig.states["0"]["state"] = "unavailable"
    with pytest.raises(ValueError, match="unavailable"):
        await e.start("strict", rig.plan("0", "1", unavailable="stop"))
    await e.start("skip", rig.plan("0", "1"))
    assert e.status()["skip"]["unavailable_count"] == 1
    await e.unavailable("1")
    await until(lambda: not e.status())
    assert e.diagnostics()["recent"][0]["outcome"] == "failed"
    rig.states["0"]["state"] = "off"
    rig.fail.add("0")
    await e.start("fails", rig.plan("0"))
    await until(lambda: not e.status())
    assert e.diagnostics()["commands"]["errors"] == 1
    assert e.diagnostics()["owned"] == 0
    await e.close()


async def test_replace_stop_order_and_aggregate_ownership():
    rig = Rig(3)
    rig.fixtures["0"]["members"] = [rig.fixtures["1"]["entity_id"]]
    await rig.engine.start("group", rig.plan("0"), preview=True)
    await until(lambda: len(rig.calls) == 1)
    with pytest.raises(ValueError, match="owned"):
        await rig.engine.start("individual", rig.plan("1"))
    await rig.engine.start("individual", rig.plan("1"), replace=True)
    await until(lambda: len(rig.calls) == 3)
    assert [(x[1], x[2]) for x in rig.calls] == [("0", "turn_on"), ("0", "turn_off"), ("1", "turn_on")]
    assert rig.calls[2][0] - rig.calls[1][0] >= 0.24
    await rig.engine.close()


async def test_concurrent_restart_cannot_survive_stop_all():
    rig = Rig(2)
    e = rig.engine
    await e.start("a", rig.plan("0"), preview=True)
    await until(lambda: len(rig.calls) == 1)
    replacing = asyncio.create_task(e.start("b", rig.plan("0"), replace=True))
    await until(lambda: e.status()["a"]["state"] == "restoring")
    await e.stop_all()
    with pytest.raises(ValueError, match="interrupted"):
        await replacing
    assert not e.status()
    await e.close()


async def test_no_outstanding_tasks_after_immediate_stop_cycles():
    rig = Rig(1)
    for _ in range(100):
        await rig.engine.start("quick", rig.plan("0"))
        await rig.engine.stop("quick")
    assert not rig.calls
    assert len(rig.engine.diagnostics()["recent"]) == 30
    await rig.engine.close()
    assert not [task for task in asyncio.all_tasks() if task.get_name().startswith("GrandHA")]


async def test_delayed_clock_jumps_ten_days_without_backlog(monkeypatch):
    rig = Rig(2)
    e = rig.engine
    plan = compile_effect(christmas(fixture_ids=["0", "1"], hold=0.5, fade=0), rig.fixtures)
    await e.start("continuous", plan)
    await until(lambda: len(rig.calls) == 2)
    loop = asyncio.get_running_loop()
    real_clock = loop.time
    monkeypatch.setattr(loop, "time", lambda: real_clock() + 864000.5)
    await asyncio.sleep(0.06)
    status = e.status()["continuous"]
    assert status["repeat"] >= 864001
    assert status["skipped_steps"] >= 3000000
    assert e.diagnostics()["pending"] <= 2
    assert len(rig.calls) <= 4
    await e.close()


async def test_dispatcher_backpressure_fairness_dedup_and_timeout():
    seen = []
    gate = asyncio.Event()
    errors = []

    async def send(cmd):
        seen.append((cmd, asyncio.get_running_loop().time()))
        await gate.wait()
        return True

    d = Dispatcher(send, lambda cmd, exc: errors.append(type(exc).__name__))
    d.global_rate, d.fixture_rate, d.capacity = 20, 4, 3
    forever = float("inf")
    d.submit(Command("a", "0", {"v": 0}, forever))
    d.submit(Command("a", "0", {"v": 1}, forever))
    d.submit(Command("a", "1", {"v": 2}, forever))
    d.submit(Command("b", "2", {"v": 3}, forever))
    d.submit(Command("c", "3", {"v": 4}, forever))
    await until(lambda: len(seen) == 2)
    assert [c.owner for c, t in seen] == ["a", "b"]
    assert seen[0][0].values == {"v": 1}
    assert seen[1][1] - seen[0][1] >= 0.045
    await asyncio.sleep(0.06)
    assert len(seen) == 2 and len(d.inflight) == 2
    gate.set()
    await d.drain("a")
    await d.drain("b")
    d.submit(Command("a", "0", {"v": 1}, forever))
    d.submit(Command("a", "4", {"v": 7}, 0))
    await d.drain("a")
    assert (
        d.counters["coalesced"]
        == d.counters["dropped"]
        == d.counters["stale"]
        == d.counters["duplicates"]
        == 1
    )
    gate.clear()
    d.service_timeout = 0.03
    d.submit(Command("a", "0", {"v": 2}, forever))
    await d.drain("a")
    assert seen[-1][1] - seen[0][1] >= 0.245
    assert errors == ["TimeoutError"]
    await d.close()


def test_adapt_delegates_kelvin_approximation_and_sequences_carry_between_cycles():
    rows = patch(1)
    with pytest.raises(ValueError, match="color_temp_kelvin"):
        static_plan(rows, steps=[{"color_temp_kelvin": 2800}])
    p = static_plan(rows, steps=[{"color_temp_kelvin": 2800}], compatibility="adapt")
    assert p.preview()["frames"][0]["values"][0]["color_temp_kelvin"] == 2800
    assert any("approximate" in w for w in p.warnings)
    seq = compile_effect(
        {
            "type": "sequence",
            "fixture_ids": ["0"],
            "steps": [{"brightness_pct": 60}, {"rgb_color": RED}, {"brightness_pct": 0}, {"power": "on"}],
        },
        rows,
    )
    assert "rgb_color" not in seq.values_at(0, 0, 0)
    assert seq.values_at(1, 0, 0) == {"rgb_color": RED, "brightness_pct": 60, "power": "on"}
    assert seq.preview()["frames"][0]["repeat_values"] == [seq.values_at(1, 0, 0)]
    assert seq.frames[2].values[0]["power"] == "off"


async def test_sequence_sends_only_changed_attributes():
    rig = Rig(1)
    plan = compile_effect(
        {
            "type": "sequence",
            "fixture_ids": ["0"],
            "power": "on",
            "steps": [{"rgb_color": RED}, {"brightness_pct": 70}, {"rgb_color": GREEN}],
            "hold": 0.28,
            "repeat": 1,
        },
        rig.fixtures,
    )
    await rig.engine.start("seq", plan)
    await until(lambda: not rig.engine.status())
    assert [c[3] for c in rig.calls] == [{"rgb_color": RED}, {"brightness": 179}, {"rgb_color": GREEN}]
    await rig.engine.close()


async def test_skipped_sequence_cue_carries_intended_colour(monkeypatch):
    rig = Rig(1)
    plan = compile_effect(
        {
            "type": "sequence",
            "fixture_ids": ["0"],
            "power": "on",
            "steps": [{"brightness_pct": 20}, {"rgb_color": RED}, {"brightness_pct": 70}],
            "hold": 0.3,
            "repeat": 1,
        },
        rig.fixtures,
    )
    loop = asyncio.get_running_loop()
    real = loop.time
    await rig.engine.start("seq", plan)
    await until(lambda: len(rig.calls) == 1)
    monkeypatch.setattr(loop, "time", lambda: real() + 0.62)
    await until(lambda: len(rig.calls) == 2)
    assert rig.calls[-1][3] == {"rgb_color": RED, "brightness": 179}
    assert rig.engine.status()["seq"]["skipped_steps"] == 1
    await rig.engine.close()


async def test_stop_all_interrupts_disjoint_playbacks_while_another_is_restoring(monkeypatch):
    rig = Rig(2)
    rig.fixtures["0"]["overrides"] = {"min_interval": 60}
    e = rig.engine
    await e.start("preview", rig.plan("0"), preview=True)
    await e.start("other", rig.plan("1"))
    await until(lambda: len(rig.calls) == 2)
    stopping = asyncio.create_task(e.stop("preview"))
    await until(lambda: e.status()["preview"]["state"] == "restoring")
    all_stop = asyncio.create_task(e.stop_all())
    await until(lambda: "other" not in e.status())
    assert not all_stop.done()
    loop = asyncio.get_running_loop()
    real = loop.time
    monkeypatch.setattr(loop, "time", lambda: real() + 16)
    await asyncio.gather(stopping, all_stop)
    assert len(rig.calls) == 2
    assert e.diagnostics()["recent"][0]["restore_failures"] == 1
    assert e.diagnostics()["commands"]["stale"] == 1
    await e.close()


async def test_unload_cancels_an_inflight_device_call_and_queued_work():
    rig = Rig(2)
    began, blocked, cancelled = asyncio.Event(), asyncio.Event(), asyncio.Event()

    async def slow_service(fid, service, data):
        began.set()
        try:
            await blocked.wait()
        finally:
            cancelled.set()

    rig.engine.send = slow_service
    await rig.engine.start("show", rig.plan("0", "1"), preview=True)
    await began.wait()
    await asyncio.wait_for(rig.engine.close(), 0.3)
    assert cancelled.is_set()
    assert rig.engine.status() == {}
    assert not rig.engine.dispatcher.inflight and not rig.engine.dispatcher.pending
    assert not [task for task in asyncio.all_tasks() if task.get_name().startswith("GrandHA")]


async def test_newly_incompatible_fixture_is_released_and_reported():
    rig = Rig(1)
    plan = compile_effect(christmas(fixture_ids=["0"], mode="step", hold=0.3), rig.fixtures)
    await rig.engine.start("chase", plan, preview=True)
    await until(lambda: len(rig.calls) == 1)
    rig.states["0"]["attributes"]["supported_color_modes"] = ["onoff"]
    await until(lambda: not rig.engine.status())
    record = rig.engine.diagnostics()["recent"][0]
    assert record["outcome"] == "failed" and record["restore_failures"] == 1
    assert "capabilities changed" in record["reason"]
    assert len(rig.calls) == 1
    await rig.engine.close()


async def test_impossible_replacement_preserves_incumbent():
    rig = Rig(2)
    e = rig.engine
    await e.start("incumbent", rig.plan("0"), preview=True)
    await until(lambda: len(rig.calls) == 1)
    rig.states["1"]["state"] = "unavailable"
    with pytest.raises(ValueError, match="required fixture"):
        await e.start("new", rig.plan("0", "1", unavailable="stop"), replace=True)
    assert list(e.status()) == ["incumbent"]
    assert len(rig.calls) == 1
    await e.close()


def test_programmer_sparse_static_even_overrides_and_linked_presets():
    lights = patch()
    for f in lights.values():
        f["supported_color_modes"] = ["rgbww"]
    p = compile_effect(
        {
            "type": "static",
            "number": 3,
            "group_id": "kitchen",
            "power": "on",
            "steps": [
                {
                    "preset_id": "red",
                    "brightness_pct": 60,
                    "fixture_values": {fid: {"rgb_color": GREEN} for fid in ("1", "3", "5")},
                }
            ],
        },
        lights,
        {"kitchen": {"fixture_ids": list(lights)}},
        {"red": {"values": {"rgb_color": RED}}},
    )
    assert [v["rgb_color"] for v in p.frames[0].values] == [RED, GREEN] * 3
    assert all(v["brightness_pct"] == 60 and v["power"] == "on" for v in p.frames[0].values)
    p = static_plan(
        lights, steps=[{"fixture_values": {"0": {"rgb_color": RED}, "2": {"brightness_pct": 40}}}]
    )
    assert p.fixture_ids == ("0", "2")
    assert p.frames[0].values[0] == {"rgb_color": RED, "power": "on"}
    assert p.frames[0].values[1] == {"brightness_pct": 40, "power": "on"}


def test_sparse_colour_override_changes_representation_before_capability_check():
    rows = patch(2)
    rows["1"]["supported_color_modes"] = ["color_temp"]
    p = static_plan(rows, steps=[{"rgb_color": RED, "fixture_values": {"1": {"color_temp_kelvin": 2700}}}])
    assert p.frames[0].values[1] == {"color_temp_kelvin": 2700, "power": "on"}
    with pytest.raises(ValueError, match="selected"):
        static_plan(rows, steps=[{"fixture_values": {"missing": {"power": "on"}}}])
    with pytest.raises(ValueError, match="requires a sequence"):
        static_plan(rows, progression="manual")


def test_uniform_and_alternating_phase_are_true_temporal_offsets():
    for phase, expected in [("even", [10 * i / 6 for i in range(6)]), ("alternate", [0, 5] * 3)]:
        plan = compile_effect(christmas(phase=phase, distribution="sync"), patch())
        assert plan.cycle_duration == 10
        assert plan.preview()["phase_offsets"] == pytest.approx(expected)
        for fid, offset in enumerate(expected):
            c, i = plan.locate(offset)
            assert plan.values_at(c, i, fid)["rgb_color"] == (RED if offset < 5 else GREEN)
    with pytest.raises(ValueError, match="zero stagger"):
        compile_effect(christmas(phase="even", distribution="sync", stagger=0.2), patch())
    with pytest.raises(ValueError, match="synchronised palette"):
        compile_effect(christmas(phase="even", distribution="repeat"), patch())


async def test_phase_entry_shortens_native_fade_and_advances_inside_step(monkeypatch):
    rig = Rig(6)
    plan = compile_effect(christmas(phase="even", distribution="sync"), rig.fixtures)
    await rig.engine.start("phase", plan)
    await until(lambda: len(rig.calls) == 6)
    by_id = {fid: data for _, fid, _, data in rig.calls}
    assert [by_id[str(i)]["rgb_color"] for i in range(6)] == [RED] * 3 + [GREEN] * 3
    assert 0 < by_id["1"]["transition"] <= 0.334
    assert 0 <= by_id["4"]["transition"] <= 0.334
    assert by_id["2"]["transition"] == by_id["5"]["transition"] == 0
    assert rig.engine.diagnostics()["average_dispatch_delay_seconds"] < 1
    loop = asyncio.get_running_loop()
    real = loop.time
    monkeypatch.setattr(loop, "time", lambda: real() + 2)
    await until(lambda: any(fid == "5" and v.get("rgb_color") == RED for _, fid, _, v in rig.calls))
    assert rig.engine.status()["phase"]["step"] == 1
    await rig.engine.close()


def sparse_sequence(rows, progression):
    return compile_effect(
        {
            "name": "Party",
            "type": "sequence",
            "fixture_ids": list(rows),
            "repeat": 1,
            "progression": progression,
            "hold": 0.28,
            "power": "on",
            "steps": [
                {"name": "Arrival", "fixture_values": {"0": {"brightness_pct": 20}}},
                {"name": "Party", "fixture_values": {"0": {"rgb_color": RED}, "1": {"rgb_color": GREEN}}},
                {"name": "Warm white", "fixture_values": {"1": {"color_temp_kelvin": 2800}}},
            ],
        },
        rows,
    )


@pytest.mark.parametrize("progression", ["manual", "timed"])
async def test_three_sparse_cues_manual_and_timed_are_one_backend_playback(progression):
    rig = Rig(2)
    rig.fixtures["1"]["supported_color_modes"].append("color_temp")
    rig.states["1"]["attributes"]["supported_color_modes"] = ["rgb", "color_temp"]
    p = sparse_sequence(rig.fixtures, progression)
    assert p.frames[0].values[1] == {}
    e = rig.engine
    await e.start("party", p)
    await until(lambda: len(rig.calls) == 1)
    assert rig.calls[0][1:] == ("0", "turn_on", {"brightness": 51})
    with pytest.raises(ValueError, match="owned"):
        await e.start("other", rig.plan("1"))
    if progression == "manual":
        await asyncio.sleep(0.34)
        assert e.status()["party"]["step"] == 1 and len(rig.calls) == 1 and p.duration is None
        await e.advance("party")
        assert e.status()["party"]["step"] == 2
        assert e.status()["party"]["cue_name"] == "Party"
        assert e.status()["party"]["cue_number"] == 2
    else:
        with pytest.raises(ValueError, match="manual"):
            await e.advance("party")
    await until(lambda: len(rig.calls) >= 3)
    assert sorted((fid, data["rgb_color"]) for _, fid, _, data in rig.calls[1:3]) == [
        ("0", RED),
        ("1", GREEN),
    ]
    if progression == "manual":
        await e.advance("party")
    await until(lambda: len(rig.calls) >= 4)
    assert rig.calls[-1][1:] == ("1", "turn_on", {"color_temp_kelvin": 2800})
    if progression == "manual":
        assert e.status()["party"]["step"] == 3
        await e.advance("party")
    await until(lambda: not e.status())
    assert e.diagnostics()["recent"][0]["outcome"] == "completed"
    await e.close()


async def test_manual_repeat_preview_timeout_and_protected_restoration():
    rig = Rig(1)
    e = rig.engine
    p = compile_effect(
        {
            "type": "sequence",
            "fixture_ids": ["0"],
            "progression": "manual",
            "power": "on",
            "steps": [{"rgb_color": RED}, {"rgb_color": GREEN}],
            "stop": "hold",
            "max_duration": 0.65,
        },
        rig.fixtures,
    )
    await e.start("live", p, preview=True)
    await until(lambda: len(rig.calls) == 1)
    await e.advance("live")
    await until(lambda: len(rig.calls) == 2)
    await e.advance("live")
    assert e.status()["live"]["repeat"] == 2
    await until(lambda: not e.status())
    assert rig.calls[-1][1:] == ("0", "turn_off", {})
    await e.close()


async def test_forced_restore_limits_to_touched_active_fixtures():
    rig = Rig(3)
    e = rig.engine
    rig.states["1"].update(state="on", attributes={"brightness": 19, "supported_color_modes": ["rgb"]})
    await e.start("holding", rig.plan("0"))
    await e.start("off_on_stop", rig.plan("1", stop="off"))
    await until(lambda: len(rig.calls) == 2)
    await e.stop_all(restore=True)
    assert rig.states["0"]["state"] == "off" and rig.states["1"]["state"] == "on"
    assert rig.states["1"]["attributes"]["brightness"] == 19
    assert [c[1] for c in rig.calls].count("2") == 0
    assert [r["restore_failures"] for r in e.diagnostics()["recent"]] == [0, 0]
    await e.close()


async def test_membership_change_prevents_dispatch_restore_and_retires_old_group():
    rig = Rig(3)
    e = rig.engine
    rig.fixtures["0"]["members"] = ["light.lamp_1"]
    rig.states["0"]["members"] = ["light.lamp_1"]
    p = rig.plan("0", stop="restore")
    await e.start("group", p)
    await until(lambda: len(rig.calls) == 1)
    rig.states["0"]["members"] = ["light.lamp_2"]
    await e.start("new_member", rig.plan("2"))
    await until(lambda: len(rig.calls) == 2)
    assert [c[1] for c in rig.calls] == ["0", "2"]
    assert "group" not in e.status()
    assert e.diagnostics()["recent"][0]["restore_failures"] == 1
    with pytest.raises(ValueError, match="membership changed"):
        await e.start("stale", p)
    await e.close()


async def test_six_fixture_static_even_colour_change_and_explicit_restore():
    rig = Rig(6)
    ids = list(rig.fixtures)
    effect = {
        "type": "static",
        "fixture_ids": ids,
        "power": "on",
        "steps": [
            {
                "fixture_values": {
                    fid: {"brightness_pct": 60, "rgb_color": (GREEN if i % 2 else RED)}
                    for i, fid in enumerate(ids)
                }
            }
        ],
    }
    plan = compile_effect(effect, rig.fixtures)
    # Compiling, editing and recalling do not touch the adapter.
    assert not rig.calls
    await rig.engine.start("party-look", plan)
    await until(lambda: len(rig.calls) == 6)
    assert [rig.states[fid]["attributes"]["rgb_color"] for fid in ids] == [RED, GREEN] * 3
    assert all(rig.states[fid]["attributes"]["brightness"] == 153 for fid in ids)
    await rig.engine.stop_all(restore=True)
    assert all(rig.states[fid]["state"] == "off" for fid in ids)
    await rig.engine.close()


async def test_linked_preset_update_affects_restart_only():
    rig = Rig(1)
    effect = {"type": "static", "group_id": "row", "steps": [{"preset_id": "colour"}], "power": "on"}
    group = {"row": {"fixture_ids": ["0"]}}
    presets = {"colour": {"values": {"rgb_color": RED}}}
    p = compile_effect(effect, rig.fixtures, group, presets)
    await rig.engine.start("effect", p)
    await until(lambda: len(rig.calls) == 1)
    presets["colour"]["values"]["rgb_color"] = GREEN
    next_plan = compile_effect(effect, rig.fixtures, group, presets)
    assert p.frames[0].values[0]["rgb_color"] == RED
    assert rig.states["0"]["attributes"]["rgb_color"] == RED
    await rig.engine.start("effect", next_plan, restart=True)
    await until(lambda: len(rig.calls) == 2)
    assert rig.states["0"]["attributes"]["rgb_color"] == GREEN
    await rig.engine.close()


async def test_restore_normal_during_already_dispatched_turn_off():
    rig = Rig(1)
    rig.states["0"].update(state="on", attributes={"brightness": 18, "supported_color_modes": ["rgb"]})
    e = rig.engine
    blocked, release = asyncio.Event(), asyncio.Event()

    async def service(fid, svc, data):
        if svc == "turn_off":
            blocked.set()
            await release.wait()
        await rig.send(fid, svc, data)

    e.send = service
    await e.start("on", rig.plan("0", stop="off"))
    await until(lambda: len(rig.calls) == 1)
    stopping = asyncio.create_task(e.stop("on"))
    await blocked.wait()
    restoring = asyncio.create_task(e.stop_all(restore=True))
    await asyncio.sleep(0)
    release.set()
    await asyncio.gather(stopping, restoring)
    assert [c[2] for c in rig.calls] == ["turn_on", "turn_off", "turn_on"]
    assert rig.states["0"]["attributes"]["brightness"] == 18
    await e.close()


async def test_renamed_binding_is_protected_from_stale_restore():
    rig = Rig(1)
    rig.states["0"]["entity_id"] = "light.lamp_0"
    await rig.engine.start("renamed", rig.plan("0"), preview=True)
    await until(lambda: len(rig.calls) == 1)
    rig.states["0"]["entity_id"] = "light.new_name"
    await rig.engine.stop("renamed")
    assert len(rig.calls) == 1
    assert rig.engine.diagnostics()["recent"][0]["restore_failures"] == 1
    rig.fixtures["0"]["entity_id"] = "light.new_name"
    await rig.engine.start("current", rig.plan("0"))
    await until(lambda: len(rig.calls) == 2)
    await rig.engine.close()
