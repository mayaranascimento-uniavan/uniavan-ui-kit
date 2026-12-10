// Tutoriais site behaviour: home list (from tutoriais.json) and screenshot viewer on tutorial pages.
(function () {
  'use strict';

  const LUPA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.3 15.3 20 20M10.5 7.5v6M7.5 10.5h6"/></svg>';
  const XIS = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M6 6l12 12M18 6 6 18"/></svg>';

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function aviso(msg) {
    const box = document.getElementById('aviso');
    box.textContent = msg;
    box.style.display = 'block';
  }

  // Accent-insensitive search: "avaliacao" finds "Avaliação".
  function normaliza(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  // The list lives in tutoriais.json so staff add tutorials without editing this page.
  async function lista() {
    const grade = document.getElementById('grade');
    if (!grade) return;
    const busca = document.getElementById('busca');
    const filtros = document.getElementById('filtros');
    const vazio = document.getElementById('vazio');
    const contagem = document.getElementById('contagem');
    const itens = [];
    let publico = '';

    function filtra() {
      // Every typed word must appear somewhere, in any order.
      const palavras = normaliza(busca.value).split(/\s+/).filter(Boolean);
      let n = 0;
      itens.forEach(function (li) {
        const ok = (!publico || li.dataset.publico === publico) &&
          palavras.every(function (p) { return li.dataset.busca.includes(p); });
        li.hidden = !ok;
        if (ok) n++;
      });
      vazio.hidden = n > 0;
      if (contagem) contagem.textContent = n === 1 ? '1 tutorial' : n + ' tutoriais';
    }

    let dados;
    try {
      const r = await fetch('tutoriais.json?v=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error('arquivo tutoriais.json não encontrado (HTTP ' + r.status + ')');
      const txt = await r.text();
      try { dados = JSON.parse(txt); } catch (e) { throw new Error('erro de digitação no tutoriais.json: ' + e.message); }
      if (!Array.isArray(dados)) throw new Error('o tutoriais.json precisa começar com [ e terminar com ]');
    } catch (e) {
      aviso('Não foi possível carregar a lista de tutoriais: ' + e.message + '.');
      return;
    }

    const faltando = [];
    dados.forEach(function (t, i) {
      const campos = ['arquivo', 'titulo', 'resumo', 'publico', 'sistema', 'atualizado'].filter(function (k) { return !t[k]; });
      if (campos.length) { faltando.push('item ' + (i + 1) + ' sem ' + campos.join(', ')); return; }
      const li = el('li', 'gp-card tu-item');
      li.dataset.publico = t.publico;
      li.dataset.busca = normaliza(t.titulo + ' ' + t.resumo + ' ' + t.publico + ' ' + t.sistema);
      const h3 = el('h3');
      const a = el('a', '', t.titulo);
      a.href = 'tutoriais/' + t.arquivo;
      h3.append(a);
      const rodape = el('p', 'tu-rodape');
      const ir = el('span', 'tu-ir', 'Ver passo a passo →');
      ir.setAttribute('aria-hidden', 'true');
      rodape.append(el('span', 'gp-muted', 'Atualizado em ' + t.atualizado), ir);
      li.append(el('p', 'tu-meta', t.publico + ' · ' + t.sistema), h3, el('p', '', t.resumo), rodape);
      grade.append(li);
      itens.push(li);
    });
    if (faltando.length) aviso('Tutorial não exibido, confira o tutoriais.json: ' + faltando.join('; ') + '.');

    ['', ...new Set(itens.map(function (li) { return li.dataset.publico; }))].sort().forEach(function (p) {
      const b = el('button', '', p || 'Todos');
      b.type = 'button';
      b.setAttribute('aria-pressed', p ? 'false' : 'true');
      b.addEventListener('click', function () {
        filtros.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        publico = p;
        filtra();
      });
      filtros.append(b);
    });
    busca.addEventListener('input', filtra);
    filtra();
  }

  // Screenshot viewer: shows the print with its numbered markers, large enough to read.
  // On phones it opens at real size and scrolls to the first marker; on wide screens it fits the window.
  function zoom() {
    const prints = document.querySelectorAll('.tu-print');
    if (!prints.length) return;

    const z = el('div', 'tu-zoom');
    z.setAttribute('role', 'dialog');
    z.setAttribute('aria-modal', 'true');
    z.setAttribute('aria-labelledby', 'tu-zoom-legenda');
    const barra = el('div', 'tu-zoom__barra');
    const texto = el('div', 'tu-zoom__texto');
    const legenda = el('p', 'tu-zoom__legenda');
    legenda.id = 'tu-zoom-legenda';
    const dica = el('p', 'tu-zoom__dica', 'Arraste para ver o resto do print.');
    texto.append(legenda, dica);
    const fechar = el('button', 'tu-zoom__fechar');
    fechar.type = 'button';
    fechar.innerHTML = XIS + '<span>Fechar</span>';
    fechar.setAttribute('aria-label', 'Fechar print ampliado');
    barra.append(texto, fechar);
    // Focusable so keyboard users can scroll a large print with the arrow keys.
    const area = el('div', 'tu-zoom__area');
    area.tabIndex = 0;
    area.setAttribute('aria-label', 'Print ampliado. Use as setas para rolar.');
    z.append(barra, area);
    document.body.append(z);

    let origem = null;

    function fecha() {
      z.classList.remove('aberto');
      document.body.classList.remove('tu-sem-rolagem');
      area.replaceChildren();
      if (origem) origem.focus();
    }

    function abre(print, botao) {
      origem = botao;
      const img = print.querySelector('img');
      legenda.textContent = print.dataset.legenda || img.alt;

      // Copy the print with its markers; marker positions come from ids, so carry them over as inline percentages.
      const copia = el('div', 'tu-zoom__print');
      const foto = el('img');
      foto.src = img.currentSrc || img.src;
      foto.alt = img.alt;
      copia.append(foto);
      const w0 = print.clientWidth, h0 = print.clientHeight;
      print.querySelectorAll('.tu-marca').forEach(function (m) {
        const c = m.cloneNode(true);
        c.removeAttribute('id');
        c.style.left = (m.offsetLeft / w0 * 100) + '%';
        c.style.top = (m.offsetTop / h0 * 100) + '%';
        c.style.width = (m.offsetWidth / w0 * 100) + '%';
        c.style.height = (m.offsetHeight / h0 * 100) + '%';
        copia.append(c);
      });
      area.replaceChildren(copia);

      z.classList.add('aberto');
      document.body.classList.add('tu-sem-rolagem');

      const est = getComputedStyle(area);
      const livre = area.clientWidth - parseFloat(est.paddingLeft) - parseFloat(est.paddingRight);
      const nat = img.naturalWidth || 1000;
      let w = nat < 700 ? Math.round(nat * 1.6) : nat;
      w = window.innerWidth >= 900 ? Math.min(w, livre) : Math.max(w, livre);
      copia.style.width = w + 'px';
      dica.hidden = w <= livre + 1;

      // Start with the first marker in view (matters on phones, where the print is wider than the screen).
      area.scrollTop = 0;
      area.scrollLeft = 0;
      const m1 = copia.querySelector('.tu-marca');
      if (m1 && !dica.hidden) {
        requestAnimationFrame(function () {
          const cx = copia.offsetLeft + m1.offsetLeft + m1.offsetWidth / 2;
          const cy = copia.offsetTop + m1.offsetTop + m1.offsetHeight / 2;
          area.scrollLeft = cx - area.clientWidth / 2;
          area.scrollTop = cy - area.clientHeight / 2;
        });
      }
      fechar.focus();
    }

    prints.forEach(function (print) {
      const img = print.querySelector('img');
      const fig = print.closest('figure');
      const cap = fig && fig.querySelector('figcaption');
      print.dataset.legenda = cap ? cap.textContent.trim() : img.alt;
      const botao = el('button', 'tu-ampliar');
      botao.type = 'button';
      botao.innerHTML = LUPA + '<span>Ampliar</span>';
      botao.setAttribute('aria-label', 'Ampliar print: ' + img.alt);
      botao.addEventListener('click', function () { abre(print, botao); });
      if (cap) cap.append(botao); else print.after(botao);
      img.addEventListener('click', function () { abre(print, botao); });
    });

    fechar.addEventListener('click', fecha);
    area.addEventListener('click', function (e) { if (e.target === area) fecha(); });
    z.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); fecha(); }
      if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === fechar ? area : fechar).focus(); }
    });
  }

  lista();
  zoom();
})();
