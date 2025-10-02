"""Platform for light integration."""
from __future__ import annotations

from datetime import timedelta
import logging

from homeassistant.components.light import LightEntity, ColorMode

from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.typing import ConfigType, DiscoveryInfoType
from .const import DOMAIN
from .xweb import XWebApi, LightDevice

_LOGGER = logging.getLogger(__name__)



async def async_setup_platform(
    hass: HomeAssistant,
    config: ConfigType,
    async_add_entities: AddEntitiesCallback,
    discovery_info: DiscoveryInfoType | None = None,
) -> None:
    """Set up the Awesome Light platform."""
    # Assign configuration variables.
    # The configuration check takes care they are present.
    xweb:XWebApi =  hass.data[DOMAIN]["xweb"];
  
    devices = await xweb.get_devices();
    haEntries = []
    for device in devices.values():
        if isinstance(device, LightDevice):
            haEntries.append(XWebLightEntity(device))
    # Add devices
    async_add_entities(haEntries)


class XWebLightEntity(LightEntity):
    """Representation of an Awesome Light."""

    def __init__(self, device: LightDevice) -> None:
        """Initialize an AwesomeLight."""
        self._attr_unique_id = f"{device.uid}_light"
        self._attr_name = device.name
        self._device = device
        self._device.set_ha_entity(self)
        self._state = None
        self._attr_supported_color_modes = {ColorMode.ONOFF}
        self._attr_color_mode = ColorMode.ONOFF
        self._brightness = None


    @property
    def is_on(self) -> bool | None:
        """Return true if light is on."""
        return self._state

    async def async_turn_on(self, **kwargs: Any) -> None:
        self._state = "on"
        await self._device.async_send_power(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        self._state = "off"
        await self._device.async_send_power(False)

    def update(self) -> None:
        self._state = self._device.power
        self.schedule_update_ha_state()
