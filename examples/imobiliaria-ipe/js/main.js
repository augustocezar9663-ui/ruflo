/* Imobiliária Ipê — abertura, animações e navegação */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  $('#ano').textContent = new Date().getFullYear();

  // Foto que não carrega some e deixa o fundo em degradê no lugar
  document.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG') e.target.style.visibility = 'hidden';
  }, true);

  /* ---------- Abertura ---------- */
  const intro = $('.intro');
  let introDone = false;
  const ready = () => {
    if (introDone) return;
    introDone = true;
    root.classList.add('is-ready');
  };
  const seen = sessionStorage.getItem('ipe-intro');
  if (reduceMotion || seen) {
    intro.classList.add('is-skipped');
    ready();
  } else {
    sessionStorage.setItem('ipe-intro', '1');
    const leave = () => {
      if (intro.classList.contains('is-leaving')) return;
      intro.classList.add('is-leaving');
      setTimeout(ready, 200);
      setTimeout(() => intro.remove(), 1200);
    };
    const timer = setTimeout(leave, 1900);
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) =>
      window.addEventListener(ev, () => { clearTimeout(timer); leave(); }, { once: true, passive: true }));
  }

  /* ---------- Manifesto: palavras que acendem ---------- */
  const scrub = $('.scrub');
  const destaque = ['simples', 'passo', 'valor', 'prazo'];
  scrub.setAttribute('aria-label', scrub.textContent.trim());
  scrub.innerHTML = scrub.textContent.trim().split(/\s+/).map((w) => {
    const hl = destaque.includes(w.toLowerCase().replace(/[^\p{L}]/gu, ''));
    return `<span class="w${hl ? ' hl' : ''}" aria-hidden="true">${w}</span>`;
  }).join(' ');
  const scrubWords = $$('.w', scrub);

  /* ---------- Galeria horizontal ---------- */
  const hs = $('.hscroll');
  const hsSticky = $('.hscroll-sticky');
  const hsTrack = $('.hscroll-track');
  const hsPanels = $$('.hpanel');
  const setHsMode = () => hs.classList.toggle('is-static', reduceMotion || window.innerWidth < 860);
  setHsMode();
  window.addEventListener('resize', setHsMode);

  /* ---------- Rolagem: um único loop ---------- */
  const parallaxEls = $$('[data-parallax]');
  const nav = $('.nav');
  const steps = $('.steps');
  const stepLine = $('.step-line');
  const stepItems = $$('.step-list li');
  let lastY = window.scrollY, ticking = false;

  const onScroll = () => {
    const y = window.scrollY, vh = window.innerHeight;
    nav.classList.toggle('is-solid', y > 40);
    nav.classList.toggle('is-hidden', y > vh && y > lastY + 2 && !nav.contains(document.activeElement));
    if (y < lastY - 2) nav.classList.remove('is-hidden');
    lastY = y;

    if (!reduceMotion && y < vh * 1.2) {
      for (const el of parallaxEls) el.style.transform = `translate3d(0, ${y * parseFloat(el.dataset.parallax)}px, 0)`;
    }

    // manifesto
    const mr = scrub.getBoundingClientRect();
    const mp = reduceMotion ? 1 : clamp01((vh * .8 - mr.top) / (mr.height + vh * .35));
    const lit = Math.round(mp * scrubWords.length);
    scrubWords.forEach((w, i) => w.classList.toggle('on', i < lit));

    // galeria horizontal
    if (!hs.classList.contains('is-static')) {
      const r = hs.getBoundingClientRect();
      const p = clamp01(-r.top / (hs.offsetHeight - vh));
      const dist = hsTrack.scrollWidth - hsSticky.clientWidth;
      hsTrack.style.transform = `translate3d(${-p * dist}px, 0, 0)`;
      hs.style.setProperty('--hp', p.toFixed(3));
      const mid = window.innerWidth / 2;
      for (const panel of hsPanels) {
        const pr = panel.getBoundingClientRect();
        panel.style.setProperty('--px', `${((pr.left + pr.width / 2 - mid) / window.innerWidth) * -6}%`);
      }
    }

    // passos
    if (steps) {
      const r = steps.getBoundingClientRect();
      const p = clamp01((vh * .85 - r.top) / (r.height + vh * .1));
      stepLine.style.setProperty('--p', p.toFixed(3));
      stepItems.forEach((li, i) => li.classList.toggle('is-lit', p >= (i + .3) / stepItems.length));
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Títulos revelados linha a linha ---------- */
  function splitLines(el) {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
    const lines = [];
    let top = null;
    $$('.w', el).forEach((s) => {
      if (s.offsetTop !== top) { lines.push([]); top = s.offsetTop; }
      lines[lines.length - 1].push(s.textContent);
    });
    el.innerHTML = lines
      .map((l, i) => `<span class="line" aria-hidden="true" style="--i:${i}"><span>${l.join(' ')}</span></span>`)
      .join('');
  }

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }
  }, { threshold: .18, rootMargin: '0px 0px -6% 0px' });

  // Um elemento 100% recortado por clip-path nunca "intersecta": observa o pai.
  const curtainIO = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      $$(':scope > .curtain', e.target).forEach((c) => c.classList.add('is-in'));
      curtainIO.unobserve(e.target);
    }
  }, { threshold: .2 });

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    $$('.reveal-text').forEach((el) => { splitLines(el); io.observe(el); });
    $$('.reveal').forEach((el) => io.observe(el));
    $$('.curtain').forEach((el) => curtainIO.observe(el.parentElement));
    $$('.service-list, .step-list').forEach((list) =>
      [...list.children].forEach((c, i) => c.style.setProperty('--d', `${i * .12}s`)));
  });

  /* ---------- Brilho que segue o cursor e botões magnéticos ---------- */
  if (finePointer && !reduceMotion) {
    $$('.spot').forEach((el) => el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    }));
    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px, ${(e.clientY - r.top - r.height / 2) * .32}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Menu mobile + link ativo ---------- */
  const toggle = $('.nav-toggle');
  const menu = $('#menu');
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  $$('a', menu).forEach((a) => a.addEventListener('click', () => {
    menu.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false');
  }));

  const links = new Map($$('a', menu).map((a) => [a.getAttribute('href').slice(1), a]));
  const sectionObserver = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) links.forEach((a, id) => a.classList.toggle('is-active', id === e.target.id));
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((_, id) => { const s = document.getElementById(id); if (s) sectionObserver.observe(s); });
})();
