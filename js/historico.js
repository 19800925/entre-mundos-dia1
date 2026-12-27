/* ══════════════════════════════════
   O MEU HISTÓRICO: junta num só ecrã o que já está guardado neste telemóvel.
   Só lê; não grava nem apaga nada.
══════════════════════════════════ */
(() => {
  const $ = (id) => document.getElementById(id);
  const ecra = $('historico');

  /* Se o que está guardado não tiver a forma esperada, mostra como vazio */
  function ler(chave, inicial) {
    try {
      const v = JSON.parse(localStorage.getItem(chave) || 'null');
      const serve = v && typeof v === 'object' && Array.isArray(v) === Array.isArray(inicial);
      return serve ? v : inicial;
    } catch (e) { return inicial; }
  }
  const novo = (tag, classe, texto) => {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto) el.textContent = texto;
    return el;
  };
  const botao = (texto, fazer) => {
    const b = novo('button', 'paginas-link', texto);
    b.addEventListener('click', fazer);
    return b;
  };
  const data = (x) => new Date(x).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
  const curto = (t) => (t.length > 120 ? `${t.slice(0, 120).trim()}…` : t);

  function parte(titulo) {
    const s = novo('section', 'folha-dia historico-parte');
    s.append(novo('h3', '', titulo));
    ecra.append(s);
    return s;
  }
  const linha = (s, quando, texto) => {
    const p = novo('p', 'historico-linha');
    p.append(novo('small', '', quando), texto);
    s.append(p);
  };

  function estados(todos) {
    const s = parte('COMO TE TENS SENTIDO');
    const registos = Object.entries(ler('entreMundos.checkin.v1', {})).sort((a, b) => b[0].localeCompare(a[0]));
    if (!registos.length) s.append(novo('p', 'nota', 'Quando disseres como te sentes, no ecrã Mensagem, fica aqui.'));
    registos.slice(0, todos ? registos.length : 7).forEach(([dia, estado]) => linha(s, data(`${dia}T12:00:00`), estado));
    if (!todos && registos.length > 7) {
      const b = botao(`VER TODOS (${registos.length})`, () => desenhar(true));
      s.append(b);
    }
  }

  /* Um quadrado por dia do mês, com a cor do estado. Sem pontuações */
  const CORES = { 'Em paz': '#6fa8dc', Feliz: '#f0d078', 'Com energia': '#e69138', 'Cansaço': '#8e7cc3', Ansiedade: '#76a5af', Tristeza: '#5b6ea8' };
  function calendario() {
    const registos = ler('entreMundos.checkin.v1', {});
    if (!Object.keys(registos).length) return;
    const s = parte('O TEU MÊS');
    const hoje = new Date();
    const chave = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    s.append(novo('p', 'nota', hoje.toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' })));
    const grelha = novo('div', 'mes');
    ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].forEach((l) => grelha.append(novo('b', '', l)));
    const primeiro = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    for (let i = 0; i < (primeiro.getDay() + 6) % 7; i += 1) grelha.append(novo('span', 'vago'));
    const ultimo = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).getDate();
    for (let dia = 1; dia <= ultimo; dia += 1) {
      const estado = registos[chave(new Date(hoje.getFullYear(), hoje.getMonth(), dia))];
      const c = novo('span', '', String(dia));
      if (CORES[estado]) {
        c.style.background = CORES[estado];
        c.className = 'com-estado';
        c.setAttribute('aria-label', `Dia ${dia}: ${estado}`);
        c.title = estado;
      }
      grelha.append(c);
    }
    s.append(grelha);
    const legenda = novo('p', 'mes-legenda');
    Object.entries(CORES).forEach(([nome, cor]) => {
      const item = novo('span', '', nome);
      const ponto = novo('i');
      ponto.style.background = cor;
      item.prepend(ponto);
      legenda.append(item);
    });
    const semana = [...Array(7).keys()].map((i) => registos[chave(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - i))]).filter(Boolean);
    const contagem = semana.reduce((m, e) => m.set(e, (m.get(e) || 0) + 1), new Map());
    const mais = [...contagem].sort((a, b) => b[1] - a[1])[0];
    s.append(legenda, novo('p', 'nota', mais ? `Nos últimos sete dias, o que mais registaste foi «${mais[0]}».` : 'Nos últimos sete dias ainda não registaste como te sentes.'));
  }

  function textos() {
    const s = parte('OS TEUS TEXTOS');
    const t = ler('entreMundos.escrita.v1', []).slice().sort((a, b) => b.criado - a.criado);
    if (!t.length) s.append(novo('p', 'nota', 'As reflexões que escreveres ficam aqui.'));
    t.slice(0, 3).forEach((x) => linha(s, data(x.criado), curto(x.texto)));
    if (t.length) s.append(botao(`VER TODOS OS TEXTOS (${t.length})`, () => $('caminhoTextos').click()));
  }

  function paginas() {
    const s = parte('PÁGINAS DO ORÁCULO');
    const favs = ler('entreMundos.favs.v1', []);
    const abertas = ler('entreMundos.paginas.v1', []);
    if (!favs.length) s.append(novo('p', 'nota', 'As páginas que guardares ficam aqui.'));
    favs.slice(0, 3).forEach((f) => linha(s, '★ Guardada', f));
    if (favs.length || abertas.length) {
      s.append(botao('VER NO ORÁCULO', () => {
        Router.ir('#/oraculo');
        $('paginasBtn').click();
      }));
    }
  }

  function caminhos() {
    const s = parte('OS TEUS CAMINHOS');
    const niveis = [medalhasCalma, medalhasCalma2, medalhasCalma3, medalhasCalma4].map((medalhas, i) => ({
      medalhas,
      img: i ? `medalha${i + 1}` : 'medalha',
      nome: i ? `Recuperar a calma · Nível ${i + 1}` : 'Recuperar a calma',
      guardado: ler(`entreMundos.caminho${i ? i + 1 : ''}.v1`, {}),
    }));
    const grelha = novo('div', 'historico-medalhas');
    niveis.forEach((n) => [...(n.guardado.medalhas || [])].sort((a, b) => a - b).forEach((m) => {
      if (!n.medalhas[m]) return;
      const fig = novo('figure');
      const img = novo('img');
      img.src = `${n.img}-${m + 1}.webp`;
      img.alt = '';
      fig.append(img, novo('figcaption', '', n.medalhas[m][0]));
      grelha.append(fig);
    }));
    if (grelha.children.length) s.append(grelha);

    const biblioteca = ler('entreMundos.biblioteca.v1', {});
    const feitos = [
      ...niveis.flatMap((n) => (n.guardado.historico || []).map((h) => [n.nome, h.fim])),
      ...PERCURSOS.flatMap((p) => (biblioteca[p.id]?.historico || []).map((h) => [p.nome, h.fim])),
    ].sort((a, b) => new Date(b[1]) - new Date(a[1]));
    feitos.forEach(([nome, fim]) => linha(s, `Concluído a ${data(fim)}`, nome));
    if (!grelha.children.length && !feitos.length) s.append(novo('p', 'nota', 'As medalhas e os percursos concluídos aparecem aqui.'));
  }

  function desenhar(todos) {
    ecra.textContent = '';
    ecra.append(botao('← BIBLIOTECA', () => Router.voltar('#/caminhos')),
      novo('header', 'section-header', 'O MEU HISTÓRICO'),
      novo('p', 'nota', 'Guardado só neste telemóvel. Sem contas nem pontuações.'));
    calendario();
    estados(todos === true);
    textos();
    paginas();
    caminhos();
  }

  $('historicoBtn').addEventListener('click', () => Router.ir('#/historico'));
  Router.rota(/^#\/historico$/, () => {
    desenhar();
    Router.abrir('historico').scrollTop = 0;
  });
})();
