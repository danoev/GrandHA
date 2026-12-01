"""Atomic, revision-checked programming storage. No hardware access."""

from __future__ import annotations

import asyncio
from copy import deepcopy
from datetime import UTC, datetime
from typing import Any, Protocol
from uuid import uuid4

from .models import (
    COLLECTION_LIMITS,
    DEFAULT_SETTINGS,
    RepositoryError,
    RevisionConflict,
    Row,
    allowed,
    identifier,
    number,
    settings,
    validate_record,
)


class StoreLike(Protocol):
    async def async_load(self) -> Row | None: ...
    async def async_save(self, data: Row) -> None: ...


def empty_library() -> Row:
    return {
        "schema_version": 2,
        "revision": 0,
        "settings": DEFAULT_SETTINGS.copy(),
        **{kind: {} for kind in COLLECTION_LIMITS},
    }


def references(kind: str, row: Row):
    if kind == "layouts":
        for fixture_id in row["positions"]:
            yield "fixtures", fixture_id
    if kind == "executors":
        yield "effects", row["effect_id"]
    if kind in ("effects", "groups"):
        for fixture_id in row.get("fixture_ids") or []:
            yield "fixtures", fixture_id
    if kind == "effects":
        if row.get("group_id"):
            yield "groups", row["group_id"]
        for step in row["steps"]:
            for fixture_id in step.get("fixture_values", {}):
                yield "fixtures", fixture_id
            if "preset_id" in step:
                yield "presets", step["preset_id"]


def validate_library(data: Row) -> None:
    allowed(data, set(empty_library()))
    if type(data.get("schema_version")) is not int or data["schema_version"] != 2:
        raise RepositoryError(
            "Unsupported library schema. Preserve the file and restore a compatible version."
        )
    number(data.get("revision"), "Library revision", 0, 2**53 - 1, integer=True)
    settings(data.get("settings"))
    if data["settings"].keys() != DEFAULT_SETTINGS.keys():
        raise RepositoryError("Incomplete engine settings. Restore a compatible backup.")
    for kind, limit in COLLECTION_LIMITS.items():
        rows = data.get(kind)
        if not isinstance(rows, dict) or len(rows) > limit:
            raise RepositoryError(f"Invalid {kind} collection (limit {limit}).")
        slots: set[tuple[str, int]] = set()
        for key, row in rows.items():
            try:
                validate_record(kind, row)
                number(row.get("number"), "Object number", 1, 99999, integer=True)
                slot = (row.get("page", ""), row["number"])
                if slot in slots:
                    raise RepositoryError(
                        f"Objects in this pool must have distinct numbers. Number {row['number']} is in use."
                    )
                slots.add(slot)
                if key != row["id"]:
                    raise RepositoryError("Stored UUID does not match its index.")
            except RepositoryError as exc:
                raise RepositoryError(f"{kind} record {key!s:.64}: {exc}") from exc
    fixtures = data["fixtures"].values()
    for field in ("registry_id",):
        values = [row[field] for row in fixtures if row.get(field) is not None]
        if len(set(values)) != len(values):
            raise RepositoryError(f"Patched fixtures must have distinct {field} values.")
    # Two different registry identities may have used the same entity ID at
    # different times. A registry-less binding cannot disambiguate that case.
    entity_ids: dict[str, bool] = {}
    for row in fixtures:
        bound = bool(row.get("registry_id"))
        entity = row["entity_id"]
        if entity in entity_ids and not (entity_ids[entity] and bound):
            raise RepositoryError("Patched fixtures must have distinct entity_id values.")
        entity_ids[entity] = bound
    for kind in ("groups", "effects", "layouts", "executors"):
        for row in data[kind].values():
            for collection, target in references(kind, row):
                if target not in data[collection]:
                    raise RepositoryError(
                        f"{row['name']} references a missing {collection} record ({target})."
                    )
            if kind == "effects":
                targets = set(
                    data["groups"][row["group_id"]]["fixture_ids"]
                    if row.get("group_id")
                    else row["fixture_ids"]
                )
                if any(step.get("fixture_values", {}).keys() - targets for step in row["steps"]):
                    raise RepositoryError(
                        f"{row['name']} contains fixture values outside its target selection. "
                        "Update the recorded look before removing the fixture from its group."
                    )


def next_number(rows: dict[str, Row], page: str | None = None) -> int:
    used = {row["number"] for row in rows.values() if row.get("page") == page and "number" in row}
    return next(i for i in range(1, len(used) + 2) if i not in used)


def upgrade_library(data: Row) -> bool:
    """Migrate the original beta shape in a private copy. UUIDs and references survive."""
    if (
        not isinstance(data, dict)
        or type(data.get("schema_version")) is not int
        or data["schema_version"] != 1
    ):
        return False
    base = {"schema_version", "revision", "settings", "fixtures", "groups", "presets", "effects"}
    if set(data) != base:
        raise RepositoryError("Incomplete or unknown version-one library. Restore a compatible backup.")
    for kind in ("groups", "presets", "effects"):
        rows = data[kind]
        if not isinstance(rows, dict) or any(not isinstance(r, dict) for r in rows.values()):
            raise RepositoryError(f"Invalid {kind} records in version-one library.")
        if len(rows) > COLLECTION_LIMITS[kind]:
            raise RepositoryError(f"Version-one library exceeds the {kind} limit.")
        for row in rows.values():
            if "number" in row:
                number(row["number"], "Pool number", 1, 99999, integer=True)
        for row in rows.values():
            if "number" not in row:
                row["number"] = next_number(rows)
    data.update(schema_version=2, layouts={}, executors={})
    return True


class Repository:
    def __init__(self, store: StoreLike):
        self._store = store
        self._data = empty_library()
        self._lock = asyncio.Lock()
        self._loaded = False

    async def load(self) -> None:
        async with self._lock:
            self._loaded = False
            saved = await self._store.async_load()
            data = empty_library() if saved is None else deepcopy(saved)
            upgraded = upgrade_library(data)
            validate_library(data)
            if upgraded:
                await self._commit(data)
            else:
                self._data = data
            self._loaded = True

    def snapshot(self) -> Row:
        return deepcopy(self._data)

    def _edit(self, revision: int) -> Row:
        if not self._loaded:
            raise RepositoryError("Load the programming library first.")
        if type(revision) is not int or revision != self._data["revision"]:
            raise RevisionConflict(
                "The library changed. Reload the latest revision before saving your edits."
            )
        return deepcopy(self._data)

    async def _commit(self, data: Row) -> None:
        data["revision"] += 1
        validate_library(data)
        await self._store.async_save(data)
        # HA Store logs some disk errors. Read back the persisted revision before
        # acknowledging an edit or notifying switches and other sessions.
        saved = await self._store.async_load()
        if saved != data:
            raise RepositoryError(
                "Programming could not be verified on disk. Check storage space and permissions."
            )
        self._data = data

    async def put(self, kind: str, record: Row, revision: int) -> Row:
        async with self._lock:
            data = self._edit(revision)
            if kind not in COLLECTION_LIMITS or not isinstance(record, dict):
                raise RepositoryError("Invalid programming collection or record.")
            row = deepcopy(record)
            if "schema_version" in row and (
                type(row["schema_version"]) is not int or row["schema_version"] != 1
            ):
                raise RepositoryError("Unsupported record schema version.")
            now = datetime.now(UTC).isoformat()
            if "id" in row:
                key = identifier(row["id"])
                if key not in data[kind]:
                    raise RepositoryError("Unknown object ID. Omit the ID when creating an object.")
                row["created_at"] = data[kind][key].get("created_at", now)
            else:
                key = str(uuid4())
                row.update(id=key, created_at=now)
            if "number" not in row:
                previous = data[kind].get(key, {})
                if "number" in previous and previous.get("page") == row.get("page"):
                    row["number"] = previous["number"]
                else:
                    row["number"] = next_number(data[kind], row.get("page"))
            row.update(updated_at=now, schema_version=1)
            data[kind][key] = row
            await self._commit(data)
            return deepcopy(row)

    async def delete(self, kind: str, record_id: str, revision: int) -> None:
        async with self._lock:
            data = self._edit(revision)
            if kind not in COLLECTION_LIMITS or identifier(record_id) not in data[kind]:
                raise RepositoryError("Unknown programming object.")
            for other in ("groups", "effects", "layouts", "executors"):
                for row in data[other].values():
                    if (kind, record_id) in references(other, row):
                        raise RepositoryError(
                            f"Used by {row['name']}. Edit that {other[:-1]} before deleting."
                        )
            del data[kind][record_id]
            await self._commit(data)

    async def update_settings(self, values: dict[str, Any], revision: int) -> None:
        async with self._lock:
            data = self._edit(revision)
            settings(values)
            data["settings"].update(values)
            await self._commit(data)
