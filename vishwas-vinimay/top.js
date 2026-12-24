/* The top bar on any screen size (Dec 24).
   One row, always. When the words do not fit, the bar steps down, one step at a time, until they do:
     0 everything; 1 the sell button uses its short word; 2 the cart becomes a bag with its count; 3 the brand name is kept for
     screen readers but not drawn (the logo stays).
   It also tells the page how tall the bar is (--top-h), so anchors and focus stop below it, and pulls the label of the field
   you are typing in back out from under the bar when the phone keyboard pushes the page.
   View helper only: no data, no storage. One size watcher for the life of the page (no leaks). */
(function () {
  var STEPS = 3, SETTLE_MS = 350, GAP = 8;
  window.VV_TOP = function (bar, root) {
    root = root || document.documentElement;
    var lastW = -1, timer = 0;
    function fits() { return bar.scrollWidth <= bar.clientWidth + 0.5; }
    function fit() {
      var step = 0;
      for (; step <= STEPS; step++) { bar.dataset.fit = String(step); if (fits()) break; }
      if (step > STEPS) bar.dataset.fit = String(STEPS);
      root.style.setProperty("--top-h", bar.offsetHeight + "px");
      return Number(bar.dataset.fit);
    }
    function onSize(entries) {
      var w = entries && entries[0] && entries[0].contentRect ? Math.round(entries[0].contentRect.width) : -2;
      if (w === lastW && w !== -2) return; // our own refit changed only the height: do not loop
      lastW = w; fit();
    }
    if (typeof window.ResizeObserver === "function") new window.ResizeObserver(onSize).observe(bar);
    else window.addEventListener("resize", function () { onSize(null); });
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === "function") document.fonts.ready.then(fit, function () {});

    // the field you are typing in: keep its label below the bar
    function labelOf(el) {
      var f = el.closest && el.closest(".field, .pinrow, fieldset");
      var l = f && f.querySelector("label, legend");
      if (!l && el.id && window.CSS && CSS.escape) l = document.querySelector('label[for="' + CSS.escape(el.id) + '"]');
      return l || el;
    }
    function keepLabel(el) {
      var b = bar.getBoundingClientRect().bottom, t = labelOf(el).getBoundingClientRect().top, under = b + GAP - t;
      if (under > 0) window.scrollBy(0, -Math.ceil(under));
    }
    document.addEventListener("focusin", function (e) {
      var el = e.target;
      if (!el || !el.matches || !el.matches("input, textarea, select") || el.closest(".top, .testpay")) return;
      clearTimeout(timer);
      timer = setTimeout(function () { if (document.activeElement === el) keepLabel(el); }, SETTLE_MS);
    });
    return { fit: fit };
  };
})();
