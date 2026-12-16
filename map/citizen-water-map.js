/*!
 * Citizen water map: shows the approved openSenseMap boxes of the citizen-brook-groundwater
 * network on a Leaflet map, converted from the raw readings to water levels with the metadata
 * in each box description (project convention). MIT licence.
 *
 * Usage: a <div class="citizen-water-map" data-config='{"approved":["<box id>", ...]}'></div>
 * plus Leaflet 1.9 and this file. Config keys (all optional):
 *   grouptag        default "citizen-brook-groundwater"
 *   approved        list of approved box IDs (the whitelist)
 *   showUnapproved  also show boxes with the grouptag that are not approved yet (hollow markers)
 *   center, zoom    initial view, default Flanders
 *   days            history shown in the chart (1-30), default 7
 *   lang            "nl" or "en", default "nl"
 *   api             openSenseMap API base, default "https://api.opensensemap.org"
 */
(function (root, factory) {
  var lib = factory();
  if (typeof module === 'object' && module.exports) module.exports = lib;   // node tests
  else root.CitizenWaterMap = lib;
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var HEADER = 'citizen-brook-groundwater';
  var STALE_MS = 3 * 3600 * 1000;   // no reading for 3 h: marker shown as "no recent data"

  var TEXT = {
    nl: {
      well: 'Grondwater (peilbuis)', surface_water: 'Oppervlaktewater', unknown: 'Onbekend type',
      level: 'Waterpeil', depth_bgl: 'Diepte onder maaiveld', water_depth: 'Waterdiepte',
      temp: 'Watertemperatuur', ec: 'Geleidbaarheid (EC25)', last: 'Laatste meting',
      noRecent: 'geen recente meting', notApproved: 'Nog niet goedgekeurd',
      metaMissing: 'Metadata onvolledig: alleen ruwe waarden', raw: 'Ruwe waarde',
      history: 'Verloop laatste {n} dagen', loading: 'Laden…', noData: 'Geen gegevens in deze periode',
      osem: 'Bekijk op openSenseMap', loadError: 'De meetpunten konden niet geladen worden.',
      legend: 'Legende', stale: 'Geen meting in 3 uur', dry: 'sensor droog of geen echo',
      table: 'Toon als tabel', time: 'Tijd'
    },
    en: {
      well: 'Groundwater (well)', surface_water: 'Surface water', unknown: 'Unknown type',
      level: 'Water level', depth_bgl: 'Depth below ground', water_depth: 'Water depth',
      temp: 'Water temperature', ec: 'Conductivity (EC25)', last: 'Last reading',
      noRecent: 'no recent reading', notApproved: 'Not approved yet',
      metaMissing: 'Metadata incomplete: raw values only', raw: 'Raw value',
      history: 'Last {n} days', loading: 'Loading…', noData: 'No data in this period',
      osem: 'View on openSenseMap', loadError: 'The stations could not be loaded.',
      legend: 'Legend', stale: 'No reading in 3 h', dry: 'sensor dry or no echo',
      table: 'Show as table', time: 'Time'
    }
  };

  // Categorical slots 1 and 2 of the validated chart palette (blue, orange).
  var COLORS = { well: '#257de0', surface_water: '#f47230', unknown: '#666666', stale: '#9c9c9c' };

  // ---- Pure functions (unit-tested in map/test/) ------------------------------------------

  /** Reads the "key: value" block that follows the header line in a box description. */
  function parseMetadata(description) {
    if (!description) return null;
    var lines = String(description).split(/\r?\n/);
    var start = -1;
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].trim().toLowerCase().indexOf(HEADER) === 0) { start = i; break; }
    }
    if (start < 0) return null;
    var meta = { version: lines[start].trim().slice(HEADER.length).trim() || 'v1' };
    for (var j = start + 1; j < lines.length; j++) {
      var line = lines[j].trim();
      if (line === '' || line.indexOf('```') === 0) { if (Object.keys(meta).length > 1) break; else continue; }
      var m = line.match(/^([a-z_]+)\s*:\s*(.*)$/i);
      if (!m) break;
      var key = m[1].toLowerCase(), raw = m[2].trim();
      var num = raw.replace(',', '.');
      meta[key] = /^-?\d+(\.\d+)?$/.test(num) ? parseFloat(num) : raw;
    }
    return meta;
  }

  function num(v) { return typeof v === 'number' && isFinite(v); }

  /** Which raw sensor title carries the water level for this metadata. */
  function levelSensorTitle(meta) {
    if (!meta) return null;
    if (meta.type === 'well') {
      return (meta.method === 'pressure') ? 'water_above_sensor' : 'depth_from_casing_top';
    }
    if (meta.type === 'surface_water') {
      return (meta.method === 'pressure') ? 'water_above_sensor' : 'distance_sensor_to_water';
    }
    return null;
  }

  /**
   * Converts one raw level reading to { level, depthBgl, waterDepth } (all m; level relative to
   * meta.vertical_datum). Fields that cannot be computed are null. Formulas: project convention.
   */
  function convert(meta, raw) {
    var out = { level: null, depthBgl: null, waterDepth: null };
    if (!meta || !num(raw)) return out;
    if (meta.type === 'well') {
      var mmv = null;
      if (meta.method === 'pressure') {
        if (num(meta.sensor_depth)) mmv = meta.sensor_depth - raw;
      } else if (num(meta.casing_stickup)) {
        mmv = raw - meta.casing_stickup;
      }
      out.depthBgl = mmv;
      if (mmv !== null && num(meta.ground_level)) out.level = meta.ground_level - mmv;
    } else if (meta.type === 'surface_water') {
      if (num(meta.sensor_elevation)) {
        out.level = (meta.method === 'pressure') ? meta.sensor_elevation + raw : meta.sensor_elevation - raw;
      }
      if (out.level !== null && num(meta.channel_bed_elevation)) out.waterDepth = out.level - meta.channel_bed_elevation;
    }
    return out;
  }

  function sensorByTitle(box, title) {
    var s = box && box.sensors ? box.sensors : [];
    for (var i = 0; i < s.length; i++) if (s[i].title === title) return s[i];
    return null;
  }

  function lastValue(sensor) {
    if (!sensor || !sensor.lastMeasurement) return { value: null, at: null };
    var v = parseFloat(sensor.lastMeasurement.value);
    return { value: isFinite(v) ? v : null, at: sensor.lastMeasurement.createdAt ? new Date(sensor.lastMeasurement.createdAt) : null };
  }

  /** Everything the map shows for one box (pure: no DOM). */
  function describeBox(box, approved, now) {
    var meta = parseMetadata(box.description);
    var type = meta && (meta.type === 'well' || meta.type === 'surface_water') ? meta.type : 'unknown';
    var title = levelSensorTitle(meta);
    var levelSensor = title ? sensorByTitle(box, title) : null;
    var last = lastValue(levelSensor);
    var conv = convert(meta, last.value);
    var lastAt = box.lastMeasurementAt ? new Date(box.lastMeasurementAt) : last.at;
    var coords = box.currentLocation && box.currentLocation.coordinates;
    return {
      id: box._id,
      name: box.name,
      lat: coords ? coords[1] : null,
      lng: coords ? coords[0] : null,
      type: type,
      meta: meta,
      approved: approved,
      levelSensor: levelSensor,
      raw: last.value,
      levelAt: last.at,
      lastAt: lastAt,
      stale: !lastAt || (now - lastAt.getTime()) > STALE_MS,
      level: conv.level,
      depthBgl: conv.depthBgl,
      waterDepth: conv.waterDepth,
      metaComplete: conv.level !== null,
      temp: lastValue(sensorByTitle(box, 'water_temperature')).value,
      ec: lastValue(sensorByTitle(box, 'electrical_conductivity')).value
    };
  }

  // ---- DOM / Leaflet ---------------------------------------------------------------------

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fmt(v, d, unit) { return num(v) ? v.toFixed(d) + (unit ? ' ' + unit : '') : '–'; }

  function fmtTime(date, lang) {
    if (!date) return '–';
    return date.toLocaleString(lang === 'en' ? 'en-GB' : 'nl-BE', { dateStyle: 'medium', timeStyle: 'short' });
  }

  function popupHtml(st, cfg, t) {
    var datum = (st.meta && st.meta.vertical_datum) || '';
    var rows = [];
    if (st.metaComplete) {
      rows.push([t.level, fmt(st.level, 2, 'm ' + datum)]);
      if (st.type === 'well') rows.push([t.depth_bgl, fmt(st.depthBgl, 2, 'm')]);
      if (st.type === 'surface_water' && st.waterDepth !== null) rows.push([t.water_depth, fmt(st.waterDepth, 2, 'm')]);
    } else if (st.levelSensor) {
      rows.push([t.raw + ' (' + esc(st.levelSensor.title) + ')', fmt(st.raw, 3, 'm')]);
    }
    if (st.levelSensor && st.raw === null) rows.push(['', t.dry]);
    if (st.temp !== null) rows.push([t.temp, fmt(st.temp, 1, '°C')]);
    if (st.ec !== null) rows.push([t.ec, fmt(st.ec, 0, 'µS/cm')]);
    rows.push([t.last, fmtTime(st.lastAt, cfg.lang) + (st.stale ? ' (' + t.noRecent + ')' : '')]);

    var h = '<div class="cwm-popup"><h3>' + esc(st.name) + '</h3>';
    h += '<p class="cwm-type">' + esc(t[st.type]) + (st.approved ? '' : ' · <em>' + esc(t.notApproved) + '</em>') + '</p>';
    if (!st.metaComplete) h += '<p class="cwm-warn">' + esc(t.metaMissing) + '</p>';
    h += '<table class="cwm-values">';
    rows.forEach(function (r) { h += '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; });
    h += '</table>';
    if (st.levelSensor) {
      h += '<figure class="cwm-chart" data-box="' + esc(st.id) + '"><figcaption>' +
        esc(t.history.replace('{n}', cfg.days)) + '</figcaption><div class="cwm-chart-body">' + esc(t.loading) + '</div></figure>';
    }
    h += '<p><a href="https://opensensemap.org/explore/' + encodeURIComponent(st.id) + '" target="_blank" rel="noopener">' + esc(t.osem) + '</a></p></div>';
    return h;
  }

  /** History of the level sensor, converted like the last value. */
  function loadHistory(cfg, st) {
    var to = new Date(), from = new Date(to.getTime() - cfg.days * 86400000);
    var url = cfg.api + '/boxes/' + encodeURIComponent(st.id) + '/data/' + encodeURIComponent(st.levelSensor._id) +
      '?from-date=' + from.toISOString() + '&to-date=' + to.toISOString() + '&format=json';
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (rows) {
      var pts = [];
      rows.forEach(function (m) {
        var raw = parseFloat(m.value);
        var c = convert(st.meta, raw);
        var y = st.metaComplete ? c.level : raw;
        if (num(y)) pts.push({ t: new Date(m.createdAt).getTime(), y: y });
      });
      pts.sort(function (a, b) { return a.t - b.t; });
      return pts;
    });
  }

  /** Single-series line chart (SVG) with a crosshair tooltip and a table fallback. */
  function drawChart(el, pts, st, cfg, t) {
    if (!pts.length) { el.textContent = t.noData; return; }
    var W = 280, H = 140, L = 44, R = 8, T = 10, B = 22;
    var unit = st.metaComplete ? 'm ' + ((st.meta && st.meta.vertical_datum) || '') : 'm';
    var t0 = pts[0].t, t1 = pts[pts.length - 1].t || t0 + 1;
    var ys = pts.map(function (p) { return p.y; });
    var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    if (y1 - y0 < 0.05) { var mid = (y0 + y1) / 2; y0 = mid - 0.025; y1 = mid + 0.025; }
    var pad = (y1 - y0) * 0.08; y0 -= pad; y1 += pad;
    function sx(v) { return L + (v - t0) / Math.max(1, t1 - t0) * (W - L - R); }
    function sy(v) { return T + (1 - (v - y0) / (y1 - y0)) * (H - T - B); }
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + sx(p.t).toFixed(1) + ' ' + sy(p.y).toFixed(1); }).join('');
    var color = COLORS[st.type] || COLORS.unknown;
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
      esc(t.history.replace('{n}', cfg.days) + ': ' + y0.toFixed(2) + '–' + y1.toFixed(2) + ' ' + unit) + '">';
    [y0 + pad, (y0 + y1) / 2, y1 - pad].forEach(function (v) {
      svg += '<line class="cwm-grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + sy(v) + '" y2="' + sy(v) + '"/>' +
        '<text class="cwm-axis" x="' + (L - 4) + '" y="' + (sy(v) + 3) + '" text-anchor="end">' + v.toFixed(2) + '</text>';
    });
    svg += '<text class="cwm-axis" x="' + L + '" y="' + (H - 6) + '">' + esc(fmtTime(new Date(t0), cfg.lang)) + '</text>';
    svg += '<text class="cwm-axis" x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end">' + esc(fmtTime(new Date(t1), cfg.lang)) + '</text>';
    svg += '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
    svg += '<line class="cwm-cross" x1="0" x2="0" y1="' + T + '" y2="' + (H - B) + '" visibility="hidden"/>';
    svg += '<circle class="cwm-dot" r="4" fill="' + color + '" stroke="#fff" stroke-width="2" visibility="hidden"/>';
    svg += '<rect class="cwm-hit" x="' + L + '" y="' + T + '" width="' + (W - L - R) + '" height="' + (H - T - B) + '" fill="transparent"/></svg>';
    var tip = '<div class="cwm-tip" hidden></div>';
    var table = '<details class="cwm-table"><summary>' + esc(t.table) + '</summary><table><thead><tr><th>' + esc(t.time) +
      '</th><th>' + esc(unit) + '</th></tr></thead><tbody>';
    var step = Math.max(1, Math.floor(pts.length / 200));
    for (var i = pts.length - 1; i >= 0; i -= step) table += '<tr><td>' + esc(fmtTime(new Date(pts[i].t), cfg.lang)) + '</td><td>' + pts[i].y.toFixed(3) + '</td></tr>';
    table += '</tbody></table></details>';
    el.innerHTML = '<div class="cwm-chart-wrap">' + svg + tip + '</div>' + table;

    var svgEl = el.querySelector('svg'), hit = el.querySelector('.cwm-hit'), cross = el.querySelector('.cwm-cross'),
      dot = el.querySelector('.cwm-dot'), tipEl = el.querySelector('.cwm-tip');
    function show(evt) {
      var box = svgEl.getBoundingClientRect();
      var x = (evt.clientX - box.left) / box.width * W;
      var tt = t0 + (x - L) / (W - L - R) * (t1 - t0);
      var best = pts[0];
      for (var k = 1; k < pts.length; k++) if (Math.abs(pts[k].t - tt) < Math.abs(best.t - tt)) best = pts[k];
      var px = sx(best.t), py = sy(best.y);
      cross.setAttribute('x1', px); cross.setAttribute('x2', px); cross.setAttribute('visibility', 'visible');
      dot.setAttribute('cx', px); dot.setAttribute('cy', py); dot.setAttribute('visibility', 'visible');
      tipEl.hidden = false;
      tipEl.textContent = fmtTime(new Date(best.t), cfg.lang) + ' · ' + best.y.toFixed(3) + ' ' + unit;
    }
    function hide() { cross.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); tipEl.hidden = true; }
    hit.addEventListener('pointermove', show);
    hit.addEventListener('pointerdown', show);
    hit.addEventListener('pointerleave', hide);
  }

  function addLegend(map, t) {
    var legend = L.control({ position: 'bottomright' });
    legend.onAdd = function () {
      var div = L.DomUtil.create('div', 'cwm-legend');
      div.setAttribute('aria-label', t.legend);
      div.innerHTML =
        '<div><span class="cwm-key" style="background:' + COLORS.well + '"></span>' + esc(t.well) + '</div>' +
        '<div><span class="cwm-key" style="background:' + COLORS.surface_water + '"></span>' + esc(t.surface_water) + '</div>' +
        '<div><span class="cwm-key" style="background:' + COLORS.stale + '"></span>' + esc(t.stale) + '</div>';
      return div;
    };
    legend.addTo(map);
  }

  function init(el, userCfg) {
    var cfg = Object.assign({
      grouptag: HEADER, approved: [], showUnapproved: false,
      center: [51.0, 3.7], zoom: 9, days: 7, lang: 'nl', api: 'https://api.opensensemap.org'
    }, userCfg || {});
    cfg.days = Math.min(30, Math.max(1, parseInt(cfg.days, 10) || 7));
    var t = TEXT[cfg.lang] || TEXT.nl;
    var approved = {};
    (cfg.approved || []).forEach(function (id) { if (id) approved[String(id).trim()] = true; });

    var map = L.map(el).setView(cfg.center, cfg.zoom);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · data: <a href="https://opensensemap.org">openSenseMap</a>'
    }).addTo(map);
    addLegend(map, t);

    var url = cfg.api + '/boxes?grouptag=' + encodeURIComponent(cfg.grouptag) + '&full=true';
    fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (boxes) {
      var now = Date.now(), bounds = [];
      boxes.forEach(function (box) {
        var ok = !!approved[box._id];
        if (!ok && !cfg.showUnapproved) return;
        var st = describeBox(box, ok, now);
        if (st.lat === null) return;
        var color = st.stale ? COLORS.stale : (COLORS[st.type] || COLORS.unknown);
        var marker = L.circleMarker([st.lat, st.lng], {
          radius: 8, color: '#ffffff', weight: 2, fillColor: color, fillOpacity: ok ? 1 : 0.15,
          dashArray: ok ? null : '3 3'
        }).addTo(map);
        if (!ok) marker.setStyle({ color: color });
        var label = st.name + (st.metaComplete ? ': ' + fmt(st.level, 2, 'm ' + (st.meta.vertical_datum || '')) : '');
        marker.bindTooltip(esc(label));
        // Popup content as a DOM node, so popup.update() keeps the chart drawn into it.
        var content = document.createElement('div');
        content.innerHTML = popupHtml(st, cfg, t);
        marker.bindPopup(content, { maxWidth: 320, minWidth: 280 });
        marker.on('popupopen', function (e) {
          var fig = content.querySelector('.cwm-chart-body');
          if (!fig || fig.getAttribute('data-done')) return;
          fig.setAttribute('data-done', '1');
          loadHistory(cfg, st).then(function (pts) { drawChart(fig, pts, st, cfg, t); e.popup.update(); })
            .catch(function () { fig.textContent = t.noData; });
        });
        bounds.push([st.lat, st.lng]);
      });
      if (bounds.length && !(userCfg && userCfg.center)) map.fitBounds(bounds, { padding: [30, 30], maxZoom: 13 });
    }).catch(function () {
      var msg = L.DomUtil.create('div', 'cwm-error', el);
      msg.textContent = t.loadError;
    });
    return map;
  }

  function autoInit() {
    if (typeof document === 'undefined') return;
    var els = document.querySelectorAll('.citizen-water-map:not([data-cwm-ready])');
    Array.prototype.forEach.call(els, function (el) {
      el.setAttribute('data-cwm-ready', '1');
      var cfg = {};
      try { cfg = JSON.parse(el.getAttribute('data-config') || '{}'); } catch (e) { cfg = {}; }
      init(el, cfg);
    });
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoInit);
    else autoInit();
  }

  return { parseMetadata: parseMetadata, convert: convert, levelSensorTitle: levelSensorTitle, describeBox: describeBox, init: init };
}));
