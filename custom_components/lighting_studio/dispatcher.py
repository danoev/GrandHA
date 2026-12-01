"""One bounded, fair queue for all GrandHA physical device commands."""

from __future__ import annotations

import asyncio
from collections import Counter, deque
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from typing import Any


@dataclass
class Command:
    owner: str
    fixture: str
    values: dict[str, Any]
    expires: float
    min_interval: float = 0
    cleanup: bool = False
    rate_keys: tuple[str, ...] = ()
    weight: int = 1
    scheduled_for: float | None = None
    transition_started: float | None = None
    manual_position: int | None = None


class Dispatcher:
    """Rate-limit actual call starts globally and per fixture, including restoration."""

    capacity = 128
    concurrency = 2
    service_timeout = 8

    def __init__(
        self, deliver: Callable[[Command], Awaitable[bool]], failed: Callable[[Command, Exception], None]
    ) -> None:
        self.deliver = deliver
        self.failed = failed
        self.global_rate = 5.0
        self.fixture_rate = 1.0
        self.counters: Counter[str] = Counter()
        self.delays: deque[float] = deque(maxlen=128)
        self._prune_at = 0.0
        self.pending: dict[str, Command] = {}
        self.inflight: dict[str, tuple[Command, asyncio.Task]] = {}
        self.last_global = -float("inf")
        self.last_fixture: dict[str, float] = {}
        self.last_owner: dict[str, float] = {}
        self.last_values: dict[tuple[str, str], dict] = {}
        self._change = asyncio.Event()
        self._pump: asyncio.Task | None = None
        self._closed = False

    def wake(self) -> None:
        event, self._change = self._change, asyncio.Event()
        event.set()

    def submit(self, cmd: Command) -> None:
        if self._closed:
            return
        if cmd.fixture in self.pending:
            self.counters["coalesced"] += 1
        elif len(self.pending) >= self.capacity:
            self.counters["dropped"] += 1
            return
        self.pending[cmd.fixture] = cmd
        if self._pump is None or self._pump.done():
            self._pump = asyncio.create_task(self._run(), name="GrandHA dispatcher")
        self.wake()

    def cancel(self, owner: str, fixture: str | None = None) -> None:
        for fid, cmd in list(self.pending.items()):
            if cmd.owner == owner and (fixture is None or fid == fixture):
                del self.pending[fid]
                self.counters["cancelled"] += 1
        self.wake()

    async def drain(self, owner: str) -> None:
        while any(c.owner == owner for c in self.pending.values()) or any(
            c.owner == owner for c, _task in self.inflight.values()
        ):
            await self._change.wait()

    def forget(self, owner: str) -> None:
        self.last_owner.pop(owner, None)
        self.last_values = {k: v for k, v in self.last_values.items() if k[0] != owner}

    async def _deliver(self, cmd: Command) -> None:
        try:
            now = asyncio.get_running_loop().time()
            if now >= cmd.expires:
                self.counters["stale"] += 1
                return
            performed = await asyncio.wait_for(self.deliver(cmd), self.service_timeout)
            if performed:
                self.last_values[cmd.owner, cmd.fixture] = cmd.values
                self.counters["sent"] += 1
                self.counters["fixture_targets"] += cmd.weight
                if cmd.scheduled_for is not None:
                    self.delays.append(max(0, now - cmd.scheduled_for))
        except Exception as exc:  # noqa: BLE001 - isolate adapter-specific transport errors
            self.counters["errors"] += 1
            self.failed(cmd, exc)
        finally:
            self.inflight.pop(cmd.fixture, None)
            self.wake()

    async def _run(self) -> None:
        loop = asyncio.get_running_loop()
        while self.pending and not self._closed:
            now = loop.time()
            if now >= self._prune_at:
                # Retain all active per-fixture cooldowns, even while the pump stays busy.
                self.last_fixture = {fid: t for fid, t in self.last_fixture.items() if t > now - 60}
                self._prune_at = now + 60
            ready: list[Command] = []
            next_wake = float("inf")
            for fid, cmd in list(self.pending.items()):
                if now >= cmd.expires:
                    del self.pending[fid]
                    self.counters["stale"] += 1
                    self.wake()
                    continue
                next_wake = min(next_wake, cmd.expires)
                if fid in self.inflight or len(self.inflight) >= self.concurrency:
                    continue
                if not cmd.cleanup and self.last_values.get((cmd.owner, fid)) == cmd.values:
                    del self.pending[fid]
                    self.counters["duplicates"] += 1
                    self.wake()
                    continue
                previous = max(self.last_fixture.get(k, -float("inf")) for k in cmd.rate_keys or (fid,))
                due = max(
                    self.last_global + 1 / self.global_rate,
                    previous + max(1 / self.fixture_rate, cmd.min_interval),
                )
                if due <= now:
                    ready.append(cmd)
                else:
                    next_wake = min(due, next_wake)
            if ready:
                # Serve the least recently dispatched owner, then its least recently served target.
                cmd = min(
                    ready,
                    key=lambda c: (
                        self.last_owner.get(c.owner, -float("inf")),
                        self.last_fixture.get(c.fixture, -float("inf")),
                    ),
                )
                del self.pending[cmd.fixture]
                self.last_owner[cmd.owner] = now
                self.last_global = now + (cmd.weight - 1) / self.global_rate
                for alias in cmd.rate_keys or (cmd.fixture,):
                    self.last_fixture[alias] = now
                task = asyncio.create_task(self._deliver(cmd), name="GrandHA fixture command")
                self.inflight[cmd.fixture] = cmd, task
                continue
            if self.pending:
                delay = None if next_wake == float("inf") else max(0, next_wake - loop.time())
                try:
                    await asyncio.wait_for(self._change.wait(), delay)
                except TimeoutError:
                    pass

    async def close(self) -> None:
        self._closed = True
        self.pending.clear()
        self.wake()
        tasks = [t for _, t in self.inflight.values()]
        for task in tasks:
            task.cancel()
        if self._pump is not None:
            tasks.append(self._pump)
        await asyncio.gather(*tasks, return_exceptions=True)
        self.inflight.clear()
        self.wake()
