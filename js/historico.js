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
        document.querySelector('.nav-item[data-tab="oraculo"]').click();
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
    ecra.append(botao('← BIBLIOTECA', () => document.querySelector('#caminhoBtn').click()),
      novo('header', 'section-header', 'O MEU HISTÓRICO'),
      novo('p', 'nota', 'Guardado só neste telemóvel. Sem contas nem pontuações.'));
    estados(todos === true);
    textos();
    paginas();
    caminhos();
  }

  $('historicoBtn').addEventListener('click', () => {
    desenhar();
    document.querySelectorAll('.screen').forEach((e) => e.classList.remove('active'));
    ecra.classList.add('active');
    ecra.scrollTop = 0;
  });
})();
