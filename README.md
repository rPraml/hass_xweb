![License][license-shield]](LICENSE.md)

# XWeb integration

_Integrate your automation next.controller pro in Home-Assistant_

This component allows you to integrate the XWeb interface in Home-Assistant.

If you have a  [next.controller pro](https://www.ssl-energie.de/wp-content/uploads/2017/05/Datenblatt_next.controller_pro-NEU.pdf), you can integrate the XWeb interface in Home-Assistant.

The component supports auto discovery of lights,heating-logic and blinds

## Installation

You need to configure ip, username and password in your *configuration.yaml*:

```yaml
x_web:
  host: "http://<your_controller_ip>"
  user: "admin"
  password: "<your_controller_password>"
```