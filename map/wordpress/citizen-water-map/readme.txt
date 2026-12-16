=== Citizen Water Map ===
Contributors: geert2
Tags: map, citizen science, groundwater, opensensemap, leaflet
Requires at least: 6.0
Tested up to: 6.7
Requires PHP: 7.4
Stable tag: 0.1.0
License: MIT

Map of the citizen-brook-groundwater sensor network: approved openSenseMap boxes, converted to water levels.

== Description ==

Shows the openSenseMap boxes with the grouptag `citizen-brook-groundwater` that you approved, and converts their raw readings to a water level (m TAW, m below ground, water depth) with the metadata in each box description, following the project convention.

Click a station for its latest values and a chart of the last days.

The measurements stay on openSenseMap; the visitor's browser reads them from api.opensensemap.org. Map tiles come from OpenStreetMap. Leaflet is bundled.

== Installation ==

1. Plugins > Add New > Upload Plugin, choose citizen-water-map.zip, activate.
2. Settings > Citizen Water Map: paste the approved box IDs (one per line).
3. Put [citizen_water_map] on a page. Options: height="70vh", days="14", lang="en", show_unapproved="yes".
