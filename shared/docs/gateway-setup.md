# Gateway setup without Home Assistant

The gateways of `groundwater/`, `brook/lite/` and `brook/ultrasonic/` upload to **openSenseMap by themselves**. Home Assistant is optional: it is a nice extra for people who already run it, not a requirement.

## What the gateway sends

The gateway uploads the **raw measurement** under the sensor titles of the project convention (grouptag `citizen-brook-groundwater`), and no site data. The water level in m TAW and the depth below ground (m-mv) are calculated on the project map from the metadata in the box description. So if a well's ground level or a probe's height is corrected later, the old data is corrected with it, and nobody has to touch the gateway.

openSenseMap itself therefore shows the raw values (for example the water column above the probe), not the level.

| Project | openSenseMap sensor titles (exactly like this, unit in brackets) |
| :-- | :-- |
| `groundwater/` | `water_above_sensor` (m), `electrical_conductivity` (µS/cm), `water_temperature` (°C), `air_pressure` (hPa), `battery_voltage` (V) |
| `brook/lite/` | `water_above_sensor` (m), `water_temperature` (°C), `electrical_conductivity` (µS/cm), `air_temperature` (°C), `air_humidity` (%), `air_pressure` (hPa), `battery_voltage` (V) |
| `brook/ultrasonic/` | `distance_sensor_to_water` (m), `air_temperature` (°C), `air_humidity` (%), `air_pressure` (hPa), `battery_voltage` (V) |

`air_pressure` and `battery_voltage` are optional: a sensor you do not create on openSenseMap is simply not uploaded (the log shows a warning).

## Steps

1. **openSenseMap:** create a free account, click **New senseBox**, place the marker, choose the *manual* setup and add the sensors from the table above, **with exactly these titles**. Set the grouptag to `citizen-brook-groundwater` and put the metadata block of the convention in the box description. Copy the **senseBox ID** and the **access token**. You do **not** need the sensor IDs: the gateway looks them up by title.
2. **Flash** the gateway once over USB (see the project README). Wi-Fi, box ID and token may stay empty in `secrets.yaml`.
3. **Wi-Fi:** if the gateway cannot join a network, it opens its own hotspot (*Groundwater Gateway*, *Brook Lite Gateway* or *Brook US Gateway*, password = `ap_password`). Connect a phone to it; a page opens where you pick your Wi-Fi network and type its password. The gateway remembers it.
4. **Settings page:** open `http://<gateway-name>.local` (for example `http://brook-lite-gateway.local`) or the gateway's IP address from your router, user `admin`, password = `ap_password`. Fill in per station:
   * **openSenseMap Box ID** and **openSenseMap Access Token**;
   * for groundwater also the calibration (shunt resistance, zero offset, span, EC gain and offset) and the *Calibrated* switches, see `groundwater/docs/field-deployment-guide.md`.

   These values are stored in the gateway and survive power cuts and re-flashing. The values in `secrets.yaml` / the gateway YAML are only the **initial** values for the very first start.
5. Check the log on the same page: after the first packet you should see `Box …: N sensors found` and no upload warnings.

## With Home Assistant

Nothing changes: adopt the gateway under **Settings > Devices & Services > ESPHome** with the `api_encryption_key`. The same settings appear there as configuration entities, next to the readings and the level on the staff gauge / depth below ground that the gateway still calculates for local display.

## Limits

* One gateway firmware per participant: each participant builds their own (their own `lora_encryption_key`, node names and number of stations). A single ready-made firmware for everyone would give every gateway the same key and node names, so a gateway would also upload a neighbour's node to its own box.
* The number of stations per gateway is fixed in the gateway YAML (a package per station). For a network of tens of nodes spread over several farms, LoRaWAN (The Things Network, which openSenseMap supports directly) or MeshCore is the better path.
