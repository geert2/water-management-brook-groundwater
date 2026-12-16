# Project map (WordPress plugin + standalone page)

A map of the **approved** openSenseMap boxes of the network (grouptag `citizen-brook-groundwater`). The gateways upload raw values; this map converts them to water levels with the metadata in each box description, following the project convention:

| Box (`type`, `method`) | Raw sensor | Shown |
| :-- | :-- | :-- |
| `well`, `pressure` | `water_above_sensor` | m-mv = `sensor_depth` − value; level = `ground_level` − m-mv |
| `well`, `distance` (default) | `depth_from_casing_top` | m-mv = value − `casing_stickup`; level = `ground_level` − m-mv |
| `surface_water`, `ultrasonic` (default) | `distance_sensor_to_water` | level = `sensor_elevation` − value; water depth = level − `channel_bed_elevation` |
| `surface_water`, `pressure` | `water_above_sensor` | level = `sensor_elevation` + value; water depth as above |

Levels are relative to the box's `vertical_datum` (TAW in Belgium). A box with incomplete metadata shows its raw value with a note. Click a station for its latest values and a chart of the last days (with a table view).

Everything runs in the visitor's browser: the page reads `api.opensensemap.org` directly. No server, database or PHP logic beyond the WordPress settings.

## WordPress

Needs a WordPress where you can upload plugins (self-hosted, or a wordpress.com plan with plugins).

1. Build the zip: `map/build-plugin.sh` (or download `citizen-water-map.zip` from the *Map* workflow run on GitHub, under *Artifacts*).
2. **Plugins > Add New > Upload Plugin**, choose `citizen-water-map.zip`, activate.
3. **Settings > Citizen Water Map**: paste the approved box IDs, one per line (`# note` after an ID is allowed). Optionally show unapproved boxes, set the initial view, history length and language.
4. Put `[citizen_water_map]` on a page. Options: `height="70vh"`, `days="14"`, `lang="en"`, `show_unapproved="yes"`.

Leaflet is bundled in the plugin, so the site loads no third-party script. Map tiles come from OpenStreetMap (attribution shown on the map).

## Standalone

`map/index.html` works as is (for example on GitHub Pages): put the approved box IDs in its `data-config`. It loads Leaflet from unpkg.

## Tests

`node --test map/test/*.test.js` checks the metadata parser and the conversion formulas.
