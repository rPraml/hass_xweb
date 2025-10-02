"""Platform for light integration."""
from __future__ import annotations

from datetime import timedelta
import logging
from homeassistant.components.climate import ClimateEntity, ClimateEntityFeature
from homeassistant.components.climate.const import HVACMode

from homeassistant.const import UnitOfTemperature, ATTR_TEMPERATURE
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.typing import ConfigType, DiscoveryInfoType
from .const import DOMAIN
from .xweb import XWebApi, ClimateDevice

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
        if isinstance(device, ClimateDevice):
            haEntries.append(XWebClimateEntity(device))
    # Add devices
    async_add_entities(haEntries)

class XWebClimateEntity(ClimateEntity):
    def __init__(self, device: ClimateDevice):
        self._device = device
        self._device.set_ha_entity(self)
        self._attr_unique_id = f"{device.uid}_heating"
        self._attr_name = device.name
        self._attr_supported_features = ClimateEntityFeature.TARGET_TEMPERATURE | ClimateEntityFeature.PRESET_MODE
        self._attr_temperature_unit = UnitOfTemperature.CELSIUS
        self._attr_hvac_modes = [HVACMode.HEAT]
        self._attr_hvac_mode = HVACMode.HEAT
        self._attr_preset_modes = ["HOME", "ECO", "COMFORT", "AWAY"]
        self._attr_preset_mode = "HOME"

    @property
    def current_temperature(self):
        return self._device.current_temp

    @property
    def target_temperature(self):
        return self._device.target_temp

    async def async_set_temperature(self, **kwargs):
        if ATTR_TEMPERATURE in kwargs:
            temp = kwargs[ATTR_TEMPERATURE]
            _LOGGER.debug("Set temperature for %s to %s", self._device.name, temp)
            await self._device.async_send_target_temp(temp)

    @property
    def hvac_mode(self):
        return self._attr_hvac_mode

    async def async_set_hvac_mode(self, hvac_mode):
        pass # Dummy, we do support only HEAT

    def update(self):
        """Sync state from Entry to HA."""
        self._attr_current_temperature = self._device.current_temp
        self._attr_target_temperature = self._device.target_temp
        if self._device.heating_mode == 0:
            self._attr_preset_mode = "HOME"
        elif self._device.heating_mode == 1:
            self._attr_preset_mode = "ECO"
        elif self._device.heating_mode == 2:
            self._attr_preset_mode = "COMFORT"
        elif self._device.heating_mode == 3:
            self._attr_preset_mode = "AWAY"
        self._state = f"{self._device.current_temp}/{self._device.target_temp}°C {self._attr_preset_mode}"
        self.schedule_update_ha_state()
          
    async def async_set_preset_mode(self, preset_mode: str) -> None:
        """Set new preset mode."""
        if preset_mode == "HOME":
            mode = 0
        elif preset_mode == "ECO":
            mode = 1
        elif preset_mode == "COMFORT":
            mode = 2
        elif preset_mode == "AWAY":
            mode = 3
        else:
            _LOGGER.warning(f"Unknown preset mode: {preset_mode}")
            return
        await self._device.async_send_heating_mode(mode)   

