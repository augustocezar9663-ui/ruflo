// Nova Odonto — interações do site
(function () {
  'use strict';

  var WHATSAPP = '5569999179072';

  // Ano no rodapé
  document.getElementById('year').textContent = new Date().getFullYear();

  // Header com fundo ao rolar
  var header = document.getElementById('header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 30); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menu mobile
  var toggle = document.getElementById('menuToggle');
  var menu = document.getElementById('menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  menu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });

  // Animação de entrada ao rolar
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('visible'); });
  }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Esfera de partículas (hero) — pontos rosé/cobre e creme, rosé claro nas bordas
  var canvas = document.getElementById('sphere');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var N = 1400, pts = [], golden = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var y = 1 - (i / (N - 1)) * 2, rad = Math.sqrt(1 - y * y), th = golden * i;
      pts.push([Math.cos(th) * rad, y, Math.sin(th) * rad]);
    }
    var w, h, dpr, angle = 0, visible = true;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      var R = Math.min(w, h) * 0.42, cx = w / 2, cy = h / 2;
      var ca = Math.cos(angle), sa = Math.sin(angle), tilt = 0.35, ct = Math.cos(tilt), st = Math.sin(tilt);
      for (var k = 0; k < N; k++) {
        var p = pts[k];
        var x = p[0] * ca - p[2] * sa, z = p[0] * sa + p[2] * ca;
        var y2 = p[1] * ct - z * st; z = p[1] * st + z * ct;
        var depth = (z + 1) / 2;                       // 0 = fundo, 1 = frente
        var edge = Math.sqrt(x * x + y2 * y2);          // ~1 na borda
        var color = edge > 0.93 && k % 3 === 0 ? '246,220,205' : (k % 4 === 0 ? '247,235,228' : '217,160,136');
        ctx.fillStyle = 'rgba(' + color + ',' + (0.12 + depth * 0.7).toFixed(3) + ')';
        var s = 0.6 + depth * 1.4;
        ctx.fillRect(cx + x * R, cy + y2 * R, s, s);
      }
    }
    function loop() {
      if (visible) { angle += 0.0025; draw(); }
      requestAnimationFrame(loop);
    }
    resize();
    window.addEventListener('resize', function () { resize(); draw(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(canvas);
    }
    if (reduceMotion) { draw(); } else { loop(); }
  }

  // Texto cinético desliza conforme a rolagem
  var kinetic = document.querySelector('.kinetic span');
  if (kinetic && !reduceMotion) {
    window.addEventListener('scroll', function () {
      var r = kinetic.parentElement.getBoundingClientRect();
      var progress = (window.innerHeight - r.top) / (window.innerHeight + r.height);
      if (progress > -0.2 && progress < 1.2) kinetic.style.transform = 'translateX(' + (-progress * 20) + '%)';
    }, { passive: true });
  }

  // Formulário de agendamento -> WhatsApp
  var form = document.getElementById('bookingForm');
  var error = document.getElementById('formError');
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var nome = form.nome.value.trim();
    var tel = form.telefone.value.trim();
    var digits = tel.replace(/\D/g, '');

    if (nome.length < 2) { error.textContent = 'Informe seu nome.'; form.nome.focus(); return; }
    if (digits.length < 10 || digits.length > 13) { error.textContent = 'Informe um telefone válido com DDD.'; form.telefone.focus(); return; }
    error.textContent = '';

    var msg = 'Olá! Gostaria de agendar uma consulta na Nova Odonto.\n\n' +
      'Nome: ' + nome + '\n' +
      'Telefone: ' + tel + '\n' +
      'Tratamento: ' + form.tratamento.value + '\n' +
      'Período: ' + form.periodo.value;

    window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });
})();
