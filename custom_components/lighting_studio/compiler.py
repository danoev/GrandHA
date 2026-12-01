"""Deterministic effect validation and planning. This module has no HA dependencies."""

from __future__ import annotations

import math
from bisect import bisect_right
from copy import deepcopy
from dataclasses import dataclass
from typing import Any

Row = dict[str, Any]
COLOURS = {"rgb_color": 3, "rgbw_color": 4, "rgbww_color": 5}
VALUE_KEYS = {*COLOURS, "color_temp_kelvin", "brightness_pct", "power"}
COLOUR_MODES = {"rgb", "rgbw", "rgbww", "hs", "xy"}
DIM_MODES = COLOUR_MODES | {"brightness", "color_temp", "white"}


def number(value: Any, name: str, low: float, high: float) -> float:
    """Validate finite JSON numbers, excluding booleans."""
    if type(value) not in (float, int) or not low <= value <= high or not math.isfinite(value):
        raise ValueError(f"{name} must be a number between {low:g} and {high:g}")
    return value


def choice(value: Any, name: str, options: tuple[str, ...]) -> str:
    if value not in options:
        raise ValueError(f"{name} must be one of {', '.join(options)}")
    return value


def validate_values(values: Row) -> Row:
    """Validate sparse programmer or preset values without applying fixture defaults."""
    if not isinstance(values, dict) or set(values) - VALUE_KEYS:
        raise ValueError("Unknown lighting attribute")
    if sum(key in values for key in (*COLOURS, "color_temp_kelvin")) > 1:
        raise ValueError("Select one colour representation per step")
    for key, length in COLOURS.items():
        if key in values:
            channels = values[key]
            if not isinstance(channels, (tuple, list)) or len(channels) != length:
                raise ValueError(f"{key} requires {length} channels")
            if any(type(c) is not int or not 0 <= c <= 255 for c in channels):
                raise ValueError("Colour channels must be integers from 0 to 255")
    if "brightness_pct" in values:
        number(values["brightness_pct"], "Brightness percentage", 0, 100)
    if "color_temp_kelvin" in values:
        if type(values["color_temp_kelvin"]) is not int:
            raise ValueError("Kelvin must be an integer")
        number(values["color_temp_kelvin"], "Kelvin", 500, 40000)
    if "power" in values:
        choice(values["power"], "Power", ("on", "off", "preserve"))
    return deepcopy(values)


@dataclass(frozen=True)
class Frame:
    at: float
    duration: float
    step: int
    values: tuple[Row, ...]
    cue_number: float | None = None
    cue_name: str = ""


@dataclass(frozen=True)
class Plan:
    name: str
    type: str
    fixtures: tuple[Row, ...]
    frames: tuple[Frame, ...]
    starts: tuple[float, ...]
    cycle_duration: float
    stagger: float
    repeat: int | None
    max_duration: float | None
    stop: str
    unavailable: str
    warnings: tuple[str, ...]
    progression: str
    phase: str
    phase_offsets: tuple[float, ...]

    @property
    def fixture_ids(self) -> tuple[str, ...]:
        return tuple(f["id"] for f in self.fixtures)

    @property
    def duration(self) -> float | None:
        if self.type == "static" or self.progression == "manual" or self.repeat is None:
            return self.max_duration
        total = self.repeat * self.cycle_duration
        return min(total, self.max_duration) if self.max_duration is not None else total

    def locate(self, elapsed: float) -> tuple[int, int]:
        """Return zero-based cycle and frame at an absolute elapsed time."""
        if self.type == "static":
            return 0, 0
        cycle, offset = divmod(max(0, elapsed), self.cycle_duration)
        return int(cycle), max(0, bisect_right(self.starts, offset) - 1)

    def values_at(self, cycle: int, index: int, fixture: int) -> Row:
        """A late sequence cue still resolves omitted values from earlier cues."""
        values = self.frames[index].values[fixture]
        if self.type != "sequence" or cycle == 0:
            return values
        return _cue_look(self.frames[-1].values[fixture], values)

    def preview(self) -> Row:
        frames = []
        for index, frame in enumerate(self.frames):
            row = {
                "at": frame.at,
                "duration": frame.duration,
                "step": frame.step,
                "values": deepcopy(list(frame.values)),
            }
            if self.type == "sequence":
                row.update(cue_number=frame.cue_number, cue_name=frame.cue_name)
            if self.type == "sequence" and self.repeat != 1:
                row["repeat_values"] = [
                    deepcopy(self.values_at(1, index, i)) for i in range(len(self.fixtures))
                ]
            frames.append(row)
        return {
            "name": self.name,
            "type": self.type,
            "fixture_ids": list(self.fixture_ids),
            "frames": frames,
            "cycle_duration": self.cycle_duration,
            "repeat": self.repeat,
            "stagger": self.stagger,
            "progression": self.progression,
            "phase": self.phase,
            "phase_offsets": list(self.phase_offsets),
            "max_duration": self.max_duration,
            "warnings": list(self.warnings),
        }


def _cue_look(previous: Row, current: Row) -> Row:
    """Carry only programmed attributes. Transitions belong to the incoming cue."""
    if not previous and not current:
        return {}
    look = previous.copy()
    look.pop("transition", None)
    colours = {*COLOURS, "color_temp_kelvin"}
    if colours.intersection(current):
        for key in colours:
            look.pop(key, None)
    look.update(current)
    if current.get("power", "preserve") == "preserve":
        look["power"] = previous.get("power", "preserve")
    if current.get("brightness_pct") == 0:
        look["power"] = "off"
        look.pop("brightness_pct")
    return look


def ownership_keys(fixture: Row) -> set[str]:
    """Include stable ID as well as known aggregate members and HA entity ID."""
    return {fixture["id"], fixture.get("entity_id", fixture["id"]), *fixture.get("members", [])}


def _targets(effect: Row, fixtures: dict[str, Row], groups: dict[str, Row]) -> list[Row]:
    ids = effect.get("fixture_ids", [])
    if effect.get("group_id"):
        group = groups.get(effect["group_id"])
        if group is None or ids:
            raise ValueError("Select a known group or an ordered fixture list")
        ids = group["fixture_ids"]
    if not isinstance(ids, (list, tuple)) or not 1 <= len(ids) <= 64:
        raise ValueError("Select between 1 and 64 patched fixtures")
    result = []
    keys: set[str] = set()
    for fid in ids:
        if not isinstance(fid, str) or fid not in fixtures:
            raise ValueError("Selected fixture is missing from the patch")
        row = {**deepcopy(fixtures[fid]), "id": fid}
        physical = ownership_keys(row)
        if keys & physical:
            raise ValueError("Selected fixtures overlap or include an aggregate and a member")
        keys.update(physical)
        result.append(row)
    return result[::-1] if effect.get("reverse_order", False) else result


def _overlay(base: Row, override: Row) -> Row:
    """The later source replaces the colour representation as one attribute."""
    result = dict(base)
    colours = {*COLOURS, "color_temp_kelvin"}
    if colours.intersection(override):
        for key in colours:
            result.pop(key, None)
    result.update(override)
    return result


def _compatible_values(
    values: Row, fixture: Row, policy: str, fade: float, fallback: bool, warnings: set[str]
) -> Row:
    result = deepcopy(values)
    name = fixture.get("name", fixture["id"])
    modes = set(fixture.get("supported_color_modes") or [])
    overrides = fixture.get("overrides") or {}
    for key, required in (
        ("rgb_color", COLOUR_MODES),
        ("rgbw_color", {"rgbw"}),
        ("rgbww_color", {"rgbww"}),
        ("color_temp_kelvin", {"color_temp"}),
        ("brightness_pct", DIM_MODES),
    ):
        if key not in values or modes.intersection(required):
            continue
        if policy == "adapt" and key == "color_temp_kelvin" and modes.intersection(COLOUR_MODES):
            warnings.add(f"{name}: Home Assistant will approximate colour temperature in colour mode")
        else:
            raise ValueError(f"{name} does not advertise support for {key}")
    if "color_temp_kelvin" in result:
        low = fixture.get("min_color_temp_kelvin") or 500
        high = fixture.get("max_color_temp_kelvin") or 40000
        kelvin = result["color_temp_kelvin"]
        if not low <= kelvin <= high:
            if policy != "adapt":
                raise ValueError(f"{name} supports {low}–{high} K")
            result["color_temp_kelvin"] = min(high, max(low, kelvin))
            warnings.add(f"{name}: colour temperature limited to its advertised range")
    if "rgb_color" in result and "rgb" not in modes:
        warnings.add(f"{name}: Home Assistant converts RGB to its advertised colour mode")
    cap = overrides.get("max_brightness_pct")
    if cap is not None and result.get("brightness_pct", 0) > cap:
        result["brightness_pct"] = cap
        warnings.add(f"{name}: brightness limited to {cap}%")
    if fade:
        if fixture.get("transition") and not overrides.get("disable_transition"):
            result["transition"] = fade
        elif fallback:
            warnings.add(f"{name}: native fade unavailable, using a step")
        else:
            raise ValueError(f"{name} cannot fade. Enable step fallback to continue")
    return result


def compile_effect(
    effect: Row,
    fixtures: dict[str, Row],
    groups: dict[str, Row] | None = None,
    presets: dict[str, Row] | None = None,
    settings: Row | None = None,
) -> Plan:
    """Resolve all references and snapshot the complete single-cycle execution plan."""
    if not isinstance(effect, dict) or set(effect) - {
        "id",
        "number",
        "name",
        "description",
        "notes",
        "schema_version",
        "created_at",
        "updated_at",
        "type",
        "group_id",
        "fixture_ids",
        "steps",
        "mode",
        "fade",
        "hold",
        "stagger",
        "distribution",
        "direction",
        "phase",
        "progression",
        "reverse_order",
        "repeat",
        "max_duration",
        "stop",
        "compatibility",
        "step_fallback",
        "power",
        "unavailable",
    }:
        raise ValueError("Unknown effect fields")
    version = effect.get("schema_version", 1)
    if type(version) is not int or version != 1:
        raise ValueError("Unsupported effect schema version")
    groups, presets, settings = groups or {}, presets or {}, settings or {}
    kind = choice(
        effect.get("type"), "Type", ("static", "colour_chase", "intensity_chase", "pulse", "sequence")
    )
    mode = choice(effect.get("mode", "step"), "Mode", ("step", "fade"))
    distribution = choice(effect.get("distribution", "sync"), "Distribution", ("sync", "repeat", "spread"))
    direction = choice(effect.get("direction", "forward"), "Direction", ("forward", "reverse", "pingpong"))
    policy = choice(
        effect.get("compatibility", "strict"), "Compatibility", ("strict", "compatible", "adapt")
    )
    stop = choice(effect.get("stop", "hold"), "Stop behaviour", ("hold", "restore", "off"))
    unavailable = choice(effect.get("unavailable", "skip"), "Unavailable policy", ("skip", "stop"))
    power = choice(effect.get("power", "preserve"), "Default power", ("on", "preserve", "off"))
    stagger = number(effect.get("stagger", 0), "Fixture stagger", 0, 60)
    fade = number(effect.get("fade", 0), "Fade", 0, 86400)
    hold = number(effect.get("hold", 1), "Hold", 0, 86400)
    for key in ("reverse_order", "step_fallback"):
        if key in effect and type(effect[key]) is not bool:
            raise ValueError(f"{key} must be true or false")
    repeat = effect.get("repeat")
    if repeat is not None and (type(repeat) is not int or not 1 <= repeat <= 10000):
        raise ValueError("Repeat must be a whole number from 1 to 10000, or null for continuous")
    maximum = effect.get("max_duration")
    if maximum is not None:
        number(maximum, "Maximum duration", 0.05, 604800)
    if kind == "sequence" and distribution != "sync":
        raise ValueError("Sequence cues advance together. Select synchronised distribution")
    progression = choice(effect.get("progression", "timed"), "Progression", ("timed", "manual"))
    phase = choice(effect.get("phase", "none"), "Phase", ("none", "even", "alternate"))
    if progression == "manual" and kind != "sequence":
        raise ValueError("Manual Go requires a sequence")
    if phase != "none" and (kind in ("static", "sequence") or distribution != "sync" or stagger):
        raise ValueError(
            "Phase offsets require a dynamic effect with synchronised palette and zero stagger"
        )
    candidates = _targets(effect, fixtures, groups)
    target_ids = {f["id"] for f in candidates}
    steps = effect.get("steps")
    if not isinstance(steps, list) or not 1 <= len(steps) <= 128:
        raise ValueError("Programme between 1 and 128 steps")
    count = len(steps)
    if (kind == "static" and count != 1) or (
        kind in ("colour_chase", "intensity_chase", "pulse") and count < 2
    ):
        raise ValueError("Static looks require one step and chases require at least two")
    values, timings, fixture_values = [], [], []
    for step in steps:
        if not isinstance(step, dict) or set(step) - VALUE_KEYS - {
            "name",
            "preset_id",
            "fade",
            "hold",
            "number",
            "fixture_values",
        }:
            raise ValueError("Unknown step field")
        base = {}
        if step.get("preset_id"):
            preset = presets.get(step["preset_id"])
            if preset is None:
                raise ValueError("A referenced preset is missing")
            base.update(validate_values(preset["values"]))
        inline = validate_values({k: v for k, v in step.items() if k in VALUE_KEYS})
        value = _overlay(base, inline)
        per_fixture = step.get("fixture_values", {})
        if not isinstance(per_fixture, dict) or per_fixture.keys() - target_ids:
            raise ValueError("Per-fixture values must belong to the selected patched fixtures")
        if per_fixture and kind not in ("static", "sequence"):
            raise ValueError("Individual fixture values require a static look or sequence cue")
        checked = {fid: validate_values(attrs) for fid, attrs in per_fixture.items()}
        if not all(checked.values()):
            raise ValueError("A fixture override must contain a programmed attribute")
        if not value and not checked:
            raise ValueError("Every step needs a programmed attribute or explicit power state")
        fixture_values.append(checked)
        if kind in ("intensity_chase", "pulse") and (
            "brightness_pct" not in value or set(value) - {"power", "brightness_pct"}
        ):
            raise ValueError("Intensity steps require brightness and preserve colour")
        if kind == "colour_chase" and not any(k in value for k in (*COLOURS, "color_temp_kelvin")):
            raise ValueError("Every colour-chase step requires a colour")
        values.append(value)
        f = number(step.get("fade", fade), "Cue fade", 0, 86400)
        h = number(step.get("hold", hold), "Cue hold", 0, 86400)
        if kind != "sequence" and (("fade" in step and f != fade) or ("hold" in step and h != hold)):
            raise ValueError("Individual cue timing applies only to sequences")
        timings.append((f if mode == "fade" else 0, h))

    warnings: set[str] = set()
    targets, per_target = [], []
    for fixture in candidates:
        try:
            by_step = []
            for common, overrides, timing in zip(values, fixture_values, timings):
                merged = _overlay(common, overrides.get(fixture["id"], {}))
                if merged:
                    merged.setdefault("power", power)
                    merged = _compatible_values(
                        merged, fixture, policy, timing[0], effect.get("step_fallback", False), warnings
                    )
                by_step.append(merged)
            if not any(by_step):
                warnings.add(
                    f"{fixture.get('name', fixture['id'])}: no attributes recorded for this fixture"
                )
                continue
        except ValueError as exc:
            if policy == "strict":
                raise
            warnings.add(f"Excluded {fixture.get('name', fixture['id'])}: {exc}")
            continue
        targets.append(fixture)
        per_target.append(by_step)
    if not targets:
        raise ValueError("No compatible patched fixtures remain")
    order = list(range(count))
    if direction == "reverse":
        order.reverse()
    elif direction == "pingpong":
        order.extend(range(count - 2, 0, -1))
    frames: list[Frame] = []
    at = 0.0
    tail = stagger * (len(targets) - 1)
    for pos in order:
        duration = sum(timings[pos]) + tail
        if progression == "manual":
            # Nominal frame widths support visualisation. Actual cue time is determined by Go.
            duration = max(duration, 0.05)
        if kind != "static" and duration < 0.05:
            raise ValueError("Each scheduled chase or cue step must last at least 0.05 seconds")
        row_values = []
        for index, column in enumerate(per_target):
            offset = 0
            if distribution == "repeat":
                offset = index
            elif distribution == "spread" and len(targets) > 1:
                offset = math.floor(index * (count - 1) / (len(targets) - 1) + 0.5)
            values_here = column[(pos + offset) % count]
            if kind == "sequence":
                previous = frames[-1].values[index] if frames else {}
                values_here = _cue_look(previous, values_here)
            row_values.append(values_here)
        cue_number = steps[pos].get("number", pos + 1) if kind == "sequence" else None
        frames.append(
            Frame(at, duration, pos + 1, tuple(row_values), cue_number, steps[pos].get("name", ""))
        )
        at += duration
    if kind != "static" and progression == "timed":
        shortest = min(f.duration for f in frames)
        targets_per_step = sum(max(1, len(f.get("members") or ())) for f in targets)
        slowest_fixture = max((f.get("overrides") or {}).get("min_interval", 0) for f in targets)
        if (
            targets_per_step / shortest > settings.get("global_rate", 5)
            or 1 / shortest > settings.get("fixture_rate", 1)
            or slowest_fixture > shortest
        ):
            warnings.add(
                "Requested timing exceeds command limits. Increase hold or fade time, or use fewer fixtures"
            )
    offsets = [0.0] * len(targets)
    if phase == "even":
        offsets = [at * i / len(targets) for i in range(len(targets))]
    elif phase == "alternate":
        offsets = [at * (i % 2) / 2 for i in range(len(targets))]
    return Plan(
        str(effect.get("name") or "Untitled"),
        kind,
        tuple(targets),
        tuple(frames),
        tuple(f.at for f in frames),
        at,
        stagger,
        repeat,
        maximum,
        stop,
        unavailable,
        tuple(sorted(warnings)),
        progression,
        phase,
        tuple(offsets),
    )
