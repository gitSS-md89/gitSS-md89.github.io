/* Vishwas Vinimay, Phase 3: taking a photo safely (Sheshnag, uploads). A photo is checked by its
   first bytes, not its name; its size and pixel count are checked before it is drawn; then it is
   drawn again as a fresh JPEG, which drops location data and anything hidden in the file.
   The server does the same again before keeping it. On this preview the clean copy stays on the device. */
(function (w) {
  "use strict";
  var R = w.VV_DELIVER_RULES.photo, SIDE = 720; // the preview keeps a smaller copy, so a phone's storage holds enough
  function sniff(b) {
    if (b.length > 3 && b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return "image/jpeg";
    if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47 && b[4] === 0x0D && b[5] === 0x0A && b[6] === 0x1A && b[7] === 0x0A) return "image/png";
    if (b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "image/webp";
    return "";
  }
  function fit(wd, ht, side) {
    if (wd <= side && ht <= side) return [wd, ht];
    return wd >= ht ? [side, Math.max(1, Math.round(ht * side / wd))] : [Math.max(1, Math.round(wd * side / ht)), side];
  }
  function dimsOk(wd, ht) { return wd >= 1 && ht >= 1 && wd <= R.maxSide && ht <= R.maxSide && wd * ht <= R.maxPixels; }
  function newId() {
    var b = new Uint8Array(10), s = "p"; (w.crypto || crypto).getRandomValues(b);
    for (var i = 0; i < b.length; i++) s += ("0" + b[i].toString(16)).slice(-2);
    return s;
  }
  function decode(file) {
    if (w.createImageBitmap) return w.createImageBitmap(file).then(function (bm) { return { img: bm, wd: bm.width, ht: bm.height, done: function () { if (bm.close) bm.close(); } }; });
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () { res({ img: im, wd: im.naturalWidth, ht: im.naturalHeight, done: function () { URL.revokeObjectURL(url); } }); };
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error("decode")); };
      im.src = url;
    });
  }
  // take(file) -> Promise of { id, url } or { error: "photo_type" | "photo_size" | "photo_broken" }
  function take(file) {
    if (!file || typeof file.size !== "number") return Promise.resolve({ error: "photo_broken" });
    if (file.size < 1 || file.size > R.maxBytes) return Promise.resolve({ error: "photo_size" });
    return file.slice(0, 16).arrayBuffer().then(function (ab) {
      var kind = sniff(new Uint8Array(ab));
      if (R.types.indexOf(kind) < 0) return { error: "photo_type" };
      return decode(file).then(function (d) {
        try {
          if (!dimsOk(d.wd, d.ht)) return { error: "photo_size" };
          var f = fit(d.wd, d.ht, Math.min(SIDE, R.keepSide)), c = document.createElement("canvas");
          c.width = f[0]; c.height = f[1];
          var g = c.getContext("2d");
          g.fillStyle = "#fff"; g.fillRect(0, 0, f[0], f[1]); // transparency on white, as the server does
          g.drawImage(d.img, 0, 0, f[0], f[1]);
          var url = c.toDataURL("image/jpeg", 0.78);
          c.width = c.height = 0; // let the browser free the pixels now
          return /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(url) ? { id: newId(), url: url } : { error: "photo_broken" };
        } finally { d.done(); }
      }, function () { return { error: "photo_broken" }; });
    }, function () { return { error: "photo_broken" }; });
  }
  w.VV_PHOTO = { take: take, sniff: sniff, fit: fit, dimsOk: dimsOk, newId: newId };
})(window);
