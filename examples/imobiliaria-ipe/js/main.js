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
    startPetals();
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
      setTimeout(ready, 250);
      setTimeout(() => intro.remove(), 1300);
    };
    const timer = setTimeout(leave, 1500);
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) =>
      window.addEventListener(ev, () => { clearTimeout(timer); leave(); }, { once: true, passive: true }));
  }

  /* ---------- Flores de ipê caindo (canvas) ---------- */
  function makeFlowerSprite(size, hue) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    const cx = size / 2;
    g.translate(cx, cx);
    for (let i = 0; i < 5; i++) {
      g.save();
      g.rotate((Math.PI * 2 * i) / 5);
      const grad = g.createLinearGradient(0, 0, 0, -cx);
      grad.addColorStop(0, `hsl(${hue - 6}, 92%, 38%)`);
      grad.addColorStop(.45, `hsl(${hue}, 96%, 50%)`);
      grad.addColorStop(1, `hsl(${hue + 6}, 98%, 70%)`);
      g.fillStyle = grad;
      g.beginPath();
      g.ellipse(0, -cx * .48, cx * .3, cx * .48, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    g.fillStyle = 'hsl(38, 80%, 28%)';
    g.beginPath(); g.arc(0, 0, cx * .16, 0, Math.PI * 2); g.fill();
    return c;
  }

  function petals(canvas, { count, maxSize, opacity, burst = false }) {
    const ctx = canvas.getContext('2d');
    const sprites = [44, 46, 48, 50].map((h) => makeFlowerSprite(64, h));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, raf = 0, visible = false;
    const wind = { x: 0, target: 0 };
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const spawn = (p, mode) => {
      p.size = 10 + Math.random() * maxSize;
      if (mode === 'burst') {               // explosão inicial a partir do centro
        p.x = w / 2; p.y = h * .45;
        const a = Math.random() * Math.PI * 2, s = 3 + Math.random() * 7;
        p.vx = Math.cos(a) * s; p.vy = Math.sin(a) * s - 2;
      } else {
        p.x = Math.random() * w;
        p.y = mode === 'scatter' ? Math.random() * h : -p.size - Math.random() * 80;
        p.vx = -.3 + Math.random() * .6;
        p.vy = .35 + Math.random() * .7 + p.size / 60;
      }
      p.rot = Math.random() * Math.PI * 2;
      p.vr = (-.5 + Math.random()) * .03;
      p.flip = Math.random() * Math.PI * 2;
      p.vf = .01 + Math.random() * .03;
      p.sprite = sprites[(Math.random() * sprites.length) | 0];
      p.alpha = (.55 + Math.random() * .45) * opacity;
      return p;
    };

    resize();
    const flowers = Array.from({ length: count }, () => spawn({}, burst ? 'burst' : 'scatter'));

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      wind.x += (wind.target - wind.x) * .02;
      for (const p of flowers) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 16000) {                      // o mouse sopra as flores
          const f = (1 - d2 / 16000) * 1.6, d = Math.sqrt(d2 + 1);
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f * .4;
        }
        p.vx *= .97;
        p.vy = p.vy < .3 + p.size / 70 ? p.vy + .06 : p.vy * .985;
        p.x += p.vx + wind.x + Math.sin(p.flip) * .4;
        p.y += p.vy;
        p.rot += p.vr; p.flip += p.vf;
        if (p.y > h + p.size || p.x < -80 || p.x > w + 80) spawn(p, 'top');
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, .55 + Math.abs(Math.cos(p.flip)) * .45);   // flor girando no ar
        ctx.drawImage(p.sprite, -p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      }
      raf = visible ? requestAnimationFrame(tick) : 0;
    };

    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    }).observe(canvas);

    window.addEventListener('resize', resize);
    const host = canvas.parentElement;
    host.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      wind.target = ((e.clientX - r.left) / r.width - .5) * 1.2;
    });
    host.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; wind.target = 0; });
  }

  function startPetals() {
    if (reduceMotion) return;
    const small = window.innerWidth < 700;
    petals($('.hero .petals'), { count: small ? 22 : 44, maxSize: 26, opacity: 1, burst: !seen });
    $$('.petals-soft').forEach((c) => petals(c, { count: small ? 10 : 18, maxSize: 20, opacity: .55 }));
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
