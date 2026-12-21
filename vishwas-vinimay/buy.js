/* Vishwas Vinimay, Phase 2 for buyers: the fair circle, search, the three price lines, the cart
   and checkout in test mode. The same rules as the Go server (server/internal/buy), read from
   window.VV_BUY_RULES (made from spec/buy.json). Both are tested against spec/buy-cases.json.
   Model only: no DOM here. Money is whole rupees, weight grams, sizes centimetres. */
(function (w) {
  "use strict";
  var R = w.VV_BUY_RULES, D = R.delivery;
  var PIN = new RegExp(R.pincode), PHONE = new RegExp(R.address.phone);
  function fail(code, fields) { var e = { error: code }; if (fields) e.fields = fields; return e; }
  function runes(s) { return Array.from(s); }
  var own = Object.prototype.hasOwnProperty;

  /* ---------- places and fees ---------- */
  function cleanPin(s) { return s == null ? "" : String(s).replace(/[ \t-]/g, ""); }
  function remote(pin) { return R.remote.some(function (p) { return pin.indexOf(p) === 0; }); }
  function zone(seller, buyer) {
    if (seller.slice(0, 3) === buyer.slice(0, 3)) return "local";
    if (remote(seller) || remote(buyer)) return "remote";
    if (seller.slice(0, 2) === buyer.slice(0, 2)) return "state";
    if (seller[0] === buyer[0]) return "zone";
    return "national";
  }
  function platformFee(monthly) {
    var m = Number(monthly); if (!isFinite(m)) m = 0;
    for (var i = 0; i < R.platformFee.length; i++) { var t = R.platformFee[i]; if (!t.upTo || m < t.upTo) return t.fee; }
    return R.platformFee[R.platformFee.length - 1].fee;
  }
  function ceilDiv(a, b) { return Math.floor((a + b - 1) / b); }
  function volumetric(p) {
    var d = p.dims || [0, 0, 0], v = d[0] * d[1] * d[2];
    return v > 0 ? ceilDiv(v * 1000, D.volumetricDivisor) : 0;
  }
  function pinCheck(raw) {
    var p = cleanPin(raw);
    if (!PIN.test(p)) return { error: "pin_bad" };
    for (var i = 0; i < R.notServed.length; i++) if (p.indexOf(R.notServed[i].prefix) === 0) return { error: "pin_not_served" };
    return { pin: p };
  }
  function isQty(q) { return typeof q === "number" && q >= 1 && q === Math.trunc(q) && q <= R.cart.maxQty; }

  /* ---------- the quote: prices always from the catalogue, never from the page ---------- */
  function quote(items, pinRaw, find) {
    if (!Array.isArray(items) || !items.length) return fail("empty");
    var order = [], qty = Object.create(null), i;
    for (i = 0; i < items.length; i++) {
      var it = items[i] || {};
      if (!isQty(it.qty)) return fail("qty");
      var id = typeof it.id === "string" ? it.id : "";
      if (!own.call(qty, id)) { order.push(id); qty[id] = 0; }
      qty[id] += it.qty;
    }
    if (order.length > R.cart.maxLines) return fail("lines");
    var prods = Object.create(null);
    for (i = 0; i < order.length; i++) {
      var k = order[i];
      if (qty[k] > R.cart.maxQty) return fail("qty");
      var p = k ? find(k) : null;
      if (!p || p.id !== k) return fail("unknown_product");
      if (!p.live || (p.stock != null && p.stock <= 0)) return fail("not_available");
      if (p.stock != null && p.stock < qty[k]) return fail("stock");
      prods[k] = p;
    }
    var pc = pinCheck(pinRaw);
    if (pc.error) return fail(pc.error);
    var pin = pc.pin, by = Object.create(null), sellers = [];
    order.forEach(function (id) { var s = prods[id].seller; if (!by[s]) { by[s] = []; sellers.push(s); } by[s].push(id); });
    sellers.sort();
    var q = { pin: pin, price: 0, delivery: 0, platform: 0, total: 0, parcels: [] };
    for (i = 0; i < sellers.length; i++) {
      var s = sellers[i], ids = by[s], first = prods[ids[0]];
      if (!PIN.test(String(first.sellerPin || ""))) return fail("seller_pin_bad");
      var par = { seller: s, zone: zone(first.sellerPin, pin), grams: 0, chargeable: 0, extraSlabs: 0, fee: 0, platform: 0, parts: [], lines: [], sealed: false };
      var vol = 0, size = 0, fragile = false;
      ids.forEach(function (id) {
        var p = prods[id], n = qty[id];
        par.lines.push({ id: id, qty: n, price: p.price, sub: p.price * n });
        q.price += p.price * n; par.grams += p.grams * n; vol += volumetric(p) * n;
        size = Math.max(size, Math.min(Math.max(p.size || 0, 0), D.sizeAdd.length - 1));
        fragile = fragile || !!p.fragile; par.sealed = par.sealed || !!p.sealed;
      });
      par.chargeable = Math.max(par.grams, vol);
      if (par.chargeable > D.maxParcelGrams) return fail("too_heavy");
      par.extraSlabs = Math.max(ceilDiv(Math.max(par.chargeable, 1), D.slabGrams) - 1, 0);
      par.parts.push({ code: "base", amt: D.base });
      var add = function (code, amt, n) { if (amt > 0) { var x = { code: code, amt: amt }; if (n) x.n = n; par.parts.push(x); } };
      add("zone_" + par.zone, D.zoneAdd[par.zone], 0);
      add("weight", par.extraSlabs * D.slabAdd[par.zone], par.extraSlabs);
      add("size", D.sizeAdd[size], size);
      if (fragile) add("fragile", D.fragileAdd, 0);
      par.fee = par.parts.reduce(function (a, x) { return a + x.amt; }, 0);
      par.platform = platformFee(first.sellerMonthly);
      q.delivery += par.fee; q.platform += par.platform; q.parcels.push(par);
    }
    q.total = q.price + q.delivery + q.platform;
    return q;
  }

  /* ---------- checkout in test mode ---------- */
  function clean(s) {
    return String(s == null ? "" : s).replace(/\uFFFD/g, "").replace(/\p{Cf}/gu, "").replace(/\p{Cc}/gu, " ").split(/\s+/).filter(Boolean).join(" ");
  }
  function cleanPhone(s) { return clean(s).replace(/[ ()-]/g, ""); }
  function checkAddress(a) {
    a = a || {};
    var c = { name: clean(a.name), line: clean(a.line), landmark: clean(a.landmark), phone: cleanPhone(a.phone) }, bad = [];
    function span(f, v, s, need) {
      var n = runes(v).length;
      if (!n && need) bad.push(f + ":required");
      else if (n && s.min && n < s.min) bad.push(f + ":short");
      else if (s.max && n > s.max) bad.push(f + ":long");
    }
    span("name", c.name, R.address.name, true);
    span("line", c.line, R.address.line, true);
    span("landmark", c.landmark, R.address.landmark, false);
    if (!c.phone) bad.push("phone:required");
    else if (!PHONE.test(c.phone)) bad.push("phone:bad");
    else c.phone = "+91" + c.phone.slice(-10);
    bad.sort();
    return { address: c, bad: bad };
  }
  var CROCK = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  function randomBytes(n) {
    var b = new Uint8Array(n), c = w.crypto || (typeof crypto !== "undefined" ? crypto : null);
    if (!c || !c.getRandomValues) throw new Error("no secure randomness");
    c.getRandomValues(b); return b;
  }
  function orderId() { var b = randomBytes(8), s = "VV-"; for (var i = 0; i < 8; i++) s += CROCK[b[i] % 32]; return s; }
  function checkout(input, find) {
    input = input || {};
    var q = quote(input.items, input.pin, find);
    if (q.error) return q;
    if (R.pay.methods.indexOf(input.pay) < 0) return fail("pay_method");
    var rej = Number((input.buyer || {}).rejections) || 0, P = R.pay;
    if (rej >= P.blockAfter) return fail("blocked");
    if (input.pay === "cod" && rej >= P.codBlockAfter) return fail("cod_blocked");
    if (input.pay === "upi" && q.total > P.upiMax) return fail("upi_max");
    if (input.pay === "cod" && q.total > P.codMax) return fail("cod_max");
    if (input.expectTotal && input.expectTotal !== q.total) { var e = fail("price_changed"); e.quote = q; return e; }
    var ad = checkAddress(input.address);
    if (ad.bad.length) return fail("address", ad.bad);
    return { order: { id: orderId(), state: input.pay === "upi" ? "awaiting_payment" : "placed", pay: input.pay, address: ad.address,
      quote: q, total: q.total, at: Date.now(), test: true } };
  }

  /* ---------- search and the fair circle ---------- */
  function normalize(s) {
    s = String(s == null ? "" : s).toLowerCase().normalize("NFKD")
      .replace(/[\u0300-\u036F\u093C\u0B3C\uFFFD]/g, "").replace(/\p{Cf}/gu, "")
      .replace(/\u0901/g, "\u0902").replace(/\u0B01/g, "\u0B02")
      .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ");
    return s.normalize("NFC").split(" ").filter(Boolean).join(" ");
  }
  function tokens(q) {
    var r = runes(normalize(q)).slice(0, R.search.maxQuery).join("");
    return r.split(" ").filter(Boolean).slice(0, R.search.maxTokens);
  }
  function lev(a, b) {
    var prev = [], cur = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      for (j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length];
  }
  function tokenMatch(q, fields) {
    var qr = runes(q), fuzzy = qr.length >= R.search.fuzzyMin, d = R.search.fuzzyDist;
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i];
      if (f.indexOf(q) === 0) return true;
      if (fuzzy) { var fr = runes(f); if (lev(qr, fr) <= d || (fr.length > qr.length && lev(qr, fr.slice(0, qr.length)) <= d)) return true; }
    }
    return false;
  }
  // Keeps the order it is given: the fair circle decides order, never a score.
  function search(list, q, text) {
    var qt = tokens(q);
    if (!qt.length) return list.slice();
    return list.filter(function (p) {
      var fields = [];
      text(p).forEach(function (s) { normalize(s).split(" ").forEach(function (x) { if (x) fields.push(x); }); });
      return qt.every(function (t) { return tokenMatch(t, fields); });
    });
  }
  function utf8(s) {
    var out = [];
    for (var ch of String(s)) {
      var c = ch.codePointAt(0);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xC0 | c >> 6, 0x80 | c & 63);
      else if (c < 0x10000) out.push(0xE0 | c >> 12, 0x80 | c >> 6 & 63, 0x80 | c & 63);
      else out.push(0xF0 | c >> 18, 0x80 | c >> 12 & 63, 0x80 | c >> 6 & 63, 0x80 | c & 63);
    }
    return out;
  }
  function fnv(s) { var h = 0x811c9dc5; utf8(s).forEach(function (b) { h = Math.imul(h ^ b, 0x01000193) >>> 0; }); return h >>> 0; }
  // Nobody can pay for a place, and the order turns every day.
  function fairOrder(list, day) {
    return list.map(function (p) { return { p: p, h: fnv(day + "|" + p.id) }; })
      .sort(function (a, b) { return a.h - b.h || (a.p.id < b.p.id ? -1 : a.p.id > b.p.id ? 1 : 0); })
      .map(function (x) { return x.p; });
  }
  // The day in India turns the circle.
  function today(now) {
    var d = new Date((now == null ? Date.now() : now) + 330 * 60000);
    return d.toISOString().slice(0, 10);
  }

  /* ---------- the cart: what was added, and at what price, so a change is shown ---------- */
  var cart = {
    add: function (c, p, n) {
      c = (c || []).slice(); n = Math.trunc(Number(n) || 0);
      if (!p || n < 1) return c;
      var i = c.findIndex(function (x) { return x.id === p.id; });
      if (i >= 0) { c[i] = Object.assign({}, c[i], { qty: Math.min(c[i].qty + n, R.cart.maxQty) }); return c; }
      if (c.length >= R.cart.maxLines) return c;
      c.push({ id: p.id, qty: Math.min(n, R.cart.maxQty), price: p.price });
      return c;
    },
    setQty: function (c, id, n) {
      n = Math.trunc(Number(n) || 0);
      return (c || []).map(function (x) { return x.id === id ? Object.assign({}, x, { qty: Math.min(n, R.cart.maxQty) }) : x; })
        .filter(function (x) { return x.qty >= 1; });
    },
    remove: function (c, id) { return (c || []).filter(function (x) { return x.id !== id; }); },
    // what changed since each line was added: a new price, or a product no longer available
    review: function (c, find) {
      var out = { changed: [], gone: [], short: [] };
      (c || []).forEach(function (x) {
        var p = find(x.id);
        if (!p || !p.live || (p.stock != null && p.stock <= 0)) out.gone.push(x.id);
        else {
          if (p.price !== x.price) out.changed.push({ id: x.id, from: x.price, to: p.price });
          if (p.stock != null && p.stock < x.qty) out.short.push({ id: x.id, left: p.stock });
        }
      });
      return out;
    },
    accept: function (c, find) {
      return (c || []).map(function (x) { var p = find(x.id); return p ? Object.assign({}, x, { price: p.price }) : x; });
    },
    count: function (c) { return (c || []).reduce(function (a, x) { return a + x.qty; }, 0); }
  };

  w.VV_BUY = { quote: quote, checkout: checkout, checkAddress: checkAddress, cleanPin: cleanPin, pinCheck: pinCheck, zone: zone, platformFee: platformFee,
    normalize: normalize, tokens: tokens, search: search, fairOrder: fairOrder, today: today, orderId: orderId, cart: cart, clean: clean };
})(window);
