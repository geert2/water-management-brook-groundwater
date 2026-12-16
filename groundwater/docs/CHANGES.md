# Changes after the technical review

## EC read with the 18 V loop off (16 December 2026)
* Same measurement order as `brook/lite/`: BME280, water temperature and **EC are read first, with the boost converter off**, so no loop current flows in the water while the EC probe is excited. Then the boost converter is switched on, the TL-136 gets `warmup` to settle, the depth is read and the boost converter is switched off again. The DS18B20 converts in the background meanwhile.
* `ds18b20_wait` is replaced by `ds18b20_wait_rest` (default 0 ms; only needed if you set `warmup` below 800 ms). If you set `ds18b20_wait` in a node file, remove it.
* The boost converter is on only for `warmup` plus the depth reading (about 1 s) instead of `warmup` + 900 ms.

Validated and compiled with ESPHome 2026.11.1 (ESP ADC and ADS1115 nodes). Not tested on hardware.

## Gateway without Home Assistant, raw values to openSenseMap (13 December 2026)
* **Home Assistant is optional.** The gateway no longer reboots every 15 minutes when no Home Assistant connects (`api: reboot_timeout: 0s`). It uploads to openSenseMap on its own.
* **Settings on the gateway's web page** (`web_server`, user `admin`, password = `ap_password`): openSenseMap box ID and access token per station, plus the calibration (*Shunt Resistance*, *Depth Zero Offset*, *Depth Span Scale*, *EC Gain*, *EC Offset* and the *Calibrated* switches), so a recalibration no longer needs a re-flash. They are stored in the gateway and survive re-flashing; the values in `secrets.yaml` / the gateway YAML are only the initial values. Wi-Fi can be set through the existing hotspot (captive portal).
* **No sensor IDs any more:** the gateway looks them up by title (`GET /boxes/<box>/sensors`). Remove the `*_osem_*_id` lines from your `secrets.yaml`.
* **Raw values with the convention titles** (grouptag `citizen-brook-groundwater`): `water_above_sensor`, `electrical_conductivity`, `water_temperature`, `air_pressure`, `battery_voltage`. The level (depth below ground) is still calculated on the gateway for local display, but no longer uploaded: the project map calculates it from the box description. **Rename the sensors of an existing box** on openSenseMap to these titles.
* See `shared/docs/gateway-setup.md`.

## Boost switch shared with brook/lite (26 November 2026)
* **Through-hole switch:** the switch is now a **BC327 PNP + BC337 NPN** transistor pair (10 kΩ, 470 Ω, 4.7 kΩ, 100 kΩ), all normal-legged parts from Otronic. The SMD AO3401A needed hard-to-get adapters and the through-hole NDP6020P is discontinued. The old AO3401A + 2N7000 version still works; firmware unchanged.
* The `GPIO7` output now comes from `shared/esphome/heltec-v3/boost-switch.yaml`; the switch diagram moved to `shared/docs/img/`, with a new guide `shared/docs/boost-switch.md` (parts, 2N7000 alternative, soldering the SOT-23 MOSFET on an adapter, bench test). Firmware unchanged (`esphome config` renders identically).

Validated with ESPHome 2026.10.2 (`esphome config`, zero warnings) for both nodes and the gateway. The C++ was **not** compiled here and nothing has been tested on hardware.


## Shared parts moved to `shared/` (24 November 2026)
* The board, LoRa radio, Vext / battery / LED outputs, I²C and 1-Wire buses, battery sensor and deep sleep now come from `shared/esphome/heltec-v3/node-base.yaml`; the gateway's Wi-Fi, API, OTA and radio from `shared/esphome/gateway/gateway-base.yaml`.
* `esphome/nodes/depth-adc-esp.yaml` and `depth-adc-ads1115.yaml` moved to `shared/esphome/sensors/tl136-adc-esp.yaml` and `tl136-adc-ads1115.yaml`; the EC input to `shared/esphome/sensors/ec-sen0244-adc.yaml`. **Update the `depth_adc:` line** in any node file you made yourself.
* The level and EC formulas are functions in `shared/esphome/include/water_calc.h` (same results).
* The openSenseMap upload script is shared (`shared/esphome/gateway/opensensemap.yaml`) and takes lists of sensor IDs, values and decimals.
* `docs/REFERENCES.md` moved to `shared/docs/REFERENCES.md`; the cable splicing, EC calibration and board-revision check are in `shared/docs/`, the field guide and wiring notes link to them.
* Checked by rendering every config with `esphome config` before and after: the only differences are the shared formulas, the upload call and the header include. CI compiles node and gateway.

## Build blockers fixed
* `sx126x`: added `hw_version` and `modulation`, renamed `output_power` to `pa_power`, `coding_rate` to `CR_4_5`, added `tcxo_voltage: 1_8V` (Heltec V3 TCXO on DIO3) and `crc_enable`.
* Removed the unsupported ADC option `sample_duration`; use `samples` + `sampling_mode`.
* Gateway `packet_transport`: the key moved from the top level to each provider.
* Gateway sensors: added `internal: false`; `headers:` renamed `request_headers:`.
* Fixed the unescaped quotes in the openSenseMap JSON (now a raw string literal).
* `secrets.yaml` must sit next to each config: added `esphome/sync-secrets.sh` and documented it.

## Functional bugs fixed
* Gateway sensors now map to the node's broadcast IDs via `remote_id` (they never matched before).
* The node now sends explicitly (`update_interval: never` + `component.update: lora_transport`); before, it went to sleep before the first broadcast.
* DS18B20 is given time to convert; EC temperature compensation now uses the real temperature.
* Battery divider enabled with GPIO37 LOW (it was driven HIGH); battery is read before the boost loads the cell.
* The gateway depth is recomputed when the column value arrives, so the upload no longer uses the previous hour's value.
* openSenseMap `Authorization` header now sends the raw box token (no `Bearer`); NaN values are skipped instead of corrupting the JSON; HTTP errors are logged.
* LoRa radio is put to sleep before deep sleep; transmit wait is 1.5 s; broadcast IDs are shortened.

## Electrical / measurement changes
* Shunt **100 Ω** by default (160 Ω gives 3.2 V at 20 mA, above the ADC range; it still works below about 4.8 m, see `docs/wiring.md`); `shunt_ohm` is configurable. The valid current window is 3.5-22 mA.
* Added protection network (1 kΩ + 3.6 V zener + 100 nF) and a boost-input capacitor to the BOM and `docs/wiring.md`.
* Per-node `zero_offset_m`, `span_scale`, `ec_gain`, `ec_offset` substitutions instead of editing the shared file.
* True two-point EC calibration procedure; EC wiring corrected to two cores for the probe.
* Breather vent for the enclosure; hanging line instead of hanging from the cables.

## Power
* Lower CPU clock (80 MHz), WARN-level logging, ESP-IDF framework, random 0-30 s wake-up jitter.
* Low-battery mode (< 3.4 V): report voltage only, sleep 6 h.
* Sensor power (`Vext`, including the boost converter) is now on for roughly 2 s per cycle instead of 3.5 s, about 40 % less active energy. Further gains need a separate boost switch and a measured `warmup`.
* README claim reworded to "roughly 1-2 years, measure it".

## Gateway / Home Assistant
* One reusable `well-package.yaml` per well (add a well in about 15 lines).
* Editable *Sensor Depth Below Ground* number per well, *Water Below Sensor* and *Node Online* entities.
* The duplicate Home Assistant template sensor was removed; the dashboard covers both wells, uses `secondary_info: last-updated` and corrected gauge bands.
* Gateway: fallback hotspot, captive portal, Wi-Fi signal sensor. OTA is encrypted with the API key.
* GitHub Actions workflow validating all configs.

## BME280 (added on request)
* Optional BME280 on a separate I²C bus (`GPIO41/42`), powered from `Vext`; sends enclosure temperature, air pressure and humidity (+3 values per packet).
* Gateway exposes them per well; dashboard shows them (humidity as a desiccant check).

## ADS1115 option (added on request)
* `esphome/nodes/depth-adc-esp.yaml` (default) and `depth-adc-ads1115.yaml` (differential A0-A1, 16 sps) provide the `depth_voltage` sensor; the node file chooses one. `water-well-node-example-ads1115.yaml` is a ready example.

## Start-up fix (found while adding the BME280/ADS1115)
* The DS18B20, BME280 and ADS1115 are detected **once during start-up**, but `Vext` was only switched on later by the measurement script, so they would not have been found (the temperature probe included, which was also true of the original design). `Vext` is now switched on at boot priority 750 (after the GPIO output exists, before sensors are set up), with a 30 ms power-up delay.
* Side effect: the battery is now read with the boost converter already running, so the reading sags slightly (roughly tens of mV). Calibrate `vbat_scale` against a multimeter.

## Diagrams
* `docs/img/` holds four SVG diagrams (node wiring overview, depth front end with ESP ADC and with ADS1115, well installation) embedded in the README, `docs/wiring.md` and the field guide.

## Source check (17 November 2026)
* All sources are listed in [`REFERENCES.md`](../../shared/docs/REFERENCES.md) (now in `shared/docs/`), with what was read, what was only seen in search results and what is still unverified.
* **Correction:** the battery-divider enable on GPIO37 is active LOW on Heltec V3/V3.1 but **active HIGH on V3.2**. It is now the `vbat_ctrl_active_low` setting (default V3.2). Vext polarity on V3.2 could not be confirmed and is the `vext_active_low` setting.
* The low-battery mode now ignores readings below 2 V, so a wrong divider setting cannot lock a node into 6-hour sleep.
* **Correction:** TL-136 supply is listed as 12 to 32 V, not 9 to 12 V. EC sensor accuracy is ±10 % of full scale. The input capacitor on the boost converter is a precaution (the MT3608 has soft start).
* `[R#]` tags added in the YAML comments, README, BOM, wiring notes and field guide.

## Ideas taken from the Meetbeek set (20 November 2026)
Compared with the Grote Beek set (`meetbeek`), four things were adopted. All four configs still pass `esphome config` with zero warnings; nothing was tested on hardware.
* **Calibration in the gateway.** The node now sends the raw shunt voltage (`vd`) and raw EC voltage (`ve`); `water-well-gateway.yaml` holds `wN_shunt_ohm`, `wN_zero_offset_m`, `wN_span_scale`, `wN_ec_gain`, `wN_ec_offset`. Recalibrating is a gateway re-flash over Wi-Fi, not a USB visit. The node substitutions `shunt_ohm`, `zero_offset_m`, `span_scale`, `ec_gain`, `ec_offset` no longer exist.
* **Packet counter, loss and reset counters.** The node sends a counter (`n`, kept in RTC memory through deep sleep). The gateway counts gaps (*Readings Lost*) and counter restarts (*Node Resets*). The counter also starts the gateway's calculation and the openSenseMap upload.
* **QC flags.** New *QC Flags* sensor per well (bits: 1 loop out of range, 2 EC invalid, 4 temperature invalid, 8 battery low, 16 EC uncalibrated, 32 depth uncalibrated) and a `ec_max_us` limit (2000 µS/cm) above which EC is not published or uploaded. Home Assistant card and README updated.
* **MOSFET switch for the MT3608** (`GPIO7`, AO3401 + 2N7002, input from the battery). The loop no longer loads the Vext rail. New diagram `docs/img/boost-switch.svg`; the overview diagram, wiring notes, BOM and field guide are updated. `warmup` default changed from 700 ms to 1000 ms to give the loop time to settle (verify on the bench).
* Not adopted: the second (duplicate) transmission, the ultrasonic cross-check and the turbidity sensor (not relevant for a well), and the 869.525 MHz sub-band (the 868.1 MHz settings stay; see the Meetbeek review notes).
* Entities that changed: *Water Column Height* and *Electrical Conductivity* are now calculated in the gateway (same names, so Home Assistant history continues). New diagnostic entities: *Depth Shunt Voltage*, *EC Raw Voltage*, *Packet Counter*, *Level Loop Current*, *QC Flags*, *Readings Lost*, *Node Resets*.
* **Rewiring needed** if you already built a node: move the MT3608 input from `Vext` to the MOSFET output and wire `GPIO7`.

## Compile fixes (21 November 2026)
The configs had only been checked with `esphome config`. The first real `esphome compile` found two C++ errors:
* Node: `esp_random()` is not declared in ESPHome lambdas; the sleep jitter now uses `random_uint32()`.
* Gateway: request header lambdas must return `const char*`; the `Authorization` header now returns `token.c_str()`.
* Added the `.gitignore` and the GitHub Actions workflow that the README already referred to. The workflow validates all configs and also compiles node 1, the ADS1115 example node and the gateway.

## Gateway calibration branch brought up to date (24 November 2026)
* The calibration / packet counter / QC flags / boost switch changes above (20 November) were merged with the compile fixes and the move into `water-management-brook-groundwater`, and are now compiled by the root CI.
* **Boost switch timing:** the MT3608 is no longer switched on at boot. It is switched on after the battery reading, so the battery voltage (and the low-battery decision) is measured without the 18 V loop load; the TL-136 then gets `warmup` to settle.

## Not implemented (ideas)
* Double transmission / acknowledgements, rolling codes, node maintenance mode with Wi-Fi OTA.
* `createdAt` timestamps on openSenseMap uploads and retry queue.
* Confirm the dashboard entity IDs and the openSenseMap authentication against your own box (the openSenseMap API has been changing).
