/* Imobiliária Ipê — agendamento de atendimento via WhatsApp (sem servidor) */
(() => {
  'use strict';

  const WHATSAPP = '5569999115455';
  const DIAS_VISIVEIS = 6;
  const form = document.getElementById('booking');
  const dayList = document.getElementById('day-list');
  const done = form.querySelector('.booking-done');
  const assuntos = { alugar: 'Quero alugar um imóvel', anunciar: 'Quero anunciar meu imóvel para locação', 'comprar-vender': 'Quero comprar ou vender um imóvel' };

  /* Próximos dias úteis (segunda a sábado) */
  const semana = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' });
  const extenso = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  const dias = [];
  for (let d = new Date(), i = 0; dias.length < DIAS_VISIVEIS && i < 14; i++) {
    d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    if (d.getDay() !== 0) dias.push(d);
  }
  dayList.innerHTML = dias.map((d, i) => `
    <label>
      <input type="radio" name="dia" value="${extenso.format(d)}" ${i === 0 ? 'required' : ''} aria-label="${extenso.format(d)}">
      <span><small>${i === 0 ? 'amanhã' : semana.format(d).replace('.', '')}</small><b>${d.getDate()}</b></span>
    </label>`).join('');

  /* Máscara de telefone: (69) 9 9911-5455 */
  const tel = form.elements.telefone;
  tel.addEventListener('input', () => {
    const n = tel.value.replace(/\D/g, '').slice(0, 11);
    let out = n;
    if (n.length > 2) out = `(${n.slice(0, 2)}) ${n.slice(2)}`;
    if (n.length > 3) out = `(${n.slice(0, 2)}) ${n.slice(2, 3)} ${n.slice(3)}`;
    if (n.length > 7) out = `(${n.slice(0, 2)}) ${n.slice(2, 3)} ${n.slice(3, 7)}-${n.slice(7)}`;
    tel.value = out;
  });

  /* Links "Agendar..." nos serviços já escolhem o assunto */
  document.querySelectorAll('[data-assunto]').forEach((a) => a.addEventListener('click', () => {
    const radio = form.querySelector(`input[name="assunto"][value="${a.dataset.assunto}"]`);
    if (radio) radio.checked = true;
    showError('assunto', false);
  }));

  function showError(name, show) {
    const el = document.getElementById({ assunto: 'err-assunto', dia: 'err-dia', periodo: 'err-periodo', nome: 'err-nome', telefone: 'err-tel' }[name]);
    if (el) el.hidden = !show;
    const field = form.elements[name];
    if (field && field.tagName === 'INPUT') field.setAttribute('aria-invalid', String(show));
  }

  function validate() {
    const data = new FormData(form);
    const erros = [];
    ['assunto', 'dia', 'periodo'].forEach((n) => { const bad = !data.get(n); showError(n, bad); if (bad) erros.push(n); });
    const nomeBad = (data.get('nome') || '').trim().length < 2;
    showError('nome', nomeBad); if (nomeBad) erros.push('nome');
    const telBad = (data.get('telefone') || '').replace(/\D/g, '').length < 10;
    showError('telefone', telBad); if (telBad) erros.push('telefone');
    return { data, erros };
  }

  // Esconde o erro enquanto a pessoa corrige (no 'change' o layout mudaria no meio do clique em Enviar)
  form.addEventListener('input', (e) => { if (e.target.name) showError(e.target.name, false); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { data, erros } = validate();
    if (erros.length) {
      const first = form.elements[erros[0]];
      (first instanceof RadioNodeList ? first[0] : first)?.focus();
      return;
    }
    const linhas = [
      'Olá! Gostaria de agendar um atendimento com a Imobiliária Ipê.',
      '',
      `*Assunto:* ${assuntos[data.get('assunto')]}`,
      `*Dia:* ${data.get('dia')}`,
      `*Período:* ${data.get('periodo')}`,
      `*Nome:* ${data.get('nome').trim()}`,
      `*WhatsApp:* ${data.get('telefone')}`
    ];
    const obs = (data.get('obs') || '').trim();
    if (obs) linhas.push(`*Observação:* ${obs}`);
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(linhas.join('\n'))}`, '_blank', 'noopener');
    done.hidden = false;
    done.focus();
  });

  document.getElementById('booking-again').addEventListener('click', () => {
    form.reset();
    done.hidden = true;
    form.querySelector('input[name="assunto"]').focus();
  });
})();
