from __future__ import annotations

import logging
from .xweb import XWebApi
from datetime import timedelta
from homeassistant.helpers.event import async_call_later
from homeassistant.const import EVENT_HOMEASSISTANT_STOP
from homeassistant.core import HomeAssistant
from homeassistant.helpers.typing import ConfigType
from homeassistant.helpers.discovery import async_load_platform

log = logging.getLogger(__name__)

PLATFORMS = ["light", "climate", "cover", "sensor"]

DOMAIN = "x_web"
async def async_setup_entry(hass: HomeAssistant, config_entry: ConfigEntry) -> bool:
    """Initialize the pyscript config entry."""
    log.error("async_setup_entry called")


async def async_setup(hass: HomeAssistant.core.HomeAssistant, config: ConfigType):
    """Set up the remote_homeassistant component."""
    hass.data.setdefault(DOMAIN, {})

    conf = config.get(DOMAIN)
    if conf is None:
        return True  # No config provided

    host = conf.get("host")
    user = conf.get("user")
    password = conf.get("password")

    xweb = XWebApi(host, user, password)

    task = None
    async def update_states(now=None):
        global task
        try:
            await xweb.update_states()
            task = async_call_later(hass, timedelta(seconds=1), update_states)

        
        except Exception as e:
            log.error(f"Error updating states: {e}, retrying in 30 seconds")
            task = async_call_later(hass, timedelta(seconds=30), update_states)

    await xweb.get_devices()

    task = async_call_later(hass, timedelta(seconds=1), update_states)
  
    hass.data[DOMAIN] = {
        "xweb": xweb
    }

    for platform in PLATFORMS:
        hass.async_create_task(async_load_platform(hass, platform, DOMAIN, {}, config))

    async def _shutdown(event):
        log.info("Shutting down x_web")
        await task()
   
    # Listen for shutdown
    hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, _shutdown)

    return True

