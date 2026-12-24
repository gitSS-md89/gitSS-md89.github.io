/* Vishwas Vinimay preview: the circle, search, a product's world, the door check, the seller path
   (Phase 1, seller.js), buying (Phase 2, buyer.js) and delivery with the door check (Phase 3, ship.js). Front end only, with sample data. */
{
  const I = window.VV_I18N, SAMPLE = window.VV_PRODUCTS, ART = window.VV_ART, B = window.VV_BUY;
  const LANGS = ["en", "hi", "od"], HTML_LANG = { en: "en", hi: "hi", od: "or" };
  const FACETS = ["story", "making", "price", "threads", "voices", "time"];
  const store = {
    get(k, d) { try { const v = localStorage.getItem("vv." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("vv." + k, JSON.stringify(v)); } catch (e) { /* preview works without storage */ } }
  };
  const S = {
    lang: LANGS.includes(store.get("lang", "en")) ? store.get("lang", "en") : "en",
    q: "", turn: 0, fresh: false,
    fturn: 0, pay: "cod", checks: {}, outcome: null,
    closed: {}, chosen: {}
  };
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const t = (k, v = {}) => (I[S.lang][k] ?? I.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? "");
  const tx = o => o[S.lang] || o.en;
  const rs = n => "₹" + Number(n).toLocaleString("en-IN");
  const mod = (a, n) => ((a % n) + n) % n;
  const HUES = ["#c4622d", "#b0234a", "#d39b1a", "#5f8f3a", "#3f8a5c", "#3a5a9a", "#8a5a2b", "#7a3f9a", "#0b7a79"];
  const hueOf = id => { let h = 0; for (const c of id) h = (h * 31 + c.codePointAt(0)) >>> 0; return HUES[h % HUES.length]; };
  const art = p => ART(p.kind, p.hue);

  /* ---------- the catalogue: sample products, plus every product accepted through Phase 1 ---------- */
  let P1 = null, CAT = SAMPLE, catAt = -1, catSeq = "";
  function fromRegistry(r) {
    const a = r.app, same = v => ({ en: v, hi: v, od: v }), g = Math.round((Number(a.weight) || 0.5) * 1000);
    const maker = a.business || (P1 && P1.person ? P1.person(r.ownerId) : r.ownerId);
    return { id: "r" + r.id, kind: "parcel", hue: hueOf(r.id), price: Number(a.price), year: new Date(r.since || Date.now()).getFullYear(), homes: 0,
      name: same(a.name), maker: same(maker), place: same("PIN " + a.pincode), story: same(a.details), concept: same(a.concept), why: same(a.why),
      voices: [], threads: [], future: [], fresh: true, seller: "o-" + r.ownerId, sellerPin: String(a.pincode), sellerMonthly: 0, grams: g,
      dims: [0, 0, 0], size: g <= 500 ? 1 : g <= 2000 ? 2 : g <= 10000 ? 3 : 4, live: true, sealed: false, keywords: a.what || "" };
  }
  function catalog() {
    const d = P1 ? P1.data() : null, seq = d ? JSON.stringify(d.products.map(r => r.id + r.state)) : "";
    if (seq !== catSeq || catAt !== B.today()) {
      const live = d ? d.products.filter(r => r.state === "live").map(fromRegistry) : [];
      CAT = B.fairOrder(SAMPLE.concat(live), B.today()); catSeq = seq; catAt = B.today();
    }
    return CAT;
  }
  const byId = id => catalog().find(p => p.id === id);
  const textOf = p => [p.name, p.maker, p.place, p.story, p.concept].flatMap(o => LANGS.map(l => o[l] || "")).concat(p.keywords || "");

  /* ---------- the circle and search ---------- */
  // the circle keeps the day's fair order; search only keeps who matches, never ranks
  let mq = null, ml = null, mc = null;
  const matches = () => {
    const c = catalog();
    if (mq !== S.q || mc !== c) { mq = S.q; mc = c; ml = B.search(c, S.q, textOf); }
    return ml;
  };
  const orbAngle = (k, n) => (k - S.turn) * (360 / n) - 90;
  function coreHTML(list) {
    const n = list.length;
    if (!n) return `<div class="zero" aria-hidden="true">0</div><h2>${t("noneTitle")}</h2><p class="count">${t("noneText")}</p>`;
    if (S.fresh) {
      return `<div class="big">${n}</div><p>${esc(n === 1 ? t("matchOne", { q: S.q.trim() }) : t("match", { n, q: S.q.trim() }))}</p><p class="count">${t("turnHint")}</p>`;
    }
    const i = mod(S.turn, n), p = list[i];
    return `<p class="maker">${esc(t("by", { m: tx(p.maker) }))}</p><h2>${esc(tx(p.name))}</h2>
      <p class="price" style="--h:${p.hue}">${rs(p.price)}</p>
      <a class="pill solid" style="--hue:${p.hue}" href="#world-${p.id}">${t("enter")}</a>
      <p class="count">${t("inCircle", { i: i + 1, n })}</p>`;
  }
  function viewHome() {
    const list = matches(), n = list.length;
    const orbs = list.map((p, k) => `<button class="orb" type="button" data-k="${k}" style="--h:${p.hue};--a:${orbAngle(k, n)}deg" aria-label="${esc(tx(p.name))}">${art(p)}</button>`).join("");
    return `<section class="band stage" aria-labelledby="circleTitle">
      <h1 class="sr" id="circleTitle">${t("circle")}</h1>
      <p class="lead" style="text-align:center">${t("tagline")}</p>
      <form class="search" role="search" id="searchForm">
        <label class="sr" for="q">${t("searchLabel")}</label>
        <input id="q" type="search" autocomplete="off" maxlength="120" placeholder="${esc(t("searchPh"))}" value="${esc(S.q)}">
        ${S.q ? `<button class="pill" type="button" id="clearQ">${t("clear")}</button>` : ""}
      </form>
      <div class="ring" id="ring">${orbs}<div class="core" id="core" aria-live="polite">${coreHTML(list)}</div></div>
      ${n > 1 ? `<div class="turns"><button class="turn" type="button" id="prev" aria-label="${esc(t("prev"))}">‹</button><button class="turn" type="button" id="next" aria-label="${esc(t("next"))}">›</button></div>` : ""}
      <p class="norank">${t("noRank")}</p>
    </section>`;
  }
  function turnRing(step, force) {
    const list = matches(), n = list.length;
    if (!n || (n < 2 && !S.fresh && !force)) return;
    if (S.fresh) S.fresh = false; else S.turn += step;
    const on = mod(S.turn, n);
    document.querySelectorAll("#ring .orb").forEach(b => {
      const k = +b.dataset.k;
      b.style.setProperty("--a", orbAngle(k, n) + "deg");
      b.classList.toggle("on", k === on);
    });
    $("#core").innerHTML = coreHTML(list);
  }
  function markOn() {
    const n = matches().length;
    if (!n) return;
    document.querySelectorAll("#ring .orb").forEach(b => b.classList.toggle("on", !S.fresh && +b.dataset.k === mod(S.turn, n)));
  }
  function bindHome() {
    markOn();
    const q = $("#q");
    q.addEventListener("input", () => {
      const pos = q.selectionStart;
      S.q = q.value; S.turn = 0; S.fresh = S.q.trim() !== "";
      render(); const nq = $("#q"); nq.focus(); nq.setSelectionRange(pos, pos);
    });
    $("#searchForm").addEventListener("submit", e => e.preventDefault());
    const c = $("#clearQ"); if (c) c.addEventListener("click", () => { S.q = ""; S.turn = 0; S.fresh = false; render(); $("#q").focus(); });
    const pv = $("#prev"), nx = $("#next");
    if (pv) pv.addEventListener("click", () => turnRing(-1));
    if (nx) nx.addEventListener("click", () => turnRing(1));
    const ring = $("#ring");
    let x0 = null, moved = false, wheelAt = 0;
    ring.addEventListener("pointerdown", e => { x0 = e.clientX; moved = false; });
    ring.addEventListener("pointerup", e => {
      if (x0 == null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { moved = true; turnRing(dx < 0 ? 1 : -1); }
    });
    ring.addEventListener("wheel", e => {
      if (Math.abs(e.deltaY) < 8 || Date.now() - wheelAt < 350) return;
      wheelAt = Date.now(); e.preventDefault(); turnRing(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });
    ring.addEventListener("click", e => {
      const b = e.target.closest(".orb");
      if (!b || moved) { moved = false; return; }
      const n = matches().length, k = +b.dataset.k, cur = mod(S.turn, n);
      if (!S.fresh && k === cur) { location.hash = "world-" + matches()[k].id; return; }
      let d = mod(k - cur, n); if (d > n / 2) d -= n;
      S.fresh = false; S.turn += d; turnRing(0, true);
    });
  }

  /* ---------- a product's world ---------- */
  const fAngle = k => (k - S.fturn) * 60 - 90;
  const facetNow = () => FACETS[mod(S.fturn, 6)];
  const stars = r => "★".repeat(r) + "☆".repeat(5 - r);
  const loopDots = (n, on) => Array.from({ length: n }, (_, i) => `<i style="--d:${i * (360 / n)}deg" class="${i === on ? "on" : ""}"></i>`).join("");
  function facetBody(p) {
    const f = facetNow();
    if (f === "story") return `<h2>${t("f_story")}</h2><p>${esc(tx(p.story))}</p>
      <div><p class="label">${t("concept")}</p><p>${esc(tx(p.concept))}</p></div>
      <div><p class="label">${t("why")}</p><p>${esc(tx(p.why))}</p></div>
      <p class="note">${esc(t("from", { p: tx(p.place) }))}</p>`;
    if (f === "making") return `<h2>${t("f_making")}</h2>
      <div class="soon"><div class="disc" aria-hidden="true">▶</div><b>${t("videoSoon")}</b><p class="note">${t("videoSoonText")}</p></div>
      <p class="label">${t("photos")}</p>
      <div class="shots">${[0, 1, 2].map(v => `<figure role="img" aria-label="${esc(t("photoAlt", { i: v + 1 }))}">${ART(p.kind, p.hue, v)}</figure>`).join("")}</div>
      ${p.fresh ? `<p class="note">${t("freshMedia")}</p>` : ""}`;
    if (f === "price") return `<h2>${t("priceTitle")}</h2>${P2.worldBuy(p)}
      <p class="note">${t("openBoxNote")} <a href="#door-${p.id}">${t("seeDoor")}</a></p>`;
    if (f === "threads") {
      if (!p.threads.length) return `<h2>${t("threadsTitle")}</h2><div class="soon"><div class="disc" aria-hidden="true">0</div><p>${t("threadsNone")}</p></div>`;
      return `<h2>${t("threadsTitle")}</h2>` + p.threads.map((th, i) => {
        const key = p.id + i, state = S.closed[key] ? "resolved" : th.state;
        return `<article class="thread">
          <p class="state ${state}">${t(state)} · ${th.days}d</p>
          ${th.msgs.map(([who, m]) => `<div class="msg ${who}"><span class="who">${t(who)}</span><p>${esc(tx(m))}</p></div>`).join("")}
          ${S.closed[key] ? `<p class="ok">${t("closedBy")}</p>` : ""}
          ${th.proof ? `<p class="note">${t("proof")}</p>` : ""}
          ${th.stuck && !S.closed[key] ? `<div class="nudge"><p class="label">${t("nudgeTitle")}</p><p>“${esc(tx(th.nudge))}”</p><p class="note">${esc(t("stuckNote", { d: th.days }))}</p></div>` : ""}
          ${state === "open" ? `<button class="pill" type="button" data-close="${key}">${t("closeBuyer")}</button>` : ""}
        </article>`;
      }).join("");
    }
    if (f === "voices") {
      if (!p.voices.length) return `<h2>${t("voicesTitle")}</h2><div class="soon"><div class="disc" aria-hidden="true">0</div><p>${t("voicesNone")}</p></div>`;
      const avg = (p.voices.reduce((a, v) => a + v.r, 0) / p.voices.length).toFixed(1);
      return `<h2>${t("voicesTitle")}</h2><p><span class="stars">${stars(Math.round(avg))}</span> ${esc(t("avg", { a: avg, n: p.voices.length }))}</p>
        ${p.voices.map(v => `<div class="voice"><span class="stars" aria-label="${v.r}/5">${stars(v.r)}</span><p>${esc(tx(v.t))}</p><span class="ok">✓ ${t("verified")}</span></div>`).join("")}
        <p class="note">${t("voiceLocked")}</p>`;
    }
    const open = p.threads.filter((th, i) => th.state === "open" && !S.closed[p.id + i]).length, ch = S.chosen[p.id];
    return `<h2>${t("f_time")}</h2>
      <div><p class="label">${t("history")}</p><p>${esc(t("bornLine", { y: p.year, p: tx(p.place) }))}</p></div>
      <div><p class="label">${t("present")}</p><p>${esc(t("presentLine", { h: p.homes, t: open }))}</p></div>
      <div><p class="label">${t("future")}</p><p>${t("futureLead")}</p></div>
      <div>${p.future.map((d, i) => `<div class="dir"><b>${esc(tx(d.t))}</b><span class="label">${t("src_" + d.src)}</span>
        ${ch === i ? `<span class="ok">✓</span>` : `<button class="pill" type="button" data-choose="${i}">${t("choose")}</button>`}</div>`).join("")}</div>
      ${ch != null ? `<p class="ok">${t("chosen")}</p><div class="soon"><div class="disc" aria-hidden="true">▶</div><b>${t("futureVideo")}</b></div>` : ""}`;
  }
  function viewWorld(p) {
    const facets = FACETS.map((f, k) => `<button class="facet${k === mod(S.fturn, 6) ? " on" : ""}" type="button" data-f="${k}" style="--a:${fAngle(k)}deg">${t("f_" + f)}</button>`).join("");
    return `<section class="world" style="--hue:${p.hue}"><div class="band">
      <a class="pill" href="#home">← ${t("back")}</a>
      <header class="whead"><p class="maker">${esc(t("by", { m: tx(p.maker) }))}</p><h1>${esc(tx(p.name))}</h1><p class="note">${esc(tx(p.place))} · ${rs(p.price)}</p>
        ${facetNow() === "price" ? "" : `<button class="pill solid" type="button" id="toBuy">${t("priceAndBuy")}</button>`}</header>
      <nav class="fring" id="fring" aria-label="${esc(t("facets"))}"><div class="hero">${art(p)}</div>${facets}</nav>
      <div class="turns" style="justify-content:center"><button class="turn" type="button" id="fprev" aria-label="${esc(t("prev"))}">‹</button><button class="turn" type="button" id="fnext" aria-label="${esc(t("next"))}">›</button></div>
      <div class="fbody" id="fbody" aria-live="polite">${facetBody(p)}</div>
    </div></section>`;
  }
  function turnFacet(p, step) {
    S.fturn += step;
    document.querySelectorAll("#fring .facet").forEach(b => {
      const k = +b.dataset.f; b.style.setProperty("--a", fAngle(k) + "deg"); b.classList.toggle("on", k === mod(S.fturn, 6));
    });
    $("#fbody").innerHTML = facetBody(p); bindFacet(p);
    const tb = $("#toBuy"); if (tb) tb.hidden = facetNow() === "price";
  }
  function bindFacet(p) {
    if (facetNow() === "price") P2.bindWorldBuy(p, () => { $("#fbody").innerHTML = facetBody(p); bindFacet(p); });
    document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => { S.closed[b.dataset.close] = true; $("#fbody").innerHTML = facetBody(p); bindFacet(p); }));
    document.querySelectorAll("[data-choose]").forEach(b => b.addEventListener("click", () => { S.chosen[p.id] = +b.dataset.choose; $("#fbody").innerHTML = facetBody(p); bindFacet(p); }));
  }
  function bindWorld(p) {
    const tb = $("#toBuy");
    if (tb) tb.addEventListener("click", () => { let d = mod(FACETS.indexOf("price") - mod(S.fturn, 6), 6); if (d > 3) d -= 6; turnFacet(p, d); const a = $("#addCart"); if (a) a.focus(); });
    $("#fprev").addEventListener("click", () => turnFacet(p, -1));
    $("#fnext").addEventListener("click", () => turnFacet(p, 1));
    $("#fring").addEventListener("click", e => {
      const b = e.target.closest(".facet"); if (!b) return;
      let d = mod(+b.dataset.f - mod(S.fturn, 6), 6); if (d > 3) d -= 6; turnFacet(p, d);
    });
    let x0 = null;
    const fr = $("#fring");
    fr.addEventListener("pointerdown", e => { x0 = e.clientX; });
    fr.addEventListener("pointerup", e => { if (x0 != null && Math.abs(e.clientX - x0) > 40) turnFacet(p, e.clientX < x0 ? 1 : -1); x0 = null; });
    bindFacet(p);
  }

  /* ---------- at the door ---------- */
  const checkKeys = p => p.sealed ? ["checkName", "checkSeal", "checkExpiry"] : ["checkOpen", "checkMatch", "checkWhole"];
  function viewDoor(p) {
    if (S.outcome) {
      const ok = S.outcome === "accept";
      return `<section class="band" style="--hue:${p.hue}"><div class="col result${ok ? "" : " no"}">
        <div class="disc" aria-hidden="true">${ok ? "✓" : "↺"}</div><h1>${t(ok ? "acceptedTitle" : "rejectedTitle")}</h1>
        <p class="lead">${t(ok ? "acceptedText" : "rejectedText")}</p><a class="pill solid" href="#home" id="doneBack">${t("again")}</a></div></section>`;
    }
    const keys = checkKeys(p), all = keys.every(k => S.checks[k]);
    return `<section class="band" style="--hue:${p.hue}"><div class="col">
      <a class="pill" href="#world-${p.id}" style="justify-self:start">← ${esc(tx(p.name))}</a>
      <h1>${esc(t("doorTitle", { name: tx(p.name) }))}</h1>
      ${doorLines(p)}
      <h2>${t("step1")}</h2>
      <div role="radiogroup" aria-label="${esc(t("step1"))}">
        ${["upi", "cod"].map(k => `<label class="choice"><input type="radio" name="pay" value="${k}"${S.pay === k ? " checked" : ""}> ${t(k)}</label>`).join("")}
      </div><p class="note">${t("payNote")}</p>
      <h2>${t("step2")}</h2><p><b>${t("arrive")}</b></p>
      ${p.sealed ? `<p class="note">${t("sealNote")}</p>` : `<p class="note">${t("openBoxNote")}</p>`}
      <div>${keys.map(k => `<label class="choice"><input type="checkbox" data-check="${k}"${S.checks[k] ? " checked" : ""}> ${t(k)}</label>`).join("")}</div>
      <div class="row"><button class="pill solid" type="button" id="accept"${all ? "" : " disabled"}>${t("accept")}</button>
        <button class="pill" type="button" id="reject">${t("reject")}</button></div>
      ${all ? "" : `<p class="note" id="acceptNeed">${t("acceptNeed")}</p>`}
    </div></section>`;
  }
  function doorLines(p) {
    const q = B.quote([{ id: p.id, qty: 1 }], P2.pin(), byId);
    return q.error ? `<p class="note">${esc(t("pinFirst"))}</p>` : P2.lines(q, { id: "door" });
  }
  function bindDoor(p) {
    P2.bindLines(() => render());
    document.querySelectorAll("input[name=pay]").forEach(r => r.addEventListener("change", () => { S.pay = r.value; }));
    document.querySelectorAll("[data-check]").forEach(c => c.addEventListener("change", () => {
      S.checks[c.dataset.check] = c.checked; const k = c.dataset.check; render(); const n = $(`[data-check="${k}"]`); if (n) n.focus();
    }));
    const a = $("#accept"), r = $("#reject");
    if (a) a.addEventListener("click", () => { if (checkKeys(p).every(k => S.checks[k])) { S.outcome = "accept"; render(); } });
    if (r) r.addEventListener("click", () => { S.outcome = "reject"; render(); });
  }

  /* ---------- becoming an owner: the Phase 1 screens live in seller.js ---------- */
  P1 = window.VV_P1({ t, esc, rs, $, store, lang: () => S.lang, render: () => render() });
  /* ---------- delivery and the door check: the Phase 3 screens live in ship.js ---------- */
  const P3 = window.VV_P3({ t, esc, rs, $, store, tx, find: byId, lang: () => S.lang, render: () => render() });
  /* ---------- the top bar: one row on every screen (top.js) ---------- */
  const TOP = window.VV_TOP ? window.VV_TOP($(".top")) : null;

  /* ---------- buying: the Phase 2 screens live in buyer.js ---------- */
  const P2 = window.VV_P2({ t, esc, rs, $, store, tx, art, find: byId, ship: P3, render: () => render(), badge: () => badge() });
  function badge() {
    const n = P2.count(), c = $("#cartLink");
    if (!c) return;
    $(".lbl", c).textContent = n ? t("cartN", { n }) : t("cart");
    c.setAttribute("aria-label", n ? t("cartN", { n }) : t("cart"));
    c.dataset.n = n ? String(n > 99 ? "99+" : n) : "";
    if (TOP) TOP.fit();
  }

  /* ---------- frame, language and routing ---------- */
  function chrome() {
    const i = LANGS.indexOf(S.lang);
    document.documentElement.lang = HTML_LANG[S.lang];
    document.title = t("brand");
    $("#brandName").textContent = t("brand");
    const sl = $("#sellLink");
    sl.textContent = t("sell"); sl.setAttribute("aria-label", t("sell")); sl.dataset.short = t("sellShort");
    badge();
    const ol = $("#ordersLink"); if (ol) ol.textContent = t("ordersTitle");
    const pl = $("#packLink"); if (pl) pl.textContent = t("packTitle");
    const rl = $("#runLink"); if (rl) rl.textContent = t("runTitle");
    $("#sampleNote").textContent = t("sample");
    $("#footNote").textContent = t("footer");
    const L = $("#lang");
    L.innerHTML = `<span aria-hidden="true">${["En", "हि", "ଓ"][i]}</span>${loopDots(3, i)}`;
    L.setAttribute("aria-label", "Language / भाषा / ଭାଷା: " + t("langName"));
    if (TOP) TOP.fit(); // new words, new widths: keep the bar on one row
  }
  function route() {
    const h = location.hash.slice(1);
    let m;
    if ((m = h.match(/^world-([a-z0-9]{1,40})$/)) && byId(m[1])) return { v: "world", p: byId(m[1]) };
    if ((m = h.match(/^door-([a-z0-9]{1,40})$/)) && byId(m[1])) return { v: "door", p: byId(m[1]) };
    const p3 = P3.match(h);
    if (p3) return { v: "p3", r: p3 };
    const p2 = P2.match(h);
    if (p2) return { v: "p2", r: p2 };
    const p1 = P1.match(h);
    if (p1) return { v: "p1", r: p1 };
    return { v: "home" };
  }
  function render() {
    chrome();
    const r = route(), view = $("#view");
    if (r.v === "world") { view.innerHTML = viewWorld(r.p); bindWorld(r.p); }
    else if (r.v === "door") { view.innerHTML = viewDoor(r.p); bindDoor(r.p); }
    else if (r.v === "p1") { view.innerHTML = P1.view(r.r); P1.bind(r.r); }
    else if (r.v === "p2") { view.innerHTML = P2.view(r.r); P2.bind(r.r); }
    else if (r.v === "p3") { view.innerHTML = P3.view(r.r); P3.bind(r.r); }
    else { view.innerHTML = viewHome(); bindHome(); }
  }
  let last = null, lastP1 = "", lastP2 = "", lastP3 = "", lastW = "";
  window.addEventListener("hashchange", () => {
    const r = route();
    if (r.v === "door" && (last !== "door")) { S.checks = {}; S.outcome = null; }
    if (r.v === "world" && lastW !== r.p.id) { S.fturn = 0; P2.enterWorld(); }
    lastW = r.v === "world" ? r.p.id : "";
    if (r.v === "p2") { const key = r.r.v + (r.r.id || ""); if (key !== lastP2) P2.enter(r.r); lastP2 = key; } else lastP2 = "";
    if (r.v === "p1") { const key = r.r.v + (r.r.id || ""); if (key !== lastP1) P1.enter(r.r); lastP1 = key; } else lastP1 = "";
    if (r.v === "p3") { const key = r.r.v + (r.r.id || ""); if (key !== lastP3) P3.enter(r.r); lastP3 = key; } else lastP3 = "";
    last = r.v; render(); window.scrollTo(0, 0); $("#view").focus({ preventScroll: true });
  });
  $("#lang").addEventListener("click", () => { S.lang = LANGS[mod(LANGS.indexOf(S.lang) + 1, 3)]; store.set("lang", S.lang); render(); $("#lang").focus(); });
  $("#lang").addEventListener("keydown", e => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault(); S.lang = LANGS[mod(LANGS.indexOf(S.lang) + (e.key === "ArrowRight" ? 1 : -1), 3)]; store.set("lang", S.lang); render(); $("#lang").focus();
  });
  document.addEventListener("keydown", e => {
    const el = e.target;
    if (!el || !el.closest || el.closest("input, textarea, select, button, a, .lang, .testpay")) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const r = route(), step = e.key === "ArrowRight" ? 1 : -1;
    if (r.v === "home") turnRing(step); else if (r.v === "world") turnFacet(r.p, step); else if (r.v === "p1" && r.r.v === "queue") P1.turn(step);
  });
  last = route().v;
  { const r0 = route(); if (r0.v === "p2") { P2.enter(r0.r); lastP2 = r0.r.v + (r0.r.id || ""); } if (r0.v === "p3") { P3.enter(r0.r); lastP3 = r0.r.v + (r0.r.id || ""); } if (r0.v === "world") { P2.enterWorld(); lastW = r0.p.id; } }
  // another tab changed the cart or orders: show it here too
  window.addEventListener("storage", e => { if (e.key && /^vv\.(cart|orders|pin|ships)$/.test(e.key)) render(); });
  render();
}
