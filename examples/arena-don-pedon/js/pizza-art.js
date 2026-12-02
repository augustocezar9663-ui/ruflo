/* Gera ilustrações SVG de pizzas (determinísticas por sabor). */
(function () {
  function rng(seed) {
    let a = 0;
    for (const c of seed) a = (a * 31 + c.charCodeAt(0)) | 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // ponto aleatório dentro do círculo de raio r
  function pt(r, R) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * R; return [Math.cos(a) * d, Math.sin(a) * d]; }
  function many(n, r, R, fn) { let s = ""; for (let i = 0; i < n; i++) { const [x, y] = pt(r, R); s += fn(x.toFixed(1), y.toFixed(1), r, i); } return s; }

  const cheese = (r, col = "#f7d98a") => many(26, r, 66, (x, y, r) =>
    `<ellipse cx="${x}" cy="${y}" rx="${8 + r() * 10}" ry="${6 + r() * 8}" fill="${col}" opacity=".9" transform="rotate(${r() * 180} ${x} ${y})"/>`);
  const leaf = (x, y, rot, s = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0-14C9-9 9 7 0 14-9 7-9-9 0-14Z" fill="#2f8a24"/><path d="M0-12V12" stroke="#7fd36a" stroke-width="1"/></g>`;

  const TOP = {
    mussarela: r => cheese(r, "#fbe3a0") + many(14, r, 64, (x, y) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#4d7a2a"/>`),
    calabresa: r => cheese(r) + many(11, r, 60, (x, y) =>
      `<circle cx="${x}" cy="${y}" r="11" fill="#b3261e"/><circle cx="${x}" cy="${y}" r="8.5" fill="#d2392c"/><circle cx="${+x - 3}" cy="${+y - 2}" r="1.6" fill="#f6c3a8"/>`) +
      many(10, r, 60, (x, y, r) => `<path d="M${x} ${y}a7 7 0 0 1 10 4" stroke="#f3e6d0" stroke-width="2" fill="none" transform="rotate(${r() * 360} ${x} ${y})"/>`),
    portuguesa: r => cheese(r) + many(8, r, 58, (x, y, r) => `<rect x="${x}" y="${y}" width="14" height="10" rx="2" fill="#f29a9a" transform="rotate(${r() * 90} ${x} ${y})"/>`) +
      many(4, r, 50, (x, y) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="9" fill="#fff"/><circle cx="${x}" cy="${y}" r="4.5" fill="#f5b400"/>`) +
      many(16, r, 62, (x, y) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#5aa832"/>`),
    margherita: r => many(7, r, 52, (x, y, r) => `<circle cx="${x}" cy="${y}" r="${12 + r() * 6}" fill="#fffaf0"/>`) +
      many(6, r, 56, (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#e5382c" stroke="#a51d15" stroke-width="1.5"/>`) +
      many(7, r, 56, (x, y, r) => leaf(x, y, r() * 360, 1.1)),
    donpedon: r => cheese(r, "#f3a531") + TOP.calabresa(r).replace(/#f7d98a/g, "#f3a531") +
      many(12, r, 60, (x, y, r) => `<rect x="${x}" y="${y}" width="16" height="5" rx="2" fill="#7a2e14" transform="rotate(${r() * 180} ${x} ${y})"/>`),
    frango: r => cheese(r) + many(30, r, 62, (x, y, r) => `<path d="M${x} ${y}q4 -3 9 0" stroke="#e8c28a" stroke-width="3.5" stroke-linecap="round" fill="none" transform="rotate(${r() * 360} ${x} ${y})"/>`) +
      many(6, r, 50, (x, y) => `<path d="M${x} ${y}c8-10 18 0 8 8s-18-2-8-8" fill="#fffdf6"/>`),
    bacon: r => cheese(r) + many(16, r, 62, (x, y, r) =>
      `<g transform="rotate(${r() * 180} ${x} ${y})"><rect x="${x}" y="${y}" width="18" height="6" rx="2" fill="#8a3418"/><rect x="${x}" y="${+y + 2}" width="18" height="1.5" fill="#f1b48c"/></g>`),
    queijos: r => cheese(r, "#fff4cc") + many(10, r, 60, (x, y, r) => `<circle cx="${x}" cy="${y}" r="${7 + r() * 5}" fill="#f4c64f"/>`) +
      many(8, r, 56, (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#fffdf6"/>`) + many(30, r, 64, (x, y) => `<circle cx="${x}" cy="${y}" r="1" fill="#d6b35a"/>`),
    chocolate: r => many(30, r, 64, (x, y, r) =>
      `<rect x="${x}" y="${y}" width="6" height="2" rx="1" fill="${["#f43f5e", "#facc15", "#38bdf8", "#fff", "#a3e635"][Math.floor(r() * 5)]}" transform="rotate(${r() * 180} ${x} ${y})"/>`),
    romeu: r => cheese(r, "#fff2c2") + many(9, r, 56, (x, y, r) => `<rect x="${x}" y="${y}" width="16" height="12" rx="3" fill="#a3203a" transform="rotate(${r() * 90} ${x} ${y})"/>`)
  };

  function pizza(art) {
    if (art === "bebida") return drink();
    const r = rng(art), sauce = art === "chocolate" ? "#4a2412" : art === "romeu" ? "#f7e7b4" : "#c8361f";
    let spots = many(14, r, 92, (x, y, r) => Math.hypot(x, y) > 80 ? `<circle cx="${x}" cy="${y}" r="${2 + r() * 3}" fill="#7a3f12" opacity=".55"/>` : "");
    return `<svg viewBox="-100 -100 200 200" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="cr-${art}"><stop offset=".78" stop-color="#f0b766"/><stop offset=".9" stop-color="#d48a3c"/><stop offset="1" stop-color="#9c5a22"/></radialGradient></defs>
      <circle r="96" fill="url(#cr-${art})"/>${spots}
      <circle r="78" fill="${sauce}"/>
      ${(TOP[art] || TOP.mussarela)(r)}
      <circle r="78" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="3"/>
      <path d="M0-96V96M-96 0H96M-68-68 68 68M68-68-68 68" stroke="#7a3f12" stroke-opacity=".25" stroke-width="1.2"/>
    </svg>`;
  }

  function drink() {
    return `<svg viewBox="-100 -100 200 200" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#b3141b"/><stop offset=".4" stop-color="#ff4a4f"/><stop offset="1" stop-color="#7a0c11"/></linearGradient></defs>
      <rect x="-40" y="-70" width="80" height="150" rx="14" fill="url(#gl)"/>
      <rect x="-40" y="-70" width="80" height="14" rx="6" fill="#d9d9d9"/><rect x="-40" y="66" width="80" height="14" rx="6" fill="#bdbdbd"/>
      <rect x="-30" y="-56" width="10" height="120" fill="#fff" opacity=".18"/>
      <text x="0" y="10" text-anchor="middle" font-family="Bebas Neue,Impact" font-size="30" fill="#fff" transform="rotate(-90)">GELADA</text>
      <g fill="#fff" opacity=".7">${[-20, 0, 18, 30].map((y, i) => `<circle cx="${(i % 2 ? 22 : -24)}" cy="${y}" r="${2 + i}"/>`).join("")}</g>
    </svg>`;
  }

  window.pizzaSVG = pizza;
})();
