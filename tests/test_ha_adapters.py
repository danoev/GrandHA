"""HA-boundary tests using Core's real context, auth, registry and service objects."""

from __future__ import annotations

import asyncio
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

import pytest
from homeassistant.auth import auth_manager_from_config
from homeassistant.components.light import LightEntityFeature
from homeassistant.config_entries import ConfigEntries
from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import ServiceValidationError, Unauthorized
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er

from custom_components.lighting_studio import api
from custom_components.lighting_studio.const import DOMAIN
from custom_components.lighting_studio.diagnostics import async_get_config_entry_diagnostics
from custom_components.lighting_studio.fixtures import Fixtures
from custom_components.lighting_studio.repository import Repository
from custom_components.lighting_studio.runtime import ProgrammingStore, Runtime, authorize
from custom_components.lighting_studio.switch import EffectSwitch


@pytest.fixture
async def hass(tmp_path):
    core = HomeAssistant(str(tmp_path))
    core.config_entries = ConfigEntries(core, {})
    await core.config_entries.async_initialize()
    await ar.async_load(core)
    dr.async_setup(core)
    await dr.async_load(core)
    await er.async_load(core)
    yield core
    await core.async_stop(force=True)


async def test_admin_only_through_ws_services_and_switch(hass):
    hass.auth = await auth_manager_from_config(hass, [], [])
    admin = await hass.auth.async_create_user("Owner")
    restricted = await hass.auth.async_create_user("Resident")
    assert admin.is_admin and not restricted.is_admin

    connection = Mock(user=restricted)
    for handler in (api.ws_bootstrap, api.ws_export, api.ws_subscribe, api.ws_mutate, api.ws_control):
        with pytest.raises(Unauthorized):
            handler(hass, connection, {"id": 1})

    caller = Context(user_id=restricted.id)
    api.register_api(hass)
    with pytest.raises(Unauthorized):
        await hass.services.async_call(DOMAIN, "stop_all", {}, blocking=True, context=caller)
    with pytest.raises(Unauthorized):
        await hass.services.async_call(
            DOMAIN, "start_effect", {"entity_id": "switch.some_effect"}, blocking=True, context=caller
        )
    await authorize(hass, Context(user_id=admin.id))
    await authorize(hass, Context())  # A time-triggered HA automation.

    runtime = Mock(control=AsyncMock())
    switch = EffectSwitch(runtime, "effect", "GrandHA test")
    switch.hass = hass
    switch.async_set_context(caller)
    for action in (switch.async_turn_on, switch.async_turn_off):
        with pytest.raises(Unauthorized):
            await action()
    runtime.control.assert_not_awaited()
    switch.async_set_context(Context())
    await switch.async_turn_on()
    runtime.control.assert_awaited_once_with("start", effect_id="effect")


async def test_registry_rename_orphan_reassignment_and_capabilities(hass):
    fixtures = Fixtures(hass)
    entities = er.async_get(hass)
    lamp = entities.async_get_or_create("light", "template", "isolated_lamp", suggested_object_id="lamp")
    entities.async_get_or_create(
        "light",
        "template",
        "disabled_lamp",
        suggested_object_id="hidden",
        disabled_by=er.RegistryEntryDisabler.USER,
    )
    attrs = {
        "supported_color_modes": ["color_temp", "rgbw"],
        "supported_features": int(LightEntityFeature.TRANSITION),
        "rgb_color": [32, 60, 80],
        "rgbw_color": [32, 60, 80, 17],
        "color_mode": "rgbw",
        "brightness": 40,
        "color_temp_kelvin": None,
    }
    hass.states.async_set(lamp.entity_id, "on", attrs)
    hass.states.async_set("light.aggregate", "on", {"entity_id": ["light.lamp", "light.nested"]})
    hass.states.async_set("light.nested", "off", {"entity_id": ["light.aggregate", "light.second"]})
    discovered = fixtures.discover()
    assert "light.hidden" not in {row["entity_id"] for row in discovered}
    agg = next(row for row in discovered if row["entity_id"] == "light.aggregate")
    assert set(agg["members"]) == {"light.lamp", "light.nested", "light.second"}
    patch = fixtures.prepare_patch({"entity_id": "light.lamp", "name": "Cue 1"}, {})
    patch["id"] = "patch-id"
    before = fixtures.resolved(patch)
    assert before["available"] and before["supports_brightness"] and before["transition"]
    assert before["supports_color_temp"] and before["supports_color"] and before["color_mode"] == "rgbw"
    assert before["rgbw_color"] == [32, 60, 80, 17] and before["rgbww_color"] is None
    renamed = entities.async_update_entity("light.lamp", new_entity_id="light.renamed")
    hass.states.async_set(renamed.entity_id, "off", attrs)
    assert fixtures.resolved(patch)["entity_id"] == "light.renamed"
    assert fixtures.resolved(patch)["name"] == "Cue 1"
    entities.async_remove(renamed.entity_id)
    entities.async_get_or_create("light", "template", "reused_entity", suggested_object_id="lamp")
    assert fixtures.resolved(patch)["orphaned"] and not fixtures.resolved(patch)["available"]
    assert fixtures.state(patch) is None
    edited = fixtures.prepare_patch(
        {"id": "patch-id", "entity_id": "light.lamp", "name": "Spare"}, {"patch-id": patch}
    )
    assert fixtures.resolved(edited)["orphaned"]
    rebound = fixtures.prepare_patch(
        {"id": "patch-id", "entity_id": "light.lamp", "reassign": True}, {"patch-id": patch}
    )
    assert rebound["registry_id"] != patch["registry_id"]
    assert fixtures.resolved(rebound)["state"] == "on"


async def test_live_preview_identify_and_external_takeover(hass):
    repo = Repository(ProgrammingStore(hass))
    await repo.load()
    runtime = Runtime(hass, repo)
    attrs = {"supported_color_modes": ["brightness"], "brightness": 120}
    for entity in ("light.alpha", "light.bravo"):
        hass.states.async_set(entity, "off", attrs)
        await runtime.mutate("fixtures", "save", {"entity_id": entity}, runtime.program["revision"])
    ids = list(runtime.program["fixtures"])
    commands = []

    async def apply(call):
        entity_id = call.data["entity_id"]
        commands.append((entity_id, call.service, call.context.id))
        hass.states.async_set(
            entity_id,
            "on" if call.service == "turn_on" else "off",
            {**attrs, **call.data},
            context=call.context,
        )

    for name in ("turn_on", "turn_off"):
        hass.services.async_register("light", name, apply)
    runtime.listen()
    try:
        preview = await runtime.control("identify", fixture_id=ids[0])
        await asyncio.sleep(0.08)
        assert hass.states.is_state("light.alpha", "on")
        assert runtime.engine.status()[preview["playback_id"]]["remaining"] <= 2
        # Telemetry without an identifiable user/command is not a manual takeover.
        hass.states.async_set("light.alpha", "on", {**attrs, "brightness": 65})
        await hass.async_block_till_done()
        assert preview["playback_id"] in runtime.engine.status()
        await hass.services.async_call("light", "turn_off", {"entity_id": "light.alpha"}, blocking=True)
        await hass.async_block_till_done()
        assert not runtime.engine.status() and hass.states.is_state("light.alpha", "off")
        # Preview selected as a batch. Its explicit external command protects both targets.
        effect = {
            "type": "static",
            "name": "Group",
            "power": "on",
            "fixture_ids": ids,
            "steps": [{"brightness_pct": 60}],
        }
        await runtime.control("preview", effect=effect)
        await asyncio.sleep(0.45)
        count = len(commands)
        event = SimpleNamespace(
            context=Context(), data={"service_data": {"entity_id": ["light.alpha", "light.bravo"]}}
        )
        await runtime._external_service(event)
        await hass.async_block_till_done()
        assert len(commands) == count and not runtime.engine.status()
    finally:
        await runtime.close()


async def test_unload_rejects_pending_and_repeated_operations(hass):
    repo = Repository(ProgrammingStore(hass))
    await repo.load()
    runtime = Runtime(hass, repo)
    runtime.listen()
    async with runtime.lock:
        # A save already owns the edit lock while the client submits a start.
        late_start = asyncio.create_task(runtime.control("start", effect_id="test"))
        await asyncio.sleep(0)
        closing = asyncio.create_task(runtime.close())
        await asyncio.sleep(0)
        assert runtime.closed
        with pytest.raises(ValueError, match="unloading"):
            await runtime.control("stop_all")
    with pytest.raises(ValueError, match="unloading"):
        await late_start
    await asyncio.gather(closing, runtime.close())
    assert runtime.engine.status() == {}
    with pytest.raises(ValueError, match="unloading"):
        await runtime.mutate("fixtures", "save", {"entity_id": "light.x"}, 0)


@pytest.mark.parametrize("emergency", ["stop_all", "unload"])
async def test_emergency_during_blocked_restore(hass, monkeypatch, emergency):
    """Use registered HA actions, including requests issued on either side of Stop All."""
    repo = Repository(ProgrammingStore(hass))
    await repo.load()
    runtime = Runtime(hass, repo)
    # Route service calls into this isolated entry; all action and light handlers are real.
    monkeypatch.setattr(api, "get_runtime", lambda _: runtime)
    api.register_api(hass)
    await runtime.mutate("settings", "save", {"global_rate": 20, "fixture_rate": 4}, 0)
    registry = er.async_get(hass)
    attrs = {"supported_color_modes": ["brightness"]}
    effects = []
    lights = ["light.left", "light.right"]
    switches = []
    on_events = {entity_id: asyncio.Event() for entity_id in lights}
    restoring = asyncio.Event()
    release = asyncio.Event()
    commands = []

    async def lights_service(call):
        target = call.data["entity_id"]
        commands.append((target, call.service))
        if call.service == "turn_on":
            on_events[target].set()
        elif target == "light.left":
            restoring.set()
            await release.wait()
        hass.states.async_set(
            target,
            "on" if call.service == "turn_on" else "off",
            {**attrs, **call.data},
            context=call.context,
        )

    async def action(name, target=None):
        await hass.services.async_call(DOMAIN, name, {"entity_id": target} if target else {}, blocking=True)

    for name in ("turn_on", "turn_off"):
        hass.services.async_register("light", name, lights_service)
    for idx, target in enumerate(lights):
        hass.states.async_set(target, "off", attrs)
        patch = await runtime.mutate("fixtures", "save", {"entity_id": target}, runtime.program["revision"])
        saved = await runtime.mutate(
            "effects",
            "save",
            {
                "type": "static",
                "name": f"Operator cue {idx}",
                "power": "on",
                "steps": [{"brightness_pct": 40}],
                "fixture_ids": [patch["id"]],
                "stop": "restore" if idx == 0 else "hold",
            },
            runtime.program["revision"],
        )
        effects.append(saved["id"])
        switch = registry.async_get_or_create(
            "switch", DOMAIN, saved["id"], suggested_object_id=f"effect_{idx}"
        )
        switches.append(switch.entity_id)
        await action("start_effect", switch.entity_id)
    try:
        await asyncio.wait_for(asyncio.gather(*(e.wait() for e in on_events.values())), 2)
        first_stop = asyncio.create_task(action("stop_effect", switches[0]))
        await asyncio.wait_for(restoring.wait(), 2)
        queued_start = asyncio.create_task(action("start_effect", switches[1]))
        await asyncio.sleep(0)
        assert not queued_start.done() and effects[1] in runtime.engine.status()

        emergency_task = asyncio.create_task(
            action("stop_all") if emergency == "stop_all" else runtime.close()
        )
        async with asyncio.timeout(1):
            while effects[1] in runtime.engine.status():
                await asyncio.sleep(0.005)
        # Disjoint playback has quiesced while the first light's service is blocked.
        if emergency == "stop_all":
            assert not emergency_task.done()
            with pytest.raises(ServiceValidationError, match="Stop All is in progress"):
                await asyncio.wait_for(action("start_effect", switches[1]), 0.5)
        release.set()
        await first_stop
        with pytest.raises(ServiceValidationError, match="Stop All superseded|unloading"):
            await queued_start
        await emergency_task
        assert not runtime.engine.status() and commands.count(("light.right", "turn_on")) == 1
        report = await async_get_config_entry_diagnostics(hass, SimpleNamespace(runtime_data=runtime))
        assert report["commands"]["sent"] >= 2
        assert all(
            identifier not in str(report) for identifier in [*effects, *lights, *switches, "Operator cue"]
        )
    finally:
        release.set()
        await runtime.close()


async def test_manual_cues_layout_executor_and_restore_normal(hass, monkeypatch):
    """A saved executor and HA cue actions address the same persistent sequence."""
    repo = Repository(ProgrammingStore(hass))
    await repo.load()
    runtime = Runtime(hass, repo)
    monkeypatch.setattr(api, "get_runtime", lambda _: runtime)
    api.register_api(hass)
    attrs = {"supported_color_modes": ["brightness"], "brightness": 100}
    hass.states.async_set("light.party", "off", attrs)
    hass.states.async_set("light.unrelated", "on", attrs)
    commands = asyncio.Queue()

    async def service(call):
        target = call.data["entity_id"]
        hass.states.async_set(
            target,
            "on" if call.service == "turn_on" else "off",
            {**attrs, **call.data},
            context=call.context,
        )
        commands.put_nowait((target, call.service, call.data.get("brightness")))

    async def save(collection, row):
        result = await runtime.mutate(collection, "save", row, runtime.program["revision"])
        return result["id"]

    for name in ("turn_on", "turn_off"):
        hass.services.async_register("light", name, service)
    try:
        await runtime.mutate("settings", "save", {"fixture_rate": 4}, 0)
        fixture_id = await save("fixtures", {"entity_id": "light.party"})
        await save("layouts", {"name": "Kitchen", "positions": {fixture_id: [1, 2]}})
        effect_id = await save(
            "effects",
            {
                "name": "Party list",
                "type": "sequence",
                "fixture_ids": [fixture_id],
                "progression": "manual",
                "power": "on",
                "steps": [
                    {"name": "Arrival", "brightness_pct": 20},
                    {"name": "Cake", "brightness_pct": 60},
                ],
                "repeat": 1,
                "stop": "hold",
            },
        )
        await save("executors", {"name": "Party cues", "page": "Christmas", "effect_id": effect_id})
        view = runtime.snapshot()
        assert view["layouts"][0]["positions"] == {fixture_id: [1, 2]}
        assignment = view["executors"][0]
        assert assignment["page"] == "Christmas" and assignment["effect_id"] == effect_id
        assert commands.empty()
        switch = er.async_get(hass).async_get_or_create(
            "switch", DOMAIN, effect_id, suggested_object_id="party_cues"
        )
        await hass.services.async_call(DOMAIN, "next_cue", {"entity_id": switch.entity_id}, blocking=True)
        assert await asyncio.wait_for(commands.get(), 2) == ("light.party", "turn_on", 51)
        await runtime.control("go", effect_id=assignment["effect_id"])
        assert await asyncio.wait_for(commands.get(), 2) == ("light.party", "turn_on", 153)
        assert runtime.snapshot()["playbacks"][0]["progression"] == "manual"
        await hass.services.async_call(DOMAIN, "restore_normal", {}, blocking=True)
        assert await asyncio.wait_for(commands.get(), 2) == ("light.party", "turn_off", None)
        assert not runtime.engine.status() and hass.states.is_state("light.unrelated", "on")
        assert commands.empty()
    finally:
        await runtime.close()


async def test_changed_group_membership_is_excluded_from_restore(hass):
    repo = Repository(ProgrammingStore(hass))
    await repo.load()
    runtime = Runtime(hass, repo)
    attrs = {"supported_color_modes": ["brightness"], "brightness": 120}
    for entity in ("light.one", "light.two", "light.three"):
        hass.states.async_set(entity, "on", attrs)
    hass.states.async_set("light.group", "on", {**attrs, "entity_id": ["light.one", "light.two"]})
    patch = await runtime.mutate("fixtures", "save", {"entity_id": "light.group"}, 0)
    dispatched = asyncio.Queue()

    async def send(call):
        dispatched.put_nowait(call.data)

    for name in ("turn_on", "turn_off"):
        hass.services.async_register("light", name, send)
    runtime.listen()
    try:
        await runtime.control(
            "preview",
            effect={
                "name": "Group look",
                "type": "static",
                "fixture_ids": [patch["id"]],
                "steps": [{"brightness_pct": 20}],
            },
        )
        assert (await asyncio.wait_for(dispatched.get(), 1))["entity_id"] == "light.group"
        hass.states.async_set("light.group", "on", {**attrs, "entity_id": ["light.two", "light.three"]})
        async with asyncio.timeout(1):
            while runtime.engine.status():
                await asyncio.sleep(0.005)
        assert dispatched.empty()
        assert runtime.read_state(patch["id"])["members"] == ["light.three", "light.two"]
    finally:
        await runtime.close()
