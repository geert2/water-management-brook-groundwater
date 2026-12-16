# De Meetbeek ULTRASONIC: brook water level without touching the water (ESP32 + LoRa)

> **Brook ultrasonic station** (`brook/ultrasonic/`): the cheapest and simplest station in this repository.
> Two sensors, **nothing in the water**: a **JSN-SR04T** waterproof ultrasonic sensor looks down at the water
> surface from a bridge, culvert wall or an arm over the bank, and a **BME280** measures air temperature,
> humidity and pressure (and corrects the speed of sound).

Use it where you **may not or cannot enter the water**: no permit to place anything in the watercourse, a deep or
fast brook, steep banks, or simply to keep the build and the maintenance as light as possible.

Compared with [`../lite/`](../lite/), it has **no** TL-136 pressure probe, 18 V boost converter, stilling pipe,
DS18B20 or EC probe. So it measures **only the water level** (plus the air), but there is nothing to foul,
nothing to splice under water and nothing to pull out of the brook after a flood.

A battery-powered node sends its readings over raw LoRa (869.525 MHz) to a gateway at home that feeds
**Home Assistant** and the public **openSenseMap** map, exactly like `brook/lite/`.

> **Status:** the ESPHome configs validate and compile (ESPHome 2026.11.2); CI (in the repository root) re-checks
> both on every push. They have **not yet been tested on hardware**. Bench-test the node first (field guide, section 2).

---

## What it measures

| Quantity | Sensor | Where | Unit |
| :-- | :-- | :-- | :-- |
| Water level | JSN-SR04T ultrasonic (V3.0), median of 7 pings, speed of sound corrected | 0.3-3 m above the water, pointing straight down | m on the staff gauge |
| Distance to the water *(raw)* | same | | m |
| Echo quality *(diagnostic)* | valid pings (of 7) and their spread | | count, m |
| Air temperature | BME280 | radiation shield next to the sensor | °C |
| Air humidity | BME280 | radiation shield | % RH |
| Air pressure | BME280 | radiation shield | hPa |
| Battery voltage *(diagnostic)* | onboard divider | node | V |

What to expect: about **±1-2 cm** on calm water after checking against the staff gauge (the sensor itself is
±1 cm [R29]); more with wind ripples, rain or foam. That is enough to follow every storm, flood wave and dry spell.

### Why the BME280 matters here
Sound travels about 0.6 m/s faster per °C [R30]. ESPHome converts the echo time with a fixed 343 m/s (20 °C), so
without correction a reading at 0 °C is **3.5 % too long**: 5 cm at 1.5 m, and the "level" would follow the air
temperature every day and night. The node corrects every reading with the BME280 temperature and humidity.

## Key features
* **Nothing in the water:** install and maintain everything from the bank or the bridge.
* **Level against the staff gauge:** the gateway subtracts the measured distance from an editable
  *Sensor Height Above Gauge Zero*. If the bracket moves, change one number on the gateway's web page or in Home Assistant; no reflashing. (This level is for local display; openSenseMap gets the raw distance.)
* **Robust reading:** 7 pings per reading, median of the valid ones, blind-zone and range checks; the number
  of valid echoes and their spread are sent along, so a bad mounting spot shows up on the dashboard.
* **Flags:** *Water Near Sensor* (flood reaching the sensor's blind zone; stays on while the water is in the blind zone and the readings are *No Echo*) and *No Echo*. Diagnostics: *Readings Lost* and *Node Resets* from a packet counter, as on the other stations.
* **Bare minimum hardware:** both sensors run from the Heltec's switched 3.3 V (`Vext`); one resistor. No boost
  converter, no shunt, no level shifter. About **€70-100** per node (see [`BOM.md`](BOM.md)).
* **Battery life:** sensors are only powered for about 1.5 s per cycle. Estimate **14-30 months** on
  2 × 18650 in parallel at a 10-minute cycle; **measure it** (field guide, section 6).

---

## Repository structure

```text
brook/ultrasonic/
├── README.md                          # This file
├── BOM.md                             # Shopping list (~€70-100 per node + mounting)
├── LICENSE.txt                        # MIT
├── .gitignore                         # Excludes secrets.yaml and build caches
├── docs/
│   ├── field-guide.md                 # Bench test, mounting, calibration, troubleshooting, power
│   ├── wiring.md                      # JSN-SR04T, BME280, pinout, 5 V option
│   ├── img/                           # Wiring and installation diagrams (SVG)
│   └── CHANGES.md                     # Change log
├── esphome/
│   ├── secrets.yaml.example           # Wi-Fi, keys, sensor height & openSenseMap IDs
│   ├── sync-secrets.sh                # Copies secrets.yaml next to every config
│   ├── gateway/
│   │   ├── brook-ultrasonic-gateway.yaml  # LoRa receiver + openSenseMap uploader
│   │   └── station-package.yaml       # Everything for ONE station (reusable)
│   └── nodes/
│       ├── common-ultrasonic-node.yaml    # Node firmware
│       └── brook-ultrasonic-node-1.yaml   # Node settings
└── home-assistant/
    ├── dashboard-card.yaml            # Lovelace card
    └── README.md
```

Shared with `groundwater/` and `brook/lite/` and kept in [`../../shared/`](../../shared/): the Heltec V3 board,
LoRa radio, gateway base and openSenseMap upload, the formulas (`water_calc.h`, including the speed-of-sound
correction), and the docs on the Heltec V3 and the references.

---

## Quickstart

### 1. Parts & hardware
* Follow **[`BOM.md`](BOM.md)**. Buy the **JSN-SR04T V3.0** (it is specified down to 3.0 V [R29]).
* Wire it as in **[`docs/wiring.md`](docs/wiring.md)**: four wires to the JSN-SR04T board, four to the BME280.

![Node wiring overview](docs/img/node-wiring.svg)

#### Heltec V3 pinout

| Component | Pin / wire | Heltec V3 pin | Notes |
| :--- | :--- | :--- | :--- |
| **JSN-SR04T board** | `5V` (VCC) / `GND` | `Vext` (3.3 V) / `GND` | Board in the box; only the transducer on its 2.5 m cable goes outside. |
| | `Trig` | `GPIO6` | direct |
| | `Echo` | `GPIO7` | through **1 kΩ**. At 3.3 V supply the echo is 3.3 V: **no** voltage divider (a divider would make it too low). |
| **BME280** | `VIN` / `GND` / `SDA` / `SCL` | `Vext` / `GND` / `GPIO41` / `GPIO42` | 3.3 V module, address `0x76` (or `0x77`, set `bme280_address`). In a radiation shield, cable < 1 m. |

*`GPIO1` reads the battery. The divider is enabled by `GPIO37`: **LOW on V3/V3.1, HIGH on V3.2**
(`vbat_ctrl_active_low`, see [`shared/docs/heltec-v3.md`](../../shared/docs/heltec-v3.md)). `GPIO35` is the status LED.*

### 2. Register the station on openSenseMap
1. Create a free account at **openSenseMap.org** and click **New senseBox** (manual setup).
2. Place the marker, set the grouptag `citizen-brook-groundwater` and add these custom sensors, **with exactly these titles**:
   * `distance_sensor_to_water` (unit `m`)
   * `air_temperature` (unit `°C`)
   * `air_humidity` (unit `%`)
   * `air_pressure` (unit `hPa`)
   * `battery_voltage` (unit `V`, optional)
3. Copy the **senseBox ID** and the **access token**. You do not need the sensor IDs: the gateway looks them up by title.

The gateway uploads the **raw** measurement; the level in m TAW is calculated on the project map from the metadata in the box description. See **[gateway setup](../../shared/docs/gateway-setup.md)**.

### 3. Configure & flash
1. Copy `esphome/secrets.yaml.example` to `esphome/secrets.yaml` and fill it in. Wi-Fi, openSenseMap box ID and token may stay empty: you can set them later on the gateway (hotspot and web page, see [gateway setup](../../shared/docs/gateway-setup.md)).
2. Run `esphome/sync-secrets.sh` (ESPHome only reads `secrets.yaml` from the folder of the config it builds).
3. **Gateway:** `esphome run esphome/gateway/brook-ultrasonic-gateway.yaml` on the indoor Heltec V3 via USB-C.
4. **Node:** `esphome run esphome/nodes/brook-ultrasonic-node-1.yaml`. The node sleeps right after each reading:
   hold **BOOT** while pressing **RST** to re-flash over USB later.

### 4. Install & calibrate
Follow the **[field guide](docs/field-guide.md)**: bench test, choose a spot with a clear cone of view below the
sensor, mount the sensor level and pointing straight down, measure the **sensor height above gauge zero**, and
mount the BME280 in its shield next to it. **Ask the owner of the bridge or bank and the waterway manager for
permission first.**

![Installation over the brook](docs/img/installation.svg)

### 5. Optional: Home Assistant
Not needed: the gateway uploads to openSenseMap on its own, and its settings are on its web page ([gateway setup](../../shared/docs/gateway-setup.md)). If you run Home Assistant:
1. Adopt `brook-ultrasonic-gateway` under **Settings > Devices & Services > ESPHome** (use the `api_encryption_key`).
2. Paste `home-assistant/dashboard-card.yaml` into a manual card (check the entity IDs first).

---

## Changing the measuring interval
Set `sleep_minutes` in `esphome/nodes/brook-ultrasonic-node-1.yaml` (default `"10"`) and `offline_after_ms` in
the gateway to about 3.5 × the cycle.

## Adding a second station
1. Duplicate `esphome/nodes/brook-ultrasonic-node-1.yaml` with a new `node_name`.
2. Add `station_2_*` entries to `esphome/secrets.yaml`.
3. In `esphome/gateway/brook-ultrasonic-gateway.yaml` add an `s2_*` substitution block, a provider under
   `packet_transport:` and a package entry under `packages:` (copy the station 1 lines, give it its own `st_label`).

## One gateway for all
`groundwater/`, `brook/lite/` and `brook/ultrasonic/` use the same gateway base, and both brook stations use 869.525 MHz. To
receive an ultrasonic node on an existing `brook/lite` gateway, add to that gateway: the provider
`brook-ultrasonic-node-1` under `packet_transport:`, the `station_*` secrets, and a package
`!include ../../../ultrasonic/esphome/gateway/station-package.yaml` (path from `brook/lite/esphome/gateway/`) with its `vars:` (use `st: s2` and a different
`st_label`, e.g. `"Bridge"`). The station package does not clash with the lite one because every ID starts with `st`.

## Relation to the other stations
| | `brook/ultrasonic/` | `brook/lite/` | `brook/full/` |
| :-- | :-- | :-- | :-- |
| In the water | **nothing** | TL-136, DS18B20, EC probe in a stilling pipe | same + turbidity |
| Level | ultrasonic, from above | pressure, from below | both (cross-check) |
| Water temperature / EC | no | yes | yes |
| Floods | blind when the water is within ~22 cm of the sensor | flagged above 2 m | both |
| Node cost | ~€70-100 | ~€111-151 | ~€190 |

An ultrasonic station next to a lite station on the same brook is also a cheap way to cross-check the TL-136.

## Sources
See **[`shared/docs/REFERENCES.md`](../../shared/docs/REFERENCES.md)** ([R29] JSN-SR04T, [R30] speed of sound).

## Known limitations
* **Wide beam:** about 75° (±37.5°) [R29]. The sensor reports the **nearest** echo in that cone: a bank, plants,
  a bridge pier or a railing closer than the water gives a reading that is too short (level too high). Choosing the
  spot (field guide, section 4) is the most important step.
* **Blind zone:** nothing closer than about 22 cm can be measured [R29]. Mount the sensor at least 30 cm above the
  highest water you expect; during a bigger flood the station shows *Water Near Sensor* and then *No Echo*.
* **3.3 V supply:** within the V3.0 specification, but users report weaker echoes than at 5 V [R29]. At more than
  about 2-3 m, or with a V2.0 module, use the 5 V option in `docs/wiring.md`.
* **Air temperature along the path:** the BME280 measures in its shield; on a sunny day the air just above the water
  can differ by a few °C (≈0.2 % per °C: 3 mm per °C at 1.5 m).
* **Rain, snow, ice, spider webs, condensation** on the transducer face disturb the echo; the median, the
  *Valid Echoes* count and the *Echo Spread* show it. A short hood helps (field guide).
* **Dry brook:** when the water is gone the sensor measures the bed; the level then shows the bed height.
* One transmission per cycle, no acknowledgement: a lost frame is a lost reading (*Node Online* shows longer outages).
* `packet_transport` encryption is a shared passphrase without authentication.
* The BME280 is ±1 °C / ±3 % RH / ±1 hPa [R24]; without a proper radiation shield the air temperature reads too
  high in the sun (and the level correction follows it).

## Licence
MIT. Contributions and field reports are welcome.
