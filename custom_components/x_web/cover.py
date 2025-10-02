"""Platform for light integration."""
from __future__ import annotations

from datetime import timedelta
import logging

from homeassistant.components.cover import CoverEntity, CoverDeviceClass, CoverEntityFeature

from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.typing import ConfigType, DiscoveryInfoType
from .const import DOMAIN
from .xweb import XWebApi, BlindDevice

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
        if isinstance(device, BlindDevice):
            haEntries.append(XWebBlindEntity(device))
    # Add devices
    async_add_entities(haEntries)


class XWebBlindEntity(CoverEntity):
    """Representation of an Awesome Light."""

    def __init__(self, device: BlindDevice) -> None:
        """Initialize an AwesomeLight."""
        self._attr_unique_id = f"{device.uid}_blind"
        self._attr_name = device.name
        self._device = device
        self._device.set_ha_entity(self)
        self._attr_device_class = CoverDeviceClass.BLIND
        self._attr_supported_features = (
            CoverEntityFeature.OPEN
            | CoverEntityFeature.CLOSE
            | CoverEntityFeature.STOP
            | CoverEntityFeature.SET_POSITION)
      
    async def async_set_cover_position(self, **kwargs: Any) -> None:
        """Move the cover to a specific position."""
        position = kwargs.get("position")

        if position is not None:
            _LOGGER.debug("Setting cover position to %s for %s", position, self.name)
            await self._device.async_send_position(position)

    async def async_close_cover(self, **kwargs: Any) -> None:
        """Close the cover/door."""
        await self._device.async_send_down()
    
    async def async_stop_cover(self, **kwargs: Any) -> None:
        """Stop the cover/door."""
        _LOGGER.debug("Sending stop_cover() for %s", self.name)
        await self._device.async_send_stop()

    async def async_open_cover(self, **kwargs: Any) -> None:
        """Open the cover/door."""
        _LOGGER.debug("Sending open_cover() for %s", self.name)
        await self._device.async_send_up()

    @property
    def is_closed(self) -> bool | None:
        return self._device.position == 0
    
    @property
    def is_open(self) -> bool | None:
        return self._device.moving == 1

    @property
    def current_cover_position(self) -> int | None:
        """Return the current cover/door position."""
        return self._device.position
    
    def update(self) -> None:
        self._state = self._device.position
        self.schedule_update_ha_state()
      
