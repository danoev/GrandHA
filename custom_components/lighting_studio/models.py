"""Validation for version-one programming records, independent of Home Assistant."""

from __future__ import annotations

import math
import re
from typing import Any
from uuid import UUID

from .compiler import VALUE_KEYS as ATTRIBUTES
from .compiler import validate_values

Row = dict[str, Any]
COLLECTION_LIMITS = {
    "fixtures": 256,
    "groups": 256,
    "presets": 512,
    "effects": 256,
    "layouts": 64,
    "executors": 512,
}
DEFAULT_SETTINGS = {"global_rate": 5, "fixture_rate": 1, "preview_timeout": 60}
META = {"id", "name", "description", "notes", "created_at", "updated_at", "schema_version", "number"}
EFFECT_ENUMS = {
    "progression": ("timed", "manual"),
    "phase": ("none", "even", "alternate"),
    "type": ("static", "colour_chase", "intensity_chase", "pulse", "sequence"),
    "mode": ("step", "fade"),
    "distribution": ("sync", "repeat", "spread"),
    "direction": ("forward", "reverse", "pingpong"),
    "stop": ("hold", "restore", "off"),
    "compatibility": ("strict", "compatible", "adapt"),
    "unavailable": ("skip", "stop"),
    "power": ("on", "preserve"),
}


class RepositoryError(ValueError):
    """A record cannot be safely saved or loaded."""


class RevisionConflict(RepositoryError):
    """The caller was editing a different revision."""


def allowed(row: Any, fields: set[str]) -> None:
    if not isinstance(row, dict):
        raise RepositoryError("Expected an object.")
    if extra := row.keys() - fields:
        raise RepositoryError(f"Unknown field: {next(iter(extra))!s:.64}")


def string(value: Any, field: str, limit: int, *, required: bool = False) -> None:
    if not isinstance(value, str) or len(value) > limit or (required and not value.strip()):
        raise RepositoryError(f"{field} must be text of at most {limit} characters.")


def number(value: Any, field: str, low: float, high: float, integer: bool = False) -> None:
    if (
        type(value) not in (float, int)
        or not low <= value <= high
        or not math.isfinite(value)
        or (integer and type(value) is not int)
    ):
        raise RepositoryError(
            f"{field} must be {'an integer' if integer else 'a number'} between {low:g} and {high:g}."
        )


def identifier(value: Any) -> str:
    try:
        if not isinstance(value, str) or str(UUID(value)) != value:
            raise ValueError
    except ValueError as exc:
        raise RepositoryError("Expected a canonical UUID.") from exc
    return value


def ids(value: Any) -> None:
    if not isinstance(value, list) or not 1 <= len(value) <= 64:
        raise RepositoryError("Choose between 1 and 64 fixtures.")
    if len({identifier(v) for v in value}) != len(value):
        raise RepositoryError("A fixture appears more than once.")


def attributes(row: Row) -> None:
    try:
        validate_values({key: value for key, value in row.items() if key in ATTRIBUTES})
    except ValueError as exc:
        raise RepositoryError(str(exc)) from exc


def settings(values: Any) -> None:
    allowed(values, set(DEFAULT_SETTINGS))
    for key, bounds in {
        "global_rate": (1, 20),
        "fixture_rate": (0.1, 4),
        "preview_timeout": (1, 120),
    }.items():
        if key in values:
            number(values[key], key, *bounds)


def validate_record(kind: str, row: Row) -> None:
    if not isinstance(row, dict):
        raise RepositoryError("Expected a programming record.")
    version = row.get("schema_version", 1)
    if type(version) is not int or version != 1:
        raise RepositoryError("Unsupported record schema version.")
    identifier(row.get("id"))
    string(row.get("name"), "Name", 120, required=True)
    for key in ("notes", "description"):
        if key in row:
            string(row[key], key, 2048)
    for key in ("created_at", "updated_at"):
        if key in row:
            string(row[key], key, 64)
    if "number" in row:
        number(row["number"], "Pool number", 1, 99999, integer=True)
    if kind == "fixtures":
        allowed(row, META | {"entity_id", "registry_id", "number", "overrides"})
        entity_id = row.get("entity_id")
        if (
            not isinstance(entity_id, str)
            or len(entity_id) > 255
            or not re.fullmatch(r"light\.[a-z0-9_]+", entity_id)
        ):
            raise RepositoryError("Choose a light entity.")
        number(row.get("number"), "Fixture number", 1, 99999, integer=True)
        if row.get("registry_id") is not None:
            string(row["registry_id"], "Registry ID", 64, required=True)
        overrides = row.get("overrides", {})
        allowed(overrides, {"disable_transition", "max_brightness_pct", "min_interval"})
        if "disable_transition" in overrides and type(overrides["disable_transition"]) is not bool:
            raise RepositoryError("Disable transition must be a boolean.")
        for key, bounds in {"max_brightness_pct": (1, 100), "min_interval": (0, 60)}.items():
            if key in overrides:
                number(overrides[key], key, *bounds)
    elif kind == "groups":
        allowed(row, META | {"fixture_ids"})
        ids(row.get("fixture_ids"))
    elif kind == "presets":
        allowed(row, META | {"values"})
        values = row.get("values")
        allowed(values, ATTRIBUTES)
        if not values:
            raise RepositoryError("Programme at least one preset attribute.")
        attributes(values)
    elif kind == "layouts":
        allowed(row, META | {"positions"})
        positions = row.get("positions")
        if not isinstance(positions, dict) or len(positions) > 256:
            raise RepositoryError("A layout can hold up to 256 fixture positions.")
        occupied = set()
        for fid, cell in positions.items():
            identifier(fid)
            if not isinstance(cell, list) or len(cell) != 2:
                raise RepositoryError("Specify each grid cell as [column, row].")
            for index in cell:
                number(index, "Grid coordinate", 0, 31, integer=True)
            if tuple(cell) in occupied:
                raise RepositoryError("Two fixtures cannot occupy one grid cell.")
            occupied.add(tuple(cell))
    elif kind == "executors":
        allowed(row, META | {"page", "effect_id"})
        string(row.get("page"), "Playback page", 80, required=True)
        identifier(row.get("effect_id"))
    elif kind == "effects":
        validate_effect(row)
    else:
        raise RepositoryError("Unknown collection.")


def validate_effect(row: Row) -> None:
    allowed(
        row,
        META
        | set(EFFECT_ENUMS)
        | {
            "fixture_ids",
            "group_id",
            "steps",
            "fade",
            "hold",
            "stagger",
            "repeat",
            "max_duration",
            "reverse_order",
            "step_fallback",
        },
    )
    for key, choices in EFFECT_ENUMS.items():
        if key in row and row[key] not in choices:
            raise RepositoryError(f"Invalid {key}.")
    if "type" not in row:
        raise RepositoryError("Choose an effect type.")
    if bool(row.get("group_id")) == bool(row.get("fixture_ids")):
        raise RepositoryError("Choose one group or an ordered fixture selection.")
    if row.get("group_id"):
        identifier(row["group_id"])
    else:
        ids(row.get("fixture_ids"))
    for key in ("reverse_order", "step_fallback"):
        if key in row and type(row[key]) is not bool:
            raise RepositoryError(f"{key} must be a boolean.")
    for key in ("fade", "hold", "stagger"):
        if key in row:
            number(row[key], key, 0, 60 if key == "stagger" else 86400)
    if row.get("max_duration") is not None:
        number(row["max_duration"], "Maximum duration", 0.05, 604800)
    if row.get("repeat") is not None:
        number(row["repeat"], "Repeat count", 1, 10000, integer=True)
    steps = row.get("steps")
    if not isinstance(steps, list) or not 1 <= len(steps) <= 128:
        raise RepositoryError("An effect requires 1–128 steps.")
    for step in steps:
        allowed(step, ATTRIBUTES | {"name", "preset_id", "fade", "hold", "number", "fixture_values"})
        attributes(step)
        if "number" in step:
            number(step["number"], "Cue number", 0.01, 99999)
        if "preset_id" in step:
            identifier(step["preset_id"])
        overrides = step.get("fixture_values", {})
        if not isinstance(overrides, dict) or len(overrides) > 64:
            raise RepositoryError("A step accepts up to 64 per-fixture attribute maps.")
        if overrides and row["type"] not in ("static", "sequence"):
            raise RepositoryError("Per-fixture attributes apply to static looks and cues.")
        for fid, values in overrides.items():
            identifier(fid)
            allowed(values, ATTRIBUTES)
            if not values:
                raise RepositoryError("Remove fixture overrides that have no programmed attributes.")
            attributes(values)
        if not overrides and not step.keys() & (ATTRIBUTES | {"preset_id"}):
            raise RepositoryError("Programme a value or select a preset for each step.")
        if "name" in step:
            string(step["name"], "Step name", 120)
        for key in ("fade", "hold"):
            if key in step:
                number(step[key], key, 0, 86400)
