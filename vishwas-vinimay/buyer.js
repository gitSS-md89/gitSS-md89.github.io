/* Vishwas Vinimay, Phase 2 screens for buyers: the three price lines (with the sum behind the
   delivery fee), the cart, checkout in test mode, my orders and one order. Each order's parcels,
   their door codes and their door checks come from Phase 3 (ship.js, through ctx.ship).
   Model: buy.js (rules shared with the server). This file holds the views and their controller.
   Test mode: no money moves and nothing is delivered. Data stays on this device. */
window.VV_P2 = function (ctx) {
  "use strict";
  var t = ctx.t, esc = ctx.esc, rs = ctx.rs, $ = ctx.$, store = ctx.store, B = window.VV_BUY, R = window.VV_BUY_RULES;
  var MAX_ORDERS = 108;

  /* ---------- the buyer's things on this device ---------- */
  function cart() { var c = store.get("cart", []); return Array.isArray(c) ? c.filter(okLine).slice(0, R.cart.maxLines) : []; }
  function okLine(x) { return x && typeof x.id === "string" && /^[a-z0-9]{1,40}$/.test(x.id) && Number.isInteger(x.qty) && x.qty >= 1 && x.qty <= R.cart.maxQty && Number.isFinite(x.price); }
  function setCart(c) { store.set("cart", c); ctx.badge(); }
  function pin() { var p = store.get("pin", ""); return typeof p === "string" ? p.slice(0, 12) : ""; }
  function setPin(p) { store.set("pin", String(p || "").slice(0, 12)); }
  // orders come back from storage, which other pages on this site could touch: keep only well-formed ones
  function okOrder(x) {
    var num = function (v) { return typeof v === "number" && isFinite(v) && v >= 0; };
    return x && typeof x.id === "string" && /^VV-[0-9A-Z]{8}$/.test(x.id) && R.orderStates.indexOf(x.state) >= 0 && R.pay.methods.indexOf(x.pay) >= 0 && num(x.total) &&
      x.address && typeof x.address.name === "string" && typeof x.address.line === "string" && x.quote && Array.isArray(x.quote.parcels) &&
      ["price", "delivery", "platform", "total"].every(function (k) { return num(x.quote[k]); }) && R.zones && x.quote.parcels.every(function (p) {
        return p && R.zones.indexOf(p.zone) >= 0 && Array.isArray(p.parts) && Array.isArray(p.lines) && num(p.fee) && num(p.platform) &&
          p.parts.every(function (y) { return y && /^[a-z_]{1,24}$/.test(y.code) && num(y.amt); }) && p.lines.every(function (l) { return l && /^[a-z0-9]{1,40}$/.test(l.id) && Number.isInteger(l.qty) && num(l.sub); });
      }) && Array.isArray(x.lines) && x.lines.every(function (l) { return l && /^[a-z0-9]{1,40}$/.test(l.id) && Number.isInteger(l.qty) && num(l.sub); }) && (x.ref == null || /^[A-Z0-9-]{6,32}$/.test(x.ref));
  }
  function orders() { var o = store.get("orders", []); return Array.isArray(o) ? o.filter(okOrder) : []; }
  function setOrders(o) { store.set("orders", o.slice(-MAX_ORDERS)); }
  // refusals with no fault come from the door checks of this buyer's parcels (Phase 3)
  function buyer() { return { rejections: ctx.ship.refusals() }; }
  function find(id) { return ctx.find(id); }
  function name(id) { var p = find(id); return p ? ctx.tx(p.name) : id; }
  function sellerName(par) { var p = find(par.lines[0].id); return p ? ctx.tx(p.maker) : par.seller; }
  function maskPhone(ph) { return ph ? "•••••• " + ph.slice(-4) : ""; }

  // screen state, reset when a screen is entered
  var V = { open: {}, errs: [], err: "", key: "", busy: false, pay: "cod", form: null };

  /* ---------- the three lines, and the sum behind each delivery fee ---------- */
  function partText(x) {
    if (x.code === "weight") return t("partWeight", { n: x.n });
    if (x.code === "size") return t("partSize" + x.n);
    return t("part_" + x.code);
  }
  function lines(q, o) {
    o = o || {};
    var id = o.id || "ln", open = !!V.open[id];
    var parcels = q.parcels.map(function (par) {
      var kg = (par.chargeable / 1000).toLocaleString("en-IN", { maximumFractionDigits: 2 });
      return '<div class="parcel"><p><b>' + esc(t("parcelFrom", { m: sellerName(par) })) + "</b> · " + esc(t("zone_" + par.zone)) + "</p>" +
        '<p class="note">' + esc(t(par.chargeable > par.grams ? "chargedBySize" : "chargedByWeight", { kg: kg })) + "</p>" +
        '<ul class="sum">' + par.parts.map(function (x) { return "<li><span>" + esc(partText(x)) + "</span><span>" + rs(x.amt) + "</span></li>"; }).join("") +
        '<li class="eq"><span>' + esc(t("deliveryLine")) + "</span><span>" + rs(par.fee) + "</span></li>" +
        "<li><span>" + esc(t("platformLine")) + "</span><span>" + rs(par.platform) + "</span></li></ul>" +
        (par.sealed ? '<p class="note">' + esc(t("sealNote")) + "</p>" : "") + "</div>";
    }).join("");
    return '<div class="lines">' +
      '<div class="line"><b>' + t("priceLine") + '</b><span class="amt">' + rs(q.price) + '</span><span class="note">' + t("priceNote") + "</span></div>" +
      '<div class="line"><b>' + t("deliveryLine") + '</b><span class="amt">' + rs(q.delivery) + '</span><span class="note">' +
        esc(t(q.parcels.length > 1 ? "deliveryNoteN" : "deliveryNote1", { n: q.parcels.length, pin: q.pin })) +
        ' <button class="linkish" type="button" data-sum="' + id + '" aria-expanded="' + open + '">' + t(open ? "hideSum" : "showSum") + "</button></span></div>" +
      (open ? '<div class="parcels">' + parcels + "</div>" : "") +
      '<div class="line"><b>' + t("platformLine") + '</b><span class="amt">' + rs(q.platform) + '</span><span class="note">' + t("platformNote") + "</span></div>" +
      '<div class="line total"><b>' + t("total") + '</b><span class="amt">' + rs(q.total) + "</span></div></div>";
  }
  function bindLines(after) {
    document.querySelectorAll("[data-sum]").forEach(function (b) {
      b.addEventListener("click", function () { var k = b.dataset.sum; V.open[k] = !V.open[k]; after(); var n = document.querySelector('[data-sum="' + k + '"]'); if (n) n.focus(); });
    });
  }
  function errText(code) { return t("e_" + code); }
  function pinField(idp, v) {
    return '<form class="pinrow" data-pinform="' + idp + '"><label for="' + idp + '">' + t("pinLabel") + '</label>' +
      '<input id="' + idp + '" inputmode="numeric" autocomplete="postal-code" maxlength="12" value="' + esc(v) + '" placeholder="751001">' +
      '<button class="pill" type="submit">' + t("pinGo") + "</button></form>";
  }
  function bindPin(idp, after) {
    var f = document.querySelector('[data-pinform="' + idp + '"]');
    if (!f) return;
    f.addEventListener("submit", function (e) { e.preventDefault(); setPin($("#" + idp).value); after(); var n = $("#" + idp); if (n) n.focus(); });
  }

  /* ---------- in a product's world: quantity, the lines, add to cart ---------- */
  function worldBuy(p) {
    var inCart = cart().find(function (x) { return x.id === p.id; });
    var qn = V.qty || 1, avail = p.live && !(p.stock != null && p.stock <= 0);
    if (!avail) return '<div class="buy"><p class="err">' + t("e_not_available") + "</p></div>";
    var q = B.quote([{ id: p.id, qty: qn }], pin(), find), body;
    if (!pin()) body = '<p class="note">' + t("pinFirst") + "</p>";
    else if (q.error) body = '<p class="err" role="alert">' + esc(errText(q.error)) + "</p>";
    else body = lines(q, { id: "w" + p.id });
    return '<div class="buy">' +
      '<div class="qty" role="group" aria-label="' + esc(t("qtyLabel")) + '"><button class="turn" type="button" data-q="-1" aria-label="' + esc(t("less")) + '"' + (qn <= 1 ? " disabled" : "") + '>−</button>' +
      '<output aria-live="polite">' + qn + '</output><button class="turn" type="button" data-q="1" aria-label="' + esc(t("more")) + '"' + (qn >= R.cart.maxQty || (p.stock != null && qn >= p.stock) ? " disabled" : "") + ">+</button></div>" +
      (p.stock != null && p.stock <= 9 ? '<p class="note">' + esc(t("left", { n: p.stock })) + "</p>" : "") +
      pinField("wpin", pin()) + body +
      '<div class="row"><button class="pill solid" type="button" id="addCart">' + t("addCart") + "</button>" +
      (inCart ? '<a class="pill" href="#cart">' + esc(t("inCartGo", { n: inCart.qty })) + "</a>" : "") + "</div>" +
      '<p class="ok" id="added" aria-live="polite">' + (V.added ? esc(t(V.added.k, { n: V.added.n })) : "") + "</p></div>";
  }
  function bindWorldBuy(p, again) {
    document.querySelectorAll("[data-q]").forEach(function (b) {
      b.addEventListener("click", function () {
        var cap = Math.min(R.cart.maxQty, p.stock != null ? p.stock : R.cart.maxQty);
        V.qty = Math.max(1, Math.min(cap, (V.qty || 1) + Number(b.dataset.q))); V.added = null; again(); var n = document.querySelector('[data-q="' + b.dataset.q + '"]'); if (n && !n.disabled) n.focus();
      });
    });
    bindPin("wpin", again); bindLines(again);
    var a = $("#addCart");
    if (a) a.addEventListener("click", function () {
      var c = cart(), had = c.find(function (x) { return x.id === p.id; }), before = had ? had.qty : 0;
      if (!had && c.length >= R.cart.maxLines) { V.added = { k: "e_lines" }; again(); return; }
      c = B.cart.add(c, p, V.qty || 1);
      var now = c.find(function (x) { return x.id === p.id; });
      setCart(c);
      V.added = now.qty === before ? { k: "atMost", n: R.cart.maxQty } : { k: "addedN", n: now.qty };
      again(); var b2 = $("#addCart"); if (b2) b2.focus();
    });
  }

  /* ---------- the cart ---------- */
  function review() { return B.cart.review(cart(), find); }
  function viewCart() {
    var c = cart();
    if (!c.length) return '<section class="band"><div class="col center"><div class="core-zero" aria-hidden="true">0</div><h1>' + t("cartEmpty") + "</h1>" +
      '<p class="lead">' + t("cartEmptyText") + '</p><a class="pill solid" href="#home">' + t("toCircle") + "</a></div></section>";
    var rv = review(), changed = {}, gone = {}, short = {};
    rv.changed.forEach(function (x) { changed[x.id] = x; }); rv.gone.forEach(function (id) { gone[id] = true; }); rv.short.forEach(function (x) { short[x.id] = x; });
    var n = c.length, beads = c.map(function (x, k) {
      var p = find(x.id), a = k * (360 / n) - 90;
      return '<a class="orb on-soft" href="#world-' + esc(x.id) + '" style="--h:' + (p ? p.hue : "#888") + ";--a:" + a + 'deg" aria-label="' + esc(name(x.id)) + '">' + (p ? ctx.art(p) : "") + "</a>";
    }).join("");
    var ok = !rv.gone.length && !rv.short.length;
    var q = ok ? B.quote(c, pin(), find) : null;
    var rows = c.map(function (x) {
      var p = find(x.id), id = esc(x.id), issue = "";
      if (gone[x.id]) issue = '<p class="err">' + t("e_not_available") + ' <button class="pill" type="button" data-rm="' + id + '">' + t("remove") + "</button></p>";
      else if (short[x.id]) issue = '<p class="err">' + esc(t("e_stock_n", { n: short[x.id].left })) + "</p>";
      else if (changed[x.id]) issue = '<p class="warn">' + esc(t("priceMoved", { a: rs(changed[x.id].from), b: rs(changed[x.id].to) })) + "</p>";
      return '<li class="cline"><div><a href="#world-' + id + '"><b>' + esc(name(x.id)) + "</b></a>" + (p ? '<p class="note">' + esc(t("by", { m: ctx.tx(p.maker) })) + "</p>" : "") + issue + "</div>" +
        '<div class="qty" role="group" aria-label="' + esc(t("qtyOf", { p: name(x.id) })) + '"><button class="turn" type="button" data-cq="' + id + '" data-d="-1" aria-label="' + esc(t("less")) + '">−</button><output>' + x.qty + "</output>" +
        '<button class="turn" type="button" data-cq="' + id + '" data-d="1" aria-label="' + esc(t("more")) + '"' + (x.qty >= R.cart.maxQty ? " disabled" : "") + ">+</button></div>" +
        '<span class="amt">' + rs((p ? p.price : x.price) * x.qty) + "</span>" +
        '<button class="linkish" type="button" data-rm="' + id + '">' + t("remove") + "</button></li>";
    }).join("");
    var total = c.reduce(function (a, x) { var p = find(x.id); return a + (p ? p.price : x.price) * x.qty; }, 0);
    var body;
    if (!ok) body = '<p class="err" role="alert">' + t("fixCart") + "</p>";
    else if (!pin()) body = '<p class="note">' + t("pinFirst") + "</p>";
    else if (q.error) body = '<p class="err" role="alert">' + esc(errText(q.error)) + "</p>";
    else body = lines(q, { id: "cart" });
    var canGo = ok && pin() && q && !q.error;
    return '<section class="band stage"><h1>' + t("cartTitle") + "</h1>" +
      '<div class="ring small" aria-hidden="false">' + beads + '<div class="core"><p class="count">' + esc(t("cartCount", { n: B.cart.count(c) })) + '</p><p class="price">' + rs(total) + '</p><p class="count">' + t("beforeFees") + "</p></div></div>" +
      '<div class="col">' + (rv.changed.length ? '<div class="nudge"><p>' + t("pricesMoved") + '</p><button class="pill" type="button" id="keepNew">' + t("keepNew") + "</button></div>" : "") +
      '<ul class="clist">' + rows + "</ul>" + pinField("cpin", pin()) + body +
      '<div class="row"><a class="pill' + (canGo && !rv.changed.length ? " solid" : "") + '" href="#checkout" id="toCheckout"' + (canGo && !rv.changed.length ? "" : ' aria-disabled="true" tabindex="-1"') + ">" + t("toCheckout") + "</a>" +
      '<a class="pill" href="#home">' + t("keepLooking") + "</a></div>" +
      (rv.changed.length ? '<p class="note">' + t("keepFirst") + "</p>" : "") + "</div></section>";
  }
  function bindCart() {
    var again = function () { ctx.render(); };
    document.querySelectorAll("[data-cq]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.dataset.cq, d = Number(b.dataset.d), x = cart().find(function (y) { return y.id === id; });
        if (!x) return;
        setCart(B.cart.setQty(cart(), id, x.qty + d)); again();
        var n = document.querySelector('[data-cq="' + id + '"][data-d="' + d + '"]'); if (n && !n.disabled) n.focus(); else $("#view").focus();
      });
    });
    document.querySelectorAll("[data-rm]").forEach(function (b) { b.addEventListener("click", function () { setCart(B.cart.remove(cart(), b.dataset.rm)); again(); $("#view").focus(); }); });
    var k = $("#keepNew"); if (k) k.addEventListener("click", function () { setCart(B.cart.accept(cart(), find)); again(); });
    var go = $("#toCheckout"); if (go) go.addEventListener("click", function (e) { if (go.getAttribute("aria-disabled") === "true") e.preventDefault(); });
    bindPin("cpin", again); bindLines(again);
  }

  /* ---------- checkout (test mode) ---------- */
  var FIELDS = ["name", "line", "landmark", "phone"];
  function form() { if (!V.form) { var f = store.get("address", null); V.form = Object.assign({ name: "", line: "", landmark: "", phone: "" }, f && typeof f === "object" ? f : {}); } return V.form; }
  function fieldErr(f) { var e = V.errs.find(function (x) { return x.indexOf(f + ":") === 0; }); return e ? t("a_" + e.split(":")[1]) : ""; }
  function viewCheckout() {
    var c = cart();
    if (!c.length) { location.hash = "cart"; return ""; }
    var rv = review(), q = B.quote(c, pin(), find), f = form();
    if (rv.gone.length || rv.short.length || rv.changed.length || q.error) {
      return '<section class="band"><div class="col"><h1>' + t("checkoutTitle") + '</h1><p class="err" role="alert">' + esc(q.error ? errText(q.error) : t("fixCart")) + '</p><a class="pill solid" href="#cart">' + t("backToCart") + "</a></div></section>";
    }
    var fld = function (k, type, ac, max) {
      var e = fieldErr(k), big = k === "line";
      return '<div class="field' + (e ? " bad" : "") + '"><label for="a_' + k + '">' + t("f_" + k) + "</label>" +
        (big ? '<textarea id="a_' + k + '" rows="3" maxlength="' + max + '" autocomplete="' + ac + '"' + (e ? ' aria-invalid="true" aria-describedby="e_' + k + '"' : "") + ">" + esc(f[k]) + "</textarea>"
          : '<input id="a_' + k + '" type="' + type + '" maxlength="' + max + '" autocomplete="' + ac + '" value="' + esc(f[k]) + '"' + (e ? ' aria-invalid="true" aria-describedby="e_' + k + '"' : "") + ">") +
        (e ? '<p class="err" id="e_' + k + '">' + esc(e) + "</p>" : "") + "</div>";
    };
    var b = buyer(), codOff = b.rejections >= R.pay.codBlockAfter || q.total > R.pay.codMax, upiOff = q.total > R.pay.upiMax;
    if (codOff && V.pay === "cod") V.pay = "upi";
    if (upiOff && V.pay === "upi") V.pay = "cod";
    return '<section class="band"><div class="col"><a class="pill" href="#cart" style="justify-self:start">← ' + t("backToCart") + "</a>" +
      "<h1>" + t("checkoutTitle") + '</h1><p class="testbar">' + t("testMode") + "</p>" +
      '<form id="coForm" novalidate><h2>' + t("whereTo") + "</h2>" +
      fld("name", "text", "name", 80) + fld("line", "text", "street-address", 240) + fld("landmark", "text", "off", 100) + fld("phone", "tel", "tel", 20) +
      '<p class="note">' + esc(t("toPin", { pin: q.pin })) + ' <a href="#cart">' + t("changePin") + "</a></p>" +
      "<h2>" + t("howPay") + '</h2><div role="radiogroup" aria-label="' + esc(t("howPay")) + '">' +
      '<label class="choice"><input type="radio" name="pay" value="cod"' + (V.pay === "cod" ? " checked" : "") + (codOff ? " disabled" : "") + "> " + t("cod") + "</label>" +
      '<p class="note">' + esc(codOff ? t(b.rejections >= R.pay.codBlockAfter ? "e_cod_blocked" : "e_cod_max", { n: rs(R.pay.codMax) }) : t("codNote")) + "</p>" +
      '<label class="choice"><input type="radio" name="pay" value="upi"' + (V.pay === "upi" ? " checked" : "") + (upiOff ? " disabled" : "") + "> " + t("upi") + "</label>" +
      '<p class="note">' + esc(upiOff ? t("e_upi_max", { n: rs(R.pay.upiMax) }) : t("upiNote")) + "</p></div>" +
      "<h2>" + t("youPay") + "</h2>" + lines(q, { id: "co" }) +
      '<p class="note">' + t("noReturnsNote") + "</p>" +
      '<p class="err" id="coErr" role="alert" tabindex="-1">' + esc(V.err) + "</p>" +
      '<button class="pill solid" type="submit" id="place"' + (V.busy ? " disabled" : "") + ">" + esc(t("placeOrder", { n: rs(q.total) })) + "</button></form></div></section>";
  }
  function readForm() { var f = form(); FIELDS.forEach(function (k) { var el = $("#a_" + k); if (el) f[k] = el.value.slice(0, 240); }); return f; }
  function bindCheckout() {
    var fm = $("#coForm"); if (!fm) return;
    document.querySelectorAll("input[name=pay]").forEach(function (r) { r.addEventListener("change", function () { V.pay = r.value; }); });
    FIELDS.forEach(function (k) { var el = $("#a_" + k); if (el) el.addEventListener("input", function () { form()[k] = el.value.slice(0, 240); }); });
    bindLines(function () { readForm(); ctx.render(); });
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (V.busy) return;
      // the same checkout key never places two orders, even on a double tap
      var placed = orders().find(function (o) { return o.key === V.key; });
      if (placed) { location.hash = "order-" + placed.id; return; }
      readForm(); V.busy = true;
      var q0 = B.quote(cart(), pin(), find);
      var r = B.checkout({ items: cart(), pin: pin(), pay: V.pay, address: form(), expectTotal: q0.total, buyer: buyer() }, find);
      if (r.error) {
        V.busy = false; V.errs = r.fields || []; V.err = r.error === "address" ? t("fixAddress") : errText(r.error);
        ctx.render();
        var bad = FIELDS.filter(function (k) { return fieldErr(k); }), first = bad.length ? $("#a_" + bad[0]) : $("#coErr");
        if (first) first.focus();
        return;
      }
      var all = orders(), o = Object.assign(r.order, { key: V.key, lines: r.order.quote.parcels.reduce(function (a, p) { return a.concat(p.lines); }, []) });
      all.push(o); setOrders(all); setCart([]);
      ctx.ship.bookOrder(o);
      store.set("address", { name: o.address.name, line: o.address.line, landmark: o.address.landmark, phone: form().phone });
      V.busy = false; V.form = null;
      location.hash = "order-" + o.id;
      if (o.pay === "upi" && o.state === "awaiting_payment") setTimeout(function () { payNow(o.id); }, 0);
    });
  }

  /* ---------- paying: test mode now; Samanvay Pay takes this slot when money goes live ---------- */
  var PAY = window.VV_PAY || {
    mode: "test",
    pay: function (o) {
      return new Promise(function (res) {
        if (document.querySelector(".testpay")) { res({ ok: false, error: "busy" }); return; }
        var back = document.activeElement, wrap = document.createElement("div"), box = document.createElement("div");
        wrap.className = "testpay"; box.className = "box"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "tpT");
        var h = document.createElement("h2"); h.id = "tpT"; h.textContent = t("tpTitle");
        var p1 = document.createElement("p"); p1.textContent = t("tpText", { n: rs(o.total) });
        var p2 = document.createElement("p"); p2.className = "note"; p2.textContent = t("tpRef", { r: o.ref });
        var yes = document.createElement("button"); yes.type = "button"; yes.className = "pill solid"; yes.id = "tpPaid"; yes.textContent = t("tpPaid");
        var no = document.createElement("button"); no.type = "button"; no.className = "pill"; no.id = "tpLater"; no.textContent = t("tpLater");
        var row = document.createElement("div"); row.className = "row"; row.append(yes, no);
        box.append(h, p1, p2, row); wrap.append(box); document.body.append(wrap); yes.focus();
        function done(v) { document.removeEventListener("keydown", key, true); wrap.remove(); if (back && back.focus) back.focus(); res(v); }
        function key(e) {
          if (e.key === "Escape") { e.preventDefault(); done({ ok: false, error: "cancelled" }); }
          if (e.key === "Tab") { e.preventDefault(); (document.activeElement === yes ? no : yes).focus(); }
        }
        document.addEventListener("keydown", key, true);
        yes.addEventListener("click", function () { done({ ok: true, mode: "test", ref: o.ref }); });
        no.addEventListener("click", function () { done({ ok: false, error: "cancelled" }); });
      });
    }
  };
  function payNow(id) {
    var all = orders(), o = all.find(function (x) { return x.id === id; });
    if (!o || o.state !== "awaiting_payment") return;
    o.ref = o.ref || "VV-TEST-" + id.slice(3);
    PAY.pay({ total: o.total, ref: o.ref, app: "vishwas-vinimay" }).then(function (r) {
      var now = orders(), x = now.find(function (y) { return y.id === id; });
      if (r.ok && x && x.state === "awaiting_payment") { x.state = "paid_held"; x.ref = r.ref; x.paidAt = Date.now(); setOrders(now); ctx.ship.bookOrder(x); }
      else if (x && !x.ref) { x.ref = o.ref; setOrders(now); }
      if (location.hash === "#order-" + id) ctx.render();
    });
  }

  /* ---------- my orders, and one order ---------- */
  function stateLine(o) {
    var st = ctx.ship.stage(o), k = st === o.state ? "s_" + o.state : "st_" + st;
    return '<p class="state ' + esc(st) + '">' + t(k) + "</p>";
  }
  function viewOrders() {
    var all = orders().slice().reverse();
    if (!all.length) return '<section class="band"><div class="col center"><div class="core-zero" aria-hidden="true">0</div><h1>' + t("ordersNone") + '</h1><a class="pill solid" href="#home">' + t("toCircle") + "</a></div></section>";
    return '<section class="band"><div class="col"><h1>' + t("ordersTitle") + '</h1><p class="testbar">' + t("testMode") + '</p><ul class="olist">' +
      all.map(function (o) {
        return '<li><a href="#order-' + esc(o.id) + '"><b>' + esc(o.id) + "</b></a> " + stateLine(o) + '<p class="note">' +
          esc((o.lines || []).map(function (l) { return name(l.id) + " × " + l.qty; }).join(", ")) + " · " + rs(o.total) + "</p></li>";
      }).join("") + "</ul></div></section>";
  }
  // once parcels move, the lead line follows them, not the order's first state
  function leadOf(o) { var st = ctx.ship.stage(o); return (st === o.state || st === "shipping") ? t("t_" + o.state, { r: o.ref || "" }) : t("tl_" + (st === "refused" && notHome(o) ? "nothome" : st) + (st === "refused" && o.pay === "upi" ? "_upi" : "")); }
  // every parcel that came back did so because nobody was home: not the buyer's refusal at the door
  function notHome(o) { var l = ctx.ship.forOrder(o.id).filter(function (s) { return s.door && s.door.verdict === "refused"; }); return l.length > 0 && l.every(function (s) { return s.door.reason === "not_home"; }); }
  function viewOrder(id) {
    var o = orders().find(function (x) { return x.id === id; });
    if (!o) return '<section class="band"><div class="col"><h1>' + t("orderMissing") + '</h1><a class="pill" href="#orders">' + t("ordersTitle") + "</a></div></section>";
    var canCancel = (o.state === "placed" || o.state === "awaiting_payment" || o.state === "paid_held") && ctx.ship.canCancel(o);
    return '<section class="band"><div class="col"><a class="pill" href="#orders" style="justify-self:start">← ' + t("ordersTitle") + "</a>" +
      "<h1>" + esc(t("orderTitle", { id: o.id })) + '</h1><p class="testbar">' + t("testMode") + "</p>" + stateLine(o) +
      '<p class="lead">' + esc(leadOf(o)) + "</p>" +
      (o.state === "awaiting_payment" ? '<button class="pill solid" type="button" id="payNow">' + esc(t("payNow", { n: rs(o.total) })) + "</button>" : "") +
      "<h2>" + t("whatComes") + '</h2><ul class="olist">' + (o.lines || []).map(function (l) { return "<li>" + esc(name(l.id)) + " × " + esc(l.qty) + ' <span class="note">' + rs(l.sub) + "</span></li>"; }).join("") + "</ul>" +
      lines(o.quote, { id: "o" + o.id }) +
      "<h2>" + t("whereTo") + "</h2><p>" + esc(o.address.name) + "<br>" + esc(o.address.line) + (o.address.landmark ? "<br>" + esc(o.address.landmark) : "") +
      "<br>" + esc(t("pinShort", { pin: o.quote.pin })) + " · " + esc(maskPhone(o.address.phone)) + "</p>" +
      "<h2>" + t("atDoorTitle") + '</h2><p class="note">' + t(o.pay === "cod" ? "atDoorCod" : "atDoorUpi") + "</p>" +
      ctx.ship.orderBlock(o) +
      (canCancel ? '<button class="pill" type="button" id="cancelOrder">' + t("cancelOrder") + "</button>" : "") +
      (V.confirmCancel ? '<div class="nudge"><p>' + t(o.state === "paid_held" ? "cancelSureUpi" : "cancelSure") + '</p><div class="row"><button class="pill solid" type="button" id="cancelYes">' + t("cancelYes") + '</button><button class="pill" type="button" id="cancelNo">' + t("cancelNo") + "</button></div></div>" : "") +
      "</div></section>";
  }
  function bindOrder(id) {
    bindLines(function () { ctx.render(); });
    ctx.ship.bindOrderBlock();
    var p = $("#payNow"); if (p) p.addEventListener("click", function () { payNow(id); });
    var c = $("#cancelOrder"); if (c) c.addEventListener("click", function () { V.confirmCancel = true; ctx.render(); var y = $("#cancelYes"); if (y) y.focus(); });
    var n = $("#cancelNo"); if (n) n.addEventListener("click", function () { V.confirmCancel = false; ctx.render(); });
    var y = $("#cancelYes"); if (y) y.addEventListener("click", function () {
      var all = orders(), o = all.find(function (x) { return x.id === id; });
      // the parcels are cancelled with the order, all at once; once one is picked up, the buyer refuses at the door instead
      if (o && ["placed", "awaiting_payment", "paid_held"].indexOf(o.state) >= 0 && ctx.ship.cancelOrder(o)) { o.refund = o.state === "paid_held"; o.state = "cancelled"; o.cancelledAt = Date.now(); setOrders(all); }
      V.confirmCancel = false; ctx.render();
    });
  }

  /* ---------- routing for these screens ---------- */
  function match(h) {
    var m;
    if (h === "cart") return { v: "cart" };
    if (h === "checkout") return { v: "checkout" };
    if (h === "orders") return { v: "orders" };
    if ((m = h.match(/^order-(VV-[0-9A-Z]{8})$/))) return { v: "order", id: m[1] };
    return null;
  }
  function enter(r) {
    V.open = {}; V.errs = []; V.err = ""; V.busy = false; V.confirmCancel = false;
    if (r.v === "checkout") { V.key = B.orderId(); V.form = null; V.pay = "cod"; }
  }
  function view(r) {
    if (r.v === "cart") return viewCart();
    if (r.v === "checkout") return viewCheckout();
    if (r.v === "orders") return viewOrders();
    return viewOrder(r.id);
  }
  function bind(r) {
    if (r.v === "cart") bindCart();
    else if (r.v === "checkout") bindCheckout();
    else if (r.v === "order") bindOrder(r.id);
  }
  function enterWorld() { V.qty = 1; V.added = null; V.open = {}; }

  return { match: match, enter: enter, view: view, bind: bind, lines: lines, bindLines: bindLines, worldBuy: worldBuy, bindWorldBuy: bindWorldBuy,
    enterWorld: enterWorld, cart: cart, pin: pin, count: function () { return B.cart.count(cart()); } };
};
