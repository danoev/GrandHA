"""Read advertised fixture capabilities and resolve stable registry bindings."""

from __future__ import annotations

from typing import Any

from homeassistant.components.light import (
    LightEntityFeature,
    brightness_supported,
    color_supported,
    color_temp_supported,
)
from homeassistant.core import HomeAssistant, State
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import entity_registry as er


def direct_members(state: State | None) -> set[str]:
    """Return advertised light-group membership, ignoring ordinary scalar attributes."""
    if state is None:
        return set()
    values = state.attributes.get("entity_id")
    if not isinstance(values, (list, tuple, set, frozenset)):
        return set()
    return {v for v in values if isinstance(v, str) and v.startswith("light.") and v != state.entity_id}


class Fixtures:
    """Read current HA state without modifying the device or entity registries."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.entities = er.async_get(hass)
        self.areas = ar.async_get(hass)

    def entity_id(self, fixture: dict) -> str | None:
        """A missing registry binding must never fall through to a recycled ID."""
        if registry_id := fixture.get("registry_id"):
            entity_id = er.async_resolve_entity_id(self.entities, registry_id)
        else:
            entity_id = fixture["entity_id"]
        if not entity_id or not entity_id.startswith("light."):
            return None
        entry = self.entities.async_get(entity_id)
        if entry and entry.disabled:
            return None
        return entity_id

    def members(self, entity_id: str) -> list[str]:
        """Expand nested light groups, terminating even on circular membership."""
        seen = {entity_id}
        pending = [entity_id]
        while pending:
            state = self.hass.states.get(pending.pop())
            for child in direct_members(state) - seen:
                seen.add(child)
                pending.append(child)
        return sorted(seen - {entity_id})

    def describe(self, entity_id: str, *, orphan: bool = False) -> dict[str, Any]:
        """Describe one light, keeping supported modes distinct from active values."""
        entry = None if orphan else self.entities.async_get(entity_id)
        state = None if orphan else self.hass.states.get(entity_id)
        attrs = {**(entry.capabilities or {})} if entry else {}
        if state:
            attrs.update(state.attributes)
        modes = sorted(attrs.get("supported_color_modes") or [])
        features = int(attrs.get("supported_features") or (entry.supported_features if entry else 0) or 0)
        area_id = er.async_get_effective_area_id(self.hass, entry) if entry else None
        area = self.areas.async_get_area(area_id) if area_id else None
        transition = bool(features & LightEntityFeature.TRANSITION)
        return {
            "entity_id": entity_id,
            "registry_id": entry.id if entry else None,
            "device_id": entry.device_id if entry else None,
            "area_id": area_id,
            "area": area.name if area else None,
            "integration": entry.platform if entry else None,
            "name": state.name
            if state
            else ((entry.name or entry.original_name) if entry else None) or entity_id,
            "state": state.state if state else "unavailable",
            "available": bool(state and state.state in ("on", "off")),
            "orphaned": orphan,
            "supported_color_modes": modes,
            "supported_features": features,
            "supports_brightness": bool(modes and brightness_supported(modes)),
            "supports_color": bool(modes and color_supported(modes)),
            "supports_color_temp": bool(modes and color_temp_supported(modes)),
            "supports_transition": transition,
            "transition": transition,
            "supports_effects": bool(features & LightEntityFeature.EFFECT),
            "effect_list": list(attrs.get("effect_list") or []),
            "min_color_temp_kelvin": attrs.get("min_color_temp_kelvin"),
            "max_color_temp_kelvin": attrs.get("max_color_temp_kelvin"),
            "brightness": attrs.get("brightness"),
            "rgb_color": attrs.get("rgb_color"),
            "rgbw_color": attrs.get("rgbw_color"),
            "rgbww_color": attrs.get("rgbww_color"),
            "color_mode": attrs.get("color_mode"),
            "color_temp_kelvin": attrs.get("color_temp_kelvin"),
            "members": self.members(entity_id) if not orphan else [],
        }

    def resolved(self, fixture: dict) -> dict:
        entity_id = self.entity_id(fixture)
        orphan = not entity_id or (
            not self.entities.async_get(entity_id) and not self.hass.states.get(entity_id)
        )
        live = self.describe(entity_id or fixture["entity_id"], orphan=orphan)
        # The patch name is an operator label. The resolved HA id follows renames.
        return {**live, **fixture, "entity_id": live["entity_id"], "orphaned": orphan}

    def discover(self) -> list[dict]:
        """Include enabled unavailable entries and state-only template lights."""
        ids = {state.entity_id for state in self.hass.states.async_all("light")}
        ids.update(row.entity_id for row in self.entities.entities.values() if row.domain == "light")
        return [
            self.describe(entity_id)
            for entity_id in sorted(ids)
            if not ((entry := self.entities.async_get(entity_id)) and entry.disabled)
        ]

    def state(self, fixture: dict | None) -> State | None:
        if fixture and (entity_id := self.entity_id(fixture)):
            return self.hass.states.get(entity_id)
        return None

    def prepare_patch(self, value: dict, fixtures: dict) -> dict:
        """Accept a small editable shape and derive all registry metadata server-side."""
        allowed = {"id", "entity_id", "name", "number", "notes", "overrides", "reassign"}
        if value.keys() - allowed:
            raise ValueError("Unknown fixture fields")
        value = dict(value)
        reassign = value.pop("reassign", False)
        if type(reassign) is not bool:
            raise ValueError("Confirm fixture reassignment explicitly")
        previous = fixtures.get(value.get("id"), {})
        resolved_id = self.entity_id(previous) if previous else None
        entity_id = value.get("entity_id", resolved_id)
        if entity_id is not None and not isinstance(entity_id, str):
            raise ValueError("Choose a light entity ID")
        if previous and not reassign:
            if entity_id not in {None, resolved_id, previous["entity_id"]}:
                raise ValueError("Confirm reassignment to the replacement light")
            # Preserve the registry binding when an id is orphaned or has been reused.
            return {**previous, **value, "entity_id": resolved_id or previous["entity_id"]}
        if not isinstance(entity_id, str) or not entity_id.startswith("light."):
            raise ValueError("Choose an existing light entity")
        entry = self.entities.async_get(entity_id)
        if (entry and entry.disabled) or (not entry and not self.hass.states.get(entity_id)):
            raise ValueError("The selected light is missing or disabled")
        for other in fixtures.values():
            if other["id"] != value.get("id") and self.entity_id(other) == entity_id:
                raise ValueError("This light is already patched")
        row = {**previous, **value, "registry_id": entry.id if entry else None, "entity_id": entity_id}
        if "name" not in row:
            row["name"] = self.describe(entity_id)["name"]
        if "number" not in row:
            used = {r["number"] for r in fixtures.values()}
            row["number"] = next(i for i in range(1, len(used) + 2) if i not in used)
        return row
