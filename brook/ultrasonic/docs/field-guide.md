# Field Deployment & Calibration Guide (BROOK ULTRASONIC)

The ultrasonic station measures the **distance from the sensor face down to the water** and the gateway turns it
into a water level:

```
Water Level  =  H  −  Distance To Water
H = height of the sensor face above the zero of the staff gauge (editable in Home Assistant)
```

Everything is installed from the bank or from a bridge. **Nothing goes into the water**, and you never need to
stand in it. Ask the owner of the bridge, wall or bank (municipality, province, VMM, De Vlaamse Waterweg, a polder
or a farmer) and the waterway manager for permission before you mount anything.

![Installation over the brook](img/installation.svg)

---

## 1. How a reading works
Every 10 minutes the node wakes up, reads the battery and the BME280, switches the JSN-SR04T on, waits 0.3 s and
sends **7 pings** 120 ms apart. Pings with no echo, closer than 0.22 m (blind zone) or further than 4.5 m are
dropped; the **median** of the rest is corrected for the speed of sound (air temperature and humidity) and sent,
with the number of valid echoes and their spread. If fewer than 4 of 7 are valid, the distance is sent as
"unknown" and Home Assistant shows **No Echo**.

---

## 2. Pre-Deployment Bench Checklist
Do this at home, with the node on USB and the log open (`esphome logs esphome/nodes/brook-ultrasonic-node-1.yaml`
right after a reset; the node logs one line per reading at WARN level).

- [ ] **Board revision:** Vext and battery-divider polarity checked ([`shared/docs/heltec-v3.md`](../../../shared/docs/heltec-v3.md)); `vbat_ctrl_active_low` set.
- [ ] **Battery voltage** on the dashboard matches a multimeter within 0.05 V (adjust `vbat_scale`).
- [ ] **BME280** gives sensible values (room temperature ±1 °C, pressure ±1 hPa of a nearby weather station).
- [ ] **Ultrasonic:** point the transducer at the floor or a wall from **0.5, 1.0 and 2.0 m** (tape measure from
      the transducer face). *Distance To Water* matches within 1-2 cm, *Valid Echoes* is 7 (at least 6), *Echo Spread*
      below 1 cm.
- [ ] **Your mounting distance:** test once at the distance you will have in the field **plus 0.5 m** (low water).
      If *Valid Echoes* drops below 6, use the 5 V option ([`wiring.md`](wiring.md), section 3).
- [ ] **Blind zone:** hold a board at 15 cm: the reading must become *No Echo* (or the ping is dropped), not a
      wrong number.
- [ ] **Gateway:** receives every packet, *Node Online* turns on, the openSenseMap box shows the values.
- [ ] **Sleep current** measured (section 6) if you want a battery-life estimate.

> A hard floor gives a much stronger echo than water with ripples. If the bench test is marginal, the field will be worse.

---

## 3. Choosing the spot (the most important step)

The JSN-SR04T has a **wide beam: about 75° (±37.5°)** [R29], and it reports the **nearest** echo in that cone. At
height *h* above the water, the cone reaches the water in a circle of radius ≈ **0.77 × h**:

| Sensor face above (low) water | Radius of the "seen" circle on the water |
| :-: | :-: |
| 0.5 m | 0.4 m |
| 1.0 m | 0.8 m |
| 1.5 m | 1.2 m |
| 2.0 m | 1.5 m |
| 3.0 m | 2.3 m |

Inside that cone, **nothing may be closer to the sensor than the water**: no bank, reeds, branches, bridge pier,
railing, culvert edge or pipe. Echoes from the edge of the cone are weaker, but a hard wall can still win.

**Good spots**
* The middle of a **culvert outlet or a bridge** over a straight, open stretch with vertical or far-away walls.
* An **arm from a post** on the bank reaching **at least 0.8 × h** over the water (for h = 1 m: 0.8 m out).
* Calm water: upstream of a weir or bridge, not in a riffle or right below a drop (waves, foam, spray).

**Avoid**
* Overhanging vegetation that grows in summer (it will slowly "raise" the level). Plan to cut it, or pick another spot.
* Places where floating debris, ice or duckweed piles up against the bridge.
* Spots where people can reach the sensor easily.

**Height rules**
* The sensor face must stay **at least 0.30 m above the highest water you expect** (blind zone 0.22 m + margin).
  Look for flood marks, ask the waterway manager or local residents.
* But **as low as that rule allows**: a lower sensor sees a smaller circle and gets a stronger echo. Keep it below
  about **2.5-3 m** above low water at 3.3 V supply.

---

## 4. Installation Procedure

### Step 1: Mount the bracket or arm
Fix the bracket to the bridge or culvert wall, or set the post on the bank and fit the arm. It must not move:
1 mm of tilt or sag is 1 mm of level. Check it after the first storm.

### Step 2: Fit the transducer
* Push the transducer through an 18 mm hole in the holder plate, face **down**.
* Level the plate with a spirit level: the beam must point **straight down** (a few degrees off is fine on calm
  water, but tilted mounting over ripples loses echoes).
* Fit the rain hood (PVC pipe ≥ 10 cm diameter, ≤ 15 cm long) around it, open at the bottom. Its walls are inside
  the blind zone and do not echo; it keeps rain, snow and spider webs off the face.

### Step 3: Box, cables and air sensor
* Mount the box above flood level and **outside the cone**; lead the transducer cable to it with a drip loop.
* Hang the BME280 shield **next to the transducer** (same height, in the shade if possible), outside the cone.
* Insert charged batteries. The LED flashes at each wake-up.

### Step 4: Determine H (sensor height above gauge zero)
Wait for a reading in Home Assistant (*Brook Distance To Water*), then use one of these, best first:

1. **Existing staff gauge** in view (very common on bridges and culverts): read the gauge **at the moment the
   reading arrives**. `H = gauge reading + Distance To Water`. Repeat 2-3 times and average.
2. **Known reference height:** the waterway manager often knows the TAW height of the bridge deck or of a nearby
   gauge zero. Measure from that mark down to the sensor face with a tape and work out H in the same reference.
3. **Your own reference:** pick a fixed, permanent mark (top of the bridge deck, a bolt in the wall) and define it as
   your "gauge zero + X m". Write it down with a photo. The level is then relative, but every flood and dry spell is
   still comparable over the years.

Enter H in Home Assistant: **Settings > Devices > Brook Ultrasonic Gateway > Brook Sensor Height Above Gauge Zero**
(and in `secrets.yaml` as `station_1_sensor_height_m`, so a reflash keeps it).

**Cross-check the distance itself** (optional, from above): lower a weighted tape from the sensor face until it
just touches the water, and compare with *Distance To Water*. They should agree within 1-2 cm.

---

## 5. Calibration and checks
* **Offset:** compare *Water Level* with the staff gauge at **2-3 different water levels** (e.g. after rain and in a
  dry week). A constant difference: correct H. A difference that grows with distance: check the BME280 (temperature
  wrong or in the sun) and the mounting (tilted).
* There is **no span/scale setting**: the scale is the speed of sound, which the firmware corrects from the air
  temperature and humidity [R30].
* Note every check in a logbook (date, gauge reading, *Water Level*, *Valid Echoes*).

---

## 6. Power Budget (estimate, verify once per design)

| Item | Estimate |
| :-- | :-- |
| Awake per cycle | about 2.5 s (boot, BME280, 0.3 s warm-up + 7 × 0.12 s pings, 1.5 s radio) |
| Current while awake | about 40-60 mA (ESP32, radio, JSN-SR04T < 8 mA idle, ~30 mA peaks [R29]) |
| Energy per cycle | about 0.03-0.04 mAh |
| Sleep current | 0.05-0.2 mA (Heltec V3 board; measure it) |
| **Per day, 10-minute cycle** | **about 5-11 mAh** |
| Per day, 5-minute cycle | about 10-17 mAh |

* 2 × 3000 mAh in parallel (about 4800 mAh usable) lasts roughly **14-30 months** at 10 minutes (estimate;
  self-discharge and cold winters shorten it). The sleep current of the board decides most of the range: measure it.
* Measure it: a µA-capable meter in series with the battery for the sleep current; time the awake phase with the LED.
* Estimate: mAh per day = active mA × active s ÷ 3600 × readings per day + sleep mA × 24.

---

## 7. Field Troubleshooting Matrix

| Symptom | Likely cause | Fix |
| :-- | :-- | :-- |
| *No Echo* all the time, also on the bench | wiring (Trig/Echo swapped), echo divider used at 3.3 V, mode pad set, V2.0 board at 3.3 V | check `wiring.md` sections 1 and 3; log shows "Measurement start timed out" |
| *No Echo* only in the field | too high above the water, tilted, ripples/foam, spray | lower the sensor, level it, 5 V option, calmer spot |
| *No Echo* during a flood, with *Water Near Sensor* before it | water in the blind zone | expected: the level is above H − 0.22 m. *Water Near Sensor* stays on until a valid reading shows the water lower again. Mount higher if this happens often |
| Level **too high** and almost constant, does not follow rain | side echo from a bank, plants, a wall or a pier | clear the cone (section 3), move the arm further out, cut vegetation |
| Level jumps between two values | two reflectors at almost the same distance (water and an object) | as above; *Echo Spread* is large |
| *Valid Echoes* 4-6 and *Echo Spread* > 3 cm | wind ripples, rain, foam, weak echo | normal in storms; if permanent: lower mounting, hood, 5 V option |
| Level follows the day/night rhythm by 1-3 cm | BME280 in the sun or in the box, not next to the transducer | proper radiation shield, shade, next to the sensor |
| Level slowly drifts upward over weeks | growing vegetation, spider web or dirt on the face | clean the face, cut plants |
| Wrong in frost or snow | ice or snow on the transducer face; ice on the water is measured as the surface | clean the face; ice cover is a real "surface" |
| *Node Online* off | battery, radio range, gateway down | battery voltage history; gateway log; higher gateway antenna |
| Battery reads ~0 V | wrong `vbat_ctrl_active_low` for your board revision | set it, reflash |

---

## 8. Volunteer Maintenance
* **After every flood:** check that the bracket did not move and that no debris hangs in the cone; read the staff
  gauge and compare with *Water Level*.
* **Monthly:** look at *Valid Echoes* and *Echo Spread* on the dashboard; wipe the transducer face (soft cloth, no
  solvents), remove spider webs from the hood and the radiation shield.
* **Spring & Autumn:** open the box, swap the silica gel, check the battery voltage (recharge or replace below
  **3.4 V**), cut vegetation that grows into the cone.
* **Once per year:** check screws, the arm and the cable glands; repeat the 2-3 level check of section 5.
