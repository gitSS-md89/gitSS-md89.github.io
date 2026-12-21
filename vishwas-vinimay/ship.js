/* Vishwas Vinimay, Phase 3 screens: the maker packs (with photos), the person delivering carries
   it, and the open-box door check decides: accept and pay, or refuse with the reason and proof.
   Model: deliver.js (rules shared with the server). This file holds the views and their controller.
   Test mode: on this preview you play every part (buyer, maker, person delivering). Nothing real moves. */
window.VV_P3 = function (ctx) {
  "use strict";
  var t = ctx.t, esc = ctx.esc, rs = ctx.rs, $ = ctx.$, store = ctx.store, V = window.VV_DELIVER, R = window.VV_DELIVER_RULES;
  var BUYER = "me", MAX_SHIPS = 216, MAX_PHOTOS = 60;
  // who carries on each route in test mode; nobody carries their own parcel
  var PARTNERS = { own: ["h-ravi", "h-meera"], courier: ["c-swift"], post: ["h-meera", "h-ravi"] };
  var NAMES = { "h-ravi": "pn_ravi", "h-meera": "pn_meera", "c-swift": "pn_swift" };
  var SHIP_ID = /^SH-[0-9A-HJKMNP-TV-Z]{8}$/, PHOTO_ID = /^[a-z0-9]{1,64}$/, JPEG = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
  var ROUTES = ["own", "courier", "post"];

  /* ---------- the shipments on this device (other pages on this site could touch them: keep only well-formed ones) ---------- */
  function okShip(s) {
    var int = function (v) { return Number.isInteger(v) && v >= 0; };
    return s && typeof s.id === "string" && SHIP_ID.test(s.id) && /^VV-[0-9A-Z]{8}$/.test(s.order) && R.states.indexOf(s.state) >= 0 && ROUTES.indexOf(s.route) >= 0 &&
      typeof s.seller === "string" && typeof s.partner === "string" && typeof s.code === "string" && /^\d{4}$/.test(s.code) &&
      ["price", "fee", "platform", "total", "attempts", "tries"].every(function (k) { return int(s[k]); }) && s.total === s.price + s.fee + s.platform &&
      Array.isArray(s.lines) && Array.isArray(s.track) && Array.isArray(s.pack) && s.pack.every(function (p) { return PHOTO_ID.test(p); }) &&
      (s.door === null || (typeof s.door === "object" && Array.isArray(s.door.photos) && ["accepted", "refused"].indexOf(s.door.verdict) >= 0));
  }
  function ships() { var l = store.get("ships", []); return Array.isArray(l) ? l.filter(okShip) : []; }
  function setShips(l) { store.set("ships", l.slice(-MAX_SHIPS)); }
  function get(id) { return ships().find(function (s) { return s.id === id; }); }
  function put(s) { var l = ships(), i = l.findIndex(function (x) { return x.id === s.id; }); if (i >= 0) l[i] = s; setShips(l); }
  function forOrder(id) { return ships().filter(function (s) { return s.order === id; }); }

  /* ---------- photos: the clean copy stays on this device in the preview ---------- */
  function photoUrl(id) { var u = PHOTO_ID.test(id) ? store.get("ph." + id, "") : ""; return typeof u === "string" && JPEG.test(u) ? u : ""; }
  function savePhoto(p) {
    var list = store.get("phs", []); if (!Array.isArray(list)) list = [];
    store.set("ph." + p.id, p.url);
    if (store.get("ph." + p.id, "") !== p.url) return false; // the device is out of room
    list.push(p.id);
    while (list.length > MAX_PHOTOS) { var old = list.shift(); try { localStorage.removeItem("vv.ph." + old); } catch (e) { /* nothing to free */ } }
    store.set("phs", list);
    return true;
  }
  function thumbs(ids, removable) {
    return '<div class="thumbs">' + ids.map(function (id, i) {
      var u = photoUrl(id);
      return '<figure class="thumb">' + (u ? '<img src="' + u + '" alt="' + esc(t("photoN", { n: i + 1 })) + '">' : '<span class="nopic">' + esc(t("photoN", { n: i + 1 })) + "</span>") +
        (removable ? '<button class="pill" type="button" data-unphoto="' + esc(id) + '" aria-label="' + esc(t("photoRemove", { n: i + 1 })) + '">×</button>' : "") + "</figure>";
    }).join("") + "</div>";
  }
  function photoInput(id, n, max) {
    return n >= max ? '<p class="note">' + esc(t("photosFull", { n: max })) + "</p>" :
      '<label class="pill photo-in"><input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" id="' + id + '"> ' + esc(t("photoTake")) + "</label>" +
      '<span class="note"> ' + esc(t("photoCount", { n: n, max: max })) + "</span>";
  }
  // returns a promise of the photo's id, or an error code
  function takePhoto(input) {
    var f = input && input.files && input.files[0];
    if (!f) return Promise.resolve({ error: "photo_broken" });
    return window.VV_PHOTO.take(f).then(function (r) {
      if (r.error) return r;
      return savePhoto(r) ? { id: r.id } : { error: "photo_room" };
    });
  }

  /* ---------- booking: as soon as an order may go (cash when placed, UPI once held) ---------- */
  function bookOrder(o) {
    if (!o || (o.state !== "placed" && o.state !== "paid_held") || forOrder(o.id).length) return;
    var q = JSON.parse(JSON.stringify(o.quote));
    q.parcels.forEach(function (p) { var pr = ctx.find(p.lines[0].id); p.sellerPin = pr ? pr.sellerPin : ""; });
    var r = V.book({ id: o.id, pay: o.pay, quote: q }, BUYER, PARTNERS, Date.now());
    if (r.error) return;
    setShips(ships().concat(r.shipments));
  }
  function states(id) { return forOrder(id).map(function (s) { return s.state; }); }
  function canCancel(o) { return V.canCancel(states(o.id)); }
  // cancels the parcels with the order, all at once; false once any is picked up
  function cancelOrder(o) {
    var l = ships(), mine = l.filter(function (s) { return s.order === o.id; });
    if (!V.canCancel(mine.map(function (s) { return s.state; }))) return false;
    l = l.map(function (s) {
      if (s.order !== o.id || s.state === "cancelled") return s;
      var r = V.move(s, "cancel", { role: "buyer", id: BUYER }, {}, Date.now());
      return r.shipment || s;
    });
    setShips(l);
    return true;
  }
  function refusals() { return V.refusals(ships(), BUYER, Date.now()); }
  function stage(o) { return V.stage(o.state, states(o.id)); }
  function act(s, mv, role, input) {
    var who = { seller: s.seller, partner: s.partner, buyer: BUYER }[role];
    var r = V.move(s, mv, { role: role, id: who }, input || {}, Date.now());
    if (r.shipment) put(r.shipment);
    return r;
  }

  /* ---------- words for one parcel ---------- */
  function maker(s) { var p = ctx.find(s.lines[0].id); return p ? ctx.tx(p.maker) : s.seller; }
  function items(s) { return s.lines.map(function (l) { var p = ctx.find(l.id); return (p ? ctx.tx(p.name) : l.id) + " × " + l.qty; }).join(", "); }
  function who(s) { return NAMES[s.partner] ? t(NAMES[s.partner]) : s.partner; }
  // Odia dates in Odia where the browser knows it; English (India) otherwise.
  function dateLocale() {
    var want = { hi: "hi-IN", od: "or-IN" }[ctx.lang()] || "en-IN";
    try { return Intl.DateTimeFormat.supportedLocalesOf([want]).length ? want : "en-IN"; } catch (e) { return "en-IN"; }
  }
  function when(iso) { var d = new Date(iso); return isNaN(d) ? "" : d.toLocaleString(dateLocale(), { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); }
  function routeLine(s) { return t("route_" + s.route, { who: who(s), pin: s.pin.slice(0, 3) }); }
  function money(s) {
    var st = V.settle(s), d = s.door || {};
    if (!st) return "";
    var out = [];
    if (s.state === "accepted") {
      if (s.pay === "upi") out.push(t("m_upiReleased", { n: rs(s.total) }));
      else if (d.cash) out.push(t("m_cashPaid", { n: rs(s.total) }) + (d.cash.change ? " " + t("m_change", { n: rs(d.cash.change) }) : ""));
      else out.push(t("m_doorUpi", { n: rs(s.total) }));
    } else {
      out.push(s.pay === "upi" ? t("m_refund", { n: rs(st.refund) }) : t("m_nothing"));
      out.push(t("m_makerPays", { n: rs(2 * s.fee) }));
      if (!d.fault) out.push(t(d.reason === "not_home" ? "m_notHomeCounts" : "m_noFaultCounts"));
    }
    return out.map(function (x) { return '<p class="note">' + esc(x) + "</p>"; }).join("");
  }
  function timeline(s) {
    return '<ol class="track">' + s.track.map(function (x) {
      return "<li><span>" + esc(t("ts_" + x.state)) + '</span> <span class="note">' + esc(when(x.at)) + "</span></li>";
    }).join("") + "</ol>";
  }

  /* ---------- in the buyer's order page ---------- */
  function orderBlock(o) {
    var l = forOrder(o.id);
    if (!l.length) return (o.state === "placed" || o.state === "paid_held") ? '<p class="note">' + esc(t("notBooked")) + "</p>" : "";
    return '<h2>' + esc(t("parcelsTitle")) + '</h2><p class="state ' + esc(stage(o)) + '">' + esc(t("st_" + stage(o))) + "</p>" +
      l.map(function (s) {
        var live = ["accepted", "refused", "returning", "returned", "cancelled"].indexOf(s.state) < 0;
        return '<div class="parcel ship"><p><b>' + esc(t("parcelFrom", { m: maker(s) })) + "</b></p><p class=\"note\">" + esc(items(s)) + " · " + esc(routeLine(s)) + "</p>" +
          (live ? '<div class="doorcode"><p>' + esc(t("codeYours")) + '</p><p class="code" aria-label="' + esc(t("codeSpoken", { c: s.code.split("").join(" ") })) + '">' + esc(s.code) + "</p>" +
            '<p class="note">' + esc(t(s.locked ? "codeLockedBuyer" : "codeHint")) + '</p><button class="linkish" type="button" data-newcode="' + esc(s.id) + '">' + esc(t("codeNew")) + "</button></div>" : "") +
          timeline(s) + (s.door ? doorSummary(s) : "") + money(s) + "</div>";
      }).join("") +
      '<p class="testbar">' + esc(t("testPlayAll")) + ' <a href="#pack">' + esc(t("packTitle")) + '</a> · <a href="#run">' + esc(t("runTitle")) + "</a></p>";
  }
  function doorSummary(s, bare) {
    var d = s.door, parts = [];
    if (!bare) parts.push("<b>" + esc(t(d.verdict === "accepted" ? "doorAccepted" : "doorRefused")) + "</b>");
    if (d.reason) parts.push(esc(t("r_" + d.reason)));
    return '<p>' + parts.join(" · ") +
      (d.verdict === "refused" && R.reasons.fault.indexOf(d.reason) >= 0 ? " · " + esc(t(d.fault ? "faultSeen" : "faultNotSeen")) : "") + "</p>" +
      (d.note ? '<p class="note">“' + esc(d.note) + "”</p>" : "") + (d.photos.length ? thumbs(d.photos, false) : "");
  }
  function bindOrderBlock() {
    document.querySelectorAll("[data-newcode]").forEach(function (b) {
      b.addEventListener("click", function () {
        var s = get(b.dataset.newcode); if (!s) return;
        var r = V.newCode(s, { role: "buyer", id: BUYER });
        if (r.shipment) put(r.shipment);
        ctx.render(); var n = document.querySelector('[data-newcode="' + b.dataset.newcode + '"]'); if (n) n.focus();
      });
    });
  }

  /* ---------- the maker: pack with photos, and take back a refused box ---------- */
  var P = { photos: {}, err: {} };
  function viewPack() {
    var l = ships().filter(function (s) { return s.state === "booked" || s.state === "returning"; });
    var body = l.length ? l.map(function (s) {
      var ph = P.photos[s.id] || [], back = s.state === "returning";
      return '<div class="parcel ship" id="pk-' + esc(s.id) + '"><p><b>' + esc(maker(s)) + "</b> · " + esc(s.id) + '</p><p class="note">' + esc(items(s)) + " · " + esc(t("toPin", { pin: s.pin })) + " · " + esc(routeLine(s)) + "</p>" +
        (back ? '<p>' + esc(t("comingBack", { r: t("r_" + (s.door ? s.door.reason : "other")) })) + "</p>" + money(s) +
          '<button class="pill solid" type="button" data-returned="' + esc(s.id) + '">' + esc(t("gotBack")) + "</button>" :
          '<p class="note">' + esc(t(s.sealed ? "packSealed" : "packNote")) + "</p>" + thumbs(ph, true) + photoInput("pkin-" + s.id, ph.length, R.pack.maxPhotos) +
          (P.err[s.id] ? '<p class="err" role="alert">' + esc(t(P.err[s.id] === "photos" ? "de_packPhotos" : "de_" + P.err[s.id])) + "</p>" : "") +
          '<button class="pill solid" type="button" data-pack="' + esc(s.id) + '">' + esc(t("packDone")) + "</button>") + "</div>";
    }).join("") : '<div class="col center"><div class="core-zero" aria-hidden="true">0</div><p>' + esc(t("packNone")) + "</p></div>";
    return '<section class="band"><div class="col"><h1>' + esc(t("packTitle")) + '</h1><p class="testbar">' + esc(t("testMaker")) + "</p>" + body + "</div></section>";
  }
  function bindPack() {
    document.querySelectorAll('input[type=file][id^="pkin-"]').forEach(function (inp) {
      inp.addEventListener("change", function () {
        var id = inp.id.slice(5);
        takePhoto(inp).then(function (r) {
          if (r.error) P.err[id] = r.error; else { P.err[id] = ""; (P.photos[id] = P.photos[id] || []).push(r.id); }
          ctx.render(); var n = $("#pkin-" + id) || $('[data-pack="' + id + '"]'); if (n) n.focus();
        });
      });
    });
    document.querySelectorAll("#view [data-unphoto]").forEach(function (b) {
      b.addEventListener("click", function () {
        var box = b.closest(".ship"), id = box && box.id.slice(3);
        if (id && P.photos[id]) P.photos[id] = P.photos[id].filter(function (x) { return x !== b.dataset.unphoto; });
        ctx.render();
      });
    });
    document.querySelectorAll("[data-pack]").forEach(function (b) {
      b.addEventListener("click", function () {
        var s = get(b.dataset.pack); if (!s) return;
        var r = act(s, "pack", "seller", { photos: P.photos[s.id] || [] });
        P.err[s.id] = r.error || "";
        if (!r.error) delete P.photos[s.id];
        ctx.render(); var n = r.error ? $('[data-pack="' + s.id + '"]') : $("#view"); if (n) n.focus();
      });
    });
    document.querySelectorAll("[data-returned]").forEach(function (b) {
      b.addEventListener("click", function () { var s = get(b.dataset.returned); if (s) act(s, "returned", "seller"); ctx.render(); $("#view").focus(); });
    });
  }

  /* ---------- the person delivering: the run ---------- */
  function nextMoves(s) {
    switch (s.state) {
      case "packed": return ["pickup"];
      case "picked": return ["transit"];
      case "in_transit": return s.route === "post" ? ["at_point"] : ["out"];
      case "at_point": return ["out", "arrive"];
      case "out_for_delivery": return ["arrive", "missed"];
      case "at_door": return ["missed"];
      case "refused": return ["send_back"];
    }
    return [];
  }
  function addressOf(s) {
    var o = (store.get("orders", []) || []).find(function (x) { return x && x.id === s.order; });
    return o && o.address ? o.address : null;
  }
  function viewRun() {
    var l = ships().filter(function (s) { return ["booked", "accepted", "returned", "cancelled", "returning"].indexOf(s.state) < 0; });
    var body = l.length ? l.map(function (s) {
      var a = addressOf(s), mv = nextMoves(s);
      return '<div class="parcel ship"><p><b>' + esc(t("runFor", { who: who(s) })) + "</b> · " + esc(s.id) + '</p><p class="state ' + esc(s.state) + '">' + esc(t("ts_" + s.state)) + "</p>" +
        '<p class="note">' + esc(items(s)) + " · " + esc(routeLine(s)) + (s.pay === "cod" ? " · " + esc(t("collect", { n: rs(s.total) })) : " · " + esc(t("prepaid"))) + "</p>" +
        (a ? "<p>" + esc(a.name) + "<br>" + esc(a.line) + (a.landmark ? "<br>" + esc(a.landmark) : "") + "<br>" + esc(t("pinShort", { pin: s.pin })) +
          ' · <a href="tel:' + esc(a.phone) + '">' + esc(t("callBuyer")) + "</a></p>" : "") +
        (s.attempts ? '<p class="note">' + esc(t("attemptsN", { n: s.attempts, max: R.attempts })) + "</p>" : "") +
        '<div class="row">' + (s.state === "at_door" || (s.state === "at_point" && false) ? '<a class="pill solid" href="#doorcheck-' + esc(s.id) + '">' + esc(t("openCheck")) + "</a>" : "") +
        mv.map(function (m, i) { return '<button class="pill' + (i === 0 && s.state !== "at_door" ? " solid" : "") + '" type="button" data-mv="' + m + '" data-ship="' + esc(s.id) + '">' + esc(t("mv_" + m)) + "</button>"; }).join("") + "</div></div>";
    }).join("") : '<div class="col center"><div class="core-zero" aria-hidden="true">0</div><p>' + esc(t("runNone")) + "</p></div>";
    return '<section class="band"><div class="col"><h1>' + esc(t("runTitle")) + '</h1><p class="testbar">' + esc(t("testPartner")) + "</p>" + body + "</div></section>";
  }
  function bindRun() {
    document.querySelectorAll("[data-mv]").forEach(function (b) {
      b.addEventListener("click", function () {
        var s = get(b.dataset.ship); if (!s) return;
        act(s, b.dataset.mv, "partner");
        if (b.dataset.mv === "arrive") { location.hash = "#doorcheck-" + s.id; return; }
        ctx.render(); var n = document.querySelector('[data-ship="' + s.id + '"]'); (n || $("#view")).focus();
      });
    });
  }

  /* ---------- the door check ---------- */
  var D = null;
  function fresh(id) { return { id: id, code: "", codeMsg: "", checks: {}, photos: [], expiry: "", knowShort: false, decide: "", reason: "", note: "", sees: false, method: "cash", received: "", ref: "", err: "", photoErr: "" }; }
  function ring(s) {
    var done = [s.codeOk, s.codeOk && keys(s).every(function (k) { return D.checks[k]; }), D.photos.length > 0, !!s.door];
    return '<ol class="beads" aria-label="' + esc(t("doorSteps")) + '">' + ["bead_code", "bead_look", "bead_photos", "bead_decide"].map(function (k, i) {
      return '<li class="' + (done[i] ? "done" : "") + '"><span aria-hidden="true">' + (done[i] ? "✓" : i + 1) + "</span> " + esc(t(k)) + "</li>";
    }).join("") + "</ol>";
  }
  function keys(s) { return s.sealed ? R.checklist.sealed : R.checklist.open; }
  function viewDoor(id) {
    var s = get(id);
    if (!s) return '<section class="band"><div class="col"><h1>' + esc(t("shipMissing")) + '</h1><a class="pill" href="#run">' + esc(t("runTitle")) + "</a></div></section>";
    if (!D || D.id !== id) D = fresh(id);
    var head = '<a class="pill" href="#run" style="justify-self:start">← ' + esc(t("runTitle")) + "</a><h1>" + esc(t("doorCheckTitle")) + '</h1><p class="testbar">' + esc(t("testDoor")) + "</p>" +
      "<p><b>" + esc(items(s)) + "</b> · " + esc(t("parcelFrom", { m: maker(s) })) + "</p>";
    if (s.door && (s.state === "accepted" || s.state === "refused" || s.state === "returning" || s.state === "returned")) return '<section class="band"><div class="col">' + head + resultView(s) + "</div></section>";
    if (s.state !== "at_door") return '<section class="band"><div class="col">' + head + '<p class="lead">' + esc(t("notAtDoor", { s: t("ts_" + s.state) })) + "</p></div></section>";
    var h = ring(s);
    // 1. the buyer's code
    h += "<h2>1. " + esc(t("bead_code")) + "</h2>";
    if (s.codeOk) h += '<p class="ok">✓ ' + esc(t("codeOk")) + "</p>";
    else if (s.locked) h += '<p class="err" role="alert">' + esc(t("codeLocked")) + "</p>";
    else h += '<form id="codeForm" class="row" autocomplete="off"><label for="dcode">' + esc(t("codeAsk")) + '</label><input id="dcode" inputmode="numeric" maxlength="8" value="' + esc(D.code) + '">' +
      '<button class="pill solid" type="submit">' + esc(t("codeCheck")) + "</button></form>" + (D.codeMsg ? '<p class="err" role="alert" id="codeMsg">' + esc(D.codeMsg) + "</p>" : "");
    var miss = '<button class="linkish" type="button" id="dMissed">' + esc(t("mv_missed")) + "</button>";
    if (!s.codeOk) return '<section class="band"><div class="col">' + head + h + miss + "</div></section>";
    // 2. look together
    h += "<h2>2. " + esc(t("bead_look")) + '</h2><p class="note">' + esc(t(s.sealed ? "lookSealed" : "lookOpen")) + "</p><div>" +
      keys(s).map(function (k) { return '<label class="choice"><input type="checkbox" data-dc="' + k + '"' + (D.checks[k] ? " checked" : "") + "> " + esc(t("c_" + k)) + "</label>"; }).join("") + "</div>";
    if (s.sealed) {
      var v = D.expiry ? V.expiry(D.expiry, Date.now()) : "";
      h += '<label for="dexp">' + esc(t("expiryAsk")) + '</label><input id="dexp" inputmode="numeric" maxlength="10" placeholder="2027-06" value="' + esc(D.expiry) + '">' +
        (v ? '<p class="' + (v === "ok" ? "ok" : "err") + '" id="expVerdict">' + esc(t("ex_" + v, { d: R.door.minShelfDays })) + "</p>" : "") +
        (v === "short" ? '<label class="choice"><input type="checkbox" id="knowShort"' + (D.knowShort ? " checked" : "") + "> " + esc(t("knowShort")) + "</label>" : "");
    }
    // 3. photos
    h += "<h2>3. " + esc(t("bead_photos")) + '</h2><p class="note">' + esc(t("photosWhy")) + "</p>" + thumbs(D.photos, true) + photoInput("dphoto", D.photos.length, R.door.maxPhotos) +
      (D.photoErr ? '<p class="err" role="alert">' + esc(t("de_" + D.photoErr)) + "</p>" : "");
    // 4. decide
    h += "<h2>4. " + esc(t("bead_decide")) + '</h2><div class="row"><button class="pill' + (D.decide === "accept" ? " solid" : "") + '" type="button" id="dAccept" aria-pressed="' + (D.decide === "accept") + '">' + esc(t("decideAccept")) + "</button>" +
      '<button class="pill' + (D.decide === "refuse" ? " solid" : "") + '" type="button" id="dRefuse" aria-pressed="' + (D.decide === "refuse") + '">' + esc(t("decideRefuse")) + "</button></div>";
    if (D.decide === "accept") h += acceptPart(s);
    if (D.decide === "refuse") h += refusePart(s);
    if (D.err) h += '<p class="err" role="alert" id="dErr">' + esc(t("de_" + D.err, { n: R.door.photosToRefuseFault, max: rs(s.total + R.door.cashOver) })) + "</p>";
    h += miss;
    return '<section class="band"><div class="col">' + head + h + "</div></section>";
  }
  function acceptPart(s) {
    if (s.pay === "upi") return '<p class="note">' + esc(t("prepaidDoor", { n: rs(s.total) })) + '</p><button class="pill solid" type="button" id="dConfirm">' + esc(t("confirmAccept")) + "</button>";
    var got = Number(D.received), change = Number.isInteger(got) && got >= s.total ? got - s.total : null;
    return '<p>' + esc(t("dueNow", { n: rs(s.total) })) + '</p><div role="radiogroup" aria-label="' + esc(t("howPay")) + '">' +
      ["cash", "upi"].map(function (m) { return '<label class="choice"><input type="radio" name="dpay" value="' + m + '"' + (D.method === m ? " checked" : "") + "> " + esc(t("pay_" + m)) + "</label>"; }).join("") + "</div>" +
      (D.method === "cash" ? '<label for="dcash">' + esc(t("cashAsk")) + '</label><input id="dcash" inputmode="numeric" maxlength="7" value="' + esc(D.received) + '">' +
        (change != null ? '<p class="ok" id="dChange">' + esc(t(change ? "giveChange" : "noChange", { n: rs(change) })) + "</p>" : "") :
        '<button class="pill" type="button" id="dScan">' + esc(t(D.ref ? "scanDone" : "scanTest", { n: rs(s.total), r: D.ref })) + "</button>") +
      '<button class="pill solid" type="button" id="dConfirm">' + esc(t("confirmAccept")) + "</button>";
  }
  function refusePart(s) {
    var fault = R.reasons.fault.indexOf(D.reason) >= 0;
    var grp = function (list, title) {
      return '<fieldset><legend>' + esc(t(title)) + "</legend>" + list.filter(function (r) { return s.sealed || ["seal_broken", "name_mismatch", "expired", "short_expiry"].indexOf(r) < 0; })
        .map(function (r) { return '<label class="choice"><input type="radio" name="dreason" value="' + r + '"' + (D.reason === r ? " checked" : "") + "> " + esc(t("r_" + r)) + "</label>"; }).join("") + "</fieldset>";
    };
    return grp(R.reasons.fault, "faultGroup") + grp(R.reasons.noFault, "noFaultGroup") +
      '<label for="dnote">' + esc(t(D.reason === "other" ? "noteNeed" : "noteMay")) + '</label><textarea id="dnote" maxlength="' + R.door.noteMax + '" rows="2">' + esc(D.note) + "</textarea>" +
      (fault ? '<p class="note">' + esc(t("faultPhotos", { n: R.door.photosToRefuseFault })) + '</p><label class="choice"><input type="checkbox" id="dsees"' + (D.sees ? " checked" : "") + "> " + esc(t("partnerSees", { who: who(s) })) + "</label>" : "") +
      (D.reason ? '<p class="note">' + esc(t(s.pay === "upi" ? "refuseUpi" : "refuseCod")) + " " + esc(t(fault ? (D.sees ? "refuseFault" : "refuseUnseen") : "refuseNoFault", { n: R.refusals.codAfter, d: R.refusals.days })) + "</p>" : "") +
      '<button class="pill solid" type="button" id="dConfirm">' + esc(t("confirmRefuse")) + "</button>";
  }
  function resultView(s) {
    var ok = s.state === "accepted";
    return '<div class="result' + (ok ? "" : " no") + '"><div class="disc" aria-hidden="true">' + (ok ? "✓" : "↺") + "</div><h2>" + esc(t(ok ? "doorAccepted" : "doorRefused")) + "</h2>" +
      doorSummary(s, true) + money(s) + '<a class="pill solid" href="#run">' + esc(t("runTitle")) + "</a></div>";
  }
  function bindDoor(id) {
    var s0 = get(id); if (!s0) return;
    var keep = function (sel) { ctx.render(); var n = $(sel); if (n) n.focus(); };
    var cf = $("#codeForm");
    if (cf) cf.addEventListener("submit", function (e) {
      e.preventDefault();
      var s = get(id), r = V.tryCode(s, $("#dcode").value, { role: "partner", id: s.partner });
      if (r.shipment) put(r.shipment);
      D.code = ""; D.codeMsg = r.ok ? "" : t(r.error === "code_wrong" ? "codeWrong" : "de_" + r.error, { n: r.left });
      keep(r.ok ? "[data-dc]" : ($("#dcode") ? "#dcode" : "#view"));
    });
    document.querySelectorAll("[data-dc]").forEach(function (c) { c.addEventListener("change", function () { D.checks[c.dataset.dc] = c.checked; D.err = ""; keep('[data-dc="' + c.dataset.dc + '"]'); }); });
    var ex = $("#dexp"); if (ex) ex.addEventListener("change", function () { D.expiry = ex.value.slice(0, 10); D.err = ""; keep("#dexp"); });
    var ks = $("#knowShort"); if (ks) ks.addEventListener("change", function () { D.knowShort = ks.checked; });
    var ph = $("#dphoto");
    if (ph) ph.addEventListener("change", function () {
      takePhoto(ph).then(function (r) {
        if (!D || D.id !== id) return;
        if (r.error) D.photoErr = r.error; else { D.photoErr = ""; D.err = ""; if (D.photos.indexOf(r.id) < 0) D.photos.push(r.id); }
        keep($("#dphoto") ? "#dphoto" : "#dAccept");
      });
    });
    document.querySelectorAll("#view [data-unphoto]").forEach(function (b) { b.addEventListener("click", function () { D.photos = D.photos.filter(function (x) { return x !== b.dataset.unphoto; }); keep("#dphoto"); }); });
    var a = $("#dAccept"), rf = $("#dRefuse");
    if (a) a.addEventListener("click", function () { D.decide = "accept"; D.err = ""; keep("#dAccept"); });
    if (rf) rf.addEventListener("click", function () { D.decide = "refuse"; D.err = ""; keep("#dRefuse"); });
    document.querySelectorAll("input[name=dpay]").forEach(function (r) { r.addEventListener("change", function () { D.method = r.value; keep('input[name=dpay][value="' + r.value + '"]'); }); });
    var cash = $("#dcash"); if (cash) cash.addEventListener("input", function () { D.received = cash.value.replace(/[^\d]/g, "").slice(0, 7); }), cash.addEventListener("change", function () { keep("#dcash"); });
    var scan = $("#dScan"); if (scan) scan.addEventListener("click", function () { D.ref = D.ref || "VV-DOOR-" + id.slice(3); keep("#dScan"); });
    document.querySelectorAll("input[name=dreason]").forEach(function (r) { r.addEventListener("change", function () { D.reason = r.value; D.err = ""; keep('input[name=dreason][value="' + r.value + '"]'); }); });
    var note = $("#dnote"); if (note) note.addEventListener("input", function () { D.note = note.value.slice(0, R.door.noteMax); });
    var sees = $("#dsees"); if (sees) sees.addEventListener("change", function () { D.sees = sees.checked; D.err = ""; keep("#dsees"); });
    var miss = $("#dMissed"); if (miss) miss.addEventListener("click", function () { var s = get(id); act(s, "missed", "partner"); D = null; location.hash = "#run"; });
    var go = $("#dConfirm");
    if (go) go.addEventListener("click", function () {
      var s = get(id), input = { photos: D.photos.slice(), note: D.note };
      if (D.decide === "accept") {
        input.checks = {}; keys(s).forEach(function (k) { input.checks[k] = !!D.checks[k]; });
        if (s.sealed) { input.expiry = D.expiry; input.knowShort = D.knowShort; }
        if (s.pay === "cod") input.pay = D.method === "cash" ? { method: "cash", received: D.received === "" ? NaN : Number(D.received) } : { method: "upi", ref: D.ref };
      } else {
        input.reason = D.reason; input.partnerSees = D.sees;
        if (s.sealed && D.expiry) input.expiry = D.expiry;
      }
      var r = act(s, D.decide, "partner", input);
      D.err = r.error ? (r.error === "pay_ref" && !D.ref ? "scan_first" : r.error) : "";
      keep(r.error ? "#dErr" : ".result h2");
    });
  }

  /* ---------- routing for these screens ---------- */
  function match(h) {
    var m;
    if (h === "pack") return { v: "pack" };
    if (h === "run") return { v: "run" };
    if ((m = h.match(/^doorcheck-(SH-[0-9A-HJKMNP-TV-Z]{8})$/))) return { v: "door", id: m[1] };
    return null;
  }
  function enter(r) { if (r.v === "door") D = fresh(r.id); if (r.v === "pack") P = { photos: {}, err: {} }; }
  function view(r) { return r.v === "pack" ? viewPack() : r.v === "run" ? viewRun() : viewDoor(r.id); }
  function bind(r) { if (r.v === "pack") bindPack(); else if (r.v === "run") bindRun(); else bindDoor(r.id); }

  return { match: match, enter: enter, view: view, bind: bind, bookOrder: bookOrder, cancelOrder: cancelOrder, canCancel: canCancel, refusals: refusals,
    stage: stage, orderBlock: orderBlock, bindOrderBlock: bindOrderBlock, forOrder: forOrder };
};
