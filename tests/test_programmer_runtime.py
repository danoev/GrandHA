"""Replay recorded programmer data through an installed, authenticated integration."""

import asyncio

from test_homeassistant_runtime import DOMAIN, TestHome


async def test_blind_record_and_manual_executor_with_household_restore(tmp_path):
    home = TestHome(tmp_path, colour_temperature=True)
    async with home.running():
        await home.onboard()
        await home.install()
        async with home.connection() as ws:
            await home.wait_for(lambda: home.call(ws, "get_panels"), lambda p: "grandha" in p)

            async def snapshot():
                return await home.call(ws, DOMAIN + "/bootstrap")

            async def state(name):
                return await home.http("GET", "/api/states/" + name)

            async def control(action, **fields):
                return await home.call(ws, DOMAIN + "/control", action=action, **fields)

            boot = await snapshot()
            revision = boot["revision"]

            async def save(kind, value):
                nonlocal revision
                result = await home.call(
                    ws, DOMAIN + "/mutate", collection=kind, op="save", value=value, revision=revision
                )
                revision = result["revision"]
                return result["id"]

            names = sorted(row["entity_id"] for row in boot["discovered"])
            # Leave the rest of the six-light household outside the programme.
            first, even, unrelated = names[:3]
            await home.http("POST", "/api/services/light/turn_off", json={"entity_id": names})
            await home.http(
                "POST",
                "/api/services/light/turn_on",
                json={"entity_id": unrelated, "rgb_color": [0, 40, 250], "brightness": 37},
            )
            untouched = await state(unrelated)
            ids = [await save("fixtures", {"entity_id": name}) for name in (first, even)]
            positions = {key: [i, 0] for i, key in enumerate(ids)}
            await save("layouts", {"name": "Kitchen", "positions": positions})
            values = {
                ids[0]: {"rgb_color": [255, 0, 0], "brightness_pct": 60},
                ids[1]: {"rgb_color": [0, 255, 0], "brightness_pct": 60},
            }
            seq = {
                "name": "Party table",
                "power": "on",
                "type": "sequence",
                "fixture_ids": ids,
                "steps": [
                    {"name": "Arrival", "fixture_values": values},
                    {"name": "Party", "rgb_color": [110, 0, 255]},
                    {"name": "Warm white", "color_temp_kelvin": 2700},
                ],
                "mode": "step",
                "hold": 1,
                "progression": "manual",
                "stop": "hold",
                "repeat": 1,
            }
            effect = await save("effects", seq)
            await save("executors", {"name": "Table", "page": "Christmas", "effect_id": effect})
            recorded = await snapshot()
            assert recorded["layouts"][0]["positions"] == positions
            assert recorded["effects"][0]["steps"][0]["fixture_values"] == values
            assert not recorded["playbacks"]
            plan = await control("simulate", effect=seq)
            assert plan["progression"] == "manual"
            assert [r["state"] for r in await asyncio.gather(state(first), state(even))] == ["off", "off"]
            assigned = recorded["executors"][0]
            assert assigned["page"] == "Christmas"
            await control("go", effect_id=assigned["effect_id"])
            for index, name in enumerate((first, even)):
                lamp = await home.wait_for(lambda name=name: state(name), lambda s: s["state"] == "on")
                assert lamp["attributes"]["rgb_color"] == values[ids[index]]["rgb_color"]
                assert lamp["attributes"]["brightness"] == 153
            switch = recorded["effects"][0]["entity_id"]
            assert (await state(switch))["state"] == "on"
            await home.http("POST", "/api/services/lighting_studio/next_cue", json={"entity_id": switch})
            await home.wait_for(
                lambda: state(first), lambda s: s["attributes"].get("rgb_color") == [110, 0, 255]
            )
            assert (await snapshot())["playbacks"][0]["cue_name"] == "Party"
            await control("go", effect_id=effect)
            await home.wait_for(
                lambda: state(even), lambda s: s["attributes"].get("color_temp_kelvin") == 2700
            )
            await home.http("POST", "/api/services/lighting_studio/restore_normal", json={})
            assert [r["state"] for r in await asyncio.gather(state(first), state(even), state(switch))] == [
                "off"
            ] * 3
            assert not (await snapshot())["playbacks"]
            after = await state(unrelated)
            assert (after["state"], after["attributes"], after["last_changed"]) == (
                untouched["state"],
                untouched["attributes"],
                untouched["last_changed"],
            )
