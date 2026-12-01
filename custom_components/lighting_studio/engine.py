"""Backend-owned effect playback with absolute deadlines and atomic fixture ownership."""

from __future__ import annotations

import asyncio
import logging
import math
from collections import deque
from collections.abc import Awaitable, Callable
from copy import deepcopy
from dataclasses import dataclass, field
from typing import Any

from .compiler import COLOURS, DIM_MODES, Plan, Row, number, ownership_keys
from .dispatcher import Command, Dispatcher

_LOGGER = logging.getLogger(__name__)


@dataclass
class Playback:
    key: str
    plan: Plan
    preview: bool
    started: float
    limit: float | None
    snapshots: dict[str, Row]
    stopping: asyncio.Event = field(default_factory=asyncio.Event)
    wake: asyncio.Event = field(default_factory=asyncio.Event)
    manual_position: int = 0
    cue_started: float = 0.0
    force_restore: bool = False
    excluded: set[str] = field(default_factory=set)
    touched: set[str] = field(default_factory=set)
    protected: set[str] = field(default_factory=set)
    applied: dict[str, Row] = field(default_factory=dict)
    task: asyncio.Task | None = None
    state: str = "running"
    outcome: str = "completed"
    reason: str = ""
    skipped: int = 0
    cleanup_pending: set[str] = field(default_factory=set)


def light_command(values: Row, state: Row, fixture: Row) -> tuple[str, Row] | None:
    """Translate sparse programme values immediately before the actual service call."""
    transition = {"transition": values["transition"]} if "transition" in values else {}
    power = values.get("power", "preserve")
    if power == "off" or values.get("brightness_pct") == 0:
        return "turn_off", transition
    if power == "preserve" and set(values) <= {"power", "transition"}:
        return None
    if state.get("state") == "off" and power == "preserve":
        return None
    data = {k: v for k, v in values.items() if k not in ("brightness_pct", "power")}
    if "brightness_pct" in values:
        data["brightness"] = max(1, math.floor(values["brightness_pct"] * 255 / 100 + 0.5))
    cap = (fixture.get("overrides") or {}).get("max_brightness_pct")
    if cap is not None and set(fixture.get("supported_color_modes") or []) & DIM_MODES:
        ceiling = max(1, math.floor(cap * 255 / 100 + 0.5))
        prior = (state.get("attributes") or {}).get("brightness")
        if data.get("brightness", prior if type(prior) is int else 255) > ceiling:
            data["brightness"] = ceiling
    return "turn_on", data


def restore_command(snapshot: Row, current: Row, fixture: Row) -> tuple[str, Row]:
    """Restore just the previously active representation, filtered by current capability."""
    if snapshot["state"] == "off":
        return "turn_off", {}
    old = snapshot.get("attributes") or {}
    live = current.get("attributes") or {}
    modes = set(live.get("supported_color_modes", fixture.get("supported_color_modes")) or [])
    data: dict[str, Any] = {}
    brightness = old.get("brightness")
    if type(brightness) is int and 0 < brightness <= 255 and modes.intersection(DIM_MODES):
        cap = (fixture.get("overrides") or {}).get("max_brightness_pct", 100)
        data["brightness"] = min(brightness, max(1, round(cap * 255 / 100)))
    mode = old.get("color_mode")
    if mode in modes:
        if mode == "white" and "brightness" in data:
            data["white"] = data.pop("brightness")
        elif mode == "color_temp":
            kelvin = old.get("color_temp_kelvin")
            low = live.get("min_color_temp_kelvin") or fixture.get("min_color_temp_kelvin") or 500
            high = live.get("max_color_temp_kelvin") or fixture.get("max_color_temp_kelvin") or 40000
            if type(kelvin) is int and low <= kelvin <= high:
                data["color_temp_kelvin"] = kelvin
        elif mode in ("rgb", "rgbw", "rgbww", "hs", "xy"):
            key = f"{mode}_color"
            channels = old.get(key)
            limits: tuple[int, ...] = (360, 100) if mode == "hs" else (1, 1)
            if key in COLOURS:
                limits = (255,) * COLOURS[key]
            if (
                isinstance(channels, (list, tuple))
                and len(channels) == len(limits)
                and all(type(c) in (float, int) and 0 <= c <= limit for c, limit in zip(channels, limits))
                and (key not in COLOURS or all(type(c) is int for c in channels))
            ):
                data[key] = list(channels)
    effect = old.get("effect")
    if isinstance(effect, str) and effect in (live.get("effect_list") or []):
        data["effect"] = effect
    return "turn_on", data


class Engine:
    """The simulation, live preview, switch and automation adapters share these plans."""

    def __init__(
        self,
        read_state: Callable[[str], Row | None],
        send: Callable[[str, str, Row], Awaitable[None]],
        changed: Callable[[], None] | None = None,
        settings: Row | None = None,
    ) -> None:
        self.read_state = read_state
        self.send = send
        self.changed = changed or (lambda: None)
        self.dispatcher = Dispatcher(self._deliver, self._failed)
        self._runs: dict[str, Playback] = {}
        self._owners: dict[str, str] = {}
        self._lock = asyncio.Lock()
        self._closed = False
        self._stop_epoch = 0
        self._stopping_all = 0
        self._history: deque[Row] = deque(maxlen=30)
        self.update_settings(settings or {})

    def update_settings(self, settings: Row) -> None:
        global_rate = number(settings.get("global_rate", 5), "Global command rate", 1, 20)
        fixture_rate = number(settings.get("fixture_rate", 1), "Fixture command rate", 0.1, 4)
        timeout = number(settings.get("preview_timeout", 60), "Preview timeout", 1, 120)
        self.dispatcher.global_rate, self.dispatcher.fixture_rate = global_rate, fixture_rate
        self.preview_timeout = timeout
        self.dispatcher.wake()

    def status(self) -> dict[str, Row]:
        now = asyncio.get_running_loop().time()
        results = {}
        for key, run in self._runs.items():
            elapsed = max(0, now - run.started)
            if run.plan.progression == "manual":
                cycle, frame = divmod(run.manual_position, len(run.plan.frames))
            else:
                cycle, frame = run.plan.locate(elapsed)
            results[key] = {
                "name": run.plan.name,
                "state": run.state,
                "progression": run.plan.progression,
                "step": run.plan.frames[frame].step,
                "repeat": cycle + 1,
                "elapsed": elapsed,
                "remaining": max(0, run.limit - elapsed) if run.limit is not None else None,
                "fixture_ids": list(run.plan.fixture_ids),
                "preview": run.preview,
                "warnings": list(run.plan.warnings),
                "unavailable_count": len(run.excluded - run.protected),
                "skipped_steps": run.skipped,
                "reason": run.reason,
            }
            if run.plan.type == "sequence":
                current_cue = run.plan.frames[frame]
                results[key].update(cue_number=current_cue.cue_number, cue_name=current_cue.cue_name)
        return results

    def diagnostics(self) -> Row:
        warnings = []
        runs = self._runs.values()
        if any(r.excluded - r.protected for r in runs):
            warnings.append("Some active fixtures are unavailable or had a failed command")
        if any(r.plan.warnings for r in runs):
            warnings.append("Active plans have timing or compatibility notes. See Playbacks")
        if any(r.skipped for r in runs):
            warnings.append("The scheduler skipped expired steps on an active playback")
        delays = self.dispatcher.delays
        return {
            "health": "degraded" if warnings else "active" if self._runs else "ready",
            "warnings": warnings,
            "average_dispatch_delay_seconds": round(sum(delays) / len(delays), 3) if delays else 0,
            "active": len(self._runs),
            "owned": len({fid for run in self._runs.values() for fid in run.plan.fixture_ids}),
            "pending": len(self.dispatcher.pending),
            "inflight": len(self.dispatcher.inflight),
            "commands": dict(self.dispatcher.counters),
            "recent": list(self._history),
            "global_rate": self.dispatcher.global_rate,
            "fixture_rate": self.dispatcher.fixture_rate,
        }

    def _snapshots(self, plan: Plan) -> tuple[dict[str, Row], set[str]]:
        """Validate fixture availability and capture reported attributes for a potential restoration."""
        snapshots, excluded = {}, set()
        for fixture in plan.fixtures:
            fid = fixture["id"]
            state = self.read_state(fid)
            if state and self._binding_changed(fixture, state):
                raise ValueError("Fixture binding or light group membership changed. Recompile the effect")
            if not state or state.get("state") not in ("on", "off"):
                if plan.unavailable == "stop":
                    raise ValueError("A required fixture is unavailable")
                excluded.add(fid)
            else:
                attrs = state.get("attributes") or {}
                keys = {
                    "brightness",
                    "color_mode",
                    "color_temp_kelvin",
                    "hs_color",
                    "xy_color",
                    "effect",
                    *COLOURS,
                }
                snapshots[fid] = {
                    "state": state["state"],
                    "attributes": {k: deepcopy(attrs[k]) for k in keys if k in attrs},
                }
        if not snapshots:
            raise ValueError("All selected fixtures are unavailable")
        return snapshots, excluded

    @staticmethod
    def _binding_changed(fixture: Row, current: Row) -> bool:
        if "entity_id" in current and current["entity_id"] != fixture.get("entity_id"):
            return True
        return "members" in current and set(current["members"]) != set(fixture.get("members") or ())

    async def _retire_changed_groups(self) -> None:
        """Drain any incumbent transport whose aggregate footprint has changed."""
        changed = []
        for run in self._runs.values():
            for fixture in run.plan.fixtures:
                fid = fixture["id"]
                current = self.read_state(fid)
                if current and self._binding_changed(fixture, current):
                    run.excluded.add(fid)
                    self.dispatcher.cancel(run.key, fid)
                    self._signal(run, "Fixture binding or light group membership changed", "failed")
                    changed.append(run)
                    break
        if changed:
            await self._stop_runs(changed, "Fixture binding or light group membership changed")

    async def start(
        self, key: str, plan: Plan, preview: bool = False, replace: bool = False, restart: bool = False
    ) -> None:
        epoch = self._stop_epoch
        async with self._lock:
            if self._stopping_all or epoch != self._stop_epoch:
                raise ValueError("Stop All interrupted the start request")
            if self._closed:
                raise ValueError("Playback engine is unloading")
            await self._retire_changed_groups()
            if self._closed or self._stopping_all or epoch != self._stop_epoch:
                raise ValueError("Start interrupted while checking current group membership")
            if key in self._runs and not restart:
                if self._runs[key].state == "running":
                    return
                raise ValueError("Playback is stopping")
            busy: dict[str, set[str]] = {}
            for f in plan.fixtures:
                for alias in ownership_keys(f):
                    if alias in self._owners:
                        busy.setdefault(self._owners[alias], set()).add(str(f.get("name") or f["id"]))
            conflicts = set(busy) - {key}
            if conflicts and not replace:
                detail = ", ".join(
                    f"{self._runs[k].plan.name} ({', '.join(sorted(busy[k]))})" for k in sorted(conflicts)
                )
                _LOGGER.debug("Rejected playback due to overlapping fixture ownership")
                raise ValueError(f"Fixtures already owned by {detail}")
            replaced = set(busy)
            if restart and key in self._runs:
                replaced.add(key)
            if len(self._runs) - len(replaced) >= 16:
                raise ValueError("At most 16 playbacks may run at once")
            active_count = sum(len(r.plan.fixtures) for k, r in self._runs.items() if k not in replaced)
            if active_count + len(plan.fixtures) > self.dispatcher.capacity:
                raise ValueError("No more than 128 fixture targets may be active")
            snapshots, excluded = self._snapshots(plan)
            if replaced:
                old_runs = [self._runs[k] for k in replaced]
                await self._stop_runs(old_runs, "Replaced")
                if any(r.protected for r in old_runs):
                    raise ValueError("External control interrupted the replacement")
                if self._closed or self._stopping_all or epoch != self._stop_epoch:
                    raise ValueError("Start interrupted while transferring ownership")
                snapshots, excluded = self._snapshots(plan)
            limit = plan.duration
            if preview:
                limit = min(self.preview_timeout, limit) if limit is not None else self.preview_timeout
            run = Playback(
                key, plan, preview, asyncio.get_running_loop().time(), limit, snapshots, excluded=excluded
            )
            run.cue_started = run.started
            self._runs[key] = run
            for f in plan.fixtures:
                for alias in ownership_keys(f):
                    self._owners[alias] = key
            run.task = asyncio.create_task(self._run(run), name="GrandHA playback")
            _LOGGER.debug(
                "Started %s on %d fixture targets with %d plan notes",
                plan.type,
                len(plan.fixtures),
                len(plan.warnings),
            )
            self.changed()

    def _signal(self, run: Playback, reason: str, outcome: str = "stopped") -> None:
        if not run.stopping.is_set():
            run.state, run.reason, run.outcome = "stopping", reason, outcome
            run.stopping.set()
            run.wake.set()
            self.dispatcher.cancel(run.key)

    async def _stop_runs(self, runs: list[Playback], reason: str) -> None:
        for run in runs:
            self._signal(run, reason)
        await asyncio.gather(*(asyncio.shield(r.task) for r in runs if r.task is not None))

    async def advance(self, key: str) -> None:
        """Go advances a running manual sequence, retaining its original snapshot and ownership."""
        async with self._lock:
            run = self._runs.get(key)
            if not run or run.plan.progression != "manual" or run.stopping.is_set() or self._closed:
                raise ValueError("Go requires a running manual sequence")
            position = run.manual_position + 1
            if run.plan.repeat is not None and position >= run.plan.repeat * len(run.plan.frames):
                self._signal(run, "Final cue released", "completed")
                await self._stop_runs([run], "Final cue released")
                return
            self.dispatcher.cancel(run.key)
            run.manual_position = position
            run.cue_started = asyncio.get_running_loop().time()
            run.wake.set()
            self.changed()

    async def stop(self, key: str) -> None:
        async with self._lock:
            if key in self._runs:
                await self._stop_runs([self._runs[key]], "Stopped")

    async def stop_all(self, restore: bool = False) -> None:
        self._stop_epoch += 1
        self._stopping_all += 1
        try:
            runs = list(self._runs.values())
            if restore:
                for run in runs:
                    run.force_restore = True
            await self._stop_runs(runs, "Restore normal lighting" if restore else "Stop All")
        finally:
            self._stopping_all -= 1

    async def close(self) -> None:
        # Quiesce immediately on unload, including in-progress restoration.
        self._closed = True
        runs = list(self._runs.values())
        for run in runs:
            self._signal(run, "Integration unloaded")
        await self.dispatcher.close()
        await self._stop_runs(runs, "Integration unloaded")

    def _disable(self, run: Playback, fid: str, reason: str) -> None:
        if fid not in run.excluded:
            _LOGGER.debug("Released a playback target: %s", reason)
        run.excluded.add(fid)
        run.reason = reason
        self.dispatcher.cancel(run.key, fid)
        if run.plan.unavailable == "stop" or len(run.excluded) == len(run.plan.fixtures):
            self._signal(run, reason, "failed")

    async def unavailable(self, fixture_id: str) -> None:
        key = self._owners.get(fixture_id)
        if key is not None:
            run = self._runs[key]
            for f in run.plan.fixtures:
                if fixture_id in ownership_keys(f):
                    self._disable(run, f["id"], "Fixture unavailable")
            self.changed()

    async def external_override(self, fixture_id: str) -> None:
        """Yield the whole playback and protect manually changed fixtures from restoration."""
        key = self._owners.get(fixture_id)
        if key is not None:
            run = self._runs[key]
            for f in run.plan.fixtures:
                if fixture_id in ownership_keys(f):
                    run.excluded.add(f["id"])
                    run.protected.add(f["id"])
                    run.cleanup_pending.discard(f["id"])
                    self.dispatcher.cancel(key, f["id"])
            await self._stop_runs([run], "External control")

    async def _deliver(self, cmd: Command) -> bool:
        run = self._runs.get(cmd.owner)
        if (
            self._closed
            or run is None
            or self._owners.get(cmd.fixture) != cmd.owner
            or cmd.fixture in run.excluded
            or (run.stopping.is_set() and not cmd.cleanup)
        ):
            return False
        if cmd.manual_position is not None and cmd.manual_position != run.manual_position:
            self.dispatcher.counters["stale"] += 1
            return False
        current = self.read_state(cmd.fixture)
        if not current or current.get("state") not in ("on", "off"):
            self._disable(run, cmd.fixture, "Fixture unavailable during dispatch")
            return False
        fixture = next(f for f in run.plan.fixtures if f["id"] == cmd.fixture)
        if self._binding_changed(fixture, current):
            run.excluded.add(cmd.fixture)
            self._signal(run, "Fixture binding or light group membership changed", "failed")
            return False
        live_modes = (current.get("attributes") or {}).get("supported_color_modes")
        if (
            not cmd.cleanup
            and live_modes is not None
            and set(live_modes) != set(fixture.get("supported_color_modes") or [])
        ):
            self._disable(run, cmd.fixture, "Advertised capabilities changed during playback")
            return False
        command: tuple[str, Row] | None
        if cmd.cleanup and cmd.values["power"] == "restore":
            command = restore_command(run.snapshots[cmd.fixture], current, fixture)
        else:
            values = cmd.values
            if cmd.transition_started is not None and "transition" in values:
                elapsed = max(0, asyncio.get_running_loop().time() - cmd.transition_started)
                values = {**values, "transition": round(max(0, values["transition"] - elapsed), 3)}
            command = light_command(values, current, fixture)
        if command is None:
            return False
        service, data = command
        # Keep complete cue intentions in the queue, but transmit only changed attributes.
        # A superseded or stale cue can thus supply colour to a later intensity-only cue.
        sequence = run.plan.type == "sequence" and not cmd.cleanup
        if sequence and service == "turn_on" and current["state"] == "on":
            last_sent = run.applied.get(cmd.fixture, {})
            data = {k: v for k, v in data.items() if k == "transition" or last_sent.get(k) != v}
            if set(data) <= {"transition"} and last_sent:
                return False
        run.touched.add(cmd.fixture)
        await self.send(cmd.fixture, service, data)
        if sequence:
            if service == "turn_off":
                run.applied.pop(cmd.fixture, None)
            else:
                applied = run.applied.setdefault(cmd.fixture, {})
                if set(data).intersection({*COLOURS, "color_temp_kelvin"}):
                    for key in (*COLOURS, "color_temp_kelvin"):
                        applied.pop(key, None)
                applied.update(data)
        if cmd.cleanup:
            run.cleanup_pending.discard(cmd.fixture)
        return True

    def _failed(self, cmd: Command, error: Exception) -> None:
        run = self._runs.get(cmd.owner)
        if run is None:
            return
        self._disable(run, cmd.fixture, f"Light command failed ({type(error).__name__})")

    async def _run(self, run: Playback) -> None:
        try:
            await self._schedule(run)
        except Exception as error:  # noqa: BLE001 - isolate playback adapter failures
            self._signal(run, f"Playback failed ({type(error).__name__})", "failed")
        finally:
            try:
                await self._finish(run)
            finally:
                self.dispatcher.forget(run.key)
                self._runs.pop(run.key, None)
                self._owners = {f: k for f, k in self._owners.items() if k != run.key}
                self._history.appendleft(
                    {
                        "outcome": run.outcome,
                        "reason": run.reason,
                        "unavailable_count": len(run.excluded - run.protected),
                        "restore_failures": len(run.cleanup_pending),
                        "skipped_steps": run.skipped,
                    }
                )
                _LOGGER.debug(
                    "Playback %s with %d skipped steps and %d unrecovered fixtures",
                    run.outcome,
                    run.skipped,
                    len(run.cleanup_pending),
                )
                self.changed()

    async def _schedule(self, run: Playback) -> None:
        loop, plan = asyncio.get_running_loop(), run.plan
        manual = plan.progression == "manual"
        last = [plan.locate(offset)[1] - 1 if offset else -1 for offset in plan.phase_offsets]
        end = run.started + run.limit if run.limit is not None else float("inf")
        while not run.stopping.is_set():
            now = loop.time()
            if now >= end:
                return
            wake = end
            for i, fixture in enumerate(plan.fixtures):
                if fixture["id"] in run.excluded:
                    continue
                anchor = run.cue_started if manual else run.started
                start = anchor + i * plan.stagger - plan.phase_offsets[i]
                if now < start:
                    wake = min(wake, start)
                    continue
                if manual:
                    cycle, index = divmod(run.manual_position, len(plan.frames))
                    boundary, due = end, start
                else:
                    cycle, index = plan.locate(now - start)
                    frame = plan.frames[index]
                    due = start + cycle * plan.cycle_duration + frame.at
                    boundary = end if plan.type == "static" else min(end, due + frame.duration)
                wake = min(wake, boundary)
                position = cycle * len(plan.frames) + index
                if position != last[i]:
                    run.skipped += max(0, position - last[i] - 1)
                    last[i] = position
                    values = plan.values_at(cycle, index, i)
                    if values:
                        self._submit(run, fixture, values, boundary, scheduled_for=due)
            delay = None if wake == float("inf") else max(0, wake - loop.time())
            run.wake.clear()
            try:
                await asyncio.wait_for(run.wake.wait(), delay)
            except TimeoutError:
                pass

    def _submit(
        self,
        run: Playback,
        fixture: Row,
        values: Row,
        expires: float,
        cleanup: bool = False,
        scheduled_for: float | None = None,
    ) -> None:
        interval = (fixture.get("overrides") or {}).get("min_interval", 0)
        rate_keys = tuple(ownership_keys(fixture))
        weight = max(1, len(fixture.get("members") or ()))
        self.dispatcher.submit(
            Command(
                owner=run.key,
                fixture=fixture["id"],
                values=values,
                expires=expires,
                min_interval=interval,
                cleanup=cleanup,
                rate_keys=rate_keys,
                weight=weight,
                scheduled_for=max(run.started, scheduled_for) if scheduled_for is not None else None,
                transition_started=scheduled_for if run.plan.phase != "none" else None,
                manual_position=run.manual_position
                if run.plan.progression == "manual" and not cleanup
                else None,
            )
        )

    async def _finish(self, run: Playback) -> None:
        run.state = "stopping"
        run.stopping.set()
        self.dispatcher.cancel(run.key)
        # Finish an already dispatched operation before restoring or transferring ownership.
        await self.dispatcher.drain(run.key)
        stop = "restore" if run.preview or run.force_restore else run.plan.stop
        if self._closed or stop == "hold":
            return
        run.state = "restoring"
        self.changed()
        await self._cleanup(run, stop)
        if stop == "off" and run.force_restore and not self._closed:
            # A restore request arrived while an earlier turn-off was draining.
            await self._cleanup(run, "restore")

    async def _cleanup(self, run: Playback, stop: str) -> None:
        # Recovery is best effort. The deadline also bounds Stop All on a large patch.
        deadline = asyncio.get_running_loop().time() + 15
        for fixture in run.plan.fixtures:
            fid = fixture["id"]
            if fid in run.touched and fid not in run.protected:
                run.cleanup_pending.add(fid)
                if fid not in run.excluded:
                    self._submit(run, fixture, {"power": stop}, deadline, cleanup=True)
        await self.dispatcher.drain(run.key)
