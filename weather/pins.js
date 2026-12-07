// Vataavaran place lookup for Indian PIN codes and village names.
// 1. Zippopotam.us answers most PINs with a position.
// 2. The India Post table (weather/pin-data.js, about 19,500 PINs) answers the rest, works when
//    Zippopotam is unreachable, and gives today's district and state names.
// Pure functions with the network and the data passed in, so they are tested in Node (weather/pins.test.js).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VataavaranPins = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var STATE_NOW = { Orisa: 'Odisha', Orissa: 'Odisha', Pondicherry: 'Puducherry', Uttaranchal: 'Uttarakhand' };
  var TIMEZONE = 'Asia/Kolkata';

  function compact(q) { return String(q || '').replace(/\s+/g, ''); }
  function isIndianPin(q) { return /^[1-9]\d{5}$/.test(compact(q)); }

  function place(name, area, pin, lat, lon) {
    return {
      name: name,
      detail: area + ', India · PIN ' + pin,
      label: name + ' · ' + pin + ', ' + area + ', India',
      inputLabel: pin,
      latitude: lat,
      longitude: lon,
      timezone: TIMEZONE
    };
  }

  function createTable(districts, text) {
    var rows = String(text).split('\n').filter(Boolean).map(function (l) { return l.split('|'); });
    var names = null;
    function toPlace(r) {
      var d = districts[+r[2]];
      var lat = +r[3], lon = +r[4];
      if (!d || !isFinite(lat) || !isFinite(lon)) return null;
      return place(r[1], d[0] + ', ' + d[1], r[0], lat, lon);
    }
    return {
      lookup: function (pin) { // rows are sorted by PIN
        var lo = 0, hi = rows.length - 1;
        while (lo <= hi) {
          var m = (lo + hi) >> 1;
          if (rows[m][0] === pin) return toPlace(rows[m]);
          if (rows[m][0] < pin) lo = m + 1; else hi = m - 1;
        }
        return null;
      },
      byName: function (q, max) {
        var s = String(q).trim().toLowerCase();
        var out = [];
        if (s.length < 3) return out;
        if (!names) names = rows.map(function (r) { return r[1].toLowerCase(); });
        for (var i = 0; i < names.length && out.length < (max || 5); i++) {
          if (names[i].indexOf(s) === 0) { var p = toPlace(rows[i]); if (p) out.push(p); }
        }
        return out;
      }
    };
  }

  function fromZippopotam(body, pin, own) {
    var area = own ? own.detail.replace(/, India · PIN \d+$/, '') : null;
    return ((body && body.places) || []).map(function (pl) {
      return place(pl['place name'], area || STATE_NOW[pl.state] || pl.state, pin, Number(pl.latitude), Number(pl.longitude));
    }).filter(function (p) {
      return isFinite(p.latitude) && isFinite(p.longitude) && (p.latitude !== 0 || p.longitude !== 0);
    });
  }

  async function tableOrNull(loadTable) {
    try { return await loadTable(); } catch (e) { return null; }
  }

  /** deps.fetchJson(url) -> {status, body}; deps.loadTable() -> table. Never throws for a PIN nobody knows. */
  async function searchPin(query, deps) {
    var pin = compact(query);
    var answer = null;
    try {
      answer = await deps.fetchJson('https://api.zippopotam.us/IN/' + encodeURIComponent(pin));
    } catch (e) { answer = null; } // unreachable: the table answers
    var table = await tableOrNull(deps.loadTable);
    var own = table ? table.lookup(pin) : null;
    var remote = answer && answer.status === 200 ? fromZippopotam(answer.body, pin, own) : [];
    if (remote.length) return remote;
    return own ? [own] : [];
  }

  /** Adds villages from the table when the world search found fewer than three places. */
  async function withLocalNames(query, world, loadTable) {
    if (world.length >= 3) return world;
    var table = await tableOrNull(loadTable);
    if (!table) return world;
    var seen = {};
    world.forEach(function (p) { seen[p.name.toLowerCase() + '|' + Number(p.latitude).toFixed(2)] = 1; });
    var extra = table.byName(query, 5).filter(function (p) {
      return !seen[p.name.toLowerCase() + '|' + p.latitude.toFixed(2)];
    });
    return world.concat(extra).slice(0, 8);
  }

  return { isIndianPin: isIndianPin, createTable: createTable, fromZippopotam: fromZippopotam, searchPin: searchPin, withLocalNames: withLocalNames };
});
