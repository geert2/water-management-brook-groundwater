# Changes

## Gateway without Home Assistant, raw values to openSenseMap (13 December 2026)
* **Home Assistant is optional.** The gateway no longer reboots every 15 minutes when no Home Assistant connects (`api: reboot_timeout: 0s`). It uploads to openSenseMap on its own.
* **Settings on the gateway's web page** (`web_server`, user `admin`, password = `ap_password`): openSenseMap box ID and access token per station. They are stored in the gateway and survive re-flashing; the values in `secrets.yaml` / the gateway YAML are only the initial values. Wi-Fi can be set through the existing hotspot (captive portal).
* **No sensor IDs any more:** the gateway looks them up by title (`GET /boxes/<box>/sensors`). Remove the `*_osem_*_id` lines from your `secrets.yaml`.
* **Raw values with the convention titles** (grouptag `citizen-brook-groundwater`): `distance_sensor_to_water`, `air_temperature`, `air_humidity`, `air_pressure`, `battery_voltage`. The level on the staff gauge is still calculated on the gateway for local display, but no longer uploaded: the project map calculates it from the box description. **Rename the sensors of an existing box** on openSenseMap to these titles.
* See `shared/docs/gateway-setup.md`.

## First version (5 December 2026)
* New station `brook/ultrasonic/`: water level from above with a **JSN-SR04T** (V3.0) ultrasonic sensor and air
  temperature, humidity and pressure with a **BME280**. Nothing in the water.
* Both sensors on `Vext` (3.3 V); echo straight to `GPIO7` through 1 kΩ, trigger on `GPIO6`. Optional 5 V supply
  with an MT3608 and a 1 kΩ / 2 kΩ divider (`docs/wiring.md` section 3).
* 7 pings per reading, median of the valid ones (blind zone 0.22 m, max 4.5 m, at least 4 valid), corrected for the
  speed of sound with the BME280 temperature and humidity. The number of valid echoes and their spread are sent.
* Gateway: *Water Level* = editable *Sensor Height Above Gauge Zero* − *Distance To Water*; flags *Water Near Sensor*
  and *No Echo*; openSenseMap upload of level, air temperature, humidity and pressure.
* Shared code: speed-of-sound correction and median helper added to `shared/esphome/include/water_calc.h`
  (`speed_of_sound_ms()`, `ultrasonic_corrected_m()`, `median_valid_m()`); the existing functions are unchanged.
  References [R29] (JSN-SR04T) and [R30] (speed of sound) added to `shared/docs/REFERENCES.md`.
* Validated and compiled with ESPHome 2026.11.2; added to CI. **Not yet tested on hardware.**
