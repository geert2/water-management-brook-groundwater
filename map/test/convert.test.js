// Run: node --test map/test/
const test = require('node:test');
const assert = require('node:assert');
const cwm = require('../citizen-water-map.js');
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

const wellDistance = `My well
citizen-brook-groundwater v1
type: well
vertical_datum: TAW
ground_level: 12.34
ground_level_source: DHMV2
casing_stickup: 0.45
casing_length: 3.00
installed: 2026-11-15`;

test('parse metadata block after free text', () => {
  const m = cwm.parseMetadata(wellDistance);
  assert.strictEqual(m.type, 'well');
  assert.strictEqual(m.vertical_datum, 'TAW');
  close(m.ground_level, 12.34);
  assert.strictEqual(m.installed, '2026-11-15');
});

test('no header -> null', () => assert.strictEqual(cwm.parseMetadata('just a box'), null));

test('decimal comma is accepted', () => {
  const m = cwm.parseMetadata('citizen-brook-groundwater v1\ntype: well\nground_level: 12,5');
  close(m.ground_level, 12.5);
});

test('well, distance: m-mv and m TAW', () => {
  const m = cwm.parseMetadata(wellDistance);
  assert.strictEqual(cwm.levelSensorTitle(m), 'depth_from_casing_top');
  const c = cwm.convert(m, 1.65);
  close(c.depthBgl, 1.20); close(c.level, 11.14);
});

test('well, pressure: sensor_depth - column', () => {
  const m = cwm.parseMetadata('citizen-brook-groundwater v1\ntype: well\nmethod: pressure\nsensor_depth: 2.80\nground_level: 12.34');
  assert.strictEqual(cwm.levelSensorTitle(m), 'water_above_sensor');
  const c = cwm.convert(m, 1.30);
  close(c.depthBgl, 1.50); close(c.level, 10.84);
});

test('surface water, ultrasonic (default method)', () => {
  const m = cwm.parseMetadata('citizen-brook-groundwater v1\ntype: surface_water\nsensor_elevation: 9.87\nchannel_bed_elevation: 8.10');
  assert.strictEqual(cwm.levelSensorTitle(m), 'distance_sensor_to_water');
  const c = cwm.convert(m, 1.20);
  close(c.level, 8.67); close(c.waterDepth, 0.57);
});

test('surface water, pressure', () => {
  const m = cwm.parseMetadata('citizen-brook-groundwater v1\ntype: surface_water\nmethod: pressure\nsensor_elevation: 8.25\nchannel_bed_elevation: 8.10');
  const c = cwm.convert(m, 0.40);
  close(c.level, 8.65); close(c.waterDepth, 0.55);
});

test('missing metadata -> nulls, no crash', () => {
  const m = cwm.parseMetadata('citizen-brook-groundwater v1\ntype: well\nmethod: pressure');
  const c = cwm.convert(m, 1.0);
  assert.strictEqual(c.level, null); assert.strictEqual(c.depthBgl, null);
});

test('describeBox: last values, staleness and approval', () => {
  const now = Date.parse('2026-12-13T10:00:00Z');
  const box = {
    _id: 'abc', name: 'Brook', description: 'citizen-brook-groundwater v1\ntype: surface_water\nmethod: pressure\nsensor_elevation: 8.25\nvertical_datum: TAW',
    currentLocation: { coordinates: [3.5, 51.0] }, lastMeasurementAt: '2026-12-13T09:30:00Z',
    sensors: [
      { _id: 's1', title: 'water_above_sensor', lastMeasurement: { value: '0.400', createdAt: '2026-12-13T09:30:00Z' } },
      { _id: 's2', title: 'water_temperature', lastMeasurement: { value: '6.2', createdAt: '2026-12-13T09:30:00Z' } }
    ]
  };
  const st = cwm.describeBox(box, true, now);
  close(st.level, 8.65); assert.strictEqual(st.stale, false); assert.strictEqual(st.lat, 51.0);
  close(st.temp, 6.2); assert.strictEqual(st.ec, null); assert.strictEqual(st.metaComplete, true);
  assert.strictEqual(cwm.describeBox(box, true, now + 4 * 3600e3).stale, true);
});
