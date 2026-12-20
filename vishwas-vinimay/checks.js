/* Vishwas Vinimay, Phase 1 checks for the web app.
   The same rules as the Go server (server/internal/checks, registry, aihelp), read from
   window.VV_RULES (made from spec/checks.json). Both are tested against spec/cases.json.
   Model only: no DOM here. */
(function (w) {
  "use strict";
  var R = w.VV_RULES;
  var words = {};
  function wordRe(x) {
    return words[x] || (words[x] = new RegExp("(^|[^\\p{L}])" + x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^\\p{L}])", "iu"));
  }
  var TEXT = ["what", "business", "name", "details", "concept", "why", "pincode", "category"];
  function len(s) { return Array.from(String(s || "").trim()).length; }
  function byFieldCode(a, b) { var x = a.field + a.code, y = b.field + b.code; return x < y ? -1 : x > y ? 1 : 0; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // One registry page: every problem at once, so the owner fixes it in one go.
  function validate(a) {
    var g = R.registry, errs = [];
    function add(f, c) { errs.push({ field: f, code: c }); }
    var price = Number(a.price || 0), weight = Number(a.weight || 0);
    g.required.forEach(function (f) {
      if (f === "price") { if (!price) add("price", "required"); }
      else if (!String(a[f] || "").trim()) add(f, "required");
    });
    TEXT.forEach(function (f) {
      var n = len(a[f]);
      if (g.maxLen[f] && n > g.maxLen[f]) add(f, "long");
      if (g.minLen[f] && n > 0 && n < g.minLen[f]) add(f, "short");
    });
    if (price) {
      if (!(price >= g.price.min && price <= g.price.max)) add("price", "range");
      else if (price !== Math.trunc(price)) add("price", "whole");
    }
    if (a.pincode && !new RegExp(g.pincode).test(a.pincode)) add("pincode", "format");
    if (weight && !(weight >= g.weightKg.min && weight <= g.weightKg.max)) add("weight", "range");
    media("videos", a.videos || [], g.videos, add);
    media("photos", a.photos || [], g.photos, add);
    ["what", "name", "details", "concept", "why"].forEach(function (f) {
      var v = String(a[f] || "");
      if (g.notAllowed.some(function (x) { return wordRe(x).test(v); })) add(f, "not_allowed");
    });
    return errs.sort(byFieldCode);
  }
  function media(field, list, m, add) {
    if (list.length < m.min || list.length > m.max) add(field, "count");
    for (var i = 0; i < list.length; i++) {
      if (m.types.indexOf(list[i].type) < 0) { add(field, "type"); return; }
      if (!(list[i].bytes > 0) || list[i].bytes > m.maxMB * 1048576) { add(field, "size"); return; }
    }
  }

  // Sheshnag at the AI input: markup, invisible and direction-flipping characters,
  // and text that tries to instruct an AI are removed. Joiners stay (Hindi and Odia need them).
  var tagRe = /<script[\s\S]*?<\/script>|<[^>]{1,200}>/gi;
  var instrRe = /\b(ignore|disregard|forget)\b[^.\n]{0,40}\b(instruction|instructions|rules|prompt)s?\b[^.\n]*[.\n]?|\b(system|assistant)\s*:|\byou are (now )?(an?|the) (ai|assistant|model)\b[^.\n]*[.\n]?|\b(approve|mark)\b[^.\n]{0,30}\b(approved|accepted|verified|live)\b[^.\n]*[.\n]?/gi;
  function sanitize(s) {
    s = String(s || "");
    var hadTag = new RegExp(tagRe.source, "i").test(s);
    s = s.replace(tagRe, "");
    s = Array.from(s).filter(function (c) {
      if (c === "\n" || c === "\u200d" || c === "\u200c") return true;
      return !/[\p{Cf}\p{Cc}]/u.test(c);
    }).join("");
    var cleaned = s.replace(instrRe, "");
    var injected = cleaned !== s;
    s = cleaned.trim().replace(/[ \t]{2,}/g, " ");
    s = s.split("\n").map(function (l) { return l.trim(); }).filter(Boolean).join("\n");
    return [s, injected || hadTag];
  }

  // Pre-check: what to improve before a Humsafar looks. It never scores or ranks.
  function precheck(a) {
    var h = validate(a).slice();
    ["what", "name", "details", "concept", "why"].forEach(function (f) { if (sanitize(a[f])[1]) h.push({ field: f, code: "hidden_instruction" }); });
    var p = Number(a.price || 0);
    if (p > 0 && p === Math.trunc(p) && (p % 100 === 99 || (p % 10 === 9 && p > 50))) h.push({ field: "price", code: "price_round" });
    if (!Number(a.weight || 0)) h.push({ field: "weight", code: "add_weight" });
    var c = String(a.concept || "").trim(), y = String(a.why || "").trim();
    if (c && c.toLowerCase() === y.toLowerCase()) h.push({ field: "why", code: "why_same_as_concept" });
    if ((a.videos || []).length === 1) h.push({ field: "videos", code: "one_video" });
    var n = String(a.name || "");
    if (len(n) > 6 && n === n.toUpperCase() && n.toLowerCase() !== n) h.push({ field: "name", code: "shouting" });
    return h.sort(byFieldCode);
  }

  // Free sample AI helper: templates, no outside call, no cost. The owner approves every word.
  var cache = new Map(), CACHE_MAX = 32;
  function listing(a) {
    var k = JSON.stringify([a.what, a.name, a.concept, a.why, a.details]);
    if (cache.has(k)) { var v = cache.get(k); cache.delete(k); cache.set(k, v); return clone(v); }
    var name = sanitize(a.name)[0], concept = sanitize(a.concept)[0], why = sanitize(a.why)[0];
    var l = {
      en: (name + ", made by hand with care. " + concept + " " + why + " Every piece is checked before it leaves my home.").trim(),
      hi: (name + ", हाथ से प्यार और ध्यान के साथ बना। " + concept + " " + why + " हर टुकड़ा घर से निकलने से पहले जाँचा जाता है।").trim(),
      od: (name + ", ହାତରେ ଯତ୍ନର ସହ ତିଆରି। " + concept + " " + why + " ପ୍ରତ୍ୟେକ ଖଣ୍ଡ ଘରୁ ବାହାରିବା ପୂର୍ବରୁ ଯାଞ୍ଚ ହୁଏ।").trim(),
      draft: true
    };
    cache.set(k, l);
    while (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value);
    return clone(l);
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function initials(name) {
    var out = sanitize(name)[0].split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean).slice(0, 2).map(function (x) { return Array.from(x)[0].toUpperCase(); });
    return out.length ? out.join("") : "VV";
  }
  function hue(name) { var h = 0; for (var c of String(name || "")) h = (h * 31 + c.codePointAt(0)) % 360; return h; }
  function logos(business) {
    var i = esc(initials(business)), h = hue(business), beads = "";
    for (var k = 0; k < 12; k++) {
      var a = k * Math.PI / 6 - Math.PI / 2;
      beads += '<circle cx="' + (50 + 40 * Math.cos(a)).toFixed(1) + '" cy="' + (50 + 40 * Math.sin(a)).toFixed(1) + '" r="' + (k ? "3.2" : "5.0") + '" fill="hsl(' + ((h + k * 30) % 360) + ' 60% 45%)"/>';
    }
    var S = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">';
    return [
      { style: "disc", svg: S + '<circle cx="50" cy="50" r="44" fill="hsl(' + h + ' 55% 42%)"/><circle cx="50" cy="50" r="36" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/><text x="50" y="62" text-anchor="middle" font-size="32" font-family="sans-serif" fill="#fff">' + i + "</text></svg>" },
      { style: "mala", svg: S + beads + '<text x="50" y="61" text-anchor="middle" font-size="28" font-family="sans-serif" fill="hsl(' + h + ' 55% 32%)">' + i + "</text></svg>" },
      { style: "leaf", svg: S + '<path d="M50 6C78 26 86 58 50 94C14 58 22 26 50 6Z" fill="hsl(' + ((h + 120) % 360) + ' 50% 40%)"/><text x="50" y="64" text-anchor="middle" font-size="26" font-family="sans-serif" fill="#fff">' + i + "</text></svg>" }
    ];
  }

  // Product journey.
  function newProduct(id, ownerId, app) {
    return { id: id, ownerId: ownerId, state: "draft", attempt: 0, app: clone(app || {}), onlineBy: "", since: 0, history: [] };
  }
  function edit(p, actor, app) {
    if (actor.role !== "owner" || actor.id !== p.ownerId) return { error: "not_owner" };
    if (["draft", "returned", "rejected"].indexOf(p.state) < 0) return { error: "not_now" };
    p.app = clone(app);
    return {};
  }
  function fullChecklist(kind, got) {
    var want = R.checklists[kind], keys = Object.keys(got || {});
    return keys.length === want.length && want.every(function (k) { return got[k] === true; });
  }
  // One step. On any error the product is left exactly as it was.
  function apply(p, inp, now) {
    var act = R.actions[inp.action], who = inp.actor || {};
    if (!act) return { error: "unknown_action" };
    if (who.role !== act.by) return { error: "wrong_role" };
    if (who.role === "owner" && who.id !== p.ownerId) return { error: "not_owner" };
    if (who.role === "humsafar" && who.id === p.ownerId) return { error: "own_product" };
    if (act.from.indexOf(p.state) < 0) return { error: "not_now" };
    var page = inp.app || p.app, note = String(inp.note || "").trim(), packing = String(inp.packing || "").trim();
    if (act.needs === "online" || act.needs === "physical") {
      if (!fullChecklist(act.needs, inp.checklist)) return { error: "checklist" };
      if (act.needs === "physical") {
        if (p.onlineBy === who.id) return { error: "four_eyes" };
        if (R.rules.photoNeededToAccept && !(inp.photos >= 1)) return { error: "photo" };
      }
    } else if (act.needs === "reason") {
      var n = len(note), rt = R.rules.reasonText;
      if (R.reasons.indexOf(inp.reason) < 0 || n < rt.min || n > rt.max) return { error: "reason" };
      if (inp.action === "reject" && p.onlineBy === who.id) return { error: "four_eyes" };
    } else if (act.needs === "packing") {
      if (len(packing) < 3 || len(packing) > 120) return { error: "packing" };
    }
    if (inp.action === "submit") {
      var errs = validate(page);
      if (errs.length) return { error: "invalid", fields: errs };
    }
    var at = new Date(now == null ? Date.now() : now).toISOString();
    var ev = { seq: p.history.length + 1, action: inp.action, from: p.state, to: act.to, actor: { id: who.id, role: who.role },
      reason: inp.reason || "", note: note, packing: packing, photos: inp.photos || 0, at: at };
    if (act.needs === "online" || act.needs === "physical") ev.checklist = clone(inp.checklist);
    if (act.newAttempt) { p.attempt++; p.onlineBy = ""; p.app = clone(page); }
    if (inp.action === "online_pass" || inp.action === "online_return") p.onlineBy = who.id;
    ev.attempt = p.attempt;
    p.state = act.to;
    p.since = Date.parse(at);
    p.history.push(ev);
    return { event: ev };
  }
  // Why it came back, shown while it is returned or rejected.
  function lastReasons(p) {
    if (p.state !== "returned" && p.state !== "rejected") return [];
    return p.history.filter(function (e) { return e.attempt === p.attempt && e.reason; });
  }
  // A fair line, oldest waiting first. Never ranked; nobody sees their own products,
  // or the test in hand of a product they checked online.
  function queue(all, humsafarId) {
    return all.filter(function (p) {
      if (p.ownerId === humsafarId) return false;
      if (p.state === "online_check") return true;
      return p.state === "physical_test" && p.onlineBy !== humsafarId;
    }).sort(function (a, b) { return a.since - b.since || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); });
  }

  w.VV_CHECKS = { validate: validate, precheck: precheck, sanitize: sanitize, listing: listing, logos: logos, newProduct: newProduct,
    edit: edit, apply: apply, lastReasons: lastReasons, queue: queue, cacheSize: function () { return cache.size; } };
})(window);
