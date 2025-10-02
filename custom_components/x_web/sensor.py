"""Platform for light integration."""
from __future__ import annotations

from datetime import timedelta
import logging

from homeassistant.components.sensor import SensorEntity, SensorDeviceClass

from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.typing import ConfigType, DiscoveryInfoType
from .const import DOMAIN
from .xweb import XWebApi, SensorDevice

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
        if isinstance(device, SensorDevice):
            haEntries.append(XWebSensorEntity(device))
    # Add devices
    async_add_entities(haEntries)


class XWebSensorEntity(SensorEntity):
    """Representation of an Awesome Light."""

    def __init__(self, device: SensorDevice) -> None:
        """Initialize an AwesomeLight."""
        self._attr_unique_id = f"{device.uid}_sensor"
        self._attr_name = device.name
        self._device = device
        self._device.set_ha_entity(self)
        if self._device.type == "°C":
            self._attr_device_class = SensorDeviceClass.TEMPERATURE
        elif self._device.type == "m/s":
            self._attr_device_class = SensorDeviceClass.WIND_SPEED
        self._attr_native_unit_of_measurement = device.type

    @property
    def native_value(self) -> float | None:
        """Return the state of the sensor."""
        return self._device.value
      
    def update(self) -> None:
        self._state = self._device.value
        self.schedule_update_ha_state()
