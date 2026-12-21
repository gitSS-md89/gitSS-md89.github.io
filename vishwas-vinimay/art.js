/* Drawn pictures of the sample products: one simple shape each, with a shadow and a light edge.
   variant 0 is the main picture; 1 and 2 are the extra photo views. */
(function () {
  const shade = (hex, amt) => {
    const n = parseInt(hex.slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v + amt * (amt > 0 ? 255 - v : v)))));
    return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
  };
  const body = {
    pot: (h, d, l) => `<path d="M42 34h36l-2 8c14 8 20 20 18 34-3 18-16 26-32 26s-29-8-32-26c-2-14 4-26 18-34z" fill="${h}"/>
      <path d="M40 30h40v7H40z" fill="${d}"/><path d="M36 64c4 10 14 16 24 16s20-6 24-16" fill="none" stroke="${d}" stroke-width="3"/>
      <path d="M38 58c2-8 8-13 14-15" fill="none" stroke="${l}" stroke-width="4" stroke-linecap="round"/>`,
    cloth: (h, d, l) => `<path d="M30 24c10 6 50 6 60 0l-4 74c-12 6-40 6-52 0z" fill="${h}"/>
      ${[38, 52, 66, 80].map(y => `<path d="M33 ${y}l9-6 9 6 9-6 9 6 9-6 9 6" fill="none" stroke="${l}" stroke-width="3"/>`).join("")}
      <path d="M34 98c12 6 40 6 52 0" stroke="${d}" stroke-width="4" fill="none"/>`,
    painting: (h, d, l) => `<rect x="24" y="22" width="72" height="80" rx="3" fill="${d}"/><rect x="30" y="28" width="60" height="68" fill="#f3e3bf"/>
      <circle cx="60" cy="54" r="14" fill="${h}"/><path d="M40 90c4-16 12-22 20-22s16 6 20 22z" fill="${shade(h, -0.25)}"/>
      <circle cx="55" cy="52" r="2.4" fill="#222"/><circle cx="65" cy="52" r="2.4" fill="#222"/><path d="M34 32h52" stroke="${l}" stroke-width="3"/>`,
    jar: (h, d, l) => `<rect x="40" y="22" width="40" height="12" rx="3" fill="${d}"/><path d="M36 38h48v54c0 6-4 10-10 10H46c-6 0-10-4-10-10z" fill="${h}"/>
      <rect x="44" y="56" width="32" height="22" rx="3" fill="#fff8e6"/><path d="M48 64h24M48 70h16" stroke="${d}" stroke-width="2.5"/>
      <path d="M41 44v40" stroke="${l}" stroke-width="4" stroke-linecap="round"/><path d="M40 34h40" stroke="#c0392b" stroke-width="3"/>`,
    cookies: (h, d, l) => `<rect x="26" y="40" width="68" height="56" rx="6" fill="${shade(h, 0.55)}"/><path d="M26 52h68" stroke="#c0392b" stroke-width="3"/>
      ${[[44, 70], [62, 64], [78, 76], [52, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${h}"/><circle cx="${x - 3}" cy="${y - 2}" r="1.6" fill="${d}"/><circle cx="${x + 3}" cy="${y + 3}" r="1.6" fill="${d}"/>`).join("")}
      <path d="M32 46h56" stroke="${l}" stroke-width="3"/>`,
    lamp: (h, d, l) => `<path d="M60 14v12" stroke="${d}" stroke-width="3"/><path d="M38 30h44l10 50H28z" fill="${h}"/>
      ${[42, 54, 66].map(y => `<path d="M${30 + (y - 30) / 5} ${y}h${60 - (y - 30) / 2.5}" stroke="${d}" stroke-width="2"/>`).join("")}
      ${[48, 60, 72].map(x => `<path d="M${x} 30l${(x - 60) / 2.5} 50" stroke="${d}" stroke-width="2"/>`).join("")}
      <ellipse cx="60" cy="84" rx="18" ry="5" fill="#ffd36b" opacity=".8"/><path d="M40 36l-6 38" stroke="${l}" stroke-width="3" stroke-linecap="round"/>`,
    horse: (h, d, l) => `<path d="M34 60c0-10 10-16 24-16h10l6-14 8 4-2 12c6 4 8 10 8 16 0 8-6 12-14 12H46c-8 0-12-6-12-14z" fill="${h}"/>
      <path d="M40 72v26M50 74v24M72 74v24M80 72v26" stroke="${d}" stroke-width="5" stroke-linecap="round"/>
      ${[46, 54, 62, 70].map(x => `<circle cx="${x}" cy="62" r="2" fill="${d}"/>`).join("")}<path d="M38 56c4-6 10-9 18-9" stroke="${l}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    soap: (h, d, l) => `<rect x="26" y="44" width="68" height="40" rx="14" fill="${h}"/><rect x="34" y="52" width="52" height="24" rx="9" fill="none" stroke="${l}" stroke-width="2.5"/>
      <path d="M50 64c4-6 8-6 10 0s6 6 10 0" fill="none" stroke="${shade(h, 0.6)}" stroke-width="3"/><path d="M32 50c4-3 10-4 16-4" stroke="${l}" stroke-width="3" stroke-linecap="round" fill="none"/>`,
    bag: (h, d, l) => `<path d="M44 40c0-14 32-14 32 0" fill="none" stroke="${d}" stroke-width="5"/><path d="M30 40h60l-4 60H34z" fill="${shade(h, 0.75)}"/>
      ${[[48, 60], [72, 60], [60, 78], [48, 92], [72, 92]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${h}"/>`).join("")}
      <path d="M36 46l-2 48" stroke="${l}" stroke-width="3"/>`
  };
  // a maker's own product, before its photos are on our server: a tied parcel in its own colour
  body.parcel = (h, d, l) => `<path d="M26 46l34-16 34 16v42L60 104 26 88z" fill="${h}"/><path d="M26 46l34 16 34-16M60 62v42" fill="none" stroke="${d}" stroke-width="3"/>
      <path d="M43 38l34 16v12" fill="none" stroke="${l}" stroke-width="4" stroke-linecap="round"/>`;
  window.VV_ART = function (kind, hue, variant = 0) {
    const d = shade(hue, -0.35), l = shade(hue, 0.55);
    const rot = [0, -12, 10][variant] || 0, sc = [1, 0.86, 1.08][variant] || 1;
    return `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <ellipse cx="60" cy="106" rx="34" ry="6" fill="currentColor" opacity=".12"/>
      <g transform="rotate(${rot} 60 64) translate(60 64) scale(${sc}) translate(-60 -64)">${(body[kind] || body.pot)(hue, d, l)}</g></svg>`;
  };
  window.VV_SHADE = shade;
})();
