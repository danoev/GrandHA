"""Exercise the public HA authentication boundary in a disposable localhost process."""

import secrets

from test_homeassistant_runtime import DOMAIN, TestHome


async def test_resident_cannot_program_or_start_effect(tmp_path):
    home = TestHome(tmp_path)
    async with home.running():
        await home.onboard()
        await home.install()
        async with home.connection() as admin:
            await home.wait_for(lambda: home.call(admin, "get_panels"), lambda panels: "grandha" in panels)
            bootstrap = await home.call(admin, f"{DOMAIN}/bootstrap")
            patch = await home.call(
                admin,
                f"{DOMAIN}/mutate",
                collection="fixtures",
                op="save",
                revision=bootstrap["revision"],
                value={"entity_id": "light.studio_lamp_1"},
            )
            effect = await home.call(
                admin,
                f"{DOMAIN}/mutate",
                collection="effects",
                op="save",
                revision=patch["revision"],
                value={
                    "name": "Private workspace",
                    "type": "static",
                    "fixture_ids": [patch["id"]],
                    "steps": [{"brightness_pct": 20}],
                    "power": "on",
                },
            )
            snapshot = await home.wait_for(
                lambda: home.call(admin, f"{DOMAIN}/bootstrap"),
                lambda doc: doc["effects"][0]["entity_id"] is not None,
            )
            entity_id = snapshot["effects"][0]["entity_id"]
            user = await home.call(
                admin, "config/auth/create", name="Test resident", group_ids=["system-users"]
            )
            password = secrets.token_urlsafe(30)
            await home.call(
                admin,
                "config/auth_provider/homeassistant/create",
                user_id=user["user"]["id"],
                username="testresident",
                password=password,
            )

        # Exchange the resident's own normal password login for a short-lived access token.
        home.headers = {}
        client_id = home.url + "/"
        flow = await home.http(
            "POST",
            "/auth/login_flow",
            json={"client_id": client_id, "handler": ["homeassistant", None], "redirect_uri": client_id},
        )
        login = await home.http(
            "POST",
            f"/auth/login_flow/{flow['flow_id']}",
            json={
                "client_id": client_id,
                "username": "testresident",
                "password": password,
            },
        )
        assert login["type"] == "create_entry"
        token = await home.http(
            "POST",
            "/auth/token",
            data={
                "grant_type": "authorization_code",
                "code": login["result"],
                "client_id": client_id,
            },
        )
        home.token = token["access_token"]
        home.headers = {"Authorization": "Bearer " + home.token}

        async with home.connection() as resident:
            profile = await home.call(resident, "auth/current_user")
            assert not profile["is_admin"] and profile["id"] == user["user"]["id"]
            assert "grandha" not in await home.call(resident, "get_panels")
            for command, fields in [
                ("bootstrap", {}),
                ("subscribe", {}),
                ("export", {}),
                (
                    "mutate",
                    {
                        "collection": "fixtures",
                        "op": "delete",
                        "value": {"id": patch["id"]},
                        "revision": effect["revision"],
                    },
                ),
                ("control", {"action": "start", "effect_id": effect["id"]}),
                ("control", {"action": "go", "effect_id": effect["id"]}),
                ("control", {"action": "restore_normal"}),
            ]:
                denied = await home.request(resident, f"{DOMAIN}/{command}", **fields)
                assert not denied["success"] and denied["error"]["code"] == "unauthorized"
            for domain, name in [
                (DOMAIN, "start_effect"),
                (DOMAIN, "next_cue"),
                (DOMAIN, "restore_normal"),
                ("switch", "turn_on"),
            ]:
                fields = {} if name == "restore_normal" else {"entity_id": entity_id}
                denied = await home.request(
                    resident,
                    "call_service",
                    domain=domain,
                    service=name,
                    service_data=fields,
                )
                assert not denied["success"] and denied["error"]["message"] == "Unauthorized"
                async with home.client.post(
                    f"{home.url}/api/services/{domain}/{name}",
                    headers=home.headers,
                    json=fields,
                ) as response:
                    assert response.status == 401
            states = await home.call(resident, "get_states")
            assert all(
                row["state"] != "on"
                for row in states
                if row["entity_id"] in ("light.studio_lamp_1", entity_id)
            )
