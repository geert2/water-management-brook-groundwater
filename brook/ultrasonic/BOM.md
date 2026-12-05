# Bill of Materials (BOM) & Sourcing Guide - BROOK ULTRASONIC

> Brook ultrasonic station: water level from above (JSN-SR04T) plus air temperature, humidity and pressure (BME280). **Nothing goes into the water.** No TL-136, boost converter, shunt, DS18B20 or EC probe (those are in `../lite/`).

Prices are approximate (including VAT) from Benelux/EU electronics suppliers. Most links are the same as in [`../lite/BOM.md`](../lite/BOM.md) (checked on 26 November 2026); the JSN-SR04T link was checked on 5 December 2026. Prices and stock change; links are examples, not endorsements.

---

## 1. Field Node (~€72 - €100, plus ~€15 - €40 mounting)
One per measuring point. With the gateway (section 2) the first station is about **€95** at the lower end of the price ranges (compare: brook lite ≈ €130, groundwater ≈ €115).

| Status | Component | Exact Specification | Qty | Approx. Cost | Where to Buy (BE / NL / EU) |
| :--- | :--- | :--- | :---: | :---: | :--- |
| [ ] | **Microcontroller** | Heltec WiFi LoRa 32 V3 (**868 MHz** EU version, ESP32-S3 + SX1262). Note the revision on the silkscreen (V3.0, V3.1 or V3.2): it decides the battery-divider polarity | 1 | €21 - €25 | [TinyTronics](https://www.tinytronics.nl/en/development-boards/microcontroller-boards/with-lora/heltec-wifi-lora-32-esp32-s3-sx1262-with-0.96-inch-oled-display) (~€21), [Otronic](https://www.otronic.nl/en/heltec-wifi-lora-32v3-esp32s3-sx1262-lora-node-mes.html) (~€25) |
| [ ] | **Ultrasonic sensor** | **JSN-SR04T, version 3.0** (printed on the board: "JSN-SR04T-3.0"), waterproof transducer on a ~2.5 m cable + control board. V3.0 is specified for 3.0-5.5 V and 20-600 cm [R29]; a V2.0 needs the 5 V option (`docs/wiring.md`) | 1 | €9 - €12 | [TinyTronics](https://www.tinytronics.nl/shop/en/sensors/distance/waterproof-ultrasonic-sensor-jsn-sr04t) (€9, version not stated: check the photo or ask), eBay / AliExpress "JSN-SR04T-3.0" |
| [ ] | **BME280 module** | BME280 breakout, 3.3 V, I²C (4 pins). Check it is a real BME280 (with humidity) and not a BMP280: the humidity is used in the speed-of-sound correction | 1 | €4 - €6 | [TinyTronics](https://www.tinytronics.nl/en/sensors/air/pressure/bme280-digital-barometer-pressure-and-humidity-sensor-module), [Otronic](https://www.otronic.nl/en/3-in-1-sensor-temperature-humidity-and-air-pressure-3-3v-i2c-and-spi-bosch-bme280), [Gotron](https://www.gotron.be/bme280-temperatuur-luchtvochtigheid-en-luchtdruksensor.html) |
| [ ] | **Radiation shield** | Small louvred (Stevenson-type) shield, or a DIY stack of white plant saucers; plus 4-core cable (≤ 1 m) | 1 | €0 - €15 | [Amazon.nl 10-plate shield](https://www.amazon.nl/thermometerhut-stralingsscherm-weerstation-geventileerde-stralingsschild/dp/B087QC6NC8), [Ambient Weather WH31-SRS](https://www.amazon.nl/Ambient-Weather-WH31-SRS-Zonnestralingsschild-Sensoren/dp/B09T4QDBN3), or DIY (€0-5) |
| [ ] | **Echo resistor** | 1 kΩ, 1/4 W (in series with the echo line) | 1 | €0.10 | Otronic [10× 1 kΩ](https://www.otronic.nl/nl/10x-weerstand-1k-ohm-1-4-watt-5.html) |
| [ ] | **Batteries & Holder** | 2 × **protected** 18650 Li-Ion cells (3000 mAh+), **in parallel** (1S2P), + 2-cell holder | 2 | €16 - €24 | Cells: [NKON Keeppower 18650 3500 mAh protected](https://www.nkon.nl/en/keeppower-18650-3500-li-ion.html) (~€10 each); holder: [TinyTronics 2× with wires per cell](https://www.tinytronics.nl/en/power/battery-holders-and-clips/18650/2x-18650-battery-holder-leaf-spring-contacts-wires-per-cell) |
| [ ] | **Waterproof Enclosure** | IP65 junction box (approx. 150 × 110 × 70 mm) | 1 | €7 - €9 | [Gotron G313MF 171×121×55 IP65](https://www.gotron.be/waterbestendige-abs-behuizing-met-montageflens-donkergrijs-171x121x55mm.html), [TinyTronics Kradex 176×126×57 IP65](https://www.tinytronics.nl/en/tools-and-mounting/enclosures/universal/kradex-enclosure-176x126x57mm-ip65-grey-z74jh-tm-abs) |
| [ ] | **Cable Glands** | **IP67/IP68** nylon cable glands M12 (3-6.5 mm): transducer cable, BME280 cable | 2 | €1.20 | [TinyTronics M12 3-6.5 mm](https://www.tinytronics.nl/en/tools-and-mounting/installation-and-mounting-material/cable-glands/cable-gland-m12-3mm-6.5mm) (€0.60) |
| [ ] | **Desiccant** | Silica gel packets (10-20 g) | 2 | €1 | Amazon.com.be: [wisedry 60 × 5 g](https://www.amazon.com.be/-/en/wisedry-Desiccant-Moisture-Indicator-Absorber/dp/B078WQ92V3) |
| [ ] | **Assembly parts** | Small perfboard, 2-way screw terminals (battery), hook-up wire, standoffs, cable ties | 1 set | €3 - €6 | Otronic: [perfboard 7×9 cm](https://www.otronic.nl/nl/experimenteer-prototyping-printplaat-7x9cm-groen.html), [2-way screw terminal KF301](https://www.otronic.nl/en/screw-terminal-2-way-straight-kf301-2p-5mm.html) |

*Optional range:* external 868 MHz antenna with bulkhead SMA pigtail (€6 - €9).

*Optional 5 V supply* (only if the bench test shows weak echoes at your distance, or for a JSN-SR04T V2.0): MT3608 boost module set to **5.0 V** (€2) + 2 kΩ resistor for the echo divider (€0.10). See [`docs/wiring.md`](docs/wiring.md) section 3.

### Mounting (~€15 - €40)

| Status | Part | Notes | Approx. Cost | Where |
| :--- | :--- | :--- | :---: | :--- |
| [ ] | **Arm or bracket** | Galvanised or stainless angle bracket / wall bracket for a bridge or culvert wall, **or** a post on the bank with a horizontal arm (wood or aluminium) reaching over the water. It must not flex or rotate in the wind | €8 - €25 | Hubo, Brico, Gamma |
| [ ] | **Transducer holder** | Piece of PVC plate or a 20 mm conduit clip with an **18 mm hole**: the transducer pushes through and is held by its rim. Level it with a spirit level | €1 - €3 | Hubo, Brico |
| [ ] | **Rain hood** *(recommended)* | Short PVC pipe, **≥ 10 cm diameter, ≤ 15 cm long**, around the transducer, open at the bottom. Shorter than the blind zone, so its walls do not echo | €3 - €6 | Hubo, Brico (pipe offcut) |
| [ ] | **Stainless screws, clamps, cable ties (UV-resistant)** | | €3 - €6 | Hubo, Brico |
| [ ] | **Staff gauge** *(if none exists)* | Enamelled water-level staff (peilschaal), 1-2 m. Fixing it needs work in or at the water: **only with permission**, or rely on an existing gauge or another reference (field guide, section 4) | €30 - €80 | [TopEmaille enamel staff, 115 cm](https://www.qualityenamelsigns.co.uk/emaille-peilschaal-standaard-peilschaal) |

---

## 2. Gateway (~€25, the same as for `brook/lite/` and `groundwater/`)
One indoor gateway receives all stations (see the README, "One gateway for all").

| Status | Component | Exact Specification | Qty | Approx. Cost | Where to Buy |
| :--- | :--- | :--- | :---: | :---: | :--- |
| [ ] | **Microcontroller** | Heltec WiFi LoRa 32 V3 (868 MHz) with its antenna | 1 | €21 - €25 | as above |
| [ ] | **Power** | USB-C phone charger (5 V, ≥ 1 A) and cable | 1 | €0 - €8 | any (a spare one is fine) |

*Optional range:* place the gateway high (attic, window facing the brook) or use an external 868 MHz antenna.

---

## 3. Tools & consumables
* Soldering iron, solder, heat-shrink, multimeter (for the board-revision check and the battery calibration).
* Spirit level, tape measure (5 m), a weighted tape or a folding rule (to measure down to the water at installation).
* USB-C cable for flashing.
