#!/bin/sh
# Builds dist/citizen-water-map.zip, ready for WordPress > Plugins > Add New > Upload Plugin.
# Copies the map files into the plugin and bundles Leaflet (no CDN on the WordPress site).
set -e
cd "$(dirname "$0")"
LEAFLET=1.9.4
OUT=dist/build/citizen-water-map
rm -rf dist && mkdir -p "$OUT/vendor/leaflet"
cp wordpress/citizen-water-map/citizen-water-map.php wordpress/citizen-water-map/readme.txt "$OUT/"
cp citizen-water-map.js citizen-water-map.css "$OUT/"
TMP=$(mktemp -d)
curl -fsSL "https://registry.npmjs.org/leaflet/-/leaflet-$LEAFLET.tgz" | tar -xz -C "$TMP"
cp "$TMP/package/dist/leaflet.js" "$TMP/package/dist/leaflet.css" "$TMP/package/LICENSE" "$OUT/vendor/leaflet/"
cp -r "$TMP/package/dist/images" "$OUT/vendor/leaflet/"
rm -rf "$TMP"
(cd dist/build && zip -qr ../citizen-water-map.zip citizen-water-map)
echo "dist/citizen-water-map.zip"
