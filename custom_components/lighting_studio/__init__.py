"""GrandHA, a local Home Assistant lighting programmer."""

from __future__ import annotations

import logging
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.dispatcher import async_dispatcher_send

from .const import ASSET, DOMAIN, PANEL_ELEMENT, ROUTE, VERSION

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
PLATFORMS = [Platform.SWITCH]
_LOGGER = logging.getLogger(__name__)


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    """Register process-lifetime handlers and the bundled, read-only script once."""
    from .api import register_api

    asset = Path(__file__).parent / "frontend" / "grandha-panel.js"
    await hass.http.async_register_static_paths([StaticPathConfig(ASSET, str(asset), False)])
    register_api(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Load the programming library without starting physical playback."""
    from .repository import Repository
    from .runtime import SIGNAL, ProgrammingStore, Runtime

    if frontend.async_panel_exists(hass, ROUTE):
        raise ConfigEntryError("The grandha sidebar path is already registered")
    repo = Repository(ProgrammingStore(hass))
    try:
        await repo.load()
    except (ValueError, KeyError, TypeError) as exc:
        raise ConfigEntryError(f"Cannot load GrandHA programming: {exc}") from exc
    runtime = entry.runtime_data = Runtime(hass, repo)
    registered = False
    try:
        await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
        runtime.listen()
        if frontend.async_panel_exists(hass, ROUTE):
            raise ConfigEntryError("The grandha sidebar path is already registered")
        runtime.ready = True
        await panel_custom.async_register_panel(
            hass,
            ROUTE,
            PANEL_ELEMENT,
            sidebar_title="GrandHA",
            sidebar_icon="mdi:lightbulb-group",
            module_url=f"{ASSET}?v={VERSION}",
            require_admin=True,
        )
        registered = True
        async_dispatcher_send(hass, SIGNAL, "program")
    except BaseException:
        if registered:
            frontend.async_remove_panel(hass, ROUTE)
        await runtime.close()
        await hass.config_entries.async_unload_platforms_or_raise(entry, PLATFORMS)
        raise
    _LOGGER.info("GrandHA workspace loaded")


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Stop hardware dispatch first and retain the saved library."""
    await entry.runtime_data.close()
    try:
        await hass.config_entries.async_unload_platforms_or_raise(entry, PLATFORMS)
    finally:
        # A platform unload failure leaves HA in FAILED_UNLOAD. Keep physical control
        # closed until HA restarts and do not advertise an unusable sidebar.
        frontend.async_remove_panel(hass, ROUTE)


async def async_migrate_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Refuse an entry created by a newer, incompatible version."""
    if entry.version != 1 or entry.minor_version > 1:
        raise ConfigEntryError("This GrandHA configuration entry requires another integration version")
    hass.config_entries.async_update_entry(entry, minor_version=1)
