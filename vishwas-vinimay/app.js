/* Vishwas Vinimay preview: the circle, search, a product's world, the door check and the seller path.
   Front end only, with sample data, so the build plan can take it over later. */
{
  const I = window.VV_I18N, P = window.VV_PRODUCTS, ART = window.VV_ART;
  const LANGS = ["en", "hi", "od"], HTML_LANG = { en: "en", hi: "hi", od: "or" };
  const FACETS = ["story", "making", "price", "threads", "voices", "time"];
  const DIST = [{ k: "d_near", f: 0 }, { k: "d_state", f: 40 }, { k: "d_far", f: 90 }];
  const store = {
    get(k, d) { try { const v = localStorage.getItem("vv." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("vv." + k, JSON.stringify(v)); } catch (e) { /* preview works without storage */ } }
  };
  const S = {
    lang: LANGS.includes(store.get("lang", "en")) ? store.get("lang", "en") : "en",
    q: "", turn: 0, fresh: false,
    fturn: 0, dist: 1, pay: "cod", checks: {}, outcome: null,
    closed: {}, chosen: {}, sent: false, sellErr: "", logo: false, videos: []
  };
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const t = (k, v = {}) => (I[S.lang][k] ?? I.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? "");
  const tx = o => o[S.lang] || o.en;
  const rs = n => "₹" + Number(n).toLocaleString("en-IN");
  const mod = (a, n) => ((a % n) + n) % n;
  const byId = id => P.find(p => p.id === id);

  /* ---------- the circle and search ---------- */
  const matches = () => {
    const q = S.q.trim().toLowerCase();
    if (!q) return P;
    return P.filter(p => [p.name, p.maker, p.place, p.story, p.concept].some(o => LANGS.some(l => o[l].toLowerCase().includes(q))));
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
    const orbs = list.map((p, k) => `<button class="orb" type="button" data-k="${k}" style="--h:${p.hue};--a:${orbAngle(k, n)}deg" aria-label="${esc(tx(p.name))}">${ART(p.kind, p.hue)}</button>`).join("");
    return `<section class="band stage" aria-labelledby="circleTitle">
      <h1 class="sr" id="circleTitle">${t("circle")}</h1>
      <p class="lead" style="text-align:center">${t("tagline")}</p>
      <form class="search" role="search" id="searchForm">
        <label class="sr" for="q">${t("searchLabel")}</label>
        <input id="q" type="search" autocomplete="off" placeholder="${esc(t("searchPh"))}" value="${esc(S.q)}">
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
  function fees(p) {
    const b = 30, d = DIST[S.dist].f, wf = Math.round(p.weight * 12), s = [0, 10, 25, 45][p.size];
    return { b, d, wf, s, w: p.weight, total: b + d + wf + s };
  }
  function priceLines(p) {
    const f = fees(p), platform = 5;
    return `<div class="lines">
      <div class="line"><b>${t("priceLine")}</b><span class="amt">${rs(p.price)}</span><span class="note">${t("priceNote")}</span></div>
      <div class="line"><b>${t("deliveryLine")}</b><span class="amt">${rs(f.total)}</span><span class="note">${t("deliveryNote")} ${esc(t("calc", f))}</span></div>
      <div class="line"><b>${t("platformLine")}</b><span class="amt">${rs(platform)}</span><span class="note">${t("platformNote")}</span></div>
      <div class="line total"><b>${t("total")}</b><span class="amt">${rs(p.price + f.total + platform)}</span></div></div>`;
  }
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
      <div class="shots">${[0, 1, 2].map(v => `<figure role="img" aria-label="${esc(t("photoAlt", { i: v + 1 }))}">${ART(p.kind, p.hue, v)}</figure>`).join("")}</div>`;
    if (f === "price") return `<h2>${t("priceTitle")}</h2>
      <div class="loop"><button class="loopbtn" type="button" id="dist" aria-label="${esc(t("distance") + " " + t(DIST[S.dist].k))}">${loopDots(3, S.dist)}</button>
        <div><p class="label">${t("distance")}</p><p><b>${t(DIST[S.dist].k)}</b></p></div></div>
      ${priceLines(p)}
      <a class="pill solid" href="#door-${p.id}">${t("bring")}</a><p class="note">${t("openBoxNote")}</p>`;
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
      <header class="whead"><p class="maker">${esc(t("by", { m: tx(p.maker) }))}</p><h1>${esc(tx(p.name))}</h1><p class="note">${esc(tx(p.place))} · ${rs(p.price)}</p></header>
      <nav class="fring" id="fring" aria-label="${esc(t("facets"))}"><div class="hero">${ART(p.kind, p.hue)}</div>${facets}</nav>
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
  }
  function bindFacet(p) {
    const d = $("#dist"); if (d) d.addEventListener("click", () => { S.dist = mod(S.dist + 1, 3); $("#fbody").innerHTML = facetBody(p); bindFacet(p); $("#dist").focus(); });
    document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => { S.closed[b.dataset.close] = true; $("#fbody").innerHTML = facetBody(p); bindFacet(p); }));
    document.querySelectorAll("[data-choose]").forEach(b => b.addEventListener("click", () => { S.chosen[p.id] = +b.dataset.choose; $("#fbody").innerHTML = facetBody(p); bindFacet(p); }));
  }
  function bindWorld(p) {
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
      ${priceLines(p)}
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
  function bindDoor(p) {
    document.querySelectorAll("input[name=pay]").forEach(r => r.addEventListener("change", () => { S.pay = r.value; }));
    document.querySelectorAll("[data-check]").forEach(c => c.addEventListener("change", () => {
      S.checks[c.dataset.check] = c.checked; const k = c.dataset.check; render(); const n = $(`[data-check="${k}"]`); if (n) n.focus();
    }));
    const a = $("#accept"), r = $("#reject");
    if (a) a.addEventListener("click", () => { if (checkKeys(p).every(k => S.checks[k])) { S.outcome = "accept"; render(); } });
    if (r) r.addEventListener("click", () => { S.outcome = "reject"; render(); });
  }

  /* ---------- becoming an owner ---------- */
  const SF = ["what", "name", "price", "details", "concept", "why"];
  const FL = { what: "fWhat", name: "fName", price: "fPrice", details: "fDetails", concept: "fConcept", why: "fWhy" };
  const form = () => store.get("sell", {});
  function logoSVG(name) {
    const words = String(name || "V V").trim().split(/\s+/);
    const init = (words[0][0] + (words[1] ? words[1][0] : "")).toUpperCase();
    let h = 0; for (const ch of name || "vv") h = (h * 31 + ch.charCodeAt(0)) % 360;
    return `<svg class="logo" viewBox="0 0 100 100" role="img" aria-label="${esc(init)}"><circle cx="50" cy="50" r="44" fill="hsl(${h} 55% 45%)"/>
      <circle cx="50" cy="50" r="36" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/><text x="50" y="62" text-anchor="middle" font-size="34" font-family="Baloo 2, sans-serif" fill="#fff"></text></svg>`;
  }
  function viewSell() {
    const steps = ["j1", "j2", "j3", "j4"].map((k, i) => `<div class="stepx${S.sent && i === 0 ? " now" : ""}"><span class="n">${i + 1}</span><div>
      <h3>${t(k)}</h3><p class="note">${t(k + "t")}</p>${S.sent && i === 0 ? `<p class="now-l">${t("now")}</p>` : ""}</div></div>`).join("");
    return `<section class="band"><div class="col">
      <h1>${t("sellTitle")}</h1><p class="lead">${t("sellLead")}</p><p><i>${t("sellPitch")}</i></p>
      ${S.sent ? `<p class="ok" role="status">✓ ${t("received")}</p><button class="pill" type="button" id="another" style="justify-self:start">${t("another")}</button>` : `<form id="sellForm" class="col" novalidate>
        ${SF.map(k => `<div class="field"><label for="f_${k}">${t(FL[k])}</label>${["details", "concept", "why"].includes(k)
          ? `<textarea id="f_${k}" data-k="${k}"></textarea>`
          : `<input id="f_${k}" data-k="${k}" ${k === "price" ? 'type="number" min="1" inputmode="numeric"' : 'type="text"'}>`}</div>`).join("")}
        <div class="field"><label for="f_video">${t("fVideo")}</label><input id="f_video" type="file" accept="video/*" multiple><p class="note" id="vids">${S.videos.map(esc).join(", ") || t("fVideoNote")}</p></div>
        <div class="row"><button class="pill" type="button" id="aiDesc">${t("aiDesc")}</button><button class="pill" type="button" id="aiLogo">${t("aiLogo")}</button><span id="logoBox"></span></div>
        <p class="note">${t("aiNote")}</p><p class="note">${t("gst")}</p>
        <p class="err" id="sellErr" role="alert">${esc(S.sellErr)}</p>
        <button class="pill solid" type="submit">${t("submit")}</button></form>`}
      <h2>${t("journey")}</h2><div class="path">${steps}</div>
    </div></section>`;
  }
  function bindSell() {
    const an = $("#another"); if (an) an.addEventListener("click", () => { S.sent = false; S.logo = false; S.videos = []; render(); $("#f_what").focus(); });
    const f = $("#sellForm"); if (!f) return;
    const v = form();
    f.querySelectorAll("[data-k]").forEach(el => {
      el.value = v[el.dataset.k] || "";
      el.addEventListener("input", () => { const cur = form(); cur[el.dataset.k] = el.value; store.set("sell", cur); });
    });
    const showLogo = () => { const box = $("#logoBox"); box.innerHTML = logoSVG($("#f_name").value || $("#f_what").value); const w = ($("#f_name").value || $("#f_what").value || "V V").trim().split(/\s+/); box.querySelector("text").textContent = ((w[0] || "V")[0] + (w[1] ? w[1][0] : "")).toUpperCase(); };
    if (S.logo) showLogo();
    $("#aiLogo").addEventListener("click", () => { S.logo = true; showLogo(); });
    $("#aiDesc").addEventListener("click", () => {
      const name = $("#f_name").value.trim() || $("#f_what").value.trim(), c = $("#f_concept").value.trim();
      if (!name) { S.sellErr = t("need", { f: t("fName") }); $("#sellErr").textContent = S.sellErr; $("#f_name").focus(); return; }
      const d = $("#f_details"); d.value = t("aiDescDraft", { n: name, c }).replace(/\s+/g, " ").trim(); d.dispatchEvent(new Event("input"));
    });
    $("#f_video").addEventListener("change", e => { S.videos = [...e.target.files].map(x => x.name); $("#vids").textContent = S.videos.join(", ") || t("fVideoNote"); });
    f.addEventListener("submit", e => {
      e.preventDefault();
      const miss = ["what", "name", "price", "details"].filter(k => !f.querySelector(`[data-k="${k}"]`).value.trim());
      if (miss.length) { S.sellErr = t("need", { f: miss.map(k => t(FL[k])).join(", ") }); $("#sellErr").textContent = S.sellErr; $("#f_" + miss[0]).focus(); return; }
      S.sellErr = ""; S.sent = true; store.set("sell", {}); render();
    });
  }

  /* ---------- frame, language and routing ---------- */
  function chrome() {
    const i = LANGS.indexOf(S.lang);
    document.documentElement.lang = HTML_LANG[S.lang];
    document.title = t("brand");
    $("#brandName").textContent = t("brand");
    $("#sellLink").textContent = t("sell");
    $("#sampleNote").textContent = t("sample");
    $("#footNote").textContent = t("footer");
    const L = $("#lang");
    L.innerHTML = `<span aria-hidden="true">${["En", "हि", "ଓ"][i]}</span>${loopDots(3, i)}`;
    L.setAttribute("aria-label", "Language / भाषा / ଭାଷା: " + t("langName"));
  }
  function route() {
    const h = location.hash.slice(1);
    let m;
    if ((m = h.match(/^world-([a-z]+)$/)) && byId(m[1])) return { v: "world", p: byId(m[1]) };
    if ((m = h.match(/^door-([a-z]+)$/)) && byId(m[1])) return { v: "door", p: byId(m[1]) };
    if (h === "sell") return { v: "sell" };
    return { v: "home" };
  }
  function render() {
    chrome();
    const r = route(), view = $("#view");
    if (r.v === "world") { view.innerHTML = viewWorld(r.p); bindWorld(r.p); }
    else if (r.v === "door") { view.innerHTML = viewDoor(r.p); bindDoor(r.p); }
    else if (r.v === "sell") { view.innerHTML = viewSell(); bindSell(); }
    else { view.innerHTML = viewHome(); bindHome(); }
  }
  let last = null;
  window.addEventListener("hashchange", () => {
    const r = route();
    if (r.v === "door" && (last !== "door")) { S.checks = {}; S.outcome = null; }
    if (r.v === "world" && last !== "world") S.fturn = 0;
    last = r.v; render(); window.scrollTo(0, 0); $("#view").focus({ preventScroll: true });
  });
  $("#lang").addEventListener("click", () => { S.lang = LANGS[mod(LANGS.indexOf(S.lang) + 1, 3)]; store.set("lang", S.lang); render(); $("#lang").focus(); });
  $("#lang").addEventListener("keydown", e => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault(); S.lang = LANGS[mod(LANGS.indexOf(S.lang) + (e.key === "ArrowRight" ? 1 : -1), 3)]; store.set("lang", S.lang); render(); $("#lang").focus();
  });
  document.addEventListener("keydown", e => {
    if (e.target.closest("input, textarea, .lang")) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const r = route(), step = e.key === "ArrowRight" ? 1 : -1;
    if (r.v === "home") turnRing(step); else if (r.v === "world") turnFacet(r.p, step);
  });
  last = route().v;
  render();
}
