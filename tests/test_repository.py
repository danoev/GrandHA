"""Exercise on-disk invariants, interrupted writes and simultaneous edits."""

import asyncio
from copy import deepcopy
from uuid import uuid4

import pytest

from custom_components.lighting_studio.models import validate_record
from custom_components.lighting_studio.repository import Repository, RepositoryError, RevisionConflict


class MemoryStore:
    def __init__(self):
        self.data = None
        self.fail = False

    async def async_load(self):
        return deepcopy(self.data)

    async def async_save(self, data):
        await asyncio.sleep(0)
        if not self.fail:
            self.data = deepcopy(data)


async def library():
    store = MemoryStore()
    repo = Repository(store)
    await repo.load()
    fixture = await repo.put("fixtures", {"name": "Test", "entity_id": "light.fixture", "number": 1}, 0)
    return store, repo, fixture


async def test_references_survive_rename_and_reload():
    store, repo, fixture = await library()
    group = await repo.put("groups", {"name": "Row", "fixture_ids": [fixture["id"]]}, 1)
    preset = await repo.put("presets", {"name": "Ember", "values": {"rgb_color": [240, 80, 2]}}, 2)
    effect = await repo.put(
        "effects",
        {"name": "Look", "group_id": group["id"], "type": "static", "steps": [{"preset_id": preset["id"]}]},
        3,
    )
    await repo.put("fixtures", {**fixture, "name": "Renamed", "number": 5}, 4)
    for collection, identifier in (
        ("presets", preset["id"]),
        ("groups", group["id"]),
        ("fixtures", fixture["id"]),
    ):
        with pytest.raises(RepositoryError, match="Used by"):
            await repo.delete(collection, identifier, 5)
    again = Repository(store)
    await again.load()
    assert again.snapshot() == repo.snapshot()
    await again.delete("effects", effect["id"], 5)
    await again.delete("groups", group["id"], 6)
    await again.delete("fixtures", fixture["id"], 7)
    assert again.snapshot()["fixtures"] == {}


async def test_atomic_save_verification_and_stale_edit():
    store, repo, _ = await library()
    store.fail = True
    with pytest.raises(RepositoryError, match="verified on disk"):
        await repo.update_settings({"global_rate": 4}, 1)
    assert repo.snapshot() == store.data
    store.fail = False
    result = await asyncio.gather(
        *(repo.update_settings({"global_rate": n}, 1) for n in (3, 4)), return_exceptions=True
    )
    assert sum(isinstance(r, RevisionConflict) for r in result) == 1
    assert repo.snapshot()["revision"] == 2


@pytest.mark.parametrize(
    "change",
    [
        {"schema_version": 3},
        {"schema_version": 0},
        {"effects": ["invalid"]},
        {"revision": -1},
        {"groups": {"placeholder": {"name": "broken"}}},
        {"settings": {"global_rate": float("nan")}},
    ],
)
async def test_unreadable_or_future_storage_is_preserved(change):
    store, _, _ = await library()
    store.data.update(change)
    original = deepcopy(store.data)
    recovered = Repository(store)
    with pytest.raises(RepositoryError):
        await recovered.load()
    with pytest.raises(RepositoryError, match="Load"):
        await recovered.update_settings({}, 0)
    assert store.data == original


@pytest.mark.parametrize(
    "values",
    [
        {"rgb_color": [-1, 0, 0]},
        {"rgbww_color": [0, 1]},
        {"color_temp_kelvin": True},
        {"brightness_pct": float("inf")},
        {"brightness_pct": -1},
        {"power": "toggle"},
        {"rgb_color": [0, 0, 0], "color_temp_kelvin": 2700},
        {"transition": 3},
        {},
    ],
)
async def test_programmer_input_rejected(values):
    _, repo, _ = await library()
    with pytest.raises(RepositoryError):
        await repo.put("presets", {"name": "Invalid", "values": values}, 1)
    assert repo.snapshot()["presets"] == {}


async def test_duplicate_patch_reference_and_caller_isolation():
    _, repo, fixture = await library()
    for patch in ({"number": 2}, {"entity_id": "light.other"}):
        with pytest.raises(RepositoryError, match="distinct"):
            await repo.put(
                "fixtures", {"entity_id": "light.fixture", "name": "Other", "number": 1, **patch}, 1
            )
    with pytest.raises(RepositoryError, match="missing"):
        await repo.put("groups", {"name": "Absent", "fixture_ids": [str(uuid4())]}, 1)
    with pytest.raises(RepositoryError, match="Unknown object"):
        await repo.put("fixtures", {**fixture, "id": str(uuid4())}, 1)
    fixture["name"] = "Mutated"
    repo.snapshot()["fixtures"].clear()
    assert next(iter(repo.snapshot()["fixtures"].values()))["name"] == "Test"


@pytest.mark.parametrize(
    "change",
    [
        {"repeat": False},
        {"repeat": -1},
        {"max_duration": -0.5},
        {"mode": "wings"},
        {"hold": -1},
        {"steps": []},
        {"steps": [{}]},
        {"steps": [{"color_temp_kelvin": -10}]},
        {"fixture_ids": []},
        {"stagger": 61},
        {"schema_version": 10},
    ],
)
def test_invalid_effect_shape(change):
    with pytest.raises(RepositoryError):
        validate_record(
            "effects",
            {
                "id": str(uuid4()),
                "name": "Test",
                "fixture_ids": [str(uuid4())],
                "type": "static",
                "steps": [{"brightness_pct": 50}],
                **change,
            },
        )


async def test_version_one_migration_keeps_uuid_links_and_persists_once():
    store, repo, fixture = await library()
    group = await repo.put("groups", {"name": "Kitchen", "fixture_ids": [fixture["id"]]}, 1)
    red = await repo.put("presets", {"name": "Red", "values": {"rgb_color": [255, 0, 0]}}, 2)
    look = await repo.put(
        "effects",
        {"name": "Dinner", "type": "static", "group_id": group["id"], "steps": [{"preset_id": red["id"]}]},
        3,
    )
    old = store.data
    old["schema_version"] = 1
    del old["executors"], old["layouts"]
    for kind in ("groups", "presets", "effects"):
        for record in old[kind].values():
            del record["number"]
    upgraded = Repository(store)
    await upgraded.load()
    new = upgraded.snapshot()
    assert new["schema_version"] == 2 and new["revision"] == 5
    assert new["groups"][group["id"]]["fixture_ids"] == [fixture["id"]]
    assert new["effects"][look["id"]]["steps"] == [{"preset_id": red["id"]}]
    assert all(next(iter(new[k].values()))["number"] == 1 for k in ("groups", "presets", "effects"))
    assert new["layouts"] == new["executors"] == {}
    await upgraded.load()
    assert upgraded.snapshot() == new == store.data


async def test_sparse_look_layout_and_seasonal_assignments_survive_reload():
    store, repo, first = await library()
    second = await repo.put("fixtures", {"name": "Even", "entity_id": "light.even"}, 1)
    positions = {first["id"]: [0, 0], second["id"]: [1, 0]}
    layout = await repo.put("layouts", {"name": "Kitchen", "positions": positions, "number": 17}, 2)
    steps = [
        {"fixture_values": {first["id"]: {"rgb_color": [255, 0, 0]}, second["id"]: {"brightness_pct": 60}}}
    ]
    group = await repo.put("groups", {"name": "Kitchen", "fixture_ids": list(positions)}, 3)
    look = await repo.put(
        "effects", {"name": "Arrival", "type": "static", "steps": steps, "group_id": group["id"]}, 4
    )
    assignment = {"name": "Arrival", "effect_id": look["id"]}
    for rev, page in enumerate(("Christmas", "Birthday"), start=5):
        slot = await repo.put("executors", {**assignment, "page": page}, rev)
        assert slot["number"] == 1
    with pytest.raises(RepositoryError, match="distinct numbers"):
        await repo.put("executors", {**assignment, "page": "Christmas", "number": 1}, 7)
    with pytest.raises(RepositoryError, match="before removing"):
        await repo.put("groups", {**group, "fixture_ids": [first["id"]]}, 7)
    with pytest.raises(RepositoryError, match="Used by"):
        await repo.delete("effects", look["id"], 7)
    with pytest.raises(RepositoryError, match="one grid cell"):
        await repo.put("layouts", {**layout, "positions": {f: [0, 0] for f in positions}}, 7)
    await repo.put("layouts", {"name": "New label", "id": layout["id"], "positions": positions}, 7)
    again = Repository(store)
    await again.load()
    result = again.snapshot()
    assert result["layouts"][layout["id"]]["number"] == 17
    assert result["layouts"][layout["id"]]["positions"] == positions
    assert result["effects"][look["id"]]["steps"] == steps
    assert {s["page"] for s in result["executors"].values()} == {"Christmas", "Birthday"}


async def test_invalid_migration_preserves_source_and_newer_record_is_rejected():
    store, _, fixture = await library()
    store.data["schema_version"] = 1
    del store.data["executors"], store.data["layouts"]
    store.data["groups"]["invalid"] = {"number": []}
    original = deepcopy(store.data)
    with pytest.raises(RepositoryError):
        await Repository(store).load()
    assert store.data == original
    with pytest.raises(RepositoryError, match="schema"):
        validate_record("fixtures", {**fixture, "schema_version": 1.0})
