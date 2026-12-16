# Home Assistant (brook ultrasonic)

* `dashboard-card.yaml` - Lovelace card: gauges for the water level and the echo quality, node health, a 48-hour
  graph for storm events and 7-day graphs.

The **gateway** calculates the *Water Level* on the staff gauge itself and exposes an editable
**Sensor Height Above Gauge Zero** number (H). If the bracket is moved or re-mounted, determine the new H
(field guide, section 4, step 4) and change that number in Home Assistant
(Settings > Devices > Brook Ultrasonic Gateway); no reflashing is needed.

Entities (prefix `Brook`):

| Entity | Meaning |
| :-- | :-- |
| `Water Level` | metres on the staff gauge (H − distance to water) |
| `Distance To Water` | from the sensor face down to the water, median of the valid pings, speed-of-sound corrected |
| `Valid Echoes` | valid pings in the last reading (of 7); below 4 the level is unknown |
| `Echo Spread` | max − min of the valid pings (m): waves, rain, foam or a side echo when large |
| `Air Temperature`, `Air Humidity`, `Air Pressure` | BME280 in the radiation shield next to the sensor |
| `Battery Voltage` | node battery (diagnostic) |
| `Node Online` | false after 35 min without a packet |
| `Water Near Sensor` | the water is less than 0.40 m from the sensor (flood); the level may be higher than shown. Stays on through *No Echo* until a valid reading shows the water lower again |
| `No Echo` | the last reading had no usable echo (unknown, not on, when the node skipped measuring because of a low battery) |
| `Packet Counter`, `Readings Lost`, `Node Resets` | diagnostics: lost packets and node restarts after a power loss |

Useful automations:
* "Water Level above *x* m" (your local flood warning level from the staff gauge)
* "Water Near Sensor turns on" (flood reaching the sensor)
* "Water Level rose more than 0.2 m in 1 hour" (use a *derivative* helper on *Water Level*)
* "No Echo on for more than 1 hour" (something in the beam, or ice/snow on the sensor)
* "Node Online turns off for 10 minutes", "Battery Voltage below 3.5 V"
