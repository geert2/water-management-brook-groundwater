# Wiring Notes (BROOK ULTRASONIC): JSN-SR04T, BME280, Power and Pinout

The whole node is four wires to the JSN-SR04T board, four to the BME280 and the battery. Both sensors run from the
Heltec's own switched 3.3 V output (`Vext`), which the firmware switches off during deep sleep.

## Overview: whole node

![Node wiring overview](img/node-wiring.svg)

## 1. JSN-SR04T (ultrasonic level)

```
Heltec V3                         JSN-SR04T-3.0 board (in the box)
Vext (3.3 V) ───────────────────► 5V / VCC
GND ────────────────────────────► GND
GPIO6 ──────────────────────────► Trig
GPIO7 ◄────── 1 kΩ ─────────────  Echo
                                  transducer cable (2.5 m) ──► gland ──► transducer over the water
```

* **Use a V3.0 board** (printed on the PCB). It is specified for **3.0-5.5 V** [R29]. At 3.3 V the echo output is
  3.3 V, so it goes straight to `GPIO7`; the 1 kΩ only limits the current if something goes wrong.
* **No voltage divider at 3.3 V.** The 1 kΩ / 2 kΩ divider of the full station is for a 5 V supply; at 3.3 V it
  would drop the echo to about 2.2 V, below the ESP32's "high" level, and every ping would time out.
* **Mode:** leave the mode pad (`M1`/`M2`, or `R19`/`R27` on older boards) **open**: the default mode 0 is the
  trigger/echo pulse mode that ESPHome's `ultrasonic` sensor uses.
* The pin labelled `5V` is just VCC; it accepts 3.3 V on V3.0.
* The **board is not waterproof** [R29]: keep it in the box. Only the transducer, on its own cable, goes outside.
  Do not shorten or extend the transducer cable: it is part of the tuned 40 kHz circuit.
* The trigger pulse is 20 µs (`us_pulse`), which users report to be more reliable than 10 µs at 3.3 V [R29].

## 2. BME280 (air temperature, humidity and pressure)

```
Vext ──► VIN      GND ──► GND      GPIO41 ──► SDA      GPIO42 ──► SCL
```

* 3.3 V module, address `0x76` (SDO to GND, most cheap modules) or `0x77`: set `bme280_address` in the node file.
* Mount it in the radiation shield **next to the ultrasonic sensor**, not in the box: it must measure the air the
  sound travels through. Cable < 1 m (the bus runs at 50 kHz, which tolerates that).
* Its temperature and humidity correct the speed of sound (`shared/esphome/include/water_calc.h`, [R30]).

## 3. Option: 5 V supply (weak echoes, long distances, V2.0 boards)

If the bench test (field guide, section 2) shows fewer than 6 of 7 valid echoes at your mounting distance, or you
have a V2.0 board (which needs 5 V), power the JSN-SR04T from 5 V:

```
Vext (3.3 V) ──► MT3608 IN+ ; MT3608 OUT+ set to 5.0 V ──► JSN-SR04T VCC
GND ──────────► MT3608 IN- / OUT- ──────────────────────► JSN-SR04T GND

Echo ──► 1 kΩ ──┬──► GPIO7
                │
               2 kΩ
                │
               GND          (5 V × 2/3 = 3.3 V)
```

* Set the MT3608 to 5.0 V **before** connecting the sensor (multimeter on `OUT+`).
* Now the **divider is required**: a 5 V echo straight into `GPIO7` can damage the ESP32-S3.
* The MT3608 is fed from `Vext`, so it is off during deep sleep; no firmware change is needed.
* Some boards are reported to output a 3.3 V echo even at 5 V supply; then the divider makes it too low. Check the
  echo level with a multimeter or scope on the bench (it should read about 3.3 V on `GPIO7` during a pulse;
  a multimeter shows a lower average).

## 4. Pin summary

| Heltec V3 pin | Connected to | Notes |
| :-- | :-- | :-- |
| `Vext` | JSN-SR04T VCC, BME280 VIN | switched 3.3 V, off during sleep (`GPIO36`, polarity `vext_active_low`) |
| `GND` | JSN-SR04T GND, BME280 GND, battery − | |
| `GPIO6` | JSN-SR04T Trig | `us_trigger_pin` |
| `GPIO7` | JSN-SR04T Echo through 1 kΩ | `us_echo_pin` |
| `GPIO41` / `GPIO42` | BME280 SDA / SCL | separate I²C bus, not the OLED bus |
| `GPIO1` | battery divider (onboard) | enabled by `GPIO37` |
| `GPIO37` | battery divider enable | **LOW on V3/V3.1, HIGH on V3.2** (`vbat_ctrl_active_low`) |
| `GPIO35` | status LED (onboard) | flashes at each wake-up |
| battery connector | 2 × 18650 in parallel | |

### Board revision check (do this once per board)
See [`shared/docs/heltec-v3.md`](../../../shared/docs/heltec-v3.md): check the Vext polarity and the battery-divider
polarity with a multimeter before the first field run.

## 5. Enclosure
* IP65 box on the bracket or post, **above the highest flood level** and out of the transducer's view.
* Two cable glands at the **bottom**: transducer cable and BME280 cable. Drip loops on both cables.
* Silica gel inside; swap it in spring and autumn.
* No breather vent is needed (there is no vented cable as in `../lite/`).
