// Shared calculations for the groundwater and brook stations (groundwater/, brook/lite/, brook/ultrasonic/).
// Included by shared/esphome/heltec-v3/node-base.yaml and shared/esphome/gateway/gateway-base.yaml,
// so every lambda in a node or gateway can call these functions.
#pragma once
#include <cmath>
#include <vector>
#include <algorithm>

// TL-136 4-20 mA transmitter: loop current (mA) from the voltage across the shunt resistor.
inline float tl136_loop_ma(float shunt_v, float shunt_ohm) {
  if (std::isnan(shunt_v)) return NAN;
  return shunt_v / shunt_ohm * 1000.0f;
}

// Water column above the TL-136 (m) from the loop current.
// Outside 3.5-22 mA means a broken wire, a short or a boost fault -> NAN.
// Readings more than 0.1 m below zero are treated as invalid -> NAN.
inline float tl136_column_m(float loop_ma, float range_m, float span_scale, float zero_offset_m) {
  if (std::isnan(loop_ma) || loop_ma < 3.5f || loop_ma > 22.0f) return NAN;
  float depth = (loop_ma - 4.0f) / 16.0f * range_m;
  depth = depth * span_scale + zero_offset_m;
  return depth < -0.1f ? NAN : depth;
}

// DFRobot SEN0244 analog TDS/EC sensor: EC at 25 C (uS/cm) from the module voltage [R19].
// Temperature compensation 2 %/C (12 C is used if the temperature is unknown), DFRobot's cubic
// TDS curve (TDS = EC / 2, so the 0.5 and 2.0 factors cancel), then the two-point calibration.
// The result is NOT clamped; the caller decides what to do with values below 0 or above the range.
inline float sen0244_ec25(float module_v, float temp_c, float gain, float offset) {
  if (std::isnan(module_v)) return NAN;
  if (std::isnan(temp_c)) temp_c = 12.0f;
  float v = module_v / (1.0f + 0.02f * (temp_c - 25.0f));
  float ec = 133.42f * v * v * v - 255.86f * v * v + 857.39f * v;
  return ec * gain + offset;
}

// ---------------------------------------------------------------------------------------------
// Ultrasonic distance (JSN-SR04T), used by brook/ultrasonic/.
// ESPHome's `ultrasonic` sensor converts the echo time with a FIXED 343 m/s (dry air, ~20 C).
// The real speed of sound rises ~0.6 m/s per C and a little with humidity [R30], so a reading
// at 0 C is ~3.5 % too long. These helpers correct it with the BME280 air temperature/humidity.

// Speed of sound in air (m/s). Linear approximation 331.4 + 0.6 T + 0.0124 RH [R30]; within ~0.4 % of the full
// Cramer (1993) formula between -10 and 35 C [R30]. Unknown temperature -> 12 C, unknown humidity -> 80 %.
inline float speed_of_sound_ms(float air_c, float rh_pct) {
  if (std::isnan(air_c)) air_c = 12.0f;
  if (std::isnan(rh_pct)) rh_pct = 80.0f;
  return 331.4f + 0.6f * air_c + 0.0124f * rh_pct;
}

// Distance (m) from an ESPHome `ultrasonic` reading (computed with 343 m/s), corrected for air.
inline float ultrasonic_corrected_m(float esphome_m, float air_c, float rh_pct) {
  if (std::isnan(esphome_m)) return NAN;
  return esphome_m * speed_of_sound_ms(air_c, rh_pct) / 343.0f;
}

// Median of the valid samples (not NaN, inside [min_m, max_m]). Writes the number of valid samples
// to n_ok and their spread (max - min, m) to spread_m. Returns NaN if fewer than min_ok are valid.
inline float median_valid_m(const std::vector<float> &samples, float min_m, float max_m, int min_ok,
                            int &n_ok, float &spread_m) {
  std::vector<float> v;
  for (float s : samples)
    if (!std::isnan(s) && s >= min_m && s <= max_m) v.push_back(s);
  n_ok = (int) v.size();
  spread_m = NAN;
  if (v.empty() || n_ok < min_ok) return NAN;
  std::sort(v.begin(), v.end());
  spread_m = v.back() - v.front();
  size_t m = v.size() / 2;
  return (v.size() % 2) ? v[m] : 0.5f * (v[m - 1] + v[m]);
}
