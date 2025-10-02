from __future__ import annotations

import logging
from .xweb import XWebApi
from datetime import timedelta
from homeassistant.helpers.event import async_track_time_interval, async_call_later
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
        "xweb": xweb,
        "task": task,
    }

    for platform in PLATFORMS:
        hass.async_create_task(async_load_platform(hass, platform, DOMAIN, {}, config))

    return True

async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry."""
    if unload_ok := await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        data = hass.data[DOMAIN]
        task = data.get("task")
        if task:
            task()
        hass.data.pop(DOMAIN)

    return unload_ok
