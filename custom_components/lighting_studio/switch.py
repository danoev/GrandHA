"""An automation switch per saved effect. Playback owns the reported switch state."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import DOMAIN
from .runtime import SIGNAL, Runtime, authorize


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    runtime = entry.runtime_data
    registry = er.async_get(hass)
    known: dict[str, EffectSwitch] = {}

    @callback
    def reconcile(kind: str) -> None:
        if runtime.closed or kind not in ("program", "playback"):
            return
        effects = runtime.program["effects"]
        new = []
        for key, row in effects.items():
            name = f"GrandHA {row['name']}"
            if key not in known:
                known[key] = EffectSwitch(runtime, key, name)
                new.append(known[key])
                continue
            entity = known[key]
            if entity.name != name:
                entity.rename(name)
                if entity_id := registry.async_get_entity_id("switch", DOMAIN, key):
                    registry.async_update_entity(entity_id, original_name=name)
            if entity.hass and entity.entity_id and entity.enabled:
                entity.async_write_ha_state()
        if new:
            async_add_entities(new)
        if kind == "program":
            for key in list(known.keys() - effects.keys()):
                known.pop(key)
            for existing in er.async_entries_for_config_entry(registry, entry.entry_id):
                if (
                    existing.platform == DOMAIN
                    and existing.domain == "switch"
                    and existing.unique_id not in effects
                ):
                    registry.async_remove(existing.entity_id)

    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL, reconcile))
    reconcile("program")


class EffectSwitch(SwitchEntity):
    """Delegate manual and automation starts to the same scheduler as the panel."""

    _attr_should_poll = False
    _attr_icon = "mdi:lightbulb-group"
    _attr_has_entity_name = False

    def __init__(self, runtime: Runtime, effect_id: str, name: str) -> None:
        self.runtime = runtime
        self.effect_id = effect_id
        self._attr_unique_id = effect_id
        self._attr_name = name

    def rename(self, name: str) -> None:
        self._attr_name = name

    @property
    def is_on(self) -> bool:
        return self.effect_id in self.runtime.engine.status()

    async def _control(self, action: str) -> None:
        # HA provides the originating entity service context here (also used by group).
        await authorize(self.hass, self._context)
        try:
            await self.runtime.control(action, effect_id=self.effect_id)
        except ValueError as exc:
            raise ServiceValidationError(str(exc)) from exc

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self._control("start")

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self._control("stop")
