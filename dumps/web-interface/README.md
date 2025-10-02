This directory contains resources, that helped me to develop this extension

# Web-Interface

The [web-interface](web-interface) directory contains a dump of the XWeb Webinterface. It was taken with `wget -m http://xweb-ip/xweb`.

The API itself is very easy. All requests _can_ be `GET` requests.

1. Fetch session token with `http://xweb-ip/nxi/{ts}/login/{user}/{hash}`
   
   - `ts` is the current timestamp (e.g. `1759431303700`)
   - `user` the username (e.g. `admin`)
   - `hash` is computed as follow: `md5("{ts}{user}{password}")` (encoded as hex)
   
   You will get an XML like this:
   ```xml
   <?xml version="1.0" encoding="UTF-8"?>
   <response ts="1759431303700" status="0"><login token="ABC123" expires="1759431543700" user="admin" lang="de" country="" timezone="Europe/Berlin"/></response>
   ```
   
   All subsequent URLs use the following URL prefix: `http://xweb-ip/nxi/{token}`

2. Fetch the configuration page `http://xweb-ip/nxi/{token}/read/page`
   
   Extract the device ids and additional infos

3. Register the devices, for which you want to get notifications on updates.
   
   Call URL `http://xweb-ip/nxi/{token}/register?uids={uids}`. `uids` is a comma separated list of device ids.

   Now you get a handle.

4. Poll for updates on `http://192.168.178.222/nxi/{token}/update/{handle}`

   This endpoint returns the delta of device states from the last call. 
   
   - The first call returns all states
   - subsequent calls returns the delta (or nothing)

   This endpoint uses long polling. This means, a request can take up to 10 seconds, but the request returns immediately, if there are new states in the controller.

   This allows to visualize key presses etc. on real devices instantly in Home-Assistant 

It seems, that `token` and `handle` will not expire.