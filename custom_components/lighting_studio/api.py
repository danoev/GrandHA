"""Authenticated API for the bundled sidebar and HA automation actions."""

from __future__ import annotations

import json

import probatio
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DOMAIN
from .models import COLLECTION_LIMITS
from .repository import RevisionConflict
from .runtime import SIGNAL, authorize, get_runtime

COLLECTIONS = [*COLLECTION_LIMITS, "settings"]
PLAYBACK_ACTIONS = {
    "start": ({"effect_id"}, {"replace"}),
    "restart": ({"effect_id"}, {"replace"}),
    "stop": (set(), {"effect_id", "playback_id"}),
    "stop_all": (set(), set()),
    "restore_normal": (set(), set()),
    "go": ({"effect_id"}, set()),
    "preview": (set(), {"effect", "effect_id", "replace"}),
    "simulate": (set(), {"effect", "effect_id"}),
    "identify": ({"fixture_id"}, set()),
}
MAX_REQUEST_BYTES = 128 * 1024


def _bound(value: dict) -> dict:
    try:
        encoded = json.dumps(value, allow_nan=False, ensure_ascii=False).encode()
    except (ValueError, TypeError, RecursionError) as exc:
        raise ValueError("Supply a finite JSON document") from exc
    if len(encoded) > MAX_REQUEST_BYTES:
        raise ValueError("The programming request exceeds 128 KiB")
    return value


def _params(msg: dict) -> dict:
    return {key: value for key, value in msg.items() if key not in {"id", "type", "action"}}


@websocket_api.websocket_command({"type": f"{DOMAIN}/bootstrap"})
@websocket_api.require_admin
@callback
def ws_bootstrap(hass, connection, msg) -> None:
    connection.send_result(msg["id"], get_runtime(hass).snapshot())


@websocket_api.websocket_command({"type": f"{DOMAIN}/export"})
@websocket_api.require_admin
@callback
def ws_export(hass, connection, msg) -> None:
    connection.send_result(msg["id"], get_runtime(hass).repo.snapshot())


@websocket_api.websocket_command({"type": f"{DOMAIN}/subscribe"})
@websocket_api.require_admin
@callback
def ws_subscribe(hass, connection, msg) -> None:
    """Send invalidations. Existing subscriptions also see a successful reload."""
    get_runtime(hass)
    key = f"{DOMAIN}.panel_watchers"
    hass.data[key] = hass.data.get(key, 0) + 1

    @callback
    def notify(kind: str) -> None:
        connection.send_event(msg["id"], {"kind": kind})

    disconnect = async_dispatcher_connect(hass, SIGNAL, notify)

    @callback
    def unsubscribe() -> None:
        disconnect()
        hass.data[key] -= 1

    connection.subscriptions[msg["id"]] = unsubscribe
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        "type": f"{DOMAIN}/mutate",
        probatio.Required("collection"): probatio.In(COLLECTIONS),
        probatio.Required("op"): probatio.In(["save", "delete"]),
        probatio.Required("revision"): int,
        probatio.Required("value"): dict,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_mutate(hass, connection, msg) -> None:
    runtime = get_runtime(hass)
    try:
        result = await runtime.mutate(msg["collection"], msg["op"], _bound(msg["value"]), msg["revision"])
    except RevisionConflict as exc:
        connection.send_error(msg["id"], "revision_conflict", str(exc))
    except (HomeAssistantError, ValueError) as exc:
        connection.send_error(msg["id"], "invalid_request", str(exc))
    else:
        connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {
        "type": f"{DOMAIN}/control",
        probatio.Required("action"): probatio.In(list(PLAYBACK_ACTIONS)),
        probatio.Optional("effect_id"): str,
        probatio.Optional("playback_id"): str,
        probatio.Optional("fixture_id"): str,
        probatio.Optional("effect"): dict,
        probatio.Optional("replace"): bool,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_control(hass, connection, msg) -> None:
    action = msg["action"]
    params = _params(msg)
    try:
        required, optional = PLAYBACK_ACTIONS[action]
        if required - params.keys() or params.keys() - (required | optional):
            raise ValueError("Invalid parameters for this operation")
        if (
            action in ("preview", "simulate", "stop")
            and len({"effect", "effect_id", "playback_id"} & params.keys()) != 1
        ):
            raise ValueError("Select exactly one effect, draft, or playback")
        _bound(params)
        result = await get_runtime(hass).control(action, **params)
    except (HomeAssistantError, ValueError) as exc:
        connection.send_error(msg["id"], "invalid_request", str(exc))
    else:
        connection.send_result(msg["id"], result)


@callback
def register_api(hass: HomeAssistant) -> None:
    """Called once by async_setup, independent of entry reloads."""
    for handler in (ws_bootstrap, ws_subscribe, ws_export, ws_mutate, ws_control):
        websocket_api.async_register_command(hass, handler)

    async def service(call: ServiceCall) -> None:
        await authorize(hass, call.context)
        runtime = get_runtime(hass)
        try:
            if call.service in ("stop_all", "restore_normal"):
                await runtime.control(call.service)
                return
            registry = er.async_get(hass)
            entity_id = er.async_resolve_entity_id(registry, call.data["entity_id"])
            entry = registry.async_get(entity_id) if entity_id else None
            if not entry or entry.platform != DOMAIN or entry.domain != "switch" or entry.disabled:
                raise ValueError("Select an enabled GrandHA effect switch")
            action = "go" if call.service == "next_cue" else call.service.removesuffix("_effect")
            await runtime.control(action, effect_id=entry.unique_id)
        except ValueError as exc:
            raise ServiceValidationError(str(exc)) from exc

    schema = probatio.Schema({probatio.Required("entity_id"): cv.entity_id_or_uuid})
    for name in ("start_effect", "stop_effect", "restart_effect", "next_cue", "stop_all", "restore_normal"):
        hass.services.async_register(
            DOMAIN,
            name,
            service,
            schema=probatio.Schema({}) if name in ("stop_all", "restore_normal") else schema,
        )
