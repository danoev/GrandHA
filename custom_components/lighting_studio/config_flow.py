"""Create a single local lighting workspace using the HA configuration UI."""

import probatio
from homeassistant.config_entries import ConfigFlow, ConfigFlowResult

from .const import DOMAIN


class GrandHAConfigFlow(ConfigFlow, domain=DOMAIN):
    """Create the GrandHA workspace."""

    VERSION = 1

    async def async_step_user(self, user_input: dict | None = None) -> ConfigFlowResult:
        """Confirm creation. Discovery is read-only and the patch starts empty."""
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        if user_input is not None:
            return self.async_create_entry(title="GrandHA", data={})
        return self.async_show_form(step_id="user", data_schema=probatio.Schema({}))
