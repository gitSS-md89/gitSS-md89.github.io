/* Vishwas Vinimay, Phase 1 screens: the seller registry page, my products, checks waiting
   (the Humsafar queue as a circle) and one check (online, or the test in hand).
   Model: checks.js (rules shared with the server). This file holds the views and their controller.
   Preview only: data stays on this device in localStorage, people are test identities. */
window.VV_P1 = function (ctx) {
  "use strict";
  var t = ctx.t, esc = ctx.esc, rs = ctx.rs, store = ctx.store, $ = ctx.$, C = window.VV_CHECKS, R = window.VV_RULES;
  var CAP = 108, KEY = "p1";
  var PEOPLE = {
    meera: { en: "Meera", hi: "मीरा", od: "ମୀରା", roles: ["owner"] },
    asha: { en: "Asha", hi: "आशा", od: "ଆଶା", roles: ["owner", "humsafar"] },
    ravi: { en: "Ravi", hi: "रवि", od: "ରବି", roles: ["owner", "humsafar"] },
    kiran: { en: "Kiran", hi: "किरण", od: "କିରଣ" }, lata: { en: "Lata", hi: "लता", od: "ଲତା" },
    sona: { en: "Sona", hi: "सोना", od: "ସୋନା" }, raju: { en: "Raju", hi: "राजू", od: "ରାଜୁ" }
  };
  var ME = ["meera", "asha", "ravi"];
  var FIELDS = ["what", "business", "name", "price", "weight", "category", "details", "concept", "why", "pincode"];
  var LABEL = { what: "fWhat", business: "fBusiness", name: "fName", price: "fPrice", weight: "fWeight", category: "fCategory", details: "fDetails",
    concept: "fConcept", why: "fWhy", pincode: "fPincode", videos: "fVideo", photos: "fPhotos" };
  var AREA = ["details", "concept", "why"];

  // screen state, reset when a screen is entered
  var V = { sent: false, errs: [], hints: null, logos: null, draft: null, qk: 0, ck: {}, done: "", err: "", photos: 0 };

  /* ---------- the preview's data on this device ---------- */
  var D = null;
  function person(id) { var p = PEOPLE[id]; return p ? (p[ctx.lang()] || p.en) : id; }
  function seed() {
    var now = Date.now(), H = 3600e3, d = { v: 1, seq: 0, me: "meera", products: [] };
    var mk = function (id, own, app, steps) {
      var p = C.newProduct(id, own, app);
      steps.forEach(function (s) { C.apply(p, s[0], now - s[1] * H); });
      d.products.push(p);
    };
    var vid = function (n) { return [{ name: n + ".mp4", type: "video/mp4", bytes: 18e6 }, { name: n + "-in-use.mp4", type: "video/mp4", bytes: 9e6 }]; };
    var pic = function (n) { return [{ name: n + ".jpg", type: "image/jpeg", bytes: 2e6 }]; };
    var all = function (k) { var o = {}; R.checklists[k].forEach(function (x) { o[x] = true; }); return o; };
    var A = function (a, id, role, x) { return Object.assign({ action: a, actor: { id: id, role: role } }, x || {}); };
    mk("s1", "kiran", { what: "Bamboo baskets", business: "Kiran Bamboo Works", name: "Round bamboo basket", price: 350, weight: 0.6, pincode: "781001",
      details: "Split and woven by hand from bamboo grown near our village, finished with natural oil.", concept: "Strong baskets that last for years.",
      why: "My grandfather taught me and I want the craft to live on.", videos: vid("weaving"), photos: pic("basket") }, [[A("submit", "kiran", "owner"), 50]]);
    mk("s2", "lata", { what: "Kantha cushion covers", name: "Kantha cushion cover, indigo", price: 700, weight: 0.3, pincode: "731235",
      details: "Old cotton saris layered and stitched by hand with running kantha stitch, 16 by 16 inches.", concept: "New life for old saris.",
      why: "Women in my lane earn from home with this work.", videos: vid("stitching"), photos: pic("cushion") },
      [[A("submit", "lata", "owner"), 120], [A("online_pass", "ravi", "humsafar", { checklist: all("online") }), 96], [A("sample_sent", "lata", "owner", { packing: "India Post EZ104455211IN" }), 30]]);
    mk("s3", "sona", { what: "ଖଜୁରୀ ପତ୍ର ପଙ୍ଖା", name: "ଖଜୁରୀ ପତ୍ର ହାତପଙ୍ଖା", price: 120, weight: 0.2, pincode: "754211",
      details: "ଶୁଖିଲା ଖଜୁରୀ ପତ୍ରରେ ହାତରେ ବୁଣା, ବାଉଁଶ ବେଣ୍ଟ ସହ, ଗରମ ଦିନରେ ହାଲୁକା ଓ ମଜବୁତ।", concept: "ବିଦ୍ୟୁତ୍ ବିନା ଶୀତଳ ପବନ।",
      why: "ମୋ ଗାଁର ଏହି କଳା ହଜିଯିବା ଉଚିତ ନୁହେଁ।", videos: vid("pankha"), photos: pic("pankha") }, [[A("submit", "sona", "owner"), 26]]);
    mk("s4", "raju", { what: "हाथ से बुनी सूती दरी", name: "सूती दरी, 4 x 6 फ़ुट", price: 1800, weight: 2.5, pincode: "305001",
      details: "पिट करघे पर हाथ से बुनी मोटी सूती दरी, प्राकृतिक रंग, धोने पर रंग नहीं छोड़ती।", concept: "ज़मीन पर बैठने के लिए मज़बूत और सुंदर दरी।",
      why: "हमारे परिवार की चार पीढ़ियाँ यही बुनती आई हैं।", videos: vid("loom"), photos: pic("durrie") }, [[A("submit", "raju", "owner"), 8]]);
    mk("s5", "meera", { what: "Terracotta water pots", name: "Cool clay matka", price: 450, weight: 3, pincode: "752055",
      details: "Hand-thrown on a wheel, fired in a wood kiln, holds twelve litres of water.", concept: "Cool water without electricity.",
      why: "So clay keeps its place in every kitchen.", videos: [{ name: "wheel.mp4", type: "video/mp4", bytes: 31e6 }], photos: pic("matka") },
      [[A("submit", "meera", "owner"), 70], [A("online_return", "asha", "humsafar", { reason: "unclear_media", note: "The making video is too dark to see the wheel. Please add one in daylight." }), 40]]);
    mk("s6", "meera", { what: "Clay diyas", name: "Clay diya set of 12", price: 180, weight: 0.8, pincode: "752055",
      details: "Twelve diyas shaped by hand from river clay, sun dried and fired, each holds oil for three hours.", concept: "Light from the earth for every festival.",
      why: "Plastic lamps break; these return to the soil.", videos: vid("diya"), photos: pic("diya") }, [[A("submit", "meera", "owner"), 3]]);
    d.seq = 6;
    return d;
  }
  function load() {
    if (D) return D;
    var d = store.get(KEY, null);
    D = d && d.v === 1 && Array.isArray(d.products) ? d : seed();
    if (ME.indexOf(D.me) < 0) D.me = "meera";
    save();
    return D;
  }
  function save() { store.set(KEY, D); }
  function byId(id) { return load().products.filter(function (p) { return p.id === id; })[0]; }
  function me() { return load().me; }
  function isHumsafar() { return (PEOPLE[me()].roles || []).indexOf("humsafar") >= 0; }

  /* ---------- shared pieces ---------- */
  function testBar() {
    return '<div class="testbar"><p class="note">' + t("test") + '</p><div class="row"><label for="who">' + t("you") + '</label><select id="who">' +
      ME.map(function (id) {
        var roles = PEOPLE[id].roles.map(function (r) { return t(r === "owner" ? "roleOwner" : "roleHumsafar"); }).join(", ");
        return '<option value="' + id + '"' + (id === me() ? " selected" : "") + ">" + esc(person(id) + " (" + roles + ")") + "</option>";
      }).join("") + '</select><a class="pill" href="#owner">' + t("navMine") + '</a>' +
      (isHumsafar() ? '<a class="pill" href="#humsafar">' + t("navQueue") + "</a>" : "") + "</div></div>";
  }
  function bindTestBar() {
    var w = $("#who");
    if (w) w.addEventListener("change", function () { load().me = w.value; save(); V.done = ""; V.err = ""; ctx.render(); var n = $("#who"); if (n) n.focus(); });
  }
  function fieldName(f) { return t(LABEL[f] || f); }
  function errText(e) {
    var k = "e_" + e.field + "_" + e.code, s = t(k);
    return s !== k ? s : t("e_" + e.code, { f: fieldName(e.field) });
  }
  function hintText(h) {
    if (h.code.indexOf("price_round") >= 0 || /^(add_weight|why_same_as_concept|one_video|shouting|hidden_instruction)$/.test(h.code)) return t("h_" + h.code, { f: fieldName(h.field) });
    return errText(h);
  }
  function ago(ms) {
    var h = Math.floor((Date.now() - ms) / 3600e3);
    return h < 1 ? t("ago_now") : h < 48 ? t("ago_h", { n: h }) : t("ago_d", { n: Math.floor(h / 24) });
  }
  function initial(s) { var c = Array.from(String(s || "?").trim())[0] || "?"; return c.toUpperCase(); }
  function hue(s) { var h = 0; for (var c of String(s || "")) h = (h * 31 + c.codePointAt(0)) % 360; return h; }
  function mediaLine(a) { return t("ckMedia", { v: (a.videos || []).map(function (m) { return m.name; }).join(", ") || "0", p: (a.photos || []).map(function (m) { return m.name; }).join(", ") || "0" }); }
  var STEP = { online_check: 0, returned: 0, awaiting_sample: 1, physical_test: 2, rejected: 2, live: 3 };
  function path(state) {
    var at = STEP[state];
    return '<div class="path">' + ["j1", "j2", "j3", "j4"].map(function (k, i) {
      var now = at === i, done = at > i || state === "live";
      return '<div class="stepx' + (now && state !== "live" ? " now" : "") + (done ? " done" : "") + '"><span class="n">' + (done ? "✓" : i + 1) + "</span><div><h3>" + t(k) + "</h3>" +
        (now && state !== "live" ? '<p class="now-l">' + t("now") + "</p>" : '<p class="note">' + t(k + "t") + "</p>") + "</div></div>";
    }).join("") + "</div>";
  }

  /* ---------- the seller registry page ---------- */
  function formKey(r) { return r.id ? "edit." + r.id : "sell"; }
  function form(r) {
    var f = store.get(formKey(r), null);
    if (!f && r.id) { var p = byId(r.id); f = p ? JSON.parse(JSON.stringify(p.app)) : {}; }
    return f || {};
  }
  function setForm(r, f) { store.set(formKey(r), f); }
  function readForm(r) {
    var f = form(r), a = {};
    FIELDS.forEach(function (k) { a[k] = f[k] == null ? "" : String(f[k]); });
    a.price = a.price === "" ? 0 : Number(a.price);
    a.weight = a.weight === "" ? 0 : Number(a.weight);
    a.videos = f.videos || []; a.photos = f.photos || []; a.logo = f.logo || "";
    return a;
  }
  function viewSell(r) {
    var edit = r.id && byId(r.id);
    if (r.id && (!edit || edit.ownerId !== me() || ["draft", "returned", "rejected"].indexOf(edit.state) < 0)) {
      return '<section class="band"><div class="col">' + testBar() + "<h1>" + t("mineTitle") + '</h1><p class="err">' + t("x_not_now") + '</p><a class="pill" href="#owner">' + t("navMine") + "</a></div></section>";
    }
    var f = form(r);
    var input = function (k) {
      var lab = '<label for="f_' + k + '">' + fieldName(k) + "</label>";
      if (AREA.indexOf(k) >= 0) return '<div class="field">' + lab + '<textarea id="f_' + k + '" data-k="' + k + '" maxlength="' + R.registry.maxLen[k] + '"></textarea></div>';
      var attr = k === "price" ? 'type="number" min="1" max="500000" step="1" inputmode="numeric"' : k === "weight" ? 'type="number" min="0.01" max="50" step="0.01" inputmode="decimal"'
        : k === "pincode" ? 'type="text" inputmode="numeric" maxlength="6" autocomplete="postal-code"' : 'type="text" maxlength="' + (R.registry.maxLen[k] || 120) + '"';
      return '<div class="field">' + lab + '<input id="f_' + k + '" data-k="' + k + '" ' + attr + "></div>";
    };
    var list = function (k) { return (f[k] || []).map(function (m) { return esc(m.name); }).join(", "); };
    var title = edit ? t("editTitle", { n: edit.app.name }) : t("sellTitle");
    return '<section class="band"><div class="col">' + testBar() +
      "<h1>" + esc(title) + '</h1><p class="lead">' + t("sellLead") + "</p>" + (edit ? "" : "<p><i>" + t("sellPitch") + "</i></p>") +
      (V.sent ? '<p class="ok" role="status">✓ ' + t("received") + '</p><div class="row"><a class="pill solid" href="#owner">' + t("seeMine") +
        '</a><button class="pill" type="button" id="another">' + t("another") + "</button></div>"
      : '<form id="sellForm" class="col" novalidate>' + FIELDS.map(input).join("") +
        '<div class="field"><label for="f_video">' + t("fVideo") + '</label><label class="pill photo-in"><input id="f_video" type="file" accept="video/mp4,video/webm,video/quicktime" multiple> ' + t("fPickVideo") + '</label><p class="note" id="vids">' + (list("videos") || t("fVideoNote")) + "</p></div>" +
        '<div class="field"><label for="f_photo">' + t("fPhotos") + '</label><label class="pill photo-in"><input id="f_photo" type="file" accept="image/jpeg,image/png,image/webp" multiple> ' + t("fPickPhoto") + '</label><p class="note" id="pics">' + (list("photos") || t("fPhotoNote")) + "</p></div>" +
        '<div class="row"><button class="pill" type="button" id="aiDesc">' + t("aiDesc") + '</button><button class="pill" type="button" id="aiLogo">' + t("aiLogo") + "</button></div>" +
        '<div id="draftBox"></div><div id="logoBox" class="logos"></div><p class="note">' + t("aiNote") + '</p><p class="note">' + t("gst") + '</p><p class="note">' + t("saveNote") + "</p>" +
        '<div id="checkBox" aria-live="polite"></div><p class="err" id="sellErr" role="alert"></p>' +
        '<div class="row"><button class="pill" type="button" id="precheck">' + t("precheck") + '</button><button class="pill solid" type="submit">' + t("submit") + "</button></div></form>") +
      "<h2>" + t("journey") + "</h2>" + path(V.sent ? "online_check" : "draft") + "</div></section>";
  }
  function showList(box, title, items) {
    box.innerHTML = items.length ? "<h3>" + title + '</h3><ul class="hints">' + items.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" : "";
  }
  function bindSell(r) {
    bindTestBar();
    var an = $("#another");
    if (an) an.addEventListener("click", function () { V.sent = false; ctx.render(); $("#f_what").focus(); });
    var fm = $("#sellForm"); if (!fm) return;
    var f = form(r);
    fm.querySelectorAll("[data-k]").forEach(function (el) {
      var k = el.dataset.k; el.value = f[k] == null || (k === "weight" && !f[k]) ? "" : f[k];
      el.addEventListener("input", function () { var cur = form(r); cur[k] = el.value; setForm(r, cur); });
    });
    var files = function (id, k, box, note) {
      $(id).addEventListener("change", function (e) {
        var cur = form(r);
        cur[k] = Array.prototype.slice.call(e.target.files || [], 0, 12).map(function (x) { return { name: String(x.name).slice(0, 120), type: x.type, bytes: x.size }; });
        setForm(r, cur);
        $(box).textContent = cur[k].map(function (m) { return m.name; }).join(", ") || t(note);
      });
    };
    files("#f_video", "videos", "#vids", "fVideoNote");
    files("#f_photo", "photos", "#pics", "fPhotoNote");
    var showLogos = function () {
      var a = readForm(r), box = $("#logoBox");
      box.innerHTML = C.logos(a.business || a.name || a.what).map(function (l) {
        var on = a.logo === l.style;
        return '<button type="button" class="logo-pick' + (on ? " on" : "") + '" data-logo="' + l.style + '" aria-pressed="' + on + '" aria-label="' + esc(on ? t("logoPicked") : t("pickLogo")) + '">' +
          l.svg.replace("<svg ", '<svg class="logo" aria-hidden="true" ') + "<span>" + esc(on ? t("logoPicked") : t("pickLogo")) + "</span></button>";
      }).join("");
      box.querySelectorAll("[data-logo]").forEach(function (b) {
        b.addEventListener("click", function () { var cur = form(r); cur.logo = b.dataset.logo; setForm(r, cur); showLogos(); var n = $('[data-logo="' + cur.logo + '"]'); if (n) n.focus(); });
      });
    };
    if (form(r).logo) showLogos();
    $("#aiLogo").addEventListener("click", showLogos);
    $("#aiDesc").addEventListener("click", function () {
      var a = readForm(r);
      if (!a.name.trim() && !a.what.trim()) { $("#sellErr").textContent = t("need", { f: t("fName") }); $("#f_name").focus(); return; }
      if (!a.name.trim()) a.name = a.what;
      var l = C.listing(a), lang = ctx.lang(), d = $("#f_details");
      d.value = l[lang]; d.dispatchEvent(new Event("input"));
      $("#draftBox").innerHTML = '<details class="drafts"><summary>' + t("aiOther") + "</summary>" +
        ["en", "hi", "od"].filter(function (k) { return k !== lang; }).map(function (k) { return '<p lang="' + (k === "od" ? "or" : k) + '">' + esc(l[k]) + "</p>"; }).join("") + "</details>";
      $("#sellErr").textContent = "";
    });
    $("#precheck").addEventListener("click", function () {
      var h = C.precheck(readForm(r));
      showList($("#checkBox"), h.length ? t("hintsTitle") : "", h.map(hintText));
      if (!h.length) $("#checkBox").innerHTML = '<p class="ok">✓ ' + t("precheckOk") + "</p>";
    });
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      var a = readForm(r), errs = C.validate(a), err = $("#sellErr"), box = $("#checkBox");
      if (errs.length) {
        err.textContent = t("x_invalid");
        showList(box, t("errsTitle"), errs.map(errText));
        var first = $("#f_" + (errs[0].field === "videos" ? "video" : errs[0].field === "photos" ? "photo" : errs[0].field));
        if (first) first.focus();
        return;
      }
      var d = load(), p = r.id ? byId(r.id) : null;
      if (!p) {
        if (d.products.length >= CAP) { err.textContent = t("x_full"); return; }
        d.seq += 1; p = C.newProduct("p" + d.seq, me(), a);
        var res0 = C.apply(p, { action: "submit", actor: { id: me(), role: "owner" } });
        if (res0.error) { err.textContent = t("x_" + res0.error); return; }
        d.products.push(p);
      } else {
        var res = C.apply(p, { action: "submit", actor: { id: me(), role: "owner" }, app: a });
        if (res.error) { err.textContent = t("x_" + res.error); return; }
      }
      save(); store.set(formKey(r), null);
      if (r.id) { location.hash = "owner"; return; }
      V.sent = true; ctx.render();
    });
  }

  /* ---------- my products ---------- */
  function evLine(e) {
    var d = new Date(e.at);
    return '<li><b>' + t("ev_" + e.action) + "</b> · " + esc(t("attempt", { n: e.attempt })) + " · " + esc(d.toLocaleDateString(ctx.lang() === "od" ? "or-IN" : ctx.lang() === "hi" ? "hi-IN" : "en-IN")) +
      (e.actor.role === "humsafar" ? " · " + esc(t("byWho", { w: person(e.actor.id) })) : "") + (e.reason ? "<br>" + esc(t("r_" + e.reason)) + ": " + esc(e.note) : "") +
      (e.packing ? "<br>" + esc(e.packing) : "") + "</li>";
  }
  function viewOwner() {
    var mine = load().products.filter(function (p) { return p.ownerId === me(); }).sort(function (a, b) { return b.since - a.since; });
    var card = function (p) {
      var reasons = C.lastReasons(p), act = "";
      if (p.state === "awaiting_sample") {
        act = '<div class="field"><label for="pk_' + p.id + '">' + t("packingLabel") + '</label><input id="pk_' + p.id + '" type="text" maxlength="120" placeholder="' + esc(t("packingPh")) +
          '"></div><button class="pill solid" type="button" data-sent="' + p.id + '">' + t("sentBtn") + "</button>";
      } else if (p.state === "returned" || p.state === "rejected") {
        act = '<a class="pill solid" href="#sell-' + p.id + '">' + t("improve") + "</a>";
      } else if (p.state === "live") act = '<p class="ok">✓ ' + t("liveNote") + "</p>";
      return '<article class="mine" id="m_' + p.id + '" style="--hue:hsl(' + hue(p.app.name) + ' 50% 40%)"><div class="mhead"><span class="disc-s" aria-hidden="true">' + esc(initial(p.app.name)) +
        "</span><div><h2>" + esc(p.app.name) + '</h2><p class="note">' + rs(p.app.price) + " · " + esc(t("attempt", { n: p.attempt })) + '</p></div><span class="state st-' + p.state + '">' + t("st_" + p.state) + "</span></div>" +
        (reasons.length ? '<div class="nudge"><h3>' + t("whyBack") + "</h3>" + reasons.map(function (e) { return "<p><b>" + esc(t("r_" + e.reason)) + ":</b> " + esc(e.note) + "</p>"; }).join("") + "</div>" : "") +
        path(p.state) + act + '<p class="err" data-err="' + p.id + '" role="alert"></p>' +
        '<details><summary>' + t("history") + '</summary><ol class="hist">' + p.history.map(evLine).join("") + "</ol></details></article>";
    };
    return '<section class="band"><div class="col">' + testBar() + "<h1>" + t("mineTitle") + '</h1><p class="lead">' + t("mineLead") + "</p>" +
      (mine.length ? mine.map(card).join("") : '<p class="note">' + t("mineNone") + "</p>") +
      '<a class="pill" href="#sell">' + t("addFirst") + '</a><hr><div class="row"><button class="pill" type="button" id="reset">' + t("resetBtn") + '</button></div><p class="note">' + t("resetNote") + "</p></div></section>";
  }
  function bindOwner() {
    bindTestBar();
    document.querySelectorAll("[data-sent]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.dataset.sent, p = byId(id), res = C.apply(p, { action: "sample_sent", actor: { id: me(), role: "owner" }, packing: $("#pk_" + id).value });
        if (res.error) { $('[data-err="' + id + '"]').textContent = t("x_" + res.error); $("#pk_" + id).focus(); return; }
        save(); ctx.render(); var m = $("#m_" + id); if (m) m.scrollIntoView && m.scrollIntoView({ block: "nearest" });
      });
    });
    $("#reset").addEventListener("click", function () {
      var who = me(); D = seed(); D.me = who; save();
      Object.keys(localStorage).forEach(function (k) { if (k.indexOf("vv.edit.") === 0) localStorage.removeItem(k); });
      ctx.render();
    });
  }

  /* ---------- checks waiting: the Humsafar queue as a circle ---------- */
  function viewQueue() {
    if (!isHumsafar()) return '<section class="band"><div class="col">' + testBar() + "<h1>" + t("qTitle") + '</h1><p class="lead">' + t("qOnly") + "</p></div></section>";
    var q = C.queue(load().products, me()), n = q.length;
    if (V.qk >= n) V.qk = 0;
    var ang = function (k) { return (k - V.qk) * (360 / Math.max(n, 1)) - 90; };
    var orbs = q.map(function (p, k) {
      var h = hue(p.app.name);
      return '<button class="orb' + (k === V.qk ? " on" : "") + '" type="button" data-q="' + k + '" style="--h:hsl(' + h + ' 55% 42%);--a:' + ang(k) + 'deg" aria-label="' + esc(p.app.name) + '">' +
        '<svg viewBox="0 0 100 100" aria-hidden="true"><text x="50" y="66" text-anchor="middle" font-size="46" fill="currentColor">' + esc(initial(p.app.name)) + "</text></svg></button>";
    }).join("");
    var core;
    if (!n) core = '<div class="zero" aria-hidden="true">0</div><h2>' + t("qNone") + "</h2>";
    else {
      var p = q[V.qk];
      core = '<p class="maker">' + esc(t("qFrom", { o: person(p.ownerId) })) + "</p><h2>" + esc(p.app.name) + '</h2><p class="count">' +
        t(p.state === "online_check" ? "ckOnline" : "ckPhysical") + " · " + esc(ago(p.since)) + '</p><a class="pill solid" href="#check-' + p.id + '">' + t("qOpen") +
        '</a><p class="count">' + t("inCircle", { i: V.qk + 1, n: n }) + "</p>";
    }
    return '<section class="band stage"><div class="col">' + testBar() + "<h1>" + t("qTitle") + '</h1><p class="lead">' + t("qLead") + '</p><p class="note">' + t("qWaiting", { n: n }) + "</p></div>" +
      '<div class="ring" id="qring">' + orbs + '<div class="core" aria-live="polite">' + core + "</div></div>" +
      (n > 1 ? '<div class="turns"><button class="turn" type="button" id="qprev" aria-label="' + esc(t("prev")) + '">‹</button><button class="turn" type="button" id="qnext" aria-label="' + esc(t("next")) + '">›</button></div>' : "") +
      '<p class="norank">' + t("fourEyes") + "</p></section>";
  }
  function bindQueue() {
    bindTestBar();
    var n = function () { return C.queue(load().products, me()).length; };
    var go = function (k) { V.qk = ((k % n()) + n()) % n(); ctx.render(); };
    document.querySelectorAll("[data-q]").forEach(function (b) { b.addEventListener("click", function () { go(+b.dataset.q); }); });
    var pv = $("#qprev"), nx = $("#qnext");
    if (pv) pv.addEventListener("click", function () { go(V.qk - 1); $("#qprev").focus(); });
    if (nx) nx.addEventListener("click", function () { go(V.qk + 1); $("#qnext").focus(); });
  }
  function turnQueue(step) { var n = C.queue(load().products, me()).length; if (n > 1) { V.qk = (((V.qk + step) % n) + n) % n; ctx.render(); } }

  /* ---------- one check ---------- */
  function viewCheck(r) {
    var p = byId(r.id), head = '<section class="band"><div class="col">' + testBar();
    if (V.done) return head + '<p class="ok" role="status">✓ ' + t("ckDone") + '</p><p class="note">' + esc(V.done) + '</p><a class="pill solid" href="#humsafar">' + t("backQueue") + "</a></div></section>";
    if (!isHumsafar()) return head + '<p class="lead">' + t("qOnly") + "</p></div></section>";
    if (!p || ["online_check", "physical_test"].indexOf(p.state) < 0) return head + '<p class="lead">' + t("ckGone") + '</p><a class="pill" href="#humsafar">' + t("backQueue") + "</a></div></section>";
    var block = p.ownerId === me() ? "own_product" : p.state === "physical_test" && p.onlineBy === me() ? "four_eyes" : "";
    var online = p.state === "online_check", kind = online ? "online" : "physical", a = p.app;
    var hints = C.precheck(a).filter(function (h) { return h.code !== "add_weight"; });
    var row = function (k, v) { return v ? '<div class="line"><b>' + fieldName(k) + '</b><span class="note">' + esc(v) + "</span></div>" : ""; };
    var page = '<h2>' + t("ckPage") + '</h2><div class="lines">' + ["what", "business", "name"].map(function (k) { return row(k, a[k]); }).join("") + row("price", rs(a.price)) +
      ["details", "concept", "why", "pincode", "category"].map(function (k) { return row(k, a[k]); }).join("") + row("weight", a.weight ? a.weight + " " + t("kg") : "") +
      '<div class="line"><b>' + t("fVideo") + '</b><span class="note">' + esc(mediaLine(a)) + "</span></div></div>" +
      "<h2>" + t("ckAi") + "</h2>" + (hints.length ? '<ul class="hints">' + hints.map(function (h) { return "<li>" + esc(hintText(h)) + "</li>"; }).join("") + "</ul>" : '<p class="note">' + t("ckNone") + "</p>");
    var title = "<h1>" + t(online ? "ckOnline" : "ckPhysical") + ": " + esc(a.name) + '</h1><p class="note">' + esc(t("qFrom", { o: person(p.ownerId) })) + " · " + esc(t("attempt", { n: p.attempt })) + "</p>";
    if (block) return head + title + '<p class="err" role="alert">' + t("x_" + block) + "</p>" + page + '<a class="pill" href="#humsafar">' + t("backQueue") + "</a></div></section>";
    var keys = R.checklists[kind], all = keys.every(function (k) { return V.ck[k]; });
    var packed = online ? "" : '<p class="note">' + esc(t("packedAs", { p: lastPacking(p) })) + "</p>";
    var reasons = '<option value="">' + t("pickReason") + "</option>" + R.reasons.map(function (k) { return '<option value="' + k + '">' + t("r_" + k) + "</option>"; }).join("");
    return head + title + packed + page + "<h2>" + t("ckList") + "</h2><div>" +
      keys.map(function (k) { return '<label class="choice"><input type="checkbox" data-ck="' + k + '"' + (V.ck[k] ? " checked" : "") + "> " + t("c_" + k) + "</label>"; }).join("") + "</div>" +
      (online ? "" : '<div class="field"><label for="ckPhotos">' + t("photosLabel") + '</label><label class="pill photo-in"><input id="ckPhotos" type="file" accept="image/*" multiple> ' + t("fPickPhoto") + '</label><p class="note" id="ckPhotoN">' + (V.photos || "") + "</p></div>") +
      '<div class="row"><button class="pill solid" type="button" id="ckPass"' + (all ? "" : " disabled") + ">" + t(online ? "passBtn" : "acceptBtn") + "</button></div>" +
      (all ? "" : '<p class="note">' + t("x_checklist") + "</p>") +
      "<h3>" + t("orSend") + '</h3><div class="field"><label for="ckReason">' + t("reasonLabel") + '</label><select id="ckReason">' + reasons + "</select></div>" +
      '<div class="field"><label for="ckNote">' + t("noteLabel") + '</label><textarea id="ckNote" maxlength="600"></textarea></div>' +
      '<div class="row"><button class="pill" type="button" id="ckBack">' + t(online ? "returnBtn" : "rejectBtn") + "</button></div>" +
      '<p class="err" id="ckErr" role="alert">' + esc(V.err) + '</p><p class="note">' + t("fourEyes") + "</p></div></section>";
  }
  function lastPacking(p) { for (var i = p.history.length - 1; i >= 0; i--) if (p.history[i].packing) return p.history[i].packing; return ""; }
  function bindCheck(r) {
    bindTestBar();
    var p = byId(r.id); if (!p || !$("#ckPass")) return;
    document.querySelectorAll("[data-ck]").forEach(function (c) {
      c.addEventListener("change", function () { V.ck[c.dataset.ck] = c.checked; var k = c.dataset.ck; ctx.render(); var nc = $('[data-ck="' + k + '"]'); if (nc) nc.focus(); });
    });
    var ph = $("#ckPhotos");
    if (ph) ph.addEventListener("change", function (e) { V.photos = (e.target.files || []).length; $("#ckPhotoN").textContent = V.photos; });
    var act = function (action, extra) {
      var res = C.apply(p, Object.assign({ action: action, actor: { id: me(), role: "humsafar" } }, extra));
      if (res.error) { V.err = t("x_" + res.error); $("#ckErr").textContent = V.err; return; }
      save(); V.done = t("ev_" + action) + " · " + p.app.name; V.err = ""; ctx.render();
    };
    var online = p.state === "online_check";
    $("#ckPass").addEventListener("click", function () {
      var list = {}; R.checklists[online ? "online" : "physical"].forEach(function (k) { if (V.ck[k]) list[k] = true; });
      act(online ? "online_pass" : "accept", { checklist: list, photos: V.photos });
    });
    $("#ckBack").addEventListener("click", function () { act(online ? "online_return" : "reject", { reason: $("#ckReason").value, note: $("#ckNote").value }); });
  }

  /* ---------- routing ---------- */
  function match(h) {
    var m;
    if (h === "sell") return { v: "sell" };
    if ((m = h.match(/^sell-([a-z0-9]{1,12})$/))) return { v: "sell", id: m[1] };
    if (h === "owner") return { v: "owner" };
    if (h === "humsafar") return { v: "queue" };
    if ((m = h.match(/^check-([a-z0-9]{1,12})$/))) return { v: "check", id: m[1] };
    return null;
  }
  function enter(r) { V = { sent: false, qk: r.v === "queue" ? V.qk : 0, ck: {}, done: "", err: "", photos: 0 }; }
  function view(r) { return r.v === "sell" ? viewSell(r) : r.v === "owner" ? viewOwner() : r.v === "queue" ? viewQueue() : viewCheck(r); }
  function bind(r) { if (r.v === "sell") bindSell(r); else if (r.v === "owner") bindOwner(); else if (r.v === "queue") bindQueue(); else bindCheck(r); }
  return { match: match, enter: enter, view: view, bind: bind, turn: turnQueue, data: load, person: person };
};
