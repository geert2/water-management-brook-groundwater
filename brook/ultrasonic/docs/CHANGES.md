# Changes

## First version (5 December 2026)
* New station `brook/ultrasonic/`: water level from above with a **JSN-SR04T** (V3.0) ultrasonic sensor and air
  temperature, humidity and pressure with a **BME280**. Nothing in the water.
* Both sensors on `Vext` (3.3 V); echo straight to `GPIO7` through 1 kΩ, trigger on `GPIO6`. Optional 5 V supply
  with an MT3608 and a 1 kΩ / 2 kΩ divider (`docs/wiring.md` section 3).
* 7 pings per reading, median of the valid ones (blind zone 0.22 m, max 4.5 m, at least 4 valid), corrected for the
  speed of sound with the BME280 temperature and humidity. The number of valid echoes and their spread are sent.
* Gateway: *Water Level* = editable *Sensor Height Above Gauge Zero* − *Distance To Water*; flags *Water Near Sensor*
  and *No Echo*; openSenseMap upload of level, air temperature, humidity and pressure.
* Shared code: speed-of-sound correction and median helper added to `shared/esphome/include/water_calc.h`
  (`speed_of_sound_ms()`, `ultrasonic_corrected_m()`, `median_valid_m()`); the existing functions are unchanged.
  References [R29] (JSN-SR04T) and [R30] (speed of sound) added to `shared/docs/REFERENCES.md`.
* Validated and compiled with ESPHome 2026.11.2; added to CI. **Not yet tested on hardware.**
