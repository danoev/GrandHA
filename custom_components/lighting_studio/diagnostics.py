"""Download a count-only diagnostics report without fixture or household identifiers."""

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: ConfigEntry) -> dict:
    runtime = entry.runtime_data
    counts = runtime.diagnostics()
    result = {
        key: value
        for key, value in counts.items()
        if isinstance(value, (int, float, bool)) or key in ("version", "home_assistant_version")
    }
    result["commands"] = {
        key: count for key, count in counts.get("commands", {}).items() if type(count) is int
    }
    result["outcomes"] = [
        {
            field: item[field]
            for field in ("outcome", "restore_failures", "unavailable_count", "skipped_steps")
            if field in item
        }
        for item in counts.get("recent", [])
    ]
    if "health" in counts:
        result["health"] = counts["health"]
    result["settings"] = runtime.program["settings"]
    result["library_counts"] = {
        key: len(runtime.program[key])
        for key in ("fixtures", "groups", "presets", "effects", "layouts", "executors")
    }
    return result
