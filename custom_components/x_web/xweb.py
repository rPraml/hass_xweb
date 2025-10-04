import aiohttp
import time
import hashlib
import xmltodict
import json
import logging

import threading


_LOGGER = logging.getLogger(__name__)

class XWebDevice():
    """basic class for XWeb-Devices"""
    uid: str
    name: str
    ha_entity = None
    def update(self, data):
        _LOGGER.debug(f"Updating device {self.name} with data {self.ha_entity}")
        if self.ha_entity is not None:
            self.ha_entity.update()

    def set_ha_entity(self, entity):
        self.ha_entity = entity
   

class BlindDevice(XWebDevice):
    """Class for blind devices"""
    position: float = 0

    def __init__(self, uid: str, name: str, api):
        self.uid = uid
        self.name = name
        self._api = api

    def _set_position(self, value: int):
        if self.position == value:
            return
        self.position = value
        _LOGGER.debug(f"{self.uid}.position = {self.position} ({self.name}")
                     
    def update(self, data):
        if "POS" in data:
            self._set_position(100 - float(data["POS"]["value"] or 0))

        super().update(data)

    async def async_send_up(self):
        await self._api._send_command(f"write/{self.uid}/UP")

    async def async_send_down(self):
        await self._api._send_command(f"write/{self.uid}/DOWN")

    async def async_send_stop(self):
        await self._api._send_command(f"write/{self.uid}/STOP")

    async def async_send_position(self, position: float):
        await self._api._send_command(f"write/{self.uid}/SETPOS?value={100 - position}")

class ClimateDevice(XWebDevice):
    """Class for climate/heating devices"""
    current_temp: float = 0.0
    target_temp: float = 0.0
    heating_mode: int = 0 # 0:standard-HOME, 1:night-ECO, 2:comfort-COMFORT, 3:frost-AWAY

    def __init__(self, uid: str, name: str, api):
        self.uid = uid
        self.name = name
        self._api = api
       
    def _set_current_temp(self, value: float):
        if self.current_temp == value:
            return
        self.current_temp = value
        _LOGGER.debug(f"{self.uid}.current_temp = {self.current_temp} ({self.name})")   
    
    def _set_target_temp(self, value: float):
        if self.target_temp == value:
            return
        self.target_temp = value
        _LOGGER.debug(f"{self.uid}.target_temp = {self.target_temp} ({self.name})")
    
    def _set_heating_mode(self, value: int):
        if self.heating_mode == value:
            return
        self.heating_mode = value
        _LOGGER.debug(f"{self.uid}.heating_mode = {self.heating_mode} ({self.name})")

    async def async_send_heating_mode(self, heating_mode: int):
        if self.heating_mode == heating_mode:
            return
        self.heating_mode = heating_mode
        await self._api._send_command(f"write/{self.uid}/HEATINGMODE?value={heating_mode}")

    async def async_send_target_temp(self, target_temp: float):
        if self.target_temp == target_temp:
            return
        self.target_temp = target_temp
        await self._api._send_command(f"write/{self.uid}/TARGETVALUE?value={target_temp}")

    def update(self, data):
        if "CURRENTVALUE" in data:
            self._set_current_temp(float(data["CURRENTVALUE"]["value"]["#text"] or 0))

        if "TARGETVALUE" in data:
            self._set_target_temp(float(data["TARGETVALUE"]["value"]["#text"] or 0))

        if "HEATINGMODE" in data:
            self._set_heating_mode(int(data["HEATINGMODE"]["value"] or 0))

        super().update(data)

class LightDevice(XWebDevice):
    """Class for light and switches"""
    auto: bool = False
    power: bool = False
    manual: bool = False

    def __init__(self, uid: str, name: str, api):
        self.uid = uid
        self.name = name
        self._api = api

    def _set_auto(self, value: bool):
        if self.auto == value:
            return
        self.auto = value
        _LOGGER.debug(f"{self.uid}.auto = {self.auto} ({self.name})")
       
    def _set_power(self, value: bool):
        if self.power == value:
            return
        self.power = value
        _LOGGER.debug(f"{self.uid}.power = {self.power} ({self.name})")

    def _set_manual(self, value: bool):
        if self.manual == value:
            return
        self.manual = value
        _LOGGER.debug(f"{self.uid}.manual = {self.manual} ({self.name})")

    async def async_send_power(self, on: bool):
        if self.power == on:
            return
        self.power = on
        await self._api._send_command(f"write/{self.uid}/SWITCH?value={str(on).lower()}")

    def update(self, data):
        if "AUTO" in data:
            self._set_auto(data["AUTO"]["value"] == "true")

        if "POWER" in data:
            self._set_power(data["POWER"]["value"] == "true")
        
        if "MANUAL" in data:
            self._set_manual(data["MANUAL"]["value"] == "true")

        super().update(data)

class SensorDevice(XWebDevice):
    """Class for sensors"""
    value: float = 0.0
    unit: str = ""
    type: str = ""

    def __init__(self, uid: str, name: str, type: str, api):
        self.uid = uid
        self.name = name
        self.type = type
        self._api = api

    def _parse(self, val):
        if isinstance(val, str) or val is None:
            self.value =  float(val or 0)
        else:
            if "#text" in val:
                self.value =  float(val["#text"] or 0)
            if "@unit" in val:
                self.unit = val["@unit"]

    def update(self, data):
        json_str = json.dumps(data, indent=2)
        if "VALUE" in data:
            self._parse(data["VALUE"]["value"])
        elif "ANALOGUE_OUT" in data:
            self._parse(data["ANALOGUE_OUT"]["value"])
        elif "TEMPERATURE_OUT" in data:
            self._parse(data["TEMPERATURE_OUT"]["value"])
   
        super().update(data)

class XWebApi():
    """Provides access to xweb automation server from ssl energie"""

    def __init__(self, host, user, password):
        self._task = None
        self._host = host
        self._user = user
        self._password = password
        self._token = ""
        self._handle = ""
        self._expires = 0
        self._devices = {}
        self._counter = 0;
        self._lock = threading.RLock()
        _LOGGER.info(f"XWebApi initialized for host {self._host} user {self._user}")


    def _reset(self):
        """Rests token and handles on connection errors"""
        self._token = ""
        self._handle = ""
        self._expires = 0

    async def _get_token(self):
        """Fetch token from URL when expired"""
        ts = int(time.time() * 1000)

        if self._token  != "": # as far as I see self._expires needs not to be checked
            return self._token
        
        with self._lock:
            if self._token != "": # as far as I see self._expires needs not to be checked
                return self._token
            url = f"{self._host}/nxi/{ts}/login/{self._user}/" + hashlib.md5(f"{ts}{self._user}{self._password}".encode()).hexdigest()
            _LOGGER.info(f"Fetching token: {url}")
            try:
                async with aiohttp.ClientSession() as session:
                    async with session.get(url) as resp:
                        data = await resp.text()
                        dict = xmltodict.parse(data)
                        self._token = dict["response"]["login"]["@token"]
                        self._expires = int(dict["response"]["login"]["@expires"])
                        _LOGGER.info(f"Fetched token {self._token} TTL {self._expires - ts} ms")
                        return self._token
            except Exception as e:
                _LOGGER.error(f"Error fetching token: {e}")
                self._reset()
                raise e

    async def _get_response(self, urlSuffix):
        """queries URL with token"""
        url = f"{self._host}/nxi/{await self._get_token()}/{urlSuffix}"
        
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(url) as resp:
                    txt = await resp.text()
                    tree = xmltodict.parse(txt)
                    json_str = json.dumps(tree, indent=2)
                    _LOGGER.debug(f"fetching {url} -> {json_str}")
                    if "response" not in tree:
                        self._reset()
                        raise Exception(f"Invalid response {json_str}")
                    response = tree["response"]
                    if "@status" in response and response["@status"] == "0":
                        return response
                    self._reset()
                    raise Exception(f"Invalid status {json_str}")
        except Exception as e:
            _LOGGER.error(f"Error fetching url {url}: {e}")
            self._reset()
            raise e
        
    async def _send_command(self, urlSuffix):
        """queries URL with token"""
        url = f"{self._host}/nxi/{await self._get_token()}/{urlSuffix}"
        
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(url) as resp:
                    txt = await resp.text()
                    _LOGGER.info(f"Command {url} -> {txt}")
                    return txt
            _LOGGER.warn(f"Command URL {url} not implemented yet")
            return
        except Exception as e:
            _LOGGER.error(f"Error fetching url {url}: {e}")
            self._reset()
            raise e
        
    async def get_devices(self):
        """Reads the config page and populate the devices. This is done only once."""
        if len(self._devices) > 0:
            return self._devices
        
        _LOGGER.info("Fetching config page")
        response = await self._get_response("read/page")
        pageObj = response["page"]


        # iterate over all returned objects and add them to config
        for obj in pageObj["obj"]:
            self._add_obj(obj)

        for page in pageObj["page"]:
            for obj in page["obj"]:
                self._add_obj(obj)

        return self._devices
    


    async def _get_status_handle(self):
        """Reads the config (page) from the xweb server and registers the devices."""
        if len(self._handle) > 0:
            return self._handle
        
        devices = await self.get_devices()
        # now register all devices with its ids
        # you need the handle to query status updates
        keys = ",".join(devices.keys())
        response = await self._get_response(f"register?uids={keys}")
        self._handle = response["register"]["@handle"]
        _LOGGER.info(f"Registed {self._devices.__len__()} devices. Handle {self._handle}")
        return self._handle
    
    
    def _add_obj(self, obj):
        if obj is None:
            return
        type = obj["@type"].split(":")[0]
        uid = obj["@uid"]
        name = obj["@name"]
        if type == "v8tech.actuators.motorized.Blind":
            self._devices[uid] = BlindDevice(uid, name, self)
        elif type == "v8tech.heatinglogic":
            self._devices[uid] = ClimateDevice(uid, name, self)
        elif type == "v8tech.actuators.lights.Light" or type == "v8tech.actuators.Digital":
            self._devices[uid] = LightDevice(uid, name, self)
        elif type == "v8tech.sensors.tempsensor":
            self._devices[uid] = SensorDevice(uid, name, "°C", self)
        elif type == "v8tech.sensors.analogue":
            self._devices[uid] = SensorDevice(uid, name, "m/s", self)
        else:
            json_str = json.dumps(obj, indent=2)
            _LOGGER.warn(f"Unknown type {type} {json_str}")

    def _update_device(self, data):
        if "@uid" in data:
            uid = data["@uid"]
            if uid in self._devices:
                device = self._devices[uid]
                device.update(data)
            else:
                json_str = json.dumps(data, indent=2)
                _LOGGER.warn(f"Unknown uid {json_str}")

    async def update_states(self):
        with self._lock:
            self._counter += 1
            if self._counter > 1000:
                self._counter = 0
                self._handle = "" # renew handle every 1000 calls
            try:
                response = await self._get_response(f"update/{await self._get_status_handle()}?min=1000&max=2000")
                if "obj" in response:
                    values = response["obj"]
                    if isinstance(values, dict):
                        self._update_device(values)
                    elif isinstance(values, list):
                        for val in values:
                            self._update_device(val)
                    else:
                        _LOGGER.warn(f"Unknown obj {values}")
                                    
            except Exception as e:
                _LOGGER.error(f"Error updating states: {e}, {json_str}")
                self._reset()
                raise e
               
