/* Chamas Pizzas — interações e animações */
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  /* ---------- Título palavra por palavra ---------- */
  $$("[data-split]").forEach(el => {
    let i = 0;
    const wrap = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(w => {
            if (!w.trim()) { frag.append(w); return; }
            const o = document.createElement("span"), s = document.createElement("span");
            o.className = "word"; s.textContent = w; s.style.transitionDelay = (1.3 + i++ * 0.12) + "s";
            o.append(s); frag.append(o);
          });
          n.replaceWith(frag);
        } else wrap(n);
      });
    };
    wrap(el);
  });

  /* ---------- Intro: portas se abrem ---------- */
  const open = () => {
    document.body.classList.add("ready");
    document.body.classList.remove("loading");
    burst();
    setTimeout(() => $("#intro").remove(), 1600);
  };
  window.addEventListener("load", () => setTimeout(open, reduce ? 0 : 1900));
  setTimeout(() => document.body.classList.contains("ready") || open(), 4500); // segurança

  /* ---------- Ingredientes explodem da pizza ---------- */
  const ings = $$(".ing");
  let mx = 0, my = 0;
  function placeIngs() {
    ings.forEach(el => {
      const d = +el.dataset.depth / 1000;
      el.style.transform = `translate(calc(-50% + ${el.dataset.x * 5.2 + mx * d * 60}px), calc(-50% + ${el.dataset.y * 5.2 + my * d * 60}px)) scale(1)`;
    });
  }
  function burst() { ings.forEach((el, i) => { el.style.transitionDelay = (1.2 + i * 0.08) + "s"; }); requestAnimationFrame(placeIngs); setTimeout(() => ings.forEach(el => (el.style.transitionDelay = "0s")), 3000); }
  if (fine && !reduce) window.addEventListener("mousemove", e => {
    mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5;
    if (document.body.classList.contains("ready")) placeIngs();
  });
  // em telas pequenas aproxima os ingredientes
  const fitIngs = () => { if (innerWidth < 980) ings.forEach(el => { el.dataset.x = el.dataset.x * 0.62; el.dataset.y = el.dataset.y * 0.62; }); };
  fitIngs();

  /* ---------- Partículas (brasas) ---------- */
  function particles(canvas, opts) {
    const ctx = canvas.getContext("2d"); let W, H, list = [], run = true;
    const size = () => { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; };
    size(); addEventListener("resize", size);
    const spawn = () => opts.make(W, H);
    (function loop() {
      if (run) {
        ctx.globalCompositeOperation = "source-over";
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = "lighter";
        while (list.length < opts.count) list.push(spawn());
        list = list.filter(p => p.life > 0);
        list.forEach(p => { opts.step(p); opts.draw(ctx, p); });
      }
      requestAnimationFrame(loop);
    })();
    new IntersectionObserver(([e]) => (run = e.isIntersecting)).observe(canvas);
  }
  if (!reduce) {
    particles($("#embers"), {
      count: 46,
      make: (W, H) => ({ x: Math.random() * W, y: H + Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 0.4, vy: -0.4 - Math.random() * 0.9, r: 0.8 + Math.random() * 2.2, life: 400 + Math.random() * 300 }),
      step: p => { p.x += p.vx + Math.sin(p.y / 40) * 0.3; p.y += p.vy; p.life--; if (p.y < -10) p.life = 0; },
      draw: (c, p) => { c.fillStyle = `rgba(255,${90 + p.r * 40 | 0},40,${Math.min(1, p.life / 200) * 0.8})`; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }
    });
    particles($("#fire"), {
      count: 260,
      make: (W, H) => ({ x: W / 2 + (Math.random() - 0.5) * W * 0.55, y: H - 60 - Math.random() * 20, vx: (Math.random() - 0.5) * 0.8, vy: -1.4 - Math.random() * 2.4, r: 14 + Math.random() * 22, life: 40 + Math.random() * 40, max: 80 }),
      step: p => { p.x += p.vx + (p.x < 0 ? 0 : (Math.random() - 0.5)); p.y += p.vy; p.r *= 0.975; p.life--; },
      draw: (c, p) => {
        const t = p.life / p.max, g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(255,${200 * t + 40 | 0},${60 * t | 0},${0.55 * t})`); g.addColorStop(1, "rgba(200,30,0,0)");
        c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
      }
    });
    // anel de fogo em volta do logo
    const bf = $("#badgeFire");
    if (bf) particles(bf, {
      count: 220,
      make: (W, H) => { const a = Math.random() * Math.PI * 2, R = W * 0.31; return { x: W / 2 + Math.cos(a) * R, y: H / 2 + Math.sin(a) * R, vx: (Math.random() - 0.5) * 0.6, vy: -0.8 - Math.random() * 1.6, r: 8 + Math.random() * 16, life: 30 + Math.random() * 30, max: 60 }; },
      step: p => { p.x += p.vx; p.y += p.vy; p.r *= 0.97; p.life--; },
      draw: (c, p) => {
        const t = p.life / p.max, g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(255,${190 * t + 50 | 0},${40 * t | 0},${0.6 * t})`); g.addColorStop(1, "rgba(220,40,0,0)");
        c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
      }
    });
  }

  /* ---------- Pizzas gigantes (barras em escala) ---------- */
  $$(".size .bar").forEach(b => (b.innerHTML = rectPizza(+b.dataset.w, +b.dataset.h, b.dataset.f.split(","))));

  /* ---------- Revelar ao rolar ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    if (e.target.dataset.count) countUp(e.target);
    io.unobserve(e.target);
  }), { threshold: 0.18 });
  $$(".rv,.ingredients,[data-count]").forEach(el => io.observe(el));
  function countUp(el) {
    const to = +el.dataset.count, dec = +el.dataset.dec || 0, t0 = performance.now();
    (function f(t) { const k = Math.min(1, (t - t0) / 1600), v = to * (1 - Math.pow(1 - k, 3)); el.textContent = v.toFixed(dec).replace(".", ","); if (k < 1) requestAnimationFrame(f); })(t0);
  }

  /* ---------- Header, progresso, parallax ---------- */
  const img = $("#parallaxImg");
  addEventListener("scroll", () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    $("#top").classList.toggle("scrolled", y > 40);
    $("#progress").style.width = (y / h) * 100 + "%";
    $("#fab").classList.toggle("show", y > innerHeight * 0.8);
    if (img && !reduce) { const r = img.parentNode.getBoundingClientRect(); img.style.transform = `translateY(${(r.top / innerHeight) * -60}px)`; }
  }, { passive: true });
  $("#burger").onclick = () => $("#menu").classList.toggle("open");
  $$("#menu a").forEach(a => a.addEventListener("click", () => $("#menu").classList.remove("open")));

  /* ---------- Cursor ---------- */
  if (fine && !reduce) {
    const c = $("#cursor"); let cx = 0, cy = 0, tx = 0, ty = 0;
    addEventListener("mousemove", e => { tx = e.clientX; ty = e.clientY; });
    (function f() { cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18; c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(f); })();
    document.addEventListener("mouseover", e => c.classList.toggle("hover", !!e.target.closest("a,button,.car-side,label,select,input")));
  } else $("#cursor").remove();

  /* ---------- Carrossel do cardápio ---------- */
  const MENU = window.MENU, cats = Object.keys(MENU);
  let cat = cats[0], idx = 0;
  const catsEl = $("#cats");
  cats.forEach(c => { const li = document.createElement("li"), b = document.createElement("button"); b.textContent = c; b.onclick = () => { cat = c; idx = 0; render(true); }; li.append(b); catsEl.append(li); });
  $$("[data-cat]").forEach(a => a.addEventListener("click", () => { if (MENU[a.dataset.cat]) { cat = a.dataset.cat; idx = 0; render(true); } }));
  function render(animate) {
    const list = MENU[cat], it = list[idx], n = list.length;
    [...catsEl.querySelectorAll("button")].forEach(b => b.classList.toggle("active", b.textContent === cat));
    $("#cIng").textContent = it.ing; $("#cName").textContent = it.name; $("#cTag").textContent = it.tag; $("#cPrice").textContent = it.price;
    const art = $("#cArt"); art.innerHTML = pizzaSVG(it.art);
    if (animate) { art.classList.remove("swap"); void art.offsetWidth; art.classList.add("swap"); leaves(); }
    const p = list[(idx - 1 + n) % n], q = list[(idx + 1) % n];
    $("#cPrev").innerHTML = n > 1 ? pizzaSVG(p.art) + `<span>${p.name}</span>` : "";
    $("#cNext").innerHTML = n > 1 ? pizzaSVG(q.art) + `<span>${q.name}</span>` : "";
    $("#cPrev").onclick = () => go(-1); $("#cNext").onclick = () => go(1);
  }
  function go(d) { const n = MENU[cat].length; idx = (idx + d + n) % n; render(true); }
  $("#aL").onclick = () => go(-1); $("#aR").onclick = () => go(1);
  addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); });
  let sx = null; const car = $("#carousel");
  car.addEventListener("touchstart", e => (sx = e.touches[0].clientX), { passive: true });
  car.addEventListener("touchend", e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); sx = null; });
  function leaves() {
    if (reduce) return;
    const box = $(".car-main");
    for (let i = 0; i < 7; i++) {
      const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      s.setAttribute("viewBox", "0 0 60 100"); s.classList.add("leaf"); s.innerHTML = '<use href="#basil"/>';
      s.style.left = "50%"; s.style.top = "50%"; box.append(s);
      const a = Math.random() * Math.PI * 2, d = 160 + Math.random() * 120;
      s.animate([{ transform: "translate(-50%,-50%) scale(.2) rotate(0)", opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1) rotate(${Math.random() * 540}deg)`, opacity: 0 }],
        { duration: 1300 + Math.random() * 500, easing: "cubic-bezier(.22,1,.36,1)" }).onfinish = () => s.remove();
    }
  }
  render(false);
  ["heroArt", "ovenArt"].forEach((id, i) => { const el = document.getElementById(id); if (el) el.innerHTML = pizzaSVG(i ? "calabresa" : "tomatissima"); });
  const full = $("#fullMenu");
  full.innerHTML = cats.map(c => `<p class="caps" style="grid-column:1/-1;margin-top:18px;color:var(--red)">${c}</p>` +
    MENU[c].map(i => `<div><span><h5>${i.name}</h5><p>${i.ing}</p></span><b>${i.price}</b></div>`).join("")).join("");
  $("#toggleMenu").onclick = e => { full.classList.toggle("open"); e.target.textContent = full.classList.contains("open") ? "Fechar cardápio ↑" : "Ver cardápio completo →"; };

  /* ---------- Etapas do forno ---------- */
  const steps = $$("#steps li"); let si = 0, timer;
  const setStep = i => { si = i; steps.forEach((s, k) => s.classList.toggle("on", k === i)); const t = $("#stepText"); t.style.opacity = 0; setTimeout(() => { t.textContent = steps[i].dataset.t; t.style.opacity = 1; }, 250); };
  steps.forEach((s, k) => (s.onclick = () => { setStep(k); clearInterval(timer); }));
  setStep(0);
  new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(() => setStep((si + 1) % steps.length), 2800); }).observe($("#forno"));

  /* ---------- Confete da promoção ---------- */
  if (!reduce) {
    const box = $("#confetti"), cols = ["#f2c14e", "#fff", "#0c0a09", "#ffd9a0"];
    for (let i = 0; i < 26; i++) {
      const c = document.createElement("i"); c.className = "confetti";
      c.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % 4]};animation-duration:${3 + Math.random() * 4}s;animation-delay:${-Math.random() * 6}s`;
      box.append(c);
    }
  }

  /* ---------- Formulário de pedido ---------- */
  const sel = $("#fSabor");
  cats.forEach(c => { const g = document.createElement("optgroup"); g.label = c; MENU[c].forEach(i => g.append(new Option(`${i.name} — ${i.price}`, i.name))); sel.append(g); });
  const toast = msg => { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 3800); };
  $("#orderForm").addEventListener("submit", e => {
    e.preventDefault();
    const tipo = document.querySelector("input[name=tipo]:checked").value, nome = $("#fNome").value.trim();
    const msg = `Olá, ${window.SHOP_NAME || "pizzaria"}! 🍕\nQuero pedir: ${$("#fQtd").value}x ${sel.value}\nModalidade: ${tipo}${nome ? `\nNome: ${nome}` : ""}`;
    if (window.WHATSAPP) { open_(`https://wa.me/${window.WHATSAPP}?text=${encodeURIComponent(msg)}`); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(msg) : Promise.reject()).then(
      () => toast("Pedido copiado! Abrindo a página de pedidos…"), () => toast("Abrindo a página de pedidos…"));
    setTimeout(() => open_(window.ORDER_LINK), 900);
  });
  function open_(url) { window.open(url, "_blank", "noopener"); }

  $("#ano").textContent = new Date().getFullYear();
})();
