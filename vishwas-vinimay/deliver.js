/* Vishwas Vinimay, Phase 3: delivery and the open-box door check. The same rules as the Go
   server (server/internal/deliver), read from window.VV_DELIVER_RULES (made from spec/deliver.json).
   Both are tested against spec/deliver-cases.json.
   Model only: no DOM here. Every function returns a new shipment and never changes the one given. */
(function (w) {
  "use strict";
  var R = w.VV_DELIVER_RULES, D = R.door, own = Object.prototype.hasOwnProperty, DAY = 86400000;
  var ID = /^[A-Za-z0-9_-]{1,64}$/, REF = /^[A-Z0-9-]{6,32}$/;
  function fail(code, extra) { var e = { error: code }; if (extra) for (var k in extra) e[k] = extra[k]; return e; }
  function copy(s) { return JSON.parse(JSON.stringify(s)); }
  function has(list, x) { return Array.isArray(list) && list.indexOf(x) >= 0; }
  function ms(now) { return now == null ? Date.now() : typeof now === "number" ? now : Date.parse(now); }
  function iso(t) { return new Date(t).toISOString(); }

  /* ---------- which way a parcel goes ---------- */
  function route(pin) {
    pin = String(pin || "");
    if (!/^[1-9][0-9]{5}$/.test(pin)) return "post";
    for (var i = 0; i < R.routes.order.length; i++) {
      var r = R.routes.order[i];
      if (R.routes[r].prefixes.some(function (p) { return pin.indexOf(p) === 0; })) return r;
    }
    return "post";
  }

  /* ---------- the day in India, and expiry dates ---------- */
  function indiaDay(t) { var d = new Date(t + 330 * 60000); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }
  function expiry(s, now) {
    var m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(String(s == null ? "" : s).trim());
    if (!m) return "bad";
    var y = +m[1], mo = +m[2], d;
    if (mo < 1 || mo > 12 || y < 2000 || y > 2200) return "bad";
    var last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    if (m[3] == null) d = last; else { d = +m[3]; if (d < 1 || d > last) return "bad"; }
    var days = Math.round((Date.UTC(y, mo - 1, d) - indiaDay(ms(now))) / DAY);
    if (days < 0) return "expired";
    return days < D.minShelfDays ? "short" : "ok";
  }

  /* ---------- a short, clean note ---------- */
  function clean(s) {
    return String(s == null ? "" : s).replace(/\uFFFD/g, "").replace(/\p{Cf}/gu, "").replace(/\p{Cc}/gu, " ").split(/\s+/).filter(Boolean).join(" ");
  }
  function photoList(p, min, max) {
    if (p == null) p = [];
    if (!Array.isArray(p) || p.length < min || p.length > max) return null;
    var seen = Object.create(null);
    for (var i = 0; i < p.length; i++) {
      if (typeof p[i] !== "string" || !ID.test(p[i]) || seen[p[i]]) return null;
      seen[p[i]] = true;
    }
    return p.slice();
  }

  /* ---------- who may make a move ---------- */
  function whoOk(sh, rule, actor) {
    actor = actor || {};
    if (!has(rule.by, actor.role)) return false;
    var mine = { seller: sh.seller, partner: sh.partner, buyer: sh.buyer, carrier: sh.carrier }[actor.role];
    return typeof actor.id === "string" && actor.id !== "" && actor.id === mine;
  }
  function step(sh, mv, actor, now) {
    sh.track.push({ at: iso(ms(now)), state: sh.state, move: mv, by: actor.role });
  }

  /* ---------- the door: accepting or refusing, with proof ---------- */
  function doorRecord(sh, input, verdict, actor, now) {
    return { verdict: verdict, checks: {}, photos: [], reason: "", fault: false, expiry: "", note: "", cash: null, ref: "", at: iso(ms(now)), by: actor.id };
  }
  function noteOf(input, need) {
    var n = clean(input.note);
    if (Array.from(n).length > D.noteMax) return fail("note");
    if (need && !n) return fail("note");
    return { note: n };
  }
  function accept(sh, input, actor, now) {
    var keys = sh.sealed ? R.checklist.sealed : R.checklist.open, c = input.checks;
    if (!c || typeof c !== "object" || !keys.every(function (k) { return own.call(c, k) && c[k] === true; })) return fail("checks");
    var photos = photoList(input.photos, D.photosToAccept, D.maxPhotos);
    if (!photos) return fail("photos");
    var rec = doorRecord(sh, input, "accepted", actor, now);
    keys.forEach(function (k) { rec.checks[k] = true; });
    rec.photos = photos;
    if (sh.sealed) {
      var v = expiry(input.expiry, now);
      if (v === "bad" || v === "expired" || (v === "short" && input.knowShort !== true)) return fail("expiry");
      rec.expiry = String(input.expiry).trim();
      if (v === "short") rec.knowShort = true;
    }
    var n = noteOf(input, false); if (n.error) return n; rec.note = n.note;
    var p = input.pay;
    if (sh.pay === "upi") { if (p != null) return fail("pay"); }
    else {
      if (!p || typeof p !== "object") return fail("pay");
      if (p.method === "cash") {
        if (typeof p.received !== "number" || !isFinite(p.received) || p.received !== Math.trunc(p.received)) return fail("pay");
        if (p.received < sh.total) return fail("cash_short");
        if (p.received > sh.total + D.cashOver) return fail("cash_over");
        rec.cash = { received: p.received, change: p.received - sh.total };
      } else if (p.method === "upi") {
        if (typeof p.ref !== "string" || !REF.test(p.ref.trim())) return fail("pay_ref");
        rec.ref = p.ref.trim();
      } else return fail("pay");
    }
    return { rec: rec };
  }
  function refuse(sh, input, actor, now) {
    var r = input.reason, fault = has(R.reasons.fault, r);
    if (typeof r !== "string" || !(fault || has(R.reasons.noFault, r))) return fail("reason");
    var photos = photoList(input.photos, fault ? D.photosToRefuseFault : 0, D.maxPhotos);
    if (!photos) return fail("photos");
    var n = noteOf(input, r === "other"); if (n.error) return n;
    var rec = doorRecord(sh, input, "refused", actor, now);
    rec.reason = r; rec.photos = photos; rec.note = n.note;
    // a fault counts only when the person at the door sees it too (four eyes)
    rec.fault = fault && input.partnerSees === true;
    if (sh.sealed && typeof input.expiry === "string" && expiry(input.expiry, now) !== "bad") rec.expiry = input.expiry.trim();
    return { rec: rec };
  }

  /* ---------- one move ---------- */
  function move(shIn, mv, actor, input, now) {
    input = input || {};
    if (typeof mv !== "string" || !own.call(R.moves, mv)) return fail("no_move");
    var rule = R.moves[mv];
    if (!whoOk(shIn, rule, actor)) return fail("not_yours");
    if (rule.routes && !has(rule.routes, shIn.route)) return fail("wrong_route");
    var from = shIn.route === "post" && rule.post ? rule.post : rule.from;
    if (!has(from, shIn.state)) return fail("wrong_state");
    var sh = copy(shIn), r;
    switch (mv) {
      case "pack": {
        var ph = photoList(input.photos, R.pack.minPhotos, R.pack.maxPhotos);
        if (!ph) return fail("photos");
        sh.pack = ph; break;
      }
      case "missed": {
        sh.attempts += 1; sh.codeOk = false;
        if (sh.attempts >= R.attempts) {
          sh.state = "returning";
          sh.door = { verdict: "refused", checks: {}, photos: [], reason: "not_home", fault: false, expiry: "", note: "", cash: null, ref: "", at: iso(ms(now)), by: actor.id };
          step(sh, mv, actor, now);
          return { shipment: sh };
        }
        break;
      }
      case "accept": case "refuse": {
        if (sh.locked) return fail("code_locked");
        if (!sh.codeOk) return fail("code_needed");
        r = mv === "accept" ? accept(sh, input, actor, now) : refuse(sh, input, actor, now);
        if (r.error) return r;
        sh.door = r.rec; break;
      }
    }
    sh.state = rule.to;
    step(sh, mv, actor, now);
    return { shipment: sh };
  }

  /* ---------- the door code: shown only to the buyer, typed by the partner ---------- */
  function tryCode(shIn, code, actor) {
    actor = actor || {};
    if (actor.role !== "partner" || actor.id !== shIn.partner) return fail("not_yours");
    if (shIn.state !== "at_door") return fail("wrong_state");
    if (shIn.locked) return fail("code_locked");
    var sh = copy(shIn), c = String(code == null ? "" : code).trim();
    if (c.length === sh.code.length && c === sh.code) { sh.codeOk = true; sh.tries = 0; return { shipment: sh, ok: true }; }
    sh.tries += 1;
    if (sh.tries >= D.maxTries) { sh.locked = true; sh.codeOk = false; return { shipment: sh, error: "code_locked" }; }
    return { shipment: sh, error: "code_wrong", left: D.maxTries - sh.tries };
  }
  function makeCode() {
    var c = w.crypto || (typeof crypto !== "undefined" ? crypto : null);
    if (!c || !c.getRandomValues) throw new Error("no secure randomness");
    var lim = Math.pow(10, D.codeDigits), b = new Uint32Array(1), max = Math.floor(4294967296 / lim) * lim;
    do c.getRandomValues(b); while (b[0] >= max);
    return String(b[0] % lim).padStart(D.codeDigits, "0");
  }
  function newCode(shIn, actor, code) {
    actor = actor || {};
    if (actor.role !== "buyer" || actor.id !== shIn.buyer) return fail("not_yours");
    if (has(R.final, shIn.state) || has(["refused", "returning"], shIn.state)) return fail("wrong_state");
    var sh = copy(shIn);
    sh.code = code || makeCode(); sh.tries = 0; sh.locked = false; sh.codeOk = false;
    return { shipment: sh, ok: true };
  }

  /* ---------- a courier's own update, folded into our timeline ---------- */
  function carrierEvent(shIn, carrier, code, now) {
    if (carrier !== shIn.carrier || !own.call(R.carrierCodes, carrier)) return fail("not_yours");
    var c = String(code == null ? "" : code).trim().toUpperCase();
    // a courier can say "delivered", but only the door check closes a parcel
    if (has(R.ignoredCodes, c)) return { shipment: copy(shIn), ignored: "closed_by_door_check" };
    var map = R.carrierCodes[carrier];
    if (!own.call(map, c)) return { shipment: copy(shIn), ignored: "unknown" };
    var r = move(shIn, map[c], { role: "carrier", id: carrier }, {}, now);
    if (r.error === "wrong_state") return { shipment: copy(shIn), ignored: "out_of_order" };
    return r;
  }

  /* ---------- the money of one parcel ---------- */
  function settle(sh) {
    if (sh.state === "accepted") {
      return { refund: 0, cash: sh.pay === "cod" && sh.door && sh.door.cash ? sh.total : 0, entries: [
        { acct: "buyer", who: sh.buyer, amt: -sh.total }, { acct: "seller", who: sh.seller, amt: sh.price },
        { acct: "carrier", who: sh.carrier, amt: sh.fee }, { acct: "platform", who: "vv", amt: sh.platform }] };
    }
    if (has(["refused", "returning", "returned"], sh.state)) {
      // the maker pays the trip both ways; the buyer gets back all they paid for this parcel
      return { refund: sh.pay === "upi" ? sh.total : 0, cash: 0, entries: [
        { acct: "seller", who: sh.seller, amt: -2 * sh.fee }, { acct: "carrier", who: sh.carrier, amt: 2 * sh.fee }] };
    }
    return null;
  }

  /* ---------- the buyer's refusals with no fault, which pause cash and then ordering ---------- */
  function refusals(list, buyer, now) {
    var from = ms(now) - R.refusals.days * DAY;
    return (list || []).filter(function (s) {
      return s && s.buyer === buyer && s.door && s.door.verdict === "refused" && !s.door.fault && Date.parse(s.door.at) >= from;
    }).length;
  }
  function stage(orderState, states) {
    if (orderState === "cancelled") return "cancelled";
    if (!states.length) return orderState;
    var live = states.filter(function (s) { return s !== "cancelled"; });
    if (!live.length) return "cancelled";
    var done = ["accepted", "refused", "returning", "returned"];
    if (live.some(function (s) { return done.indexOf(s) < 0; })) return "shipping";
    var acc = live.filter(function (s) { return s === "accepted"; }).length;
    return acc === live.length ? "accepted" : acc === 0 ? "refused" : "part_accepted";
  }
  function canCancel(states) { return states.every(function (s) { return s === "booked" || s === "packed" || s === "cancelled"; }); }

  /* ---------- booking: one shipment per parcel, the fee as quoted ---------- */
  var CROCK = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  function shipId() {
    var c = w.crypto || crypto, b = new Uint8Array(8), s = "SH-"; c.getRandomValues(b);
    for (var i = 0; i < 8; i++) s += CROCK[b[i] % 32];
    return s;
  }
  // partners: { own: [ids], courier: [ids], post: [ids] }; nobody carries their own parcel or their own order
  function book(order, buyer, partners, now, ids) {
    var r = route(order.quote.pin), out = [];
    for (var i = 0; i < order.quote.parcels.length; i++) {
      var par = order.quote.parcels[i];
      var who = (partners[r] || []).filter(function (p) { return p !== par.seller && p !== buyer; })[0];
      if (!who) return fail("no_partner");
      var price = par.lines.reduce(function (a, l) { return a + l.sub; }, 0), first = par.lines[0] || {};
      out.push({ id: ids ? ids(i) : shipId(), order: order.id, buyer: buyer, seller: par.seller, route: r, carrier: R.routes[r].carrier,
        partner: who, point: r === "post" ? "P-" + order.quote.pin.slice(0, 3) : "",
        state: "booked", attempts: 0, code: makeCode(), tries: 0, locked: false, codeOk: false, sealed: !!par.sealed, pay: order.pay,
        price: price, fee: par.fee, platform: par.platform, total: price + par.fee + par.platform, pin: order.quote.pin, sellerPin: par.sellerPin || first.sellerPin || "",
        lines: par.lines.map(function (l) { return { id: l.id, qty: l.qty, sub: l.sub }; }), pack: [], door: null,
        track: [{ at: iso(ms(now)), state: "booked", move: "book", by: "system" }] });
    }
    return { shipments: out };
  }

  w.VV_DELIVER = { route: route, expiry: expiry, move: move, tryCode: tryCode, newCode: newCode, makeCode: makeCode, carrierEvent: carrierEvent,
    settle: settle, refusals: refusals, stage: stage, canCancel: canCancel, book: book, clean: clean, indiaDay: indiaDay };
})(window);
