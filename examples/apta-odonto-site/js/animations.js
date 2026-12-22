// Apta Odonto: animações (abertura com ripas, letreiro em relevo, luz que segue o
// mouse, fachada que anoitece, cards 3D, botões magnéticos, contadores).
// Sem bibliotecas externas.
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var body = document.body;
  var SVG = 'http://www.w3.org/2000/svg';
  function byId(id) { return document.getElementById(id); }

  // ---------- Letreiro em relevo: o símbolo empilhado no eixo Z ----------
  var depth = byId('signDepth');
  if (depth) {
    for (var z = 15; z >= 1; z--) {
      var layer = document.createElementNS(SVG, 'svg'), use = document.createElementNS(SVG, 'use');
      layer.setAttribute('viewBox', '0 0 400 451');
      use.setAttribute('href', '#dente');
      layer.style.transform = 'translateZ(' + (-z * 2.4) + 'px)';
      layer.style.fill = z === 1 ? '#25b881' : 'hsl(156, 84%, ' + (16 - z * 0.62).toFixed(1) + '%)';
      layer.appendChild(use);
      depth.appendChild(layer);
    }
  }

  // ---------- Abertura ----------
  var pre = byId('preloader'), logo = byId('preLogo');
  var introDone = false;
  function finishIntro() {
    if (introDone) return;
    introDone = true;
    if (pre) pre.classList.add('done');
    body.classList.add('loaded');
    setTimeout(function () { if (pre) pre.remove(); }, 1900);
  }
  if (reduce || !pre) {
    finishIntro();
  } else {
    var slats = innerWidth < 700 ? 8 : 16;
    for (var i = 0; i < slats; i++) {
      var slat = document.createElement('span');
      slat.className = 'slat';
      slat.style.setProperty('--i', Math.abs(i - (slats - 1) / 2).toFixed(1)); // abre do meio para as pontas
      pre.appendChild(slat);
    }
    var written = false, loaded = document.readyState === 'complete';
    var go = function () { if (written && loaded) finishIntro(); };
    var write = function () { setTimeout(function () { written = true; go(); }, 2500); }; // tempo da escrita do logo
    if (logo && !logo.complete) { logo.addEventListener('load', write); logo.addEventListener('error', write); } else write();
    if (!loaded) window.addEventListener('load', function () { loaded = true; go(); });
    setTimeout(finishIntro, 5500);                 // nunca prende o visitante
    pre.addEventListener('click', finishIntro);    // clique pula a abertura
  }

  // ---------- Atraso escalonado nos grids ----------
  ['.feature-cards', '.services', '.gallery', '.team', '.quotes'].forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (grid) {
      var cols = sel === '.services' || sel === '.quotes' || sel === '.feature-cards' ? 3 : 4;
      Array.prototype.forEach.call(grid.children, function (el, n) { el.style.transitionDelay = (n % cols) * 0.12 + 's'; });
    });
  });

  // ---------- Contadores ----------
  function countUp(el) {
    var target = parseFloat(el.dataset.count), dec = parseInt(el.dataset.decimals || '0', 10);
    var prefix = el.dataset.prefix || '', suffix = el.dataset.suffix || '', t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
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

  // ---------- Poeira na luz dos spots ----------
  var sparkles = byId('sparkles');
  if (sparkles) {
    for (var k = 0; k < 26; k++) {
      var s = document.createElement('i');
      s.style.left = (18 + Math.random() * 64) + '%';
      s.style.top = (Math.random() * 70) + '%';
      s.style.setProperty('--s', (1.5 + Math.random() * 2.5).toFixed(1) + 'px');
      s.style.setProperty('--o', (0.25 + Math.random() * 0.55).toFixed(2));
      s.style.setProperty('--d', (8 + Math.random() * 9).toFixed(1) + 's');
      s.style.setProperty('--delay', (-Math.random() * 14).toFixed(1) + 's');
      s.style.setProperty('--x', ((Math.random() - 0.5) * 90).toFixed(0) + 'px');
      s.style.setProperty('--y', (50 + Math.random() * 110).toFixed(0) + 'px');
      sparkles.appendChild(s);
    }
  }

  // ---------- Rolagem: progresso, header e fachada que anoitece ----------
  var progress = byId('progress'), header = byId('header'), menu = byId('menu');
  var facade = byId('facade'), hero = byId('inicio'), night = -1;
  var lastY = window.scrollY, ticking = false;
  if (facade) facade.classList.remove('lit');
  function onScroll() {
    var y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    header.classList.toggle('hide', y > lastY && y > 400 && !menu.classList.contains('open'));
    lastY = y;
    if (facade) {
      var r = facade.parentNode.getBoundingClientRect();
      var p = (innerHeight - r.top) / (innerHeight + r.height);            // 0 entrando, 1 saindo
      var n = Math.min(1, Math.max(0, (p - 0.2) / 0.27));
      if (Math.abs(n - night) > 0.004 || n === 0 || n === 1) {
        night = n;
        facade.style.setProperty('--n', n.toFixed(3));
        facade.classList.toggle('lit', n > 0.62);
      }
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if (!finePointer) return; // efeitos de mouse só no computador

  // ---------- Luz que segue o cursor + relevo e sombra do letreiro ----------
  var glow = byId('cursorGlow'), sign = byId('toothScene'), shadow = byId('signShadow');
  var wall = byId('wall'), screen = byId('slats'), cone = document.querySelector('.cone');
  var gx = 0, gy = 0, tx = 0, ty = 0, dx = 0, dy = 0, cx = 0, cy = 0;
  window.addEventListener('mousemove', function (e) {
    tx = e.clientX; ty = e.clientY;
    glow.classList.add('on');
    dx = e.clientX / innerWidth - 0.5; dy = e.clientY / innerHeight - 0.5;
  });
  document.addEventListener('mouseleave', function () { glow.classList.remove('on'); });
  (function follow() {
    gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
    glow.style.transform = 'translate(' + (gx - 260).toFixed(1) + 'px,' + (gy - 260).toFixed(1) + 'px)';
    if (sign && window.scrollY < hero.offsetHeight && (Math.abs(dx - cx) > 0.0005 || Math.abs(dy - cy) > 0.0005)) {
      cx += (dx - cx) * 0.09; cy += (dy - cy) * 0.09;
      sign.style.transform = 'rotateY(' + (cx * 26).toFixed(2) + 'deg) rotateX(' + (-cy * 18).toFixed(2) + 'deg)';
      shadow.style.transform = 'translate(' + (cx * -46).toFixed(1) + 'px,' + (cy * -26).toFixed(1) + 'px)';
      cone.style.transform = 'rotate(' + (cx * -9).toFixed(2) + 'deg)';
      wall.style.transform = 'translateX(' + (cx * 14).toFixed(1) + 'px)';
      screen.style.transform = 'translateX(' + (cx * -34).toFixed(1) + 'px)'; // ripas mais perto: andam mais
    }
    requestAnimationFrame(follow);
  })();

  // ---------- Cards com inclinação 3D e reflexo ----------
  document.querySelectorAll('.tilt').forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.transition = 'transform .12s ease-out';
      el.style.transform = 'perspective(800px) rotateY(' + (x - 0.5) * 10 + 'deg) rotateX(' + (0.5 - y) * 10 + 'deg) translateY(-4px)';
      el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
    });
    el.addEventListener('mouseleave', function () {
      el.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)';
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
