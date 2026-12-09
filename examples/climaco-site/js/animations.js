// Climaco — animações (intro, parallax do dente, brilhos, cards 3D,
// botões magnéticos, contadores, progresso). Sem bibliotecas externas.
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var body = document.body;

  // ---------- Intro ----------
  var pre = document.getElementById('preloader');
  var started = performance.now();
  var introDone = false;
  function finishIntro() {
    if (introDone) return;
    introDone = true;
    if (pre) pre.classList.add('done');
    body.classList.add('loaded');
    setTimeout(function () { if (pre) pre.remove(); }, 1200);
  }
  if (reduce) {
    finishIntro();
  } else {
    var go = function () { setTimeout(finishIntro, Math.max(0, 1700 - (performance.now() - started))); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
    setTimeout(finishIntro, 4000);                       // nunca prende o visitante
    if (pre) pre.addEventListener('click', finishIntro);  // clique pula a intro
  }

  // ---------- Atraso escalonado nos grids ----------
  ['.feature-cards', '.services', '.gallery', '.team'].forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (grid) {
      Array.prototype.forEach.call(grid.children, function (el, i) {
        el.style.transitionDelay = (i % 4) * 0.12 + 's';
      });
    });
  });

  // ---------- Contadores ----------
  function countUp(el) {
    var target = parseFloat(el.dataset.count), dec = parseInt(el.dataset.decimals || '0', 10), prefix = el.dataset.prefix || '', suffix = el.dataset.suffix || '';
    if (reduce) return;
    var t0 = null, dur = 1800;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = prefix + (target * e).toFixed(dec).replace('.', ',') + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  if (reduce) return; // daqui pra baixo só movimento

  // ---------- Brilhos subindo ao redor do dente ----------
  var sparkles = document.getElementById('sparkles');
  if (sparkles) {
    for (var i = 0; i < 22; i++) {
      var s = document.createElement('i');
      if (i % 5 === 0) s.className = 'star';
      s.style.left = (15 + Math.random() * 70) + '%';
      s.style.top = (40 + Math.random() * 50) + '%';
      s.style.setProperty('--d', (4 + Math.random() * 5).toFixed(2) + 's');
      s.style.setProperty('--delay', (Math.random() * 6).toFixed(2) + 's');
      s.style.setProperty('--x', ((Math.random() - 0.5) * 60).toFixed(0) + 'px');
      sparkles.appendChild(s);
    }
  }

  // ---------- Janelas da cidade piscando ----------
  var sky = document.getElementById('skyline');
  if (sky) {
    var ns = 'http://www.w3.org/2000/svg';
    var towers = [[560, 120, 70], [640, 40, 54], [700, 180, 90], [800, 90, 64], [1180, 150, 80], [1270, 60, 70], [1350, 200, 90], [1090, 240, 80], [480, 260, 70]];
    for (var k = 0; k < 46; k++) {
      var t = towers[k % towers.length];
      var r = document.createElementNS(ns, 'rect');
      r.setAttribute('x', t[0] + 4 + Math.floor(Math.random() * ((t[2] - 10) / 14)) * 14);
      r.setAttribute('y', t[1] + 5 + Math.floor(Math.random() * 14) * 18);
      r.setAttribute('width', 4); r.setAttribute('height', 6);
      r.setAttribute('fill', k % 3 ? '#e6d2a8' : '#ffffff');
      r.setAttribute('class', 'twinkle');
      r.style.setProperty('--t', (2 + Math.random() * 4).toFixed(2) + 's');
      r.style.setProperty('--delay', (Math.random() * 5).toFixed(2) + 's');
      sky.insertBefore(r, sky.lastElementChild);
    }
  }

  // ---------- Rolagem: progresso, header, parallax ----------
  var progress = document.getElementById('progress');
  var header = document.getElementById('header');
  var ctaImg = document.querySelector('#ctaPhoto img');
  var hero = document.querySelector('.hero');
  var skyline = sky;
  var lastY = window.scrollY, ticking = false;
  function onScroll() {
    var y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    header.classList.toggle('hide', y > lastY && y > 400 && !document.getElementById('menu').classList.contains('open'));
    lastY = y;
    if (y < innerHeight && skyline) skyline.style.transform = 'translateY(' + y * 0.25 + 'px)';
    if (ctaImg) {
      var r = ctaImg.parentElement.getBoundingClientRect();
      var p = 1 - (r.top + r.height) / (innerHeight + r.height);
      if (p > -0.1 && p < 1.1) ctaImg.style.transform = 'scale(' + (1.3 - p * 0.18) + ') translateY(' + (p - 0.5) * -30 + 'px)';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if (!finePointer) return; // efeitos de mouse só no computador

  // ---------- Brilho que segue o cursor + parallax 3D do dente ----------
  var glow = document.getElementById('cursorGlow');
  var tooth = document.getElementById('toothScene');
  var gx = 0, gy = 0, tx = 0, ty = 0;
  window.addEventListener('mousemove', function (e) {
    tx = e.clientX; ty = e.clientY;
    glow.classList.add('on');
    if (tooth && e.clientY < hero.offsetHeight) {
      var dx = (e.clientX / innerWidth - 0.5), dy = (e.clientY / innerHeight - 0.5);
      tooth.style.transform = 'perspective(900px) rotateY(' + dx * 18 + 'deg) rotateX(' + -dy * 14 + 'deg) translate(' + dx * 14 + 'px,' + dy * 10 + 'px)';
    }
  });
  document.addEventListener('mouseleave', function () { glow.classList.remove('on'); });
  (function follow() {
    gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
    glow.style.transform = 'translate(' + (gx - 260) + 'px,' + (gy - 260) + 'px)';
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
