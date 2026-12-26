// Dr. Sorriso: interações do site
(function () {
  'use strict';

  var WHATSAPP = '5595991130885';

  // Ano no rodapé
  document.getElementById('year').textContent = new Date().getFullYear();

  // Header com fundo ao rolar; no celular, o botão flutuante só aparece depois do botão principal
  var header = document.getElementById('header'), hero = document.getElementById('inicio');
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 30);
    document.body.classList.toggle('desceu', window.scrollY > hero.offsetHeight * 0.55);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menu mobile
  var toggle = document.getElementById('menuToggle');
  var menu = document.getElementById('menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  toggle.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  menu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // Entrada dos blocos ao rolar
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

  // Formulário de agendamento -> WhatsApp
  var form = document.getElementById('bookingForm');
  var error = document.getElementById('formError');
  var ABERTURA = {
    'Urgência': 'Olá! Estou com uma urgência e preciso de atendimento na Clínica Dr. Sorriso.',
    'Manutenção do aparelho': 'Olá! Quero saber o dia da manutenção do aparelho e marcar o meu horário na Clínica Dr. Sorriso.'
  };
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var nome = form.nome.value.trim();
    var tel = form.telefone.value.trim();
    var digits = tel.replace(/\D/g, '');

    if (nome.length < 2) { error.textContent = 'Informe seu nome.'; form.nome.focus(); return; }
    if (digits.length < 10 || digits.length > 13) { error.textContent = 'Informe um telefone válido com DDD.'; form.telefone.focus(); return; }
    error.textContent = '';

    var msg = (ABERTURA[form.tratamento.value] || 'Olá! Quero marcar um horário na Clínica Dr. Sorriso.') + '\n\n' +
      'Nome: ' + nome + '\n' +
      'Telefone: ' + tel + '\n' +
      'Tratamento: ' + form.tratamento.value + '\n' +
      'Quando: ' + form.quando.value + '\n' +
      'Período: ' + form.periodo.value;

    window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });
})();
