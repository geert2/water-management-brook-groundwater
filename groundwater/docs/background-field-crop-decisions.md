# Real-time groundwater for field and crop decisions

*Background and project proposal, version of 11 December 2026. Copied from the project's working document; all thresholds are starting values to calibrate, not prescriptions.*

## Summary

We propose a citizen-science network of low-cost groundwater sensors that tells farmers, field by field, **how many days a crop still has before it loses contact with the groundwater**. That one number drives the main decisions: when to hold water back, when to work the land, when to irrigate, and which crop to grow where.

- **Why now:** rain is more erratic and evapotranspiration higher. In 2026 East Flanders banned pumping from most small watercourses, while official shallow-groundwater monitoring in our area has shrunk to one campaign a year.
- **What we build:** hourly groundwater sensors (TL-136 water level plus water temperature and EC, LoRa radio), one per hydrologically uniform zone on sandy soil and more on loam or uneven fields. The data feed a daily water balance and a traffic light per field.
- **What we test:** a one-season pilot on 3–5 fields in Deinze/Nevele, Lievegem and Zulte, logging every decision against the indicator and refining thresholds over winter 2027–28.
- **What we need:** partner farmers, a project partner for funding (LEADER Meetjesland-Leievallei, #Regiokracht in 2027), and access to INBO probe series for validation.

All thresholds in this document are starting values to calibrate per field, not prescriptions. The annexes hold the reference figures.

## 1. Context

Farmers in the sandy and sandy-loam region around Deinze, Aalter, Lievegem and Zulte face wetter winters, drier summers and less reliable water, while real-time groundwater data for their fields barely exists.

- **Volatile weather:** heavy rain events alternate with long dry spells; summer evapotranspiration keeps rising.
- **Water restrictions:** in 2026 the governor of East Flanders banned pumping from non-navigable watercourses, from 15 zones in May to 85 of 141 zones on 14 July.
- **Large natural swing:** shallow wells (≤ 5 m) with at least 5 years of data swing a median 0.74 m per year (Deinze/Nevele 0.97 m). The lowest level since 2016 is a median 2.0 m below surface (Annex D).
- **Sparse monitoring:** the VMM phreatic network has measured only once a year since 2024, and twice-yearly readings underestimate the yearly swing by 15–54%. In the second half of 2026 only three deep VMM wells reported in DOV. The 22 INBO probes in Zulte and 15 around Deinze/Knesselare appear active in Watina, but their data are not public.
- **Policy push:** controlled drainage is mandatory for new or renewed drainage in designated zones since 1 July 2025. The OP-PEIL project found that the biggest gap is long, dense field measurements (Annex E).

Capillary rise from groundwater can supply a third to half of a crop's water, but only while the water table is close enough to the roots. Knowing when that contact is lost is the core of this proposal.

## 2. The core indicator

Each field gets one number every day: the days left before the crop loses contact with the groundwater.

**Contact depth** is the deepest water table at which the crop still gets water from below. It is the effective rooting depth plus the critical capillary rise distance (zk) of the soil:

```math
D_{contact} = D_{roots}(t) + z_k
```

**Days to loss of contact** follow from the current depth and how fast it falls, corrected for the weather forecast:

```math
T_{contact} = \frac{D_{contact} - D_{GW}}{r_{fall}}
```

where D\_GW is the measured depth below surface and r\_fall the fall rate in cm/day. When the water table is steady or rising (r\_fall ≤ 0) there is no countdown: the field stays green while D\_GW is above the contact depth. Today's fall rate comes straight from the last 3–7 days of sensor data. For the forecast, the fall rate follows from a simple water balance:

```math
r_{fall} \approx \frac{ET_{c,gw} - P_{eff} + q_{drain} + q_{lat}}{10 \cdot S_y}
```

with all fluxes in mm/day and r\_fall in cm/day:

- **ET\_c,gw:** the part of crop water use drawn from groundwater, about 2 mm/day with the water table at the contact depth (that is how zk is defined, Annex B1), more when it is shallower, up to the full ETc. Full crop water use ETc is in Annex G.
- **P\_eff:** rain that reaches the water table after the root zone is refilled.
- **q\_drain:** outflow to drains and ditches; near zero with drains raised in summer.
- **q\_lat:** net lateral outflow, including drawdown from nearby irrigation or other wells in the shallow aquifer (Annex B2); small in an open field, not near a pumping well.
- **Sy:** specific yield of the soil (Annex B3). The lower Sy, the faster the water table moves per mm.

Once contact is lost, the root zone is the only buffer. Days of buffer = easily available water (Annex B3) divided by ETc (Annex G).

**Check against regional data.** On sand (Sy 0.25), 2 mm/day of capillary supply alone lowers the water table 0.8 cm/day. The regional median swing of 0.74 m over a summer of about 150 days is 0.5 cm/day: the same order of magnitude (Annex D).

**Worked example: potato on sand (Z) in July**

1. **Contact depth:** effective roots 35 cm + zk 70 cm = 105 cm (Annex A, B1).
2. **Now:** water table at 85 cm, so 20 cm of margin.
3. **Fall rate:** ETc 4.0 mm/day (Annex G), of which about 2 mm/day from groundwater; no rain; drains raised. r\_fall = 2 / (10 × 0.25) = 0.8 cm/day (Sy from Annex B3).
4. **Days to loss of contact:** 20 / 0.8 = 25 days. A shower that brings 10 mm to the water table lifts it about 4 cm and buys about 5 days.
5. **After loss of contact:** about 9 mm easily available in the root zone, 2–3 days at 4 mm/day (Annex B3). Irrigation is due within days of the light turning red; size the round to the root-zone deficit at that moment (typically 10–20 mm on sand), never more than the root zone holds (about 25 mm), or the rest drains below the roots.

The same potato on light sandy loam (P) keeps contact down to 195 cm, but its water table falls faster (Sy 0.12: 1.7 cm/day for the same 2 mm/day), and its root zone holds about 45 mm.

Three points matter in practice:

- **Roots grow during the season.** Maize and beet sit at 20–30 cm in May and reach full depth around July, so D\_roots(t) is time-dependent.
- **The soil sets the zk.** It ranges from 70 cm in sand to 160 cm or more in light sandy loam (Annex B). A plough pan, iron pan or podzol B-horizon can stop roots at 30–40 cm whatever the crop.
- **Depth is relative to the surface.** One sensor gives the water table in m TAW; subtracting the 1 m terrain model of Flanders (DHM) gives the depth for every spot in the field, so a sand ridge loses contact first.

## 3. Decision rules through the season

The indicator feeds nine decisions; the triggers are starting values for sandy soils, to calibrate per field in the pilot.

| Period | Decision | Trigger (depth below surface) | Why, with the numbers behind it | Tables |
| --- | --- | --- | --- | --- |
| Nov–Mar | Hold water back: raise controlled drains and weirs | Field work done and water table deeper than \~0.5 m | Every 10 mm kept raises the water table about 4 cm on sand and 7–10 cm on light sandy loam; OP-PEIL saw under 10 mm drain loss vs \~170 mm in dry 2025 | B3, E |
| Feb–Apr | Lower drain level 1–2 weeks before tillage or sowing | Water table shallower than \~0.5 m and wet forecast | Towards drains water flows about 1 m/day in sand, so the water table near drains drops within days; on loam it takes weeks | B2 |
| Apr–May | Go/no-go for sowing and field traffic | Water table deeper than \~0.5–0.6 m (loamy sand) | Bearing capacity | – |
| Jun–Sep | Time irrigation | Plan at fewer than 7 days to loss of contact (section 2) with a rain deficit over the next 7 days (orange); irrigate once contact is lost (red), not while the crop still reaches the groundwater | Groundwater supplies about 2 mm/day at the contact depth, more when shallower, of the 3.0–4.2 mm/day a full crop uses | 2, A, G |
| Jun–Sep | Size irrigation | One round = the current root-zone deficit, at most the root zone's plant-available water | Potato on sand: about 25 mm; on light sandy loam about 45 mm. More drains below the roots | B3 |
| After a storm | Reopen drains, keep machines off, delay nitrogen | Rise faster than 5 cm/day or water table within 0.3 m | 5 cm/day is about 12 mm net recharge on sand, about 6 mm on light sandy loam | B3 |
| Spring and autumn | Delay fertiliser on wet fields | Water table shallower than \~0.5 m | Leaching and denitrification risk | – |
| During pumping bans | Send scarce water to fields that lost contact first | Ban in force; rank fields by days of root-zone buffer left (easily available water ÷ ETc) | Sand fields with shallow-rooted crops run out in 2–3 days; sandy loam lasts about twice as long | B3, G |
| Autumn (rotation) | Choose the crop per field | Field's own summer low (GLG) compared with each crop's contact depth | Grow deep-rooters where the water table drops furthest; mind subsoil depletion after a dry winter | A, C, F |

## 4. Sensor network design

On sand, one sensor per hydrologically uniform zone is usually enough; loam, uneven ground and drained fields need more.

**Density**

- **Sand (Z, S):** the water table is flat and smooth between drains, so one sensor can cover a zone of several fields with the same soil, drainage and ditch level.
- **More sensors where:** there is relief (sand ridge next to a hollow), perched water above loam lenses or an iron pan, drains, ditches or an irrigation well nearby, different drainage regimes side by side, or loam, clay and polder soils.
- **Test it:** run two sensors in one zone for a season. If their difference stays constant, one is enough. Check with a dipper at several spots in the field.

**Placement**

- Midway between drains and away from the ditch for a representative level, or deliberately at the critical spot: the highest part loses contact first, the lowest gets too wet first.
- On a controlled-drainage field, measure on the field and some tens of metres away: OP-PEIL found a 25 cm higher setting changed deeper groundwater by only 2–3 cm.

**Hardware**

- **Sensor:** TL-136 pressure transducer, 4–20 mA, powered at 18 V by the boost converter, 5 m vented cable. Options per measuring point are in the table below. Range 0–3 m for most sites, 0–4 m in Deinze/Nevele or on sand ridges, 0–2 m in tubes up to 2 m. Mount 20–30 cm below the lowest expected level. Error 0.2–0.5% of full scale (6–15 mm at 0–3 m).
- **Node:** Heltec V3 (ESP32 + SX1262) with ESPHome, deep sleep, boost converter switched by a BC327/BC337 transistor stage (see [`wiring.md`](wiring.md)). The node sends raw voltages; calibration and quality flags live in the gateway. A packet counter tracks lost readings and resets.
- **Radio:** raw LoRa point-to-point within range of our own gateway. Beyond range, in this order: raise the antenna (pole 1.5–2 m, gateway on a roof or silo), a higher spreading factor, LoRaWAN via TTN with an outdoor gateway at a farm with internet, and MeshCore only if a local repeater network emerges. The antenna matters more than the protocol: the stock Heltec stubby loses up to about 10 dB, so use a tuned 2–3 dBi rod outside the box on the pole, and at the gateway a 5–6 dBi fibreglass omni as high as possible (attic or roof), with the Heltec right at the antenna and a lightning arrester. Legal limits: 25 mW ERP in 868.0–868.6 MHz (usually 1% duty cycle), 500 mW ERP at 10% duty cycle in 869.4–869.65 MHz (about 8 dB more link budget). On TTN, the fair-use limit of 30 s airtime per day allows hourly readings up to SF11.
- **Interval:** hourly. Twice-yearly readings miss 15–54% of the yearly swing.

**Sensor options per measuring point**

All stations use the same Heltec V3 node and gateway; the designs are in the project repository and validate and compile, but none is field-tested yet.

| Measuring point | Sensor | What it measures | Interval | Cost per node |
| --- | --- | --- | --- | --- |
| Well or piezometer ([`groundwater/`](../)) | TL-136 pressure transducer, read by the ESP32 ADC or, more accurately, a 16-bit ADS1115 | Water table depth | Hourly | €90–110 |
| Same node | DS18B20 probe and an analog EC probe, EC compensated to 25 °C | Groundwater temperature and EC (recharge, fertiliser leaching) | Hourly | included |
| Same node, optional | BME280 in the box | Air pressure, box temperature and humidity (desiccant check) | Hourly | €4–6 |
| Every well | Manual dip meter | Control reading at installation and at least every quarter | Manual | €15–40 per group |
| Brook or ditch, sensor in the water ([`brook/lite/`](../../brook/lite/)) | TL-136 0–2 m, water temperature, EC, BME280 | Water level on the staff gauge | 10 min | similar to a well node |
| Brook or ditch, nothing in the water ([`brook/ultrasonic/`](../../brook/ultrasonic/)) | JSN-SR04T ultrasonic sensor looking down from a bridge, culvert or arm, plus BME280 to correct the speed of sound | Water level, air temperature, humidity, pressure | 10 min | €70–100 |
| Brook research station ([`brook/full/`](../../brook/full/)) | TL-136 and ultrasonic, water temperature, EC, turbidity, solar power, separate dust node | Level and water quality | 10 min | higher |

A brook or ditch station next to a pilot field shows the outlet level that drainage (q\_drain) depends on. The ultrasonic station needs no permit to enter the water, but its wide beam (about 75°) and 22 cm blind zone make placement critical: keep banks, plants and piers out of the cone and mount at least 30 cm above the highest flood.

Still to check on hardware: board-revision quirks (Vext level, GPIO37 polarity), sleep current, whether the counter survives deep sleep, and loop settling time.

## 5. Data chain and field traffic light

The readings travel from sensor to a daily traffic light per field in five steps.

1. **Measure:** the node wakes hourly, reads the pressure (or ultrasonic distance), water temperature and EC, and sends raw values plus a packet counter by LoRa.
2. **Calibrate and check:** the gateway converts to water level, applies the per-sensor calibration and sets quality flags (out of range, sudden jump, missing packets). In the field: a manual dip reading at installation and at least every quarter (recalibrate if it differs by more than 3 cm), and EC calibration with a standard solution every 6 months. Suspect values are flagged, not deleted.
3. **Store and share:** the gateway uploads to openSenseMap. Under the proposed network convention (v3, 10 December 2026) each station uses the group tag citizen-brook-groundwater, sends the raw distance (depth from the casing top, or sensor to water surface) and keeps its metadata in the box description: vertical datum, ground level from DHMV II or a survey, casing stick-up and screen depth. A project map converts centrally to m below surface and m TAW, so a metadata correction also fixes old data, and shows only checked stations on a whitelist.
4. **Compute daily:** a simple water balance per field with forecast rain and ET0 from an open weather service, crop root depth for that date (Annex A), soil zk, specific yield and available water (Annex B) and crop coefficient Kc (Annex G). Output: contact depth, current depth, fall rate and days to loss of contact.
5. **Show:** a traffic light per field, plus a ranking of fields during pumping bans.

| Colour | Meaning | Typical action |
| --- | --- | --- |
| Green | Roots still reach groundwater | Usually no irrigation needed (except at sowing and emergence, or for very shallow-rooted crops) |
| Orange | Fewer than 7 days to loss of contact | Plan irrigation, check forecast |
| Red (dry) | Contact lost | Irrigate if allowed and worthwhile |
| Red (wet) | Water table within 0.3 m or rising fast | No field traffic, reopen drains, delay N |

Context layers: the 2024 GHG/GLG maps and the soil map as a first guess per field (Annex C), and DOV/VMM wells and INBO probes for regional comparison (Annex D).

## 6. Pilot plan

The pilot runs one full growing season on 3–5 fields chosen to cover the regional contrasts.

**Field selection**

- Deinze/Nevele: largest swing (median 0.97 m per year).
- Lievegem: smallest swing.
- Zulte: dense INBO probe network (22 active probes) for validation.
- At least one field with controlled drainage and one with sand next to sandy loam, to test sensor density and the soil effect.

**Phases**

1. **Winter 2026–27 – prepare:** find partner farmers, measure tube depths, take soil auger samples per field (texture, plough pan, rooting barrier), request INBO probe series, build and bench-test nodes.
2. **Early spring 2027 – install:** place sensors, survey tube tops in m TAW and enter the station metadata, check radio link margins (SNR/RSSI) at the farthest site.
3. **Season 2027 – run:** daily traffic light; farmers log every decision (drain setting, sowing, irrigation date and amount, fertiliser) next to the indicator.
4. **Winter 2027–28 – evaluate and refine:** compare thresholds with what happened; adjust zk and root depths per field.

**What we measure**

| Question | How |
| --- | --- |
| Did the indicator predict loss of contact? | Compare with crop stress observations and dipper readings |
| Was irrigation better timed? | Irrigation volume and number of rounds vs neighbouring fields |
| Did yield change? | Yield per field vs neighbours (indicative only in one season) |
| Is one sensor per zone enough? | Paired sensors in one zone: constant offset or not |
| Do maps and models hold? | Own GHG/GLG vs 2024 maps; own series vs the waterradar.be calculator |

## 7. Funding and partners

No suitable call is open on 26 November 2026; the best fits reopen in 2027.

| Channel | Support | Fit | Status |
| --- | --- | --- | --- |
| [LEADER Meetjesland-Leievallei](https://www.leaderoostvlaanderen.be/) | Up to 65% of costs; micro-projects up to €12,000 | Good: covers all four municipalities; cooperation required | 2026 rounds closed; 2027 calendar to request |
| [#Regiokracht (King Baudouin Foundation)](https://kbs-frb.be/nl/regiokracht-verbind-mens-en-omgeving-1) | Doubles crowdfunding up to €6,000 | Good as seed money and to involve residents | 2026 round closed 12 Nov; ask if equipment is eligible |
| Lokale Blue Deals (VLM, VMM) | Coordination and co-funding for area coalitions | Indirect: join a selected coalition as monitoring partner | Closed 3 Jul 2026; selection autumn 2026; possibly a second round in 2028 |
| VLIF non-productive investments | Flat rate per ha for converting to controlled drainage | Farmers only; covers drains, not sensors | Ongoing |
| Provincial rural initiatives | Per regulation | Not eligible: excludes LEADER areas | – |

**Partners to approach**

- **Farmers** in each pilot zone: land access, decision logs, co-applicants.
- **INBO:** probe series (LEVP, DROP) for validation.
- **VMM:** plans for the phreatic network in the region.
- **BDB, ILVO, Boerennatuur Vlaanderen:** OP-PEIL know-how and controlled-drainage fields; validation of the waterradar.be calculator.
- **Regional Landscape Meetjesland and Leievallei, municipalities, the Province (Integrated Water Policy):** local anchoring and co-applicants.
- **Scivil:** advice on citizen-science funding and partners.

Details: separate project note on subsidies for brook and groundwater sensors (not public).

## 8. Limitations and risks

The biggest risk is treating rough reference figures as field truth; the pilot exists to replace them with measured values.

| Risk | Effect | Mitigation |
| --- | --- | --- |
| zk and root depths are generic (Dutch tables, FAO, own estimates) | Contact depth off by tens of cm | Auger profile per field; calibrate on observed stress |
| Maps are too coarse for fields (2024 GHG/GLG error \~0.5 m) | Wrong first guess | Use maps only to choose sites; trust own sensors |
| One sensor misses relief or perched water | Wrong depth on part of the field | Terrain model correction; paired sensors; dipper checks |
| Deep roots survive drought but do not prevent yield loss (chicory trials) | Indicator says "in contact" while topsoil stress cuts yield | Combine with rain deficit; consider a topsoil moisture sensor |
| Radio loss or node failure | Gaps in data | Packet counter, link margin checks, spare nodes |
| Few farmers log decisions | No evaluation possible | Keep the log to one line per action; co-design with farmers |
| Effects of drainage are local | Wrong conclusions from one sensor | Measure on and beside controlled-drainage fields |
| Legal limits on pumping and drainage | Advice not actionable | Rules for pumping bans built into the ranking |
| Ultrasonic beam hits banks, plants or piers | Distance too short, brook level too high | Clear cone below the sensor, short rain hood, check against the staff gauge |
| Wrong station metadata (ground level, casing stick-up) | Depth and m TAW off; openSenseMap's automatic elevation is off by about 1 m | Ground level from DHMV II or a survey; metadata checked before a station joins the whitelist; raw distances stored so corrections apply to old data |
| Anyone can use the group tag | Unchecked stations on the map | Project map shows only whitelisted stations; an organisation to manage the whitelist is still to find |

## 9. Future extensions

Two extensions would make the water balance more accurate; they are kept as options, not part of the first pilot.

- **Rain gauge (1–2 per pilot zone):** tipping bucket with a reed switch, one pulse per 0.2 mm. The pulse wakes the node from deep sleep on an interrupt pin (debounce about 50 ms); the node adds the tip count to its hourly packet. Budget models cost about €20–40, a Davis 6466M about €165 (±4% up to 100 mm/h). Mount on a post with the rim level, at least 2–4 times the height of nearby trees or buildings away from them, and clean the funnel monthly.
- **Measured instead of only forecast rain and ET0:** the daily water balance would use measured rain (radar adjusted with VMM and KMI gauges, or the field's own gauge) and measured ET0 (VMM Penman-Monteith via waterinfo.be), plus forecast rain and ET0 (KMI INCA-BE for the next hours, a weather model for the next 7 days).

**Weather data sources, real time and background**

| Source | What | Resolution | Access | Use in the model |
| --- | --- | --- | --- | --- |
| Weather radar (Jabbeke, Zaventem, Helchteren, Wideumont) | Rain field | Scan every 5 min; quantitative within 100 km | KMI open data platform, partly free; rest on request | Rain per field, catches local showers |
| VMM gauges via waterinfo.be | Rain, Penman-Monteith evaporation | Mostly 15 min | Free API; token for bulk via hydrometrie@waterinfo.be; R wateRinfo, Python pywaterinfo | Measured rain and ET0; radar correction |
| KMI automatic and manual stations | Rain, temperature, wind, radiation | 10 min to daily; about 200 manual stations | KMI open data platform | Rain check, normals 1991–2020 for background |
| Own tipping-bucket gauge | Rain on the field | Per 0.2 mm tip, sent hourly | Our own nodes | Ground truth for radar on pilot fields |
| KMI INCA-BE nowcast and weather models | Forecast rain and ET0 | Hours (nowcast) to 7 days | KMI open data platform; open weather APIs | Days to loss of contact |
| Satellite rain (GPM IMERG) | Rain estimate | 0.1° (about 11 km), 30 min | Free (NASA) | Not used: large bias over the Netherlands vs radar |

Sources for these options: [KMI – automatic weather stations and radar coverage](https://www.meteo.be/nl/over-het-kmi/waarnemingsnetwerk/automatische-weerstations), [KMI – radar network](https://www.meteo.be/nl/over-het-kmi/waarnemingsnetwerk/radarnetwerk), [KMI – data and open data platform](https://www.meteo.be/nl/diensten/data), [wateRinfo – R client for waterinfo.be](https://www.github.com/ropensci/wateRinfo), [TU Delft – five-year evaluation of IMERG over the Netherlands](https://repository.tudelft.nl/record/uuid:1ef7d3c5-070a-4158-a848-d452621e6fd0), [Davis 6466M rain collector (specifications, price)](https://alphaomega-electronics.com/en/sensors-probes/1315-6466m-davis-rain-gauge-with-aerocone-support-for-mast-mounting.html).

## Annex A – Rooting depth and contact depth per crop

Shallow crops on sand lose contact once the water table drops below about 1 m; deep-rooters on sandy loam keep it down to 2.5 m.

Effective depth = layer holding about 80% of the roots (Dutch handbook convention for sandy soils; own estimates for crops not in those tables). Max = deepest roots; for pulses, flax and sunflower this is the FAO-56 maximum effective rooting depth. Contact depth = effective depth + zk, with zk 70 cm for Z, 110 cm for S, 160 cm for P (Annex B). All values in cm.

| Crop | Effective | Max | Contact Z | Contact S | Contact P |
| --- | --- | --- | --- | --- | --- |
| Onion, leek, lettuce | 20–30 | 40–50 | 90–100 | 130–140 | 180–190 |
| Grassland (permanent) | 20–30 | 50–80 | 90–100 | 130–140 | 180–190 |
| Potato | 30–40 | 60–80 | 100–110 | 140–150 | 190–200 |
| Cauliflower, spinach | 30–40 | 60 | 100–110 | 140–150 | 190–200 |
| Green bean | 30–40 | 50–70 | 100–110 | 140–150 | 190–200 |
| Pea | 30–50 | 60–100 | 100–120 | 140–160 | 190–210 |
| Carrot | 30–50 | 80–100 | 100–120 | 140–160 | 190–210 |
| Dry beans | 40–50 | 60–90 | 110–120 | 150–160 | 200–210 |
| Faba / broad bean | 40–60 | 50–70 | 110–130 | 150–170 | 200–220 |
| Soybean | 40–60 | 60–130 | 110–130 | 150–170 | 200–220 |
| Fibre flax | 40–60 | 100–150 | 110–130 | 150–170 | 200–220 |
| Maize | 40–60 | 100–150 | 110–130 | 150–170 | 200–220 |
| Low-stem fruit | 40–60 | 100 | 110–130 | 150–170 | 200–220 |
| Brussels sprouts | 50–70 | 100 | 120–140 | 160–180 | 210–230 |
| Witloof chicory root | 50–80 | – | 120–150 | 160–190 | 210–240 |
| Winter wheat, barley, rye | 50–80 | 100–150 | 120–150 | 160–190 | 210–240 |
| Sugar beet | 60–80 | over 150 | 130–150 | 170–190 | 220–240 |
| Industrial chicory (inulin) | 60–90 | 250 or more (measured) | 130–160 | 170–200 | 220–250 |
| Sunflower | 60–100 | 80–150 (FAO); 249 measured | 130–170 | 170–210 | 220–260 |
| Rapeseed | 60–100 | over 150 | 130–170 | 170–210 | 220–260 |
| Lucerne | over 100 | over 200 | over 170 | over 210 | over 260 |

**Crop notes**

- **Roots grow over the season:** in May, maize and beet roots sit at 20–30 cm; full depth comes around July.
- **Sunflower:** taproot; in Kansas field trials roots reached 2.49 m and the root front advanced 41 mm/day between 20 and 60 days after emergence.
- **Chicory:** roots below 3 m within 3 months in deep rhizotrons; water uptake from 1.7–2.3 m. Deep uptake helped it survive drought but did not make up for a dry topsoil.
- **Flax:** fine roots; most sensitive in May–June when roots are still shallow.
- **Green bean:** shallow and sensitive at flowering and pod set; usually the first to need irrigation.
- **Faba bean:** sown early, profits from the high spring water table; sensitive at flowering in June.
- **Rooting barriers:** a plough pan, iron pan or podzol B-horizon limits all crops to 30–40 cm.

## Annex B – Soil water properties per soil type

The critical rise distance zk grows from 40–70 cm in clean sand to 160 cm or more in loamy sand and sandy loam.

zk is the distance between the water table and the bottom of the root zone over which about 2 mm/day can still rise to the roots.

B1 – Capillary rise (zk): **Dutch soil types (WUR)**

| Soil type | zk mean (cm) | Range (cm) |
| --- | --- | --- |
| Clay-poor marine sand | 40 | 30–50 |
| Clay-poor medium-coarse river sand | 40 | 30–70 |
| Loam-poor cover sand | 70 | 50–90 |
| Clayey marine sand | 70 | 50–100 |
| Heavy loam (zware zavel, 17.5–25% clay) | 90 | 70–120 |
| Weakly loamy cover sand | 110 | 90–140 |
| Light loam (lichte zavel, 8–17.5% clay) | 130 | 100–180 |
| Strongly loamy cover sand | 160 | 140–250 |

**Belgian texture classes (own translation, not official)**

| Belgian class | zk estimate (cm) | Based on |
| --- | --- | --- |
| Z sand | 50–90 (about 70) | loam-poor cover sand |
| S loamy sand | 90–140 (about 110) | weakly loamy cover sand |
| P light sandy loam | 140–200 (about 160) | strongly loamy cover sand |
| L sandy loam, A loam | 150–250 | fine texture; BDB: significant up to about 250 cm |
| E clay, U heavy clay | 70–120, lower as clay gets heavier | heavy zavel and clay; low conductivity |

Coarse layers, a podzol B-horizon, an iron pan or a plough pan break capillary rise.

**Other Flemish figures**

- BDB (2006): capillary supply is significant down to a water table of about 250 cm.
- BDB (2013): crops take a third to half of their water from capillary supply (irrigation advice on about 300 fields).
- Controlled-drainage handbook (2022): potato on sand in 2018 needed 7 irrigation rounds with the water table at about 200 cm; at about 80 cm capillary supply covered almost all demand.

### B2 – Groundwater flow speed per soil class

How fast groundwater moves depends above all on the slope of the water table: slowly under the flat open field, metres per day towards a drain or a pumping well. A drawdown from pumping spreads much faster than the water itself moves.

Speed follows from Darcy's law: hydraulic conductivity K times the slope of the water table i, divided by the effective porosity n\_e:

```math
v = \frac{K \cdot i}{n_e}
```

The slope of the water table in this flat region is taken as 0.001–0.005 (1–5 m per km), typical 0.002; this is our assumption, to check with our own sensors in m TAW. K is the saturated conductivity of the matching USDA texture class (Carsel & Parrish 1988; US EPA soil tables); the Belgian-to-USDA match is approximate.

| Belgian class | Closest USDA class | K (m/day) | n\_e | Speed, typical (m/year) | Speed, range (m/year) |
| --- | --- | --- | --- | --- | --- |
| Z sand | sand | 2–7 | 0.25 | 15 | 3–50 |
| S loamy sand | loamy sand | 1.5–3.5 | 0.20 | 9 | 3–30 |
| P light sandy loam | sandy loam | 0.6–1.1 | 0.15 | 4 | 1.5–13 |
| L sandy loam | loam | 0.15–0.25 | 0.10 | 1.5 | 0.5–5 |
| A loam (loess) | silt loam | 0.1–0.33 | 0.08 | 2 | 0.5–7 |
| E clay, U heavy clay | clay loam to clay | 0.01–0.06 | 0.03 | under 1 | 0.1–4 (more through cracks) |

The table above is the **regional natural flow** under a gentle slope, away from drains and wells. Close to a drain, ditch or well the slope is 10–100 times steeper, and so is the speed:

| Situation | Slope i | Sand (Z), K 5 m/day | Loam (A), K 0.2 m/day |
| --- | --- | --- | --- |
| Open field, regional flow | 0.001–0.005 | 3–50 m/year | 0.5–7 m/year |
| Towards a field drain (water table 0.5 m above the drain, drains 15 m apart) | about 0.07 | about 1.4 m/day (about 40 m/month) | about 0.2 m/day (5 m/month) |
| Near a pumping well (within tens of metres) | 0.01–0.1 | 0.2–2 m/day | under 0.25 m/day |

This matches the protection zones around drinking-water wells: zone II is where water reaches the well within 60 days, up to 300 m away. It also explains why drains work well on sand at 10–20 m spacing and need closer spacing on loam.

**Drawdown travels faster than water.** When a well pumps, the pressure drop spreads by diffusion; the water itself moves only near the well. A rough radius of noticeable drawdown is (Cooper–Jacob):

```math
r \approx 1.5 \sqrt{\frac{T \cdot t}{S}}
```

with T the transmissivity (K × aquifer thickness), t the pumping time and S the storage coefficient. For a shallow sand aquifer (T about 100 m²/day, S = Sy about 0.2) the drawdown reaches about 180 m after a month and about 320 m after three months. For a deeper confined layer (S about 0.0001) the same pumping is felt about 8 km away within a month. Many irrigation and other wells together can therefore lower water tables over large areas, even though each litre of water travels only metres.

**Local geology limits deep effects.** In this region the shallow sand aquifer is largely separated from the deep layers by clay, notably the Ieper clay. Deep pumping has lowered heads there by tens of metres (well 4-0056: about 45 m below surface in 2020) while shallow wells stayed within a few metres of the surface (Annex D). What lowers the shallow water table locally is pumping from the shallow aquifer itself, such as irrigation wells, plus drainage.

**What it means for the network.** Within a field and a season, the water table follows the field's own rain, evapotranspiration and drains, plus the drawdown from wells nearby. A sensor near an irrigation well or a deep pumping area can show falls that the crop alone does not explain: log nearby wells and pumping times as part of the pilot.

### B3 – Water storage: how many cm of soil hold 1 cm of water

Two different numbers matter: how far the water table moves per cm of water (specific yield, Sy), and how much water the root zone can store for the plant (available water capacity, AWC).

| Belgian class | Sy (fraction) | Water table change per 1 cm water (cm) | AWC (mm per cm soil) | Soil depth holding 1 cm plant-available water (cm) |
| --- | --- | --- | --- | --- |
| Z sand | 0.20–0.28 | 3.5–5 | 0.5–1.2 | 8–20 |
| S loamy sand | 0.15–0.22 | 4.5–7 | 0.8–1.2 | 8–12 |
| P light sandy loam | 0.10–0.15 | 7–10 | 1.1–1.5 | 7–9 |
| L sandy loam | 0.06–0.10 | 10–17 | 1.4–1.8 | 5.5–7 |
| A loam (loess) | 0.05–0.10 | 10–20 | 1.7–2.1 | 5–6 |
| E clay, U heavy clay | 0.02–0.05 | 20–50 | 1.2–1.8 | 5.5–8 |

- **Sy** is based on the USGS compilation (Johnson 1967): fine sand averages 21%, medium sand 26%, silt 8%, clay 2%. Loam classes are interpolated.
- **Shallow water table:** within about 1 m of the surface the capillary fringe makes the effective Sy smaller, so the water table reacts more strongly: 1 cm of rain can lift it 5–10 cm on sand.
- **AWC** = field capacity minus wilting point (FAO-56 ranges; e.g. loamy sand 90 mm/m, silt 170 mm/m). For Z, a humus-rich plough layer on fine cover sand reaches the upper end; coarse, humus-poor subsoil the lower end. Check with pF curves from a soil lab. Only part of it is easily available: FAO's depletion fraction p is about 0.35 for potato and 0.45–0.55 for most arable crops.

**Worked example.** Potato on sand (roots 35 cm, AWC 0.7 mm/cm, p 0.35) holds about 25 mm of plant-available water, of which about 9 mm is easily available. At a summer ETc of 4 mm/day (Annex G) that buffer lasts 2–3 days once contact with groundwater is lost. On light sandy loam (P, AWC 1.3 mm/cm) the same root zone holds about 45 mm, easily available 16 mm, about 4 days.

## Annex C – Drainage classes and groundwater maps

The soil map's drainage class gives a first guess of a field's winter high (GHG) and summer low (GLG), but it is old and the 2024 update is still about 0.5 m off on average.

**Drainage class → indicative GHG/GLG (cm below surface)**

Van Ranst & Sys (2000), via DOV. Light = Z, S, P; heavy = L, A, E, U.

| Class | Light GHG | Light GLG | Heavy GHG | Heavy GLG |
| --- | --- | --- | --- | --- |
| a | over 120 | over 125 | over 125 | over 125 |
| b | 90–120 | over 125 | over 125 | over 125 |
| c | 60–90 | over 125 | over 80 | over 125 |
| d | not in table (estimate 40–60) | estimate over 125 | – | – |
| e | 20–40 | over 100 | 20–50 | over 80 |
| f | 0–20 | 50–100 | 0–20 | 50–100 |
| g | 0 | under 50 | 0 | under 40 |
| h | 20–40 | over 125 | 20–50 | over 125 |
| i | 0–20 | over 125 | 0–20 | over 125 |

The classes were mapped in 1947–1974 from rust and reduction mottles.

**The 2024 update (Antea Group and UGent for the Department of Environment)**

- GHG/GLG rasters at 10 × 10 m, from a machine-learning model (XGBoost) trained on about 2,700 locations. Many fields shift to drier classes (more a and c).
- Accuracy: GLG mean error 0.49 m (RMSE 0.64 m, R 0.72); GHG mean error 0.41 m (RMSE 0.56 m, R 0.65). GLG errors reach 161 cm where groundwater is deeper than 3 m; the largest errors are in classes with few data.
- Pilot zones were Antwerp, Damme, Dijle, Liereman and Rodeland, not our region.
- The authors recommend it for exploration and choosing well sites, not for detailed field studies.

**Our use:** an error of 0.5 m equals the entire zk of sand, so the map cannot decide contact for a field. We use it to choose sensor sites and as a hypothesis our sensors test. The gap between map and measurement is itself a useful result.

## Annex D – Regional groundwater data

The region has long records, but almost no shallow well reported in DOV after mid-2026.

**Shallow filters (≤ 5 m) in DOV, levels relative to surface (m; negative = below surface)**

| Municipality | Filters | Highest ever | Lowest ever | Median highest | Median lowest |
| --- | --- | --- | --- | --- | --- |
| Aalter (incl. Knesselare) | 12 | +0.59 | −4.31 | −0.65 | −2.12 |
| Deinze (incl. Nevele) | 20 | +0.19 | −4.09 | −0.27 | −1.82 |
| Lievegem (incl. Lovendegem, Waarschoot, Zomergem) | 38 | +0.43 | −2.69 | −0.19 | −1.89 |
| Zulte (VMM, 8 filters with ≥ 5 years) | 8 | +0.26 (all shallow) | −3.56 (LEVP029, Apr 2025) | GHG about −0.78 | GLG about −1.66 |

**Key statistics (55 shallow filters with at least 5 years of data, Deinze/Aalter/Lievegem)**

- Yearly swing: median 0.74 m (P90 1.10 m); Deinze/Nevele 0.97 m; Zulte 0.88 m.
- Lowest level since 2016: median 2.0 m below surface (P90 3.1 m, max 4.3 m).
- Twice-yearly readings underestimate the swing by 15–54% compared with daily INBO probes (DROP004/005/007).

**Monitoring status (November 2026)**

| Network | Situation |
| --- | --- |
| DOV (all owners) | 1,335 filters in Deinze/Aalter/Lievegem, 122 with level series (13,182 readings); 297 in Zulte, 50 with series |
| VMM phreatic network | About 2,100 wells in Flanders; one campaign a year since 2024. Local wells closed: 155/73/32 (2025), 155/21/1 and 142/21/2 f2 (2024), older ones before. No published decision to drop shallow wells |
| VMM primary network | About 600 wells, mostly automated (every 4 h). Only deep wells 4-0056, 4-0111 and 4-0271a reported in the second half of 2026 |
| INBO (Watina) | 181 points around Deinze/Aalter/Lievegem, 15 with an active probe; 46 in Zulte, 22 with an active Troll 100 probe (tubes 1.5–4.3 m). Data not public; request from INBO |

Full well list: project note on DOV groundwater points and the DOV/Watina worksheet.

## Annex E – Lessons from OP-PEIL

Controlled drainage keeps water in the field but showed no measurable yield gain, and its effect stays local; the project's main recommendation is longer, denser field monitoring.

**Project:** ILVO-led, funded by VLAIO (HBC.2020.3159), November 2021 – October 2025, with BDB, VITO, Viaverda, PSKW, Inagro and Boerennatuur Vlaanderen. Tools: a suitability map (score 0–3) and a field calculator on waterradar.be for maize, potato, cauliflower and grassland.

**Findings**

- **Water held back:** in dry 2025 a conventionally drained field lost about 170 mm through the drains, the controlled fields under 10 mm. In wet summers about 30 mm extra stayed in the soil, roughly one irrigation round.
- **Local effect:** in Bocholt a 25 cm higher setting raised deeper groundwater by only 2–3 cm.
- **Yield:** no significant difference (polder 2025: 11.77 vs 11.04 t/ha). Subirrigation gave no measurable gain and needs water that is rarely available in summer.
- **Model:** the SWAP model overestimated soil moisture and underestimated drought stress.
- **Phosphorus:** about 41% higher in groundwater on one controlled field, mostly not significant. Nitrate was not measured.

**Bottlenecks:** permits and unreported drains; farmers see it as an individual tool and find joint management hard. Uptake: 36 coaching trajectories against a target of 80.

**Policy:** controlled drainage is mandatory for new or fully renewed drainage in designated zones (1,671 km²) since 1 July 2025; the VLIF grant covers conversion only.

**Relevance for us:** our sensors supply exactly the long field series OP-PEIL lacked, can validate the waterradar.be calculator, and should measure both on and beside controlled-drainage fields.

## Annex F – Crop rotation, biopores and subsoil depletion

Deep taproots leave channels that let the next crop root deeper, raising its contact depth, but they also dry out the subsoil.

**Biopores help the next crop**

- Taproot crops such as lucerne and chicory leave channels wider than 2 mm. Following crops root more densely in the subsoil; wheat after lucerne took up more water from deep layers (Gaiser et al. 2012).
- After two years of chicory there were 126 large (over 5 mm) and 248 medium (2–5 mm) channels per m², against 96 and 169 after lucerne. Crops after chicory had 11% thicker roots and 15% more root mass than after tall fescue.
- The yield benefit shows mainly in dry years. These trials used perennial fodder chicory; a one-year inulin or witloof crop probably leaves fewer channels, and lifting disturbs the topsoil. Sunflower likely works similarly but is less studied.

**Effect on contact depth**

- Biopores increase the rooting depth the crop reaches, not zk. Wide channels do not carry capillary water upward; capillary rise happens in the fine soil matrix.
- Organic matter and earthworms on the channel walls mainly help nutrient uptake. Roots can get trapped in a channel with poor soil contact.

**The counter-effect: subsoil depletion**

- Sunflower exhausted available water down to 150–175 cm in Australian trials. In the US Great Plains there was 10 cm less soil water in spring after sunflower than after pea, linked to weaker following crops.
- In Flanders the winter rain surplus normally refills the subsoil, but not after a dry winter.

**Practical rules**

- Put a deep-rooter before a crop that can use the channels: winter cereals, beet, rapeseed.
- After a dry winter, avoid following a deep-rooter directly with a shallow, drought-sensitive crop such as green beans.
- Measure it: compare winter recovery of the water table after sunflower, chicory or lucerne with recovery after shallow-rooted crops, and check rooting depth of the next crop with an auger.

## Annex G – Evapotranspiration per crop

A full crop in midsummer uses about 3.5–4 mm of water per day in an average Flemish July and 5.5–6.5 mm on hot days, slightly more than grass.

Crop evapotranspiration is the reference value for grass (ET0) times a crop coefficient (FAO-56):

```math
ET_c = K_c \cdot ET_0
```

**Reference evapotranspiration in Flanders (approximate)**

These are typical values for central Flanders, not official normals; the model should use daily ET0 from the weather forecast.

| Month | Apr | May | Jun | Jul | Aug | Sep |
| --- | --- | --- | --- | --- | --- | --- |
| ET0, typical (mm/day) | 2.0 | 3.0 | 3.5 | 3.5 | 3.0 | 1.8 |

That adds up to about 500 mm from April to September and about 600 mm per year; hot, sunny days reach 5–6 mm. For comparison, actual evapotranspiration in Flanders averages about 476 mm a year on 756 mm of rain (Batelaan et al. 2007).

**Crop coefficients and daily crop water use at full cover (mid-season)**

Kc from FAO-56 Table 12. ETc computed with ET0 3.5 mm/day (average July) and 5.5 mm/day (hot day). FAO's Kc mid assumes a minimum humidity of 45% and wind of 2 m/s; in humid Flemish summers Kc mid is roughly 0.05 lower, so these values err on the high side. Chicory is not in FAO-56; its Kc is our assumption by analogy with sugar beet.

| Crop | Kc mid | Kc end | ETc average July (mm/day) | ETc hot day (mm/day) |
| --- | --- | --- | --- | --- |
| Grass, rotational grazing | 0.85–1.05 | 0.85 | 3.0–3.7 | 4.7–5.8 |
| Lucerne (average over cuts) | 0.95 | 0.90 | 3.3 | 5.2 |
| Lettuce, spinach | 1.00 | 0.95 | 3.5 | 5.5 |
| Sunflower | 1.0–1.15 | 0.35 | 3.5–4.0 | 5.5–6.3 |
| Rapeseed (peak in May) | 1.0–1.15 | 0.35 | 3.0–3.5 (May) | 5.0–6.0 |
| Onion, carrot, cabbage, Brussels sprouts, cauliflower | 1.05 | 0.75–0.95 | 3.7 | 5.8 |
| Green bean | 1.05 | 0.90 | 3.7 | 5.8 |
| Flax | 1.10 | 0.25 | 3.9 | 6.1 |
| Potato | 1.15 | 0.75 | 4.0 | 6.3 |
| Winter wheat, barley (peak in June) | 1.15 | 0.25–0.40 | 4.0 | 6.3 |
| Dry beans, faba bean, pea, soybean | 1.15 | 0.30–1.10 | 4.0 | 6.3 |
| Maize (grain) | 1.20 | 0.35–0.60 | 4.2 | 6.6 |
| Sugar beet | 1.20 | 0.70 | 4.2 | 6.6 |
| Chicory (assumed like beet) | about 1.1–1.2 | about 0.7 | 3.9–4.2 | 6.1–6.6 |
| Apple, pear with grass cover | 1.20 | 0.85–0.95 | 4.2 | 6.6 |

- **Before full cover** Kc is lower: about 0.35–0.5 at the start (bare soil, small plants), rising to Kc mid as the canopy closes.
- **Season totals (rough):** with these Kc curves and the ET0 table, a potato crop of about 145 days uses roughly 350–400 mm, maize and sugar beet 400–500 mm, winter wheat (April–July) about 350 mm. Compare that with about 280–290 mm of rain in an average May–August at Ukkel (May–July normal 207 mm).
- **Drought outlook:** the VMM expects the summer rain deficit (evapotranspiration minus rain, April–September) in a 1-in-20 dry year to rise from 237 mm now to 485 mm by 2100.

## Sources

- [WUR – holding winter rain reduces later drought damage (critical rise distance zk)](https://www.wur.nl/nl/nieuws/winterneerslag-vasthouden-vermindert-latere-droogteschade)
- [FAO-56, Table 22 – maximum effective rooting depth](https://www.fao.org/4/X0490e/x0490e0e.htm)
- [DOV – indicative GHG and GLG per texture (Van Ranst & Sys 2000)](https://www.dov.vlaanderen.be/sites/default/files/pfiles_files/Indicatieve%20waarden%20voor%20de%20GHG%20en%20GLG%20per%20textuur.pdf)
- [Update of the drainage class of the soil map (2024)](https://publicaties.vlaanderen.be/view-file/72084)
- [ILVO – OP-PEIL final report (December 2025)](https://ilvo.vlaanderen.be/uploads/documents/Mededelingen/OP_PEIL_eindrapport-4.pdf)
- [BDB – controlled drainage and weirs reduce drought effects](https://www.bdb.be/files/Onderzoek-en-studies/publicaties/Peilgestuurde-drainage-en-stuwen-verminderen-effecten-van-droogte.pdf)
- [BDB – capillary supply in irrigation advice (2006)](https://www.bdb.be/files/rap200601.pdf)
- [VRT – pumping ban extended to 85 of 141 zones (14 July 2026)](https://www.vrt.be/vrtnws/nl/2026/07/14/verbod-water-oppompen-waterlopen-oost-vlaanderen/)
- [Rasmussen et al. 2020 – chicory deep water uptake (Plant and Soil)](https://link.springer.com/article/10.1007/s11104-019-04349-7)
- [Biopore density after chicory and lucerne](https://core.ac.uk/download/77082906.pdf)
- [Biopores and subsoil water and nutrient uptake (Biology and Fertility of Soils 2021)](https://link.springer.com/article/10.1007/s00374-021-01597-7)
- [Sunflower and sorghum water extraction, Australia (1986)](https://publish.csiro.au/cp/AR9860483)
- [USDA Mandan – soil water depletion and recharge under ten crops](https://ars.usda.gov/ARSUserFiles/30640500/CSC/Web/Publications/PhaseIII/AJ%2099%20931.pdf)
- [DOV – Databank Ondergrond Vlaanderen](https://www.dov.vlaanderen.be)

Added for Annexes B2, B3 and G:

- [FAO-56, chapter 6 – crop coefficients (Table 12)](https://www.fao.org/4/X0490e/x0490e0b.htm)
- [US EPA soil texture table – saturated hydraulic conductivity by texture](https://ilga.gov/ftp/JCAR/AdminCodeDoc/035/03500742ZZ9996ckR.docx)
- [Carsel & Parrish (1988) soil parameters, reproduced](https://ocdimage.emnrd.nm.gov/Imaging/FileStore/SantaFeAdmin/CF/213171/14785_114_CF.pdf)
- [USGS – Johnson (1967), specific yield of various materials](https://www.usgs.gov/publications/specific-yield-compilation-specific-yields-various-materials)
- [Specific yield table (summary of Johnson 1967)](https://en.wikipedia.org/wiki/Storativity)
- [Batelaan et al. (2007) water balance of Flanders, cited in VLIZ](https://vliz.be/imisdocs/publications/268043.pdf)
- [VMM – impact of climate change on meteorological drought in Flanders (2018)](https://publicaties.vlaanderen.be/view-file/28203)

- [De Watergroep – protection zones around water abstraction (24 h and 60 days)](https://corporate.dewatergroep.be/en/drinkwater/drinkwater%20en%20milieu%20fr-eng-dui/bescherming%20waterwingebieden)
