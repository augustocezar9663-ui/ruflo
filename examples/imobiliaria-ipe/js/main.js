/* Imobiliária Ipê — interações e animações */
(() => {
  'use strict';

  const WHATSAPP = '5569999115455';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  document.documentElement.classList.add('js');
  document.getElementById('ano').textContent = new Date().getFullYear();

  // Foto que não carrega some e deixa o fundo em degradê no lugar
  document.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG') e.target.style.visibility = 'hidden';
  }, true);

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

  function petals(canvas, { count, maxSize, opacity }) {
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
    const spawn = (p, initial) => {
      p.size = 10 + Math.random() * maxSize;
      p.x = Math.random() * w;
      p.y = initial ? Math.random() * h : -p.size - Math.random() * 80;
      p.vy = .35 + Math.random() * .7 + p.size / 60;
      p.vx = -.3 + Math.random() * .6;
      p.rot = Math.random() * Math.PI * 2;
      p.vr = (-.5 + Math.random()) * .03;
      p.flip = Math.random() * Math.PI * 2;
      p.vf = .01 + Math.random() * .03;
      p.sprite = sprites[(Math.random() * sprites.length) | 0];
      p.alpha = (.55 + Math.random() * .45) * opacity;
      return p;
    };

    resize();
    const flowers = Array.from({ length: count }, () => spawn({}, true));

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      wind.x += (wind.target - wind.x) * .02;
      for (const p of flowers) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 16000) {                      // o mouse sopra as flores
          const f = (1 - d2 / 16000) * 1.6;
          p.vx += (dx / Math.sqrt(d2 + 1)) * f;
          p.vy += (dy / Math.sqrt(d2 + 1)) * f * .4;
        }
        p.vx *= .97;
        p.vy = Math.max(p.vy * .985, .3 + p.size / 70);
        p.x += p.vx + wind.x + Math.sin(p.flip) * .4;
        p.y += p.vy;
        p.rot += p.vr; p.flip += p.vf;
        if (p.y > h + p.size || p.x < -80 || p.x > w + 80) spawn(p, false);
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

  if (!reduceMotion) {
    const heroCanvas = document.querySelector('.hero .petals');
    // Flores começam a cair depois que o wordmark aparece
    setTimeout(() => petals(heroCanvas, { count: window.innerWidth < 700 ? 18 : 38, maxSize: 26, opacity: 1 }), 900);
    document.querySelectorAll('.petals-soft').forEach((c) => petals(c, { count: 16, maxSize: 20, opacity: .6 }));
  }

  /* ---------- Parallax + navegação sólida + linha dos passos ---------- */
  const parallaxEls = [...document.querySelectorAll('[data-parallax]')];
  const nav = document.querySelector('.nav');
  const steps = document.querySelector('.steps');
  const stepLine = document.querySelector('.step-line');
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-solid', y > 40);
    if (!reduceMotion && y < window.innerHeight * 1.2) {
      for (const el of parallaxEls) el.style.transform = `translate3d(0, ${y * parseFloat(el.dataset.parallax)}px, 0)`;
    }
    if (steps && stepLine) {
      const r = steps.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * .85 - r.top) / (r.height + window.innerHeight * .2)));
      stepLine.style.setProperty('--p', p.toFixed(3));
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Títulos revelados linha a linha ---------- */
  function splitLines(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
    const lines = [];
    let top = null;
    el.querySelectorAll('.w').forEach((s) => {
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

  const startReveals = () => {
    document.querySelectorAll('.reveal-text').forEach((el) => { splitLines(el); io.observe(el); });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    // Um elemento 100% recortado por clip-path nunca "intersecta": observa o pai.
    const curtainIO = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.querySelectorAll(':scope > .curtain').forEach((c) => c.classList.add('is-in'));
        curtainIO.unobserve(e.target);
      }
    }, { threshold: .2 });
    document.querySelectorAll('.curtain').forEach((el) => curtainIO.observe(el.parentElement));
    document.querySelectorAll('.service-list, .step-list').forEach((list) =>
      [...list.children].forEach((c, i) => c.style.setProperty('--d', `${i * .12}s`)));
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(startReveals);

  /* ---------- Vitrine de imóveis ---------- */
  const lista = document.getElementById('lista-imoveis');
  const vazio = document.getElementById('vazio');
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tipoNome = { casa: 'Casa', apartamento: 'Apartamento', comercial: 'Comercial' };

  function cardHTML(im) {
    const venda = im.finalidade === 'venda';
    const msg = encodeURIComponent(`Olá! Tenho interesse no imóvel "${im.titulo}" (${im.bairro}) que vi no site.`);
    const specs = [
      im.quartos ? plural(im.quartos, 'quarto', 'quartos') : null,
      plural(im.banheiros, 'banheiro', 'banheiros'),
      im.vagas ? plural(im.vagas, 'vaga', 'vagas') : null,
      `${im.area} m²`
    ].filter(Boolean);
    return `
      <article class="card reveal" data-tipo="${esc(im.tipo)}" data-finalidade="${esc(im.finalidade)}">
        <div class="card-media"><img src="${esc(im.foto)}" alt="${esc(im.titulo)}" loading="lazy"></div>
        <span class="card-tag ${venda ? 'venda' : ''}">${venda ? 'À venda' : 'Aluguel'} | ${tipoNome[im.tipo] || ''}</span>
        <div class="card-body">
          <p class="card-price">${brl.format(im.preco)}${venda ? '' : ' <small>/mês</small>'}</p>
          <h3 class="card-title">${esc(im.titulo)}</h3>
          <p class="card-place">${esc(im.bairro)}, Nova Mamoré</p>
          <ul class="card-specs">${specs.map((s) => `<li>${s}</li>`).join('')}</ul>
          <a class="btn btn-ghost card-cta" href="https://wa.me/${WHATSAPP}?text=${msg}" target="_blank" rel="noopener">Tenho interesse</a>
        </div>
      </article>`;
  }

  lista.innerHTML = (window.IMOVEIS || []).map(cardHTML).join('');
  const cards = [...lista.querySelectorAll('.card')];
  cards.forEach((c, i) => { c.style.setProperty('--d', `${(i % 3) * .1}s`); io.observe(c); });

  const matches = (card, filtro, finalidade) => {
    if (filtro === 'venda') return card.dataset.finalidade === 'venda';
    const okTipo = filtro === 'todos' || card.dataset.tipo === filtro;
    const okFin = !finalidade || card.dataset.finalidade === finalidade;
    return okTipo && okFin;
  };

  const filterButtons = [...document.querySelectorAll('.filters button')];
  function applyFilter(filtro, finalidade) {
    filterButtons.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.filter === filtro)));
    let shown = 0;
    cards.forEach((card) => {
      const ok = matches(card, filtro, finalidade);
      if (ok) shown++;
      if (ok && card.hidden) {
        card.hidden = false; card.classList.add('is-out');
        requestAnimationFrame(() => requestAnimationFrame(() => card.classList.remove('is-out')));
      } else if (!ok && !card.hidden) {
        card.classList.add('is-out');
        setTimeout(() => { if (card.classList.contains('is-out')) card.hidden = true; }, reduceMotion ? 0 : 380);
      }
    });
    vazio.hidden = shown > 0;
  }
  filterButtons.forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.filter)));

  document.getElementById('busca').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const finalidade = data.get('finalidade');
    const tipo = data.get('tipo');
    if (finalidade === 'venda' && tipo === 'todos') applyFilter('venda');
    else applyFilter(tipo, finalidade);
    document.getElementById('imoveis').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---------- Inclinação 3D nos cards e botões magnéticos ---------- */
  if (finePointer && !reduceMotion) {
    cards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });

    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Menu mobile + link ativo ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('menu');
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
    menu.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false');
  }));

  const links = new Map([...menu.querySelectorAll('a')].map((a) => [a.getAttribute('href').slice(1), a]));
  const sectionObserver = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) links.forEach((a, id) => a.classList.toggle('is-active', id === e.target.id));
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((_, id) => { const s = document.getElementById(id); if (s) sectionObserver.observe(s); });
})();
