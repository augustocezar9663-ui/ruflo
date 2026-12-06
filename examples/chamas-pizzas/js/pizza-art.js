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
    romeu: r => cheese(r, "#fff2c2") + many(9, r, 56, (x, y, r) => `<rect x="${x}" y="${y}" width="16" height="12" rx="3" fill="#a3203a" transform="rotate(${r() * 90} ${x} ${y})"/>`),
    frangobatata: r => cheese(r, "#fff2c8") + many(70, r, 64, (x, y, r) => `<rect x="${x}" y="${y}" width="9" height="2.2" rx="1" fill="${r() > .5 ? "#e7a33e" : "#c97a24"}" transform="rotate(${r() * 180} ${x} ${y})"/>`) +
      many(5, r, 50, (x, y) => `<use href="#olive" x="${x - 9}" y="${y - 9}" width="18" height="18"/>`),
    pepperoni: r => cheese(r) + many(13, r, 60, (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="#b3261e"/><circle cx="${x}" cy="${y}" r="7.5" fill="#cf3a2b"/>`) +
      many(10, r, 60, (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#7fae3a"/><circle cx="${x}" cy="${y}" r="3" fill="#d6e8a0"/>`),
    carneseca: r => cheese(r) + many(40, r, 62, (x, y, r) => `<path d="M${x} ${y}q5 -4 11 0" stroke="${r() > .5 ? "#7a3a1c" : "#9c5128"}" stroke-width="3.5" stroke-linecap="round" fill="none" transform="rotate(${r() * 360} ${x} ${y})"/>`) +
      many(8, r, 56, (x, y, r) => `<path d="M${x} ${y}a6 6 0 0 1 9 3" stroke="#f3e6d0" stroke-width="2" fill="none" transform="rotate(${r() * 360} ${x} ${y})"/>`),
    morango: r => many(20, r, 64, (x, y, r) => `<path d="M${+x - 20} ${y}q10 -6 20 0t20 0" stroke="#fff" stroke-width="1.8" fill="none" opacity=".85" transform="rotate(${r() > .5 ? 40 : -40} ${x} ${y})"/>`) +
      many(11, r, 60, (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r() * 360})"><path d="M0-9C8-9 9 0 0 10-9 0-8-9 0-9Z" fill="#e0263a"/><path d="M-4-8 0-12 4-8Z" fill="#3c8a2c"/><circle cx="-2" cy="-2" r=".9" fill="#ffd6a0"/><circle cx="2" cy="2" r=".9" fill="#ffd6a0"/></g>`)
  ,
    tomatissima: r => cheese(r, "#fbe3a0") + many(16, r, 60, (x, y) =>
      `<circle cx="${x}" cy="${y}" r="12" fill="#e5382c"/><circle cx="${x}" cy="${y}" r="9" fill="#f25a45"/><path d="M${x} ${+y - 8}V${+y + 8}M${+x - 8} ${y}H${+x + 8}" stroke="#ffb3a0" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="2.5" fill="#ffd2c4"/>`) +
      many(18, r, 64, (x, y) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#4d7a2a"/>`)
  };

  /* Pizza retangular (trem / 1 metro) dividida em sabores */
  function rectPizza(w, h, flavors) {
    const r = rng("rect" + w + flavors.join()), seg = (w - 16) / flavors.length;
    const PAL = { calabresa: ["#d2392c", "#f7d98a"], frango: ["#e8c28a", "#fff2c8"], queijos: ["#f4c64f", "#fff4cc"], portuguesa: ["#f29a9a", "#f7d98a"],
      tomatissima: ["#e5382c", "#fbe3a0"], bacon: ["#8a3418", "#f7d98a"], pepperoni: ["#b3261e", "#f7d98a"], chocolate: ["#4a2412", "#4a2412"] };
    let s = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><rect width="${w}" height="${h}" rx="14" fill="#d48a3c"/><rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="12" fill="#f0b766"/>`;
    flavors.forEach((f, i) => {
      const [top, base] = PAL[f] || PAL.calabresa, x0 = 8 + i * seg;
      s += `<rect x="${x0}" y="8" width="${seg}" height="${h - 16}" fill="${f === "chocolate" ? "#4a2412" : "#c8361f"}"/>`;
      for (let k = 0; k < seg * (h - 16) / 160; k++) s += `<ellipse cx="${(x0 + r() * seg).toFixed(1)}" cy="${(10 + r() * (h - 20)).toFixed(1)}" rx="${5 + r() * 6}" ry="${4 + r() * 4}" fill="${base}" opacity=".9"/>`;
      for (let k = 0; k < seg * (h - 16) / 380; k++) s += `<circle cx="${(x0 + 6 + r() * (seg - 12)).toFixed(1)}" cy="${(14 + r() * (h - 28)).toFixed(1)}" r="${f === "frango" ? 3 : 6.5}" fill="${top}"/>`;
      if (i) s += `<path d="M${x0} 8V${h - 8}" stroke="#7a3f12" stroke-opacity=".35" stroke-width="1.5"/>`;
    });
    return s + `</svg>`;
  }
  window.rectPizza = rectPizza;
  const RECT = { trem: () => rectPizza(200, 100, ["calabresa", "frango", "queijos", "tomatissima"]), metro: () => rectPizza(200, 80, ["calabresa", "frango", "queijos", "portuguesa", "bacon"]) };

  const DISH = { lasanha, massa, prato, sopa, ...RECT };
  function plate(inner) {
    return `<svg viewBox="-100 -100 200 200" xmlns="http://www.w3.org/2000/svg"><circle r="96" fill="#efe7da"/><circle r="74" fill="#f8f3ea"/><circle r="96" fill="none" stroke="#c9953c" stroke-width="3"/>${inner}</svg>`;
  }
  function lasanha(r) {
    return `<svg viewBox="-100 -100 200 200" xmlns="http://www.w3.org/2000/svg"><rect x="-90" y="-74" width="180" height="148" rx="24" fill="#5a2a14"/><rect x="-80" y="-64" width="160" height="128" rx="16" fill="#c8361f"/>` +
      many(40, r, 70, (x, y, r) => `<ellipse cx="${x}" cy="${y * .8}" rx="${8 + r() * 10}" ry="${6 + r() * 6}" fill="${r() > .4 ? "#f3c766" : "#e09a3a"}"/>`) +
      many(30, r, 70, (x, y) => `<circle cx="${x}" cy="${y * .8}" r="2" fill="#8a3418"/>`) + leaf(30, -30, 30, 1.6) + leaf(46, -22, -20, 1.3) + `</svg>`;
  }
  function massa(r) {
    let s = ""; for (let i = 0; i < 22; i++) { const a = r() * 6.28, k = 10 + r() * 40; s += `<path d="M${Math.cos(a) * k} ${Math.sin(a) * k}q${20 - r() * 40} ${20 - r() * 40} ${30 - r() * 60} ${30 - r() * 60}" stroke="#f2cf7a" stroke-width="4" fill="none" stroke-linecap="round"/>`; }
    return plate(s + `<circle r="20" fill="#c8361f" opacity=".9"/>` + many(6, r, 14, (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="#7a2e14"/>`) + leaf(8, -14, 30, 1.2) + `<circle cx="-4" cy="4" r="3" fill="#fff" opacity=".7"/>`);
  }
  function prato(r) {
    return plate(`<ellipse cx="-18" cy="10" rx="36" ry="22" fill="#7a3a1c"/><ellipse cx="-22" cy="6" rx="28" ry="15" fill="#9c5128"/>` +
      many(8, r, 10, (x, y) => `<path d="M${+x - 22} ${+y + 4}a8 8 0 0 1 12 4" stroke="#f3e6d0" stroke-width="2" fill="none"/>`) +
      `<ellipse cx="30" cy="-28" rx="30" ry="18" fill="#fffdf6"/>` + many(30, r, 22, (x, y) => `<ellipse cx="${+x + 30}" cy="${y * .7 - 28}" rx="2.5" ry="1.2" fill="#efe7d4"/>`) +
      `<ellipse cx="36" cy="28" rx="26" ry="16" fill="#3a1c10"/>` + many(14, r, 18, (x, y) => `<ellipse cx="${+x + 36}" cy="${y * .6 + 28}" rx="3" ry="2" fill="#5c2c1a"/>`) +
      [[-40, -40], [-26, -50], [-50, -26]].map(([x, y]) => `<path d="M${x} ${y}c10-10 22-4 18 8s-22 6-18-8Z" fill="#5fae3a"/>`).join("") + `<circle cx="-12" cy="-44" r="9" fill="#e5382c"/>`);
  }
  function sopa(r) {
    return `<svg viewBox="-100 -100 200 200" xmlns="http://www.w3.org/2000/svg"><circle r="96" fill="#5a2a14"/><circle r="88" fill="#7a3a1c"/><circle r="78" fill="#c9762a"/>` +
      many(14, r, 60, (x, y) => `<rect x="${x}" y="${y}" width="9" height="9" rx="2" fill="#f2c94c"/>`) + many(12, r, 60, (x, y) => `<rect x="${x}" y="${y}" width="8" height="8" rx="1" fill="#e8742e"/>`) +
      many(10, r, 60, (x, y) => `<rect x="${x}" y="${y}" width="11" height="9" rx="3" fill="#6b3018"/>`) + many(26, r, 64, (x, y, r) => `<path d="M${x} ${y}a4 4 0 1 1 6 3" stroke="#f6e2a8" stroke-width="2.4" fill="none" transform="rotate(${r() * 360} ${x} ${y})"/>`) +
      many(12, r, 60, (x, y) => `<circle cx="${x}" cy="${y}" r="2" fill="#3c8a2c"/>`) + `<ellipse cx="-30" cy="-40" rx="22" ry="8" fill="#fff" opacity=".12" transform="rotate(-30)"/></svg>`;
  }

  function pizza(art) {
    if (art === "bebida") return drink();
    if (DISH[art]) return DISH[art](rng(art));
    const r = rng(art), sauce = art === "chocolate" || art === "morango" ? "#4a2412" : art === "romeu" ? "#f7e7b4" : art === "frangobatata" ? "#f6efdc" : "#c8361f";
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
