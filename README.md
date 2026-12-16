# Water management: brook & groundwater citizen science

Open-source, low-cost monitoring stations built by volunteers: **Heltec WiFi LoRa 32 V3** (ESP32-S3 + SX1262) nodes in the field, raw LoRa to a gateway at home, data in **Home Assistant** and on public maps. All firmware is ESPHome YAML.

| Project | Folder | What it measures | Status |
| :-- | :-- | :-- | :-- |
| **Groundwater** | [`groundwater/`](groundwater/) | water table depth (TL-136 0-5 m), groundwater temperature, EC, optional BME280; hourly; openSenseMap | validates and compiles, not yet field-tested |
| **Brook lite** | [`brook/lite/`](brook/lite/) | water level on the staff gauge (TL-136 0-2 m), water temperature, EC, air temperature, humidity and pressure; every 10 min; openSenseMap | validates and compiles, not yet field-tested |
| **Brook ultrasonic** | [`brook/ultrasonic/`](brook/ultrasonic/) | water level from above (JSN-SR04T ultrasonic, nothing in the water), air temperature, humidity and pressure (BME280); every 10 min; openSenseMap | validates and compiles, not yet field-tested |
| **Brook full** ("De Meetbeek") | [`brook/full/`](brook/full/) | level (TL-136 + ultrasonic), water temperature, EC, turbidity, solar power, separate PM2.5/PM10 air node; MQTT | validates and compiles, not yet field-tested |
| **Project map** | [`map/`](map/) | map of the approved stations with levels in m TAW / m below ground and a history chart; WordPress plugin (shortcode) or standalone page | tested with sample data, not yet with live boxes |

Start with the README in the project folder: each one has its own BOM, wiring notes, field guide, ESPHome configs and Home Assistant dashboard. What `groundwater/`, `brook/lite/` and `brook/ultrasonic/` have in common (Heltec V3 board and radio setup, gateway base, openSenseMap upload, sensor inputs, formulas, and the docs on the board, cable splicing, EC calibration and references) lives once in [`shared/`](shared/).

For the agronomic background of the groundwater network (what the readings are used for, decision rules per season, pilot plan and reference tables), see [`groundwater/docs/background-field-crop-decisions.md`](groundwater/docs/background-field-crop-decisions.md).

## Which one do I build?
* **A well or piezometer** under farmland → `groundwater/`.
* **A brook, first station** → `brook/lite/`: the same simple hardware as the groundwater node, with a 0-2 m level sensor and a 10-minute cycle.
* **A brook where you may not or cannot enter the water** (no permit, deep or fast water, steep banks) → `brook/ultrasonic/`: a JSN-SR04T looks down from a bridge, culvert or arm; only the water level (plus air), the cheapest station (~€70-100 per node).
* **A brook, full research station** → `brook/full/` (more sensors, solar, more work to build and maintain).
* **Air quality / dust** → a dedicated [sensor.community](https://sensor.community) kit is the better choice; it has its own map and archive.

## Repository layout

```text
.github/
  workflows/esphome.yml     # CI: esphome config + compile for all projects
  scripts/dummy-secrets.sh  # fills secrets.yaml.example with test keys for CI
shared/                     # firmware packages and docs used by groundwater/ and brook/lite/
groundwater/                # from geert2/Groundwater-citizen-science-sensors-with-Lora-and-Home-Assistant-
brook/
  lite/                     # brook lite station
  ultrasonic/               # brook ultrasonic station (nothing in the water)
  full/                     # from geert2/citizen-science-Brook-monitoring-
LICENSE                     # MIT
```

The git history of both original repositories is kept: `git log -- groundwater/` and `git log -- brook/full/` show it.

## Secrets
Every project has an `esphome/secrets.yaml.example`. Copy it to `secrets.yaml` in the same folder (it is git-ignored) and fill it in. Never commit a real `secrets.yaml`.

## Roadmap
Next stage: a LoRaWAN node firmware for The Things Network, so participants no longer need their own gateway. See [`ROADMAP.md`](ROADMAP.md).

## Contributing
* One pull request per project where possible; CI checks every config on every push.
* Field reports (what worked, what broke, real battery life) are very welcome as issues.

## Licence
MIT, see [`LICENSE`](LICENSE).
