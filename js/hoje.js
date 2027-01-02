/* ══════════════════════════════════
   ECRÃ HOJE: sugestão, percurso a continuar, lembrete da cópia e opções de leitura (no Apoio)
══════════════════════════════════ */
(() => {
  const ecra = document.getElementById('mensagem');
  const novo = (tag, classe, texto) => {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto) el.textContent = texto;
    return el;
  };
  const botao = (texto, classe, fazer) => { const b = novo('button', classe, texto); b.addEventListener('click', fazer); return b; };
  const ler = (chave) => { try { return JSON.parse(localStorage.getItem(chave) || 'null'); } catch (e) { return null; } };
  const guardar = (chave, v) => { try { localStorage.setItem(chave, v); } catch (e) { /* só não se lembra */ } };
  const hojeChave = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const SUGESTOES = {
    Ansiedade: ['Respirar um pouco pode ajudar.', 'IR RESPIRAR', '#/pausa/respirar'],
    'Cansaço': ['Talvez um momento de silêncio.', 'IR PARA O SILÊNCIO', '#/pausa/silencio'],
    Tristeza: ['Se quiseres, escreve o que sentes.', 'ESCREVER', '#/escrita', true],
  };

  /* O primeiro percurso começado e ainda por concluir */
  function percursoEmCurso() {
    const biblioteca = ler('entreMundos.biblioteca.v1') || {};
    const p = PERCURSOS.find((x) => !Site.fechado(x.id) && x.id !== 'calma' && biblioteca[x.id]?.inicio && biblioteca[x.id].feitos.length < x.duracao);
    if (p) return p.id;
    const calma = [4, 3, 2, 1].find((n) => {
      if (n > 1 && Site.fechado(`calma${n}`)) return false;
      const c = ler(`entreMundos.caminho${n > 1 ? n : ''}.v1`);
      return c && (c.feitos?.length || c.tarefa?.dia !== undefined) && (c.feitos?.length || 0) < 7;
    });
    return calma ? (calma > 1 ? `calma${calma}` : 'calma') : null;
  }

  const zona = novo('div', 'hoje-extra');
  document.querySelector('#mensagem .checkin').after(zona);

  function temDados() {
    return ['entreMundos.escrita.v1', 'entreMundos.cartas.v1'].some((c) => ler(c)?.length) || !!percursoEmCurso();
  }

  function desenhar() {
    zona.textContent = '';
    const estado = (ler('entreMundos.checkin.v1') || {})[hojeChave()];
    const s = SUGESTOES[estado];
    if (s) {
      zona.append(novo('p', 'nota', s[0]), botao(s[1], 'pill gold', () => Router.ir(s[2])));
      if (s[3]) zona.append(botao('♡ FALAR COM ALGUÉM', 'pill', () => Router.ir('#/apoio')));
    }
    const id = percursoEmCurso();
    if (id) zona.append(botao('CONTINUAR O MEU PERCURSO', 'pill', () => Router.ir(`#/caminhos/${id}`)));

    /* lembrete mensal da cópia de segurança */
    if (temDados()) {
      let desde = Number(localStorage.getItem('entreMundos.copia.v1'));
      if (!desde) { desde = Date.now(); guardar('entreMundos.copia.v1', desde); }
      if (Date.now() - desde > 30 * 86400000) {
        zona.append(novo('p', 'nota', 'Já passou um mês. Guarda uma cópia dos teus textos.'),
          botao('GUARDAR CÓPIA', 'paginas-link', () => Router.ir('#/escrita')));
      }
    }

  }

  /* As opções de leitura ficam no ecrã Apoio, para o Hoje não ter informação a mais */
  function opcoesDeLeitura() {
    const leitura = novo('div', 'leitura');
    [['LETRA MAIOR', 'letra-maior'], ['ALTO CONTRASTE', 'alto-contraste']].forEach(([nome, classe]) => {
      const b = botao(nome, 'paginas-link', () => {
        const sim = document.body.classList.toggle(classe);
        guardar(`entreMundos.${classe}`, sim ? 'sim' : 'nao');
        b.setAttribute('aria-pressed', sim);
      });
      b.setAttribute('aria-pressed', document.body.classList.contains(classe));
      leitura.append(b);
    });
    document.getElementById('apoio').append(leitura);
  }

  ['letra-maior', 'alto-contraste'].forEach((c) => {
    try { if (localStorage.getItem(`entreMundos.${c}`) === 'sim') document.body.classList.add(c); } catch (e) { /* fica normal */ }
  });
  opcoesDeLeitura();
  document.addEventListener('rota', (e) => { if (e.detail === 'mensagem') desenhar(); });
  document.querySelectorAll('.estado').forEach((b) => b.addEventListener('click', desenhar));
  document.addEventListener('copia-guardada', () => guardar('entreMundos.copia.v1', Date.now()));

  /* Boas-vindas: só a quem abre a app pela primeira vez, sem dados guardados */
  let primeira = false;
  try { primeira = !Object.keys(localStorage).some((k) => k.startsWith('entreMundos.') && k !== 'entreMundos.oraculo.v1'); } catch (e) { /* não mostra */ }
  if (!primeira) { guardar('entreMundos.boasVindas.v1', 'visto'); return; }
  const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const instalada = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const passos = [
    ['BEM-VINDO', 'Um lugar calmo para parar um pouco, todos os dias.'],
    ['O QUE HÁ AQUI', 'A mensagem do dia, o oráculo, percursos, cartas para ti e momentos de silêncio. Tudo fica só no teu telemóvel.'],
  ];
  if (!instalada) {
    passos.push(['NO ECRÃ PRINCIPAL', iphone
      ? 'No Safari, toca em Partilhar e depois em «Adicionar ao ecrã principal».'
      : 'No Chrome, toca nos três pontos e depois em «Adicionar ao ecrã principal».']);
  }
  const fundo = novo('div', 'boas-vindas');
  fundo.setAttribute('role', 'dialog');
  fundo.setAttribute('aria-label', 'Boas-vindas');
  document.querySelector('.app-shell').append(fundo);
  function passo(i) {
    const ultimo = i === passos.length - 1;
    const fechar = () => { guardar('entreMundos.boasVindas.v1', 'visto'); fundo.remove(); };
    fundo.replaceChildren(novo('h2', '', passos[i][0]), novo('p', '', passos[i][1]),
      botao(ultimo ? 'ENTRAR ✦' : 'SEGUINTE', 'pill gold', () => (ultimo ? fechar() : passo(i + 1))));
    if (!ultimo) fundo.append(botao('SALTAR', 'paginas-link', fechar));
  }
  passo(0);
})();
