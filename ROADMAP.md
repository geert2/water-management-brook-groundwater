# Roadmap

## Stage 1 (now): raw LoRa to an own gateway

Each participant has their own gateway (Heltec V3) and their own nodes, linked with ESPHome `packet_transport` over raw LoRa (869.525 / 868.1 MHz). The gateway uploads to openSenseMap; Home Assistant is optional. This is the simplest way to start: no network subscription, no external infrastructure.

**Limits that show up as the network grows:** every gateway has a fixed list of stations in its YAML, a gateway cannot be shared between participants (same key and node names would mix up data), and every participant needs a gateway at home within range of their nodes. For a "real success" (about ten farmers, twenty wells, ten brooks or ditches) that becomes unworkable.

## Stage 2 (next): LoRaWAN via The Things Network

A second node firmware that sends over **LoRaWAN** to **The Things Network (TTN)**, next to (not instead of) the stage-1 firmware. A participant picks one per node.

### Why
* **No own gateway needed** where a TTN gateway is in range. One gateway, anyone's, serves every node around it; one extra gateway placed by the project serves a whole area.
* **openSenseMap has a TTN integration**: data goes from TTN straight to the box, no gateway web page or upload code.
* **Adding a node** is a registration in the TTN console, not a YAML change and re-flash of a gateway.
* Same sensor titles and raw values as stage 1 (project convention, grouptag `citizen-brook-groundwater`), so the project map does not change.

### How (researched 13 December 2026)
ESPHome itself has no LoRaWAN stack: its `sx126x` / `sx127x` components are raw LoRa only. Three ways, in order of preference:

1. **Stay in ESPHome with the external component [`lorawan-for-esphome`](https://github.com/moellere/lorawan-for-esphome)** (MIT, RadioLib inside). It does OTAA join, keeps the session and DevNonces in flash, supports SX1262, ESP-IDF, ESPHome's `deep_sleep` (one uplink per wake) and binds any ESPHome sensor into a compact typed payload, with a matching decoder. Our sensor packages could stay as they are; only `packet_transport` is replaced. **But:** it is pre-alpha (v0.1.0, October 2026), one maintainer, tested on hardware only in **US915** on a Heltec **V4**; EU868 compiles but has never transmitted, and the Heltec V3 is not tested. Its deep-sleep mode (wait up to 10 s for the sensors, uplink, sleep) must be fitted to our own measuring script (boost switch, warm-up). It needs its own SPI bus (fine on the Heltec V3). Plan: a bench test on a V3 with EU868 against TTN, then report back upstream.
2. **Plain C++ with RadioLib** (Arduino / PlatformIO), if option 1 does not hold. RadioLib's LoRaWAN stack is used with TTN on EU868 and there are Heltec V3 examples. The sensor code is rewritten in C++ (formulas from `shared/esphome/include/water_calc.h` can be reused); we lose ESPHome's YAML convenience.
3. **A separate certified LoRaWAN modem** (RAK3172 or Seeed LoRa-E5/Wio-E5, STM32WL) on a UART, driven from ESPHome with AT commands. The most robust stack (certified, EU868 proven on TTN), and ESPHome stays; but it is extra hardware (~€10-15) and the Heltec's own radio goes unused (a plain ESP32-S3 board would do).

Common to all three:
* **Payload:** a compact binary payload (about 12-20 bytes) and a TTN payload formatter that turns it into the convention's sensor titles for openSenseMap. Where calibration now lives on the gateway (groundwater), it moves to the formatter or to the node.
* **Keys per node** (DevEUI, JoinEUI, AppKey) are compiled in: one build per node, flashed over USB (or ESP Web Tools). Do not full-erase on a re-flash, or flush the DevNonces in the TTN console.
* **Both radios on one node** (raw LoRa *and* LoRaWAN) is possible but not planned: double airtime and battery use, two paths to maintain.

### Measuring interval
TTN's fair-use policy allows about **30 s of airtime per node per day**. With a ~15-byte payload (approximate airtime per message):

| Spreading factor | Airtime | Every 10 min (144/day) | Every hour (24/day) |
| :-- | :-- | :-- | :-- |
| SF7 | ~0.06 s | ~9 s ✓ | ~1.5 s ✓ |
| SF9 | ~0.2 s | ~30 s ✗ | ~5 s ✓ |
| SF10 | ~0.37 s | ~53 s ✗ | ~9 s ✓ |
| SF12 | ~1.3 s | ✗ | ~31 s (borderline) |

* **Brooks: once an hour.** That is far more than the data available today (none) and fits TTN even with a weak link. The cost: the peak of a fast storm response can fall between two readings. If that matters for a site, measure every 10 minutes and send the hourly maximum and minimum along with the last value (one message per hour).
* **Wells: once an hour or less** (every 2-6 hours is enough for groundwater, which changes slowly). Lower frequency also means longer battery life.

### Order of work
1. Check TTN coverage around the pilot sites (TTN Mapper / TTN console). Where there is none, place one project gateway (about €70-150) at a high point.
2. **Groundwater node** first: hourly or slower, simplest payload, most tolerant of airtime limits.
3. Brook lite and brook ultrasonic nodes, hourly.
4. Payload formatter + openSenseMap TTN integration, documented step by step for participants.
5. Field test next to a stage-1 node on the same site to compare data and battery life.

### Later (stage 3, if needed)
MeshCore or another mesh where neither a TTN gateway nor a home gateway is within reach.
