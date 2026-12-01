"""Join validated programming, the engine, and Home Assistant's light services."""

from __future__ import annotations

import asyncio
from collections.abc import Callable, Mapping
from pathlib import Path
from typing import Any
from uuid import uuid4

from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import (
    EVENT_CALL_SERVICE,
    EVENT_HOMEASSISTANT_STOP,
    EVENT_STATE_CHANGED,
)
from homeassistant.const import (
    __version__ as HA_VERSION,
)
from homeassistant.core import Context, Event, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError, Unauthorized
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.storage import Store

from .compiler import compile_effect
from .const import API_VERSION, DOMAIN, STORAGE_KEY, VERSION
from .engine import Engine
from .fixtures import Fixtures, direct_members
from .models import validate_record
from .repository import Repository

SIGNAL = f"{DOMAIN}.changed"


class ProgrammingStore:
    """Persist through HA Store, and preserve the corrupt-file recovery signal."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.store: Store[dict] = Store(hass, 1, STORAGE_KEY, private=True, atomic_writes=True)

    async def async_load(self) -> dict | None:
        document = await self.store.async_load()
        if document is None:
            path = Path(self.store.path)

            def previously_saved() -> bool:
                return path.exists() or any(path.parent.glob(f"{path.name}.corrupt.*"))

            if await self.hass.async_add_executor_job(previously_saved):
                raise ValueError("Programming storage is unreadable. Restore the library from backup.")
        return document

    async def async_save(self, document: dict) -> None:
        await self.store.async_save(document)


async def authorize(hass: HomeAssistant, context: Context | None) -> None:
    """Allow admin callers and HA's trusted, userless internal automation context."""
    if context is not None and context.user_id is not None:
        user = await hass.auth.async_get_user(context.user_id)
        if not user or not user.is_active or not user.is_admin:
            raise Unauthorized(context=context)


@callback
def get_runtime(hass: HomeAssistant) -> Runtime:
    entries = hass.config_entries.async_entries(DOMAIN, include_ignore=False, include_disabled=False)
    # Panel registration can notify clients before Core changes SETUP_IN_PROGRESS
    # to LOADED. The runtime advertises readiness only after platform setup.
    entry = next(
        (
            item
            for item in entries
            if item.state in (ConfigEntryState.SETUP_IN_PROGRESS, ConfigEntryState.LOADED)
        ),
        None,
    )
    runtime = getattr(entry, "runtime_data", None)
    if runtime is None or not runtime.ready or runtime.closed:
        raise ServiceValidationError("GrandHA is currently unloaded")
    return runtime


class Runtime:
    """One runtime per entry. Changes to library bindings and starts are serialized."""

    def __init__(self, hass: HomeAssistant, repository: Repository) -> None:
        self.hass = hass
        self.repo = repository
        self.program = self.repo.snapshot()
        self.fixtures = Fixtures(hass)
        self.lock = asyncio.Lock()
        self.ready = False
        self.closed = False
        self._closed_event = asyncio.Event()
        self._start_generation = 0
        self._stops_in_progress = 0
        self._origin = Context()
        self._unsub: list[Callable[[], None]] = []
        self._notify_handle: asyncio.TimerHandle | None = None
        self.engine = Engine(self.read_state, self.send, self.playback_changed, self.program["settings"])

    @callback
    def playback_changed(self) -> None:
        if not self.closed:
            async_dispatcher_send(self.hass, SIGNAL, "playback")

    def listen(self) -> None:
        self._unsub = [
            self.hass.bus.async_listen(EVENT_STATE_CHANGED, self._state_change, self._light_event),
            self.hass.bus.async_listen(
                er.EVENT_ENTITY_REGISTRY_UPDATED, self._registry_change, self._light_event
            ),
            self.hass.bus.async_listen(EVENT_CALL_SERVICE, self._external_service, self._light_service),
            self.hass.bus.async_listen(EVENT_HOMEASSISTANT_STOP, self._shutdown),
        ]

    @staticmethod
    @callback
    def _light_event(data: Mapping[str, Any]) -> bool:
        return data.get("entity_id", "").startswith("light.")

    @staticmethod
    @callback
    def _light_service(data: Mapping[str, Any]) -> bool:
        return data.get("domain") == "light" and data.get("service") in {"turn_on", "turn_off", "toggle"}

    async def _external_service(self, event: Event[Any]) -> None:
        """Release on an identifiable external command. Ignore unattributed telemetry."""
        if self.closed or event.context.id == self._origin.id or not self.engine.status():
            return
        targets = event.data.get("service_data", {}).get("entity_id", [])
        if isinstance(targets, str):
            targets = [targets]
        if not isinstance(targets, (list, tuple)):
            return
        resolved = set()
        for target in targets:
            if isinstance(target, str) and (
                entity_id := er.async_resolve_entity_id(self.fixtures.entities, target)
            ):
                resolved.update([entity_id, *self.fixtures.members(entity_id)])
        affected = set()
        for active in self.engine.status().values():
            for fid in active["fixture_ids"]:
                if (entity_id := self.fixtures.entity_id(self.program["fixtures"][fid])) and (
                    "all" in targets
                    or resolved.intersection([entity_id, *self.fixtures.members(entity_id)])
                ):
                    affected.add(fid)
        # Mark every manually controlled target before any stop policy restores the rest.
        await asyncio.gather(*(self.engine.external_override(fid) for fid in affected))

    def _invalidate_fixtures(self) -> None:
        if self.closed or self._notify_handle or not self.hass.data.get(f"{DOMAIN}.panel_watchers"):
            return

        @callback
        def notify() -> None:
            self._notify_handle = None
            async_dispatcher_send(self.hass, SIGNAL, "fixtures")

        self._notify_handle = self.hass.loop.call_later(0.5, notify)

    async def _registry_change(self, event: Event[Any]) -> None:
        self._invalidate_fixtures()
        if self.closed or not self.engine.status():
            return
        if (previous := event.data.get("old_entity_id")) or event.data.get("action") == "remove":
            await self.engine.unavailable(previous or event.data["entity_id"])

    async def _state_change(self, event: Event[Any]) -> None:
        if self.closed:
            return
        self._invalidate_fixtures()
        if not self.engine.status():
            return
        state = event.data.get("new_state")
        entity_id = event.data["entity_id"]
        if state and state.state in ("on", "off"):
            old = event.data.get("old_state")
            if old and direct_members(old) != direct_members(state):
                # Membership is part of the ownership snapshot, including nested groups.
                await self.engine.unavailable(entity_id)
                return
            if (
                old
                and state.state != old.state
                and state.context.user_id
                and state.context.id != self._origin.id
            ):
                await self.engine.external_override(entity_id)
            return
        # The compiled plan includes the original HA entity id even after registry removal.
        await self.engine.unavailable(entity_id)

    async def _shutdown(self, event: Event[Any]) -> None:
        await self.close()

    def read_state(self, fixture_id: str) -> dict | None:
        state = self.fixtures.state(self.program["fixtures"].get(fixture_id))
        if not state:
            return None
        return {
            "entity_id": state.entity_id,
            "state": state.state,
            "attributes": dict(state.attributes),
            "members": self.fixtures.members(state.entity_id),
        }

    async def send(self, fixture_id: str, service: str, data: dict) -> None:
        if self.closed:
            raise HomeAssistantError("GrandHA has unloaded")
        state = self.fixtures.state(self.program["fixtures"].get(fixture_id))
        if not state or state.state not in ("on", "off"):
            raise HomeAssistantError("Patched fixture is unavailable")
        await self.hass.services.async_call(
            "light",
            service,
            {**data, "entity_id": state.entity_id},
            blocking=True,
            context=self._origin,
        )

    def resolved(self) -> dict:
        return {key: self.fixtures.resolved(row) for key, row in self.program["fixtures"].items()}

    def compile(self, effect: dict):
        # Drafts use the same validation as stored records, including payload fields.
        validate_record(
            "effects", {"name": "Draft", "id": "00000000-0000-0000-0000-000000000000", **effect}
        )
        return compile_effect(
            effect,
            self.resolved(),
            self.program["groups"],
            self.program["presets"],
            self.program["settings"],
        )

    def diagnostics(self) -> dict:
        return {
            **self.engine.diagnostics(),
            "version": VERSION,
            "home_assistant_version": HA_VERSION,
            "api_version": API_VERSION,
            "schema_version": self.program["schema_version"],
            "patched_fixtures": len(self.program["fixtures"]),
            "active_playbacks": len(self.engine.status()),
            "settings": self.program["settings"],
        }

    def snapshot(self) -> dict:
        fixtures = self.resolved()
        patched = {row["entity_id"] for row in fixtures.values() if not row["orphaned"]}
        effects = [
            {**row, "entity_id": self.fixtures.entities.async_get_entity_id("switch", DOMAIN, key)}
            for key, row in self.program["effects"].items()
        ]
        return {
            "api_version": API_VERSION,
            "revision": self.program["revision"],
            "fixtures": list(fixtures.values()),
            "discovered": [row for row in self.fixtures.discover() if row["entity_id"] not in patched],
            "groups": list(self.program["groups"].values()),
            "presets": list(self.program["presets"].values()),
            "effects": effects,
            "layouts": list(self.program["layouts"].values()),
            "executors": list(self.program["executors"].values()),
            "settings": self.program["settings"],
            "playbacks": [{**row, "id": key} for key, row in self.engine.status().items()],
            "diagnostics": self.diagnostics(),
        }

    async def mutate(self, collection: str, op: str, value: dict, revision: int) -> dict:
        async with self.lock:
            self.ensure_open()
            key = value.get("id")
            if key is not None and not isinstance(key, str):
                raise ValueError("Invalid record ID")
            if collection == "settings":
                if op != "save":
                    raise ValueError("Settings cannot be deleted")
                await self.repo.update_settings(value, revision)
            else:
                if key is not None and key not in self.program[collection]:
                    raise ValueError("Unknown record")
                active = self.engine.status()
                if (
                    collection == "fixtures"
                    and key
                    and any(key in row["fixture_ids"] for row in active.values())
                ):
                    raise ValueError("Stop the playback before changing its fixture patch")
                if op == "delete":
                    if set(value) != {"id"} or not key:
                        raise ValueError("A deletion requires a single record ID")
                    if collection == "effects" and key in active:
                        raise ValueError("Stop the effect before deleting it")
                    await self.repo.delete(collection, key, revision)
                else:
                    if collection == "fixtures":
                        value = self.fixtures.prepare_patch(value, self.program["fixtures"])
                    elif collection == "effects":
                        self.compile(value)
                    row = await self.repo.put(collection, value, revision)
                    key = row["id"]
            self.program = self.repo.snapshot()
            if collection == "settings":
                self.engine.update_settings(self.program["settings"])
            async_dispatcher_send(self.hass, SIGNAL, "program")
            return {"id": key, "revision": self.program["revision"]}

    async def control(self, action: str, **params: Any) -> dict:
        self.ensure_open()
        if action in ("stop_all", "restore_normal"):
            self._start_generation += 1
            self._stops_in_progress += 1
            try:
                await self.engine.stop_all(restore=action == "restore_normal")
            finally:
                self._stops_in_progress -= 1
            return {}
        if self._stops_in_progress:
            raise ValueError("Stop All is in progress")
        generation = self._start_generation
        async with self.lock:
            self.ensure_open()
            if generation != self._start_generation or self._stops_in_progress:
                raise ValueError("Stop All superseded this operation")
            key = params.get("effect_id") or params.get("playback_id")
            if action == "stop":
                if not key:
                    raise ValueError("Select an effect or active preview")
                await self.engine.stop(key)
            elif action == "go" and key in self.engine.status():
                # The running cue sheet is authoritative even if a programmer edits its source.
                await self.engine.advance(key)
                return {"playback_id": key}
            else:
                effect = self.program["effects"].get(key)
                if action in ("preview", "simulate"):
                    effect = params.get("effect") or effect
                elif action == "identify":
                    fixture = self.resolved().get(params.get("fixture_id"))
                    if not fixture or not fixture["available"]:
                        raise ValueError("Select an available patched fixture")
                    if not fixture["supports_brightness"] and fixture["state"] == "on":
                        raise ValueError("An on/off-only light can be identified while it is off")
                    values: dict[str, Any] = (
                        {"brightness_pct": 20} if fixture["supports_brightness"] else {"power": "on"}
                    )
                    if (
                        fixture["supports_brightness"]
                        and fixture["state"] == "on"
                        and (fixture["brightness"] or 0) <= 64
                    ):
                        values["brightness_pct"] = 10
                    effect = {
                        "name": "Identify",
                        "type": "static",
                        "fixture_ids": [fixture["id"]],
                        "steps": [values],
                        "power": "on",
                        "max_duration": 2,
                        "stop": "restore",
                    }
                if effect is None:
                    raise ValueError("Select an existing effect or send a draft")
                plan = self.compile(effect)
                if action == "go" and plan.progression != "manual":
                    raise ValueError("Go requires a sequence with manual cue progression")
                if action == "simulate":
                    return plan.preview()
                preview = action in ("preview", "identify")
                if preview:
                    key = f"preview-{uuid4().hex}"
                if not isinstance(key, str):
                    raise ValueError("Choose an effect to start")
                await self.engine.start(
                    key,
                    plan,
                    preview=preview,
                    replace=params.get("replace", False),
                    restart=action == "restart",
                )
                return {"playback_id": key}
            return {}

    def ensure_open(self) -> None:
        if self.closed:
            raise ValueError("GrandHA is unloading")

    async def close(self) -> None:
        if self.closed:
            await self._closed_event.wait()
            return
        self.closed = True
        try:
            for unsub in self._unsub:
                unsub()
            self._unsub.clear()
            if self._notify_handle:
                self._notify_handle.cancel()
            await self.engine.close()
            # A save accepted before shutdown may still be flushing to disk.
            async with self.lock:
                pass
            async_dispatcher_send(self.hass, SIGNAL, "unloaded")
        finally:
            self._closed_event.set()
