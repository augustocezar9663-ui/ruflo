// Dr. Sorriso: animações (logo escrito que vira o letreiro da fachada, tela que se
// abre num sorriso, amanhecer com o sol no mouse, cards 3D, botões magnéticos,
// contadores e a fachada que amanhece com a rolagem). Sem bibliotecas externas.
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var body = document.body;
  var SVG = 'http://www.w3.org/2000/svg';
  function byId(id) { return document.getElementById(id); }
  function limit(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function ease(rate, dt) { return 1 - Math.pow(1 - rate, dt * 60); } // mesma velocidade em 30, 60 ou 144 Hz
  function smooth(t) { t = limit(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2; }

  // ---------- Letreiro em relevo: o logo empilhado no eixo Z ----------
  var hero = byId('inicio'), sign = byId('toothScene'), depth = byId('signDepth');
  for (var z = 13; z >= 1; z--) {
    var layer = document.createElementNS(SVG, 'svg'), use = document.createElementNS(SVG, 'use');
    layer.setAttribute('viewBox', '-10 -335 1020 560');
    use.setAttribute('href', '#logotipo');
    layer.style.transform = 'translateZ(' + (-z * 1.9) + 'px)';
    layer.style.fill = 'hsl(212, 15%, ' + (80 - z * 3).toFixed(0) + '%)';
    layer.appendChild(use);
    depth.appendChild(layer);
  }

  // ---------- Abertura ----------
  var pre = byId('preloader'), logo = byId('preLogo');
  var opened = null, placed = null; // horários (ms) em que a tela abriu e em que o letreiro pousou
  function place() {
    if (placed !== null) return;
    placed = performance.now();
    body.classList.add('placa');
  }
  function open() {
    if (opened !== null) return;
    opened = performance.now();
    body.classList.add('loaded');
    if (reduce || !pre) { place(); if (pre) pre.remove(); return; }
    pre.classList.add('done');

    var from = logo.getBoundingClientRect(), to = sign.getBoundingClientRect(), flies = window.scrollY < innerHeight / 2;
    var top = byId('preTop'), bottom = byId('preBottom'), lineTop = byId('preLineTop'), lineBottom = byId('preLineBottom'), t0 = null;
    requestAnimationFrame(function frame(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / 1350);
      var mid = smooth(p / 0.8), corner = smooth((p - 0.22) / 0.78), fly = smooth((p - 0.06) / 0.94); // o meio abre antes dos cantos
      var y1 = 62 - corner * 84, c1 = 88 - mid * 178, y2 = 62 + corner * 62, c2 = 88 + mid * 104;
      top.setAttribute('d', 'M0 0H100V' + y1 + 'Q50 ' + c1 + ' 0 ' + y1 + 'Z');
      bottom.setAttribute('d', 'M0 100H100V' + y2 + 'Q50 ' + c2 + ' 0 ' + y2 + 'Z');
      lineTop.setAttribute('d', 'M0 ' + y1 + 'Q50 ' + c1 + ' 100 ' + y1);
      lineBottom.setAttribute('d', 'M0 ' + y2 + 'Q50 ' + c2 + ' 100 ' + y2);
      if (flies) {
        logo.style.transform = 'translate(' + (to.left - from.left) * fly + 'px,' + (to.top - from.top) * fly + 'px) scale(' + (1 + (to.width / from.width - 1) * fly) + ')';
      } else logo.style.opacity = 1 - fly;
      if (p < 1) { requestAnimationFrame(frame); return; }
      place();
      pre.classList.add('fim');
      setTimeout(function () { pre.remove(); }, 450);
    });
  }
  if (reduce || !pre) {
    open();
  } else {
    var written = false, loaded = document.readyState === 'complete';
    var go = function () { if (written && loaded) open(); };
    setTimeout(function () { written = true; go(); }, 2700);   // tempo da escrita do logo
    if (!loaded) window.addEventListener('load', function () { loaded = true; go(); });
    setTimeout(open, 5500);                 // nunca prende o visitante
    pre.addEventListener('click', open);    // clique pula a abertura
  }

  // ---------- Atraso escalonado nos grids ----------
  [['.feature-cards', 3], ['.services', 3], ['.gallery', 4], ['.team', 3]].forEach(function (g) {
    document.querySelectorAll(g[0]).forEach(function (grid) {
      Array.prototype.forEach.call(grid.children, function (el, n) { el.style.transitionDelay = (n % g[1]) * 0.12 + 's'; });
    });
  });

  // ---------- Contadores ----------
  function countUp(el) {
    var target = parseFloat(el.dataset.count), dec = parseInt(el.dataset.decimals || '0', 10);
    var prefix = el.dataset.prefix || '', suffix = el.dataset.suffix || '', t0 = null;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / 1800), e = 1 - Math.pow(1 - p, 4);
      el.textContent = prefix + (target * e).toFixed(dec).replace('.', ',') + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (!reduce && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    document.querySelectorAll('[data-count]').forEach(function (c) { cio.observe(c); });
  }

  if (reduce) return; // daqui pra baixo só movimento

  // ---------- Amanhecer: o sol nasce, ilumina o letreiro e depois segue o mouse ----------
  var sun = byId('sun'), dawn = byId('dawn'), star = byId('star'), shadow = byId('signShadow'), woodShadow = byId('woodShadow');
  var W = 1, H = 1, signX = 0, signY = 0, size = 1;   // centro do letreiro em relação ao centro do hero
  var mouse = null, px = 0.34, py = -0.42, ry = 0, rx = 0, last = performance.now();
  function measure() {
    var h = hero.getBoundingClientRect(), v = sign.parentNode.getBoundingClientRect();
    W = h.width; H = h.height; size = sign.offsetWidth / 640;
    signX = (v.left + v.width / 2 - h.left) / W - 0.5; signY = (v.top + v.height / 2 - h.top) / H - 0.5;
  }
  measure();
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  (function light() {
    requestAnimationFrame(light);
    var now = performance.now(), t = now / 1000, dt = Math.min(0.1, (now - last) / 1000), k = ease(0.06, dt), kr = ease(0.07, dt);
    last = now;
    if (window.scrollY > H) return;
    var rise = opened === null ? 0 : smooth((now - opened - 350) / 3400);              // 0 noite, 1 dia
    var swing = placed === null ? 0 : smooth((now - placed) / 1800);                   // o letreiro só gira depois de pousar
    px += ((mouse ? Math.max(mouse.x, -0.06) : 0.34 + Math.sin(t / 5) * 0.07) - px) * k; // o sol não passa por cima do texto
    py += ((mouse ? mouse.y : -0.42 + Math.cos(t / 6) * 0.07) - py) * k;
    ry += ((mouse ? mouse.x * 26 : Math.sin(t / 2.4) * 12) - ry) * kr;
    rx += ((mouse ? mouse.y * -16 : Math.cos(t / 3.1) * 4) - rx) * kr;
    var x = px + (0.5 - px) * (1 - rise), y = py + (0.72 - py) * (1 - rise);
    var vx = (signX - x) * W, vy = (signY - y) * H, d = Math.hypot(vx, vy) || 1, len = 46 * size * Math.min(1, d / (0.5 * Math.max(W, 700)));
    sun.style.transform = 'translate(' + (x * W).toFixed(1) + 'px,' + (y * H).toFixed(1) + 'px)';
    dawn.style.opacity = (0.9 * (1 - rise)).toFixed(3);
    star.style.opacity = limit(1 - rise * 1.7, 0, 1).toFixed(3);
    sign.style.transform = 'rotateY(' + (ry * swing).toFixed(2) + 'deg) rotateX(' + (rx * swing).toFixed(2) + 'deg)';
    shadow.style.transform = 'translate(' + (vx / d * len).toFixed(1) + 'px,' + (vy / d * len + 5 * size).toFixed(1) + 'px)';
    woodShadow.style.transform = 'translate(' + (-vx / d * 15).toFixed(1) + 'px,' + (-vy / d * 15).toFixed(1) + 'px)'; // o texto está girado 180 graus
  })();

  // ---------- Rolagem: progresso, header e fachada que amanhece ----------
  var progress = byId('progress'), header = byId('header'), menu = byId('menu');
  var facade = byId('facade'), day = -1, lastY = window.scrollY, ticking = false;
  facade.classList.remove('dia');
  function onScroll() {
    var y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    header.classList.toggle('hide', y > lastY && y > 400 && !menu.classList.contains('open'));
    lastY = y;
    var r = facade.parentNode.getBoundingClientRect(), h = innerHeight;
    var n = limit((h - r.height * 0.7 - r.top) / (h * 0.57 - r.height * 0.2), 0, 1); // é noite até 70% da fachada aparecer; é dia logo depois de ela centralizar
    if (n !== day) {
      day = n;
      facade.style.setProperty('--d', n.toFixed(3));
      facade.classList.toggle('dia', n > 0.7);
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if (!finePointer) return; // efeitos de mouse só no computador

  // ---------- Luz que segue o cursor (no topo, o próprio sol segue) ----------
  var glow = byId('cursorGlow'), gx = 0, gy = 0, tx = 0, ty = 0, before = performance.now();
  window.addEventListener('mousemove', function (e) {
    tx = e.clientX; ty = e.clientY;
    var h = hero.getBoundingClientRect(), over = ty < h.bottom;
    glow.classList.toggle('on', !over);
    mouse = over ? { x: tx / W - 0.5, y: (ty - h.top) / H - 0.5 } : null;
  });
  document.documentElement.addEventListener('mouseleave', function () { glow.classList.remove('on'); mouse = null; });
  (function follow() {
    var now = performance.now(), k = ease(0.12, Math.min(0.1, (now - before) / 1000));
    before = now; gx += (tx - gx) * k; gy += (ty - gy) * k;
    glow.style.transform = 'translate(' + (gx - 260).toFixed(1) + 'px,' + (gy - 260).toFixed(1) + 'px)';
    requestAnimationFrame(follow);
  })();

  // ---------- Cards com inclinação 3D e reflexo ----------
  var ENTRADA = 'opacity .9s ease, clip-path 1.2s cubic-bezier(.77, 0, .18, 1), box-shadow .3s, transform '; // o mouse em cima não corta a entrada do card
  document.querySelectorAll('.tilt').forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      var k = el.classList.contains('member') ? 4 : 10; // o card largo gira menos
      el.style.transition = ENTRADA + '.12s ease-out';
      el.style.transform = 'perspective(800px) rotateY(' + (x - 0.5) * k + 'deg) rotateX(' + (0.5 - y) * k + 'deg) translateY(-4px)';
      el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
    });
    el.addEventListener('mouseleave', function () {
      el.style.transition = ENTRADA + '.6s cubic-bezier(.2,.8,.2,1)';
      el.style.transform = '';
    });
  });

  // ---------- Botões magnéticos ----------
  document.querySelectorAll('.magnetic').forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.25 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.35 + 'px)';
    });
    el.addEventListener('mouseleave', function () { el.style.transform = ''; });
  });
})();
