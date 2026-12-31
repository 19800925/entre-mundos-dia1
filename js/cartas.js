/* ══════════════════════════════════
   CARTA PARA MIM: escrita hoje, aberta na data escolhida.
   Fica só neste telemóvel (e na cópia de segurança).
══════════════════════════════════ */
(() => {
  const CHAVE = 'entreMundos.cartas.v1';
  const RASCUNHO = 'entreMundos.cartas.rascunho';
  const $ = (id) => document.getElementById(id);
  const ecra = $('cartas');
  const aviso = $('cartaAviso');

  /* Devolve null se não for possível ler, para nunca escrever por cima */
  function ler() {
    try {
      const d = JSON.parse(localStorage.getItem(CHAVE) || '[]');
      return Array.isArray(d) ? d : null;
    } catch (e) { return null; }
  }
  function gravar(lista) {
    try { localStorage.setItem(CHAVE, JSON.stringify(lista)); return true; }
    catch (e) { return false; }
  }
  const rascunho = (v) => {
    try {
      if (v === undefined) return localStorage.getItem(RASCUNHO) || '';
      localStorage.setItem(RASCUNHO, v);
    } catch (e) { /* o texto continua no ecrã */ }
    return '';
  };

  const dois = (n) => String(n).padStart(2, '0');
  const dia = (d) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
  const hoje = () => dia(new Date());
  const porExtenso = (x) => new Date(typeof x === 'string' ? `${x}T12:00:00` : x)
    .toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
  const chegou = (c) => !c.abre || c.abre <= hoje(); /* sem data: pode abrir já */

  const TIPOS = {
    passado: { nome: 'Carta ao meu passado', curto: 'Ao meu passado', ajuda: 'O que gostavas de ter ouvido nessa altura?', inicio: 'Naquela altura, gostava de te ter dito…' },
    presente: { nome: 'Carta ao meu presente', curto: 'Ao meu presente', ajuda: 'Como estás hoje, de verdade?', inicio: 'Hoje, quero dizer-te que…' },
    futuro: { nome: 'Carta ao meu futuro', curto: 'Ao meu futuro', ajuda: 'O que queres lembrar quando voltares a ler?', inicio: 'Quando voltares a ler estas palavras…' },
    quemfui: { nome: 'Carta a quem fui', curto: 'A quem fui', ajuda: 'Reconhece o caminho, as dificuldades e as conquistas.', inicio: 'Vi o caminho que fizeste…' },
    nunca: { nome: 'Carta que nunca vou enviar', curto: 'Que nunca vou enviar', ajuda: 'O que ficou por dizer a alguém? Esta carta fica só contigo.', inicio: 'Nunca te disse que…' },
  };
  /* Pontos de partida, opcionais, para a carta que não se envia */
  const COMECOS = [
    ['Não consegui dizer adeus', 'Ficou por te dizer adeus… '],
    ['Quero agradecer', 'Quero agradecer-te por… '],
    ['Magoou-me', 'Quando isto aconteceu, senti… '],
    ['Tenho saudades', 'Tenho saudades de… '],
  ];
  const soComeco = (t) => COMECOS.some(([, c]) => c.trim() === t.trim());
  const tipoDe = (c) => TIPOS[c.tipo] || TIPOS.futuro; /* as cartas antigas eram para o futuro */
  let escolhido = 'futuro';
  let dataEscolhida = '';
  let modo = 'escrever';
  let vista = 'menu'; /* menu, escrever, arquivo ou alguem */

  const emDias = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return dia(d);
  };

  /* Evento de calendário: avisa no dia, sem revelar a carta */
  function lembrete(c) {
    const curta = (x) => x.replace(/-/g, '');
    const seguinte = new Date(`${c.abre}T12:00:00`);
    seguinte.setDate(seguinte.getDate() + 1);
    const texto = 'Entre Mundos: tens uma carta à tua espera';
    const linhas = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Entre Mundos//Carta//PT', 'BEGIN:VEVENT',
      `UID:${c.id}@entre-mundos`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
      `DTSTART;VALUE=DATE:${curta(c.abre)}`, `DTEND;VALUE=DATE:${curta(dia(seguinte))}`, `SUMMARY:${texto}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${texto}`, 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''];
    const ficheiro = new File([linhas.join('\r\n')], 'carta-entre-mundos.ics', { type: 'text/calendar' });
    const descarregar = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(ficheiro);
      a.download = ficheiro.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    /* na app instalada no iPhone o descarregamento pode não abrir: partilha o ficheiro */
    const instalada = navigator.standalone === true;
    if (instalada && navigator.canShare?.({ files: [ficheiro] })) {
      navigator.share({ files: [ficheiro] }).catch((e) => { if (e.name !== 'AbortError') descarregar(); });
    } else descarregar();
  }

  const novo = (tag, classe, texto) => {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto) el.textContent = texto;
    return el;
  };
  const botao = (texto, classe, fazer) => {
    const b = novo('button', classe, texto);
    b.addEventListener('click', fazer);
    return b;
  };

  function atualizarAviso() {
    aviso.hidden = !(ler() || []).some((c) => c.abre && chegou(c) && !c.lida);
  }

  function apagar(carta) {
    if (!confirm('Apagar esta carta? Não é possível recuperar.')) return;
    const lista = ler();
    if (!lista || !gravar(lista.filter((c) => c.id !== carta.id))) { showToast('Não foi possível apagar'); return; }
    if (carta.audio) AUDIO.apagar(carta.id);
    desenhar();
  }

  /* Carta para alguém: uma mensagem do oráculo, tirada ao acaso, que segue fechada.
     Vai na própria ligação (o número da mensagem e o nome), sem servidor. */
  let paraQuem = '';
  let deQuem = '';
  let sorteada = null;
  const base64url = (t) => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  function campoNome(id, rotulo, valor, guardar) {
    const i = novo('input', 'carta-nome');
    i.type = 'text';
    i.id = id;
    i.maxLength = 30;
    i.placeholder = rotulo;
    i.setAttribute('aria-label', rotulo);
    i.value = valor;
    i.addEventListener('input', () => guardar(i.value));
    return i;
  }
  function paraAlguem() {
    const f = novo('article', 'folha-dia carta-alguem');
    const previa = novo('p', 'carta-previa');
    const sortear = () => {
      let n;
      do { n = frases[Math.floor(Math.random() * frases.length)]; } while (n === sorteada);
      sorteada = n;
      previa.textContent = `«${n}»`;
    };
    if (sorteada) previa.textContent = `«${sorteada}»`; else sortear();
    const enviar = async () => {
      const dados = new URLSearchParams({ t: base64url(sorteada) });
      if (paraQuem.trim()) dados.set('p', paraQuem.trim());
      if (deQuem.trim()) dados.set('d', deQuem.trim());
      const url = `${new URL('carta.html', location.href.split('#')[0])}#${dados}`;
      const text = 'Tens uma carta à tua espera ✦';
      if (navigator.share) {
        try { await navigator.share({ text, url }); return; }
        catch (e) { if (e.name === 'AbortError') return; }
      }
      try { await navigator.clipboard.writeText(`${text}\n${url}`); showToast('Ligação copiada ✦'); }
      catch (e) { showToast('Partilha indisponível'); }
    };
    f.append(novo('h3', '', 'UMA CARTA PARA ALGUÉM'), criarEnvelope(),
      novo('p', 'nota', 'A mensagem é tirada ao acaso, como no oráculo. Segue num envelope fechado.'),
      previa, botao('TROCAR MENSAGEM', 'pill', sortear),
      campoNome('cartaPara', 'Para quem? (opcional)', paraQuem, (v) => { paraQuem = v; }),
      campoNome('cartaDe', 'De quem? (opcional)', deQuem, (v) => { deQuem = v; }),
      botao('ENVIAR O ENVELOPE ✦', 'pill gold', enviar));
    return f;
  }

  function abrirCarta(carta, el, env) {
    if (env.classList.contains('a-abrir')) return;
    env.classList.add('a-abrir');
    el.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    if (navigator.vibrate) navigator.vibrate(30);
    const lista = ler();
    if (lista) gravar(lista.map((c) => (c.id === carta.id ? { ...c, lida: true } : c)));
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      /* se entretanto saíste deste ecrã, a carta fica por reler */
      if (!ecra.classList.contains('active')) { atualizarAviso(); return; }
      desenhar(carta.id);
      ecra.querySelector('.papel-lido')?.scrollIntoView({ block: 'start', behavior: calmo ? 'auto' : 'smooth' });
    }, calmo ? 0 : 2600);
  }

  function formulario() {
    const f = novo('article', 'folha-dia');
    f.append(novo('h3', '', 'QUE CARTA QUERES ESCREVER?'));
    const tipos = novo('div', 'carta-tipos');
    f.append(tipos);

    const modos = novo('div', 'carta-modos');
    const voz = AUDIO.gravador();
    [['✎ Escrever', 'escrever'], ['● Falar', 'falar']].forEach(([nome, m]) => {
      const b = botao(nome, 'pill', () => {
        if (voz.gravando()) { showToast('Pára a gravação primeiro'); return; }
        modo = m;
        atualizar();
      });
      b.dataset.modo = m;
      modos.append(b);
    });

    const papel = novo('div', 'papel');
    const titulo = novo('p', 'papel-titulo');
    const ajuda = novo('p', 'papel-ajuda');
    const texto = novo('textarea');
    texto.id = 'cartaTexto';
    texto.rows = 9;
    texto.setAttribute('aria-label', 'A tua carta');
    texto.value = rascunho();
    texto.addEventListener('input', () => {
      rascunho(texto.value);
      chips.querySelectorAll('button').forEach((b) => marca(b, texto.value.startsWith(b.dataset.comeco.trim())));
    });
    papel.append(titulo, ajuda, texto, voz);
    const partida = novo('div', 'carta-partida');
    const chips = novo('div', 'carta-comecos');
    COMECOS.forEach(([nome, comeco]) => {
      const b = botao(nome, 'pill', () => {
        const escolher = b.getAttribute('aria-pressed') !== 'true';
        /* nunca apaga nem substitui o que já escreveste */
        if (!texto.value.trim() || soComeco(texto.value)) {
          texto.value = escolher ? comeco : '';
          rascunho(texto.value);
        } else showToast('O teu texto mantém-se');
        atualizar();
      });
      b.dataset.comeco = comeco;
      chips.append(b);
    });
    partida.append(novo('p', 'nota', 'Se quiseres, começa por aqui:'), chips, novo('p', 'nota', 'Podes parar quando quiseres.'));
    const pergunta = novo('h3');
    const opcoes = novo('div', 'carta-datas');
    const data = novo('input');
    data.type = 'date';
    data.id = 'cartaData';
    data.setAttribute('aria-label', 'Data para abrir a carta');
    data.min = emDias(1);
    data.value = dataEscolhida;
    const selar = botao('', 'pill gold', () => guardar());
    f.append(modos, partida, papel, pergunta, opcoes, novo('p', 'nota', 'Ou escolhe o dia:'), data, selar);

    const atualizar = () => {
      const tipo = TIPOS[escolhido];
      titulo.textContent = tipo.nome;
      ajuda.textContent = tipo.ajuda;
      texto.placeholder = tipo.inicio;
      pergunta.textContent = escolhido === 'futuro' ? 'QUANDO A QUERES RELER?' : 'QUERES RELÊ-LA NUMA DATA?';
      selar.textContent = data.value ? 'SELAR A CARTA ✦' : 'GUARDAR NO ENVELOPE ✦';
      if (escolhido === 'futuro') selar.textContent = 'SELAR A CARTA ✦';
      const falar = modo === 'falar';
      texto.hidden = falar;
      voz.hidden = !falar;
      chips.hidden = falar;
      partida.querySelector('.nota').hidden = falar;
      modos.querySelectorAll('button').forEach((b) => marca(b, b.dataset.modo === modo));
      partida.hidden = escolhido !== 'nunca';
      if (partida.hidden && soComeco(texto.value)) { texto.value = ''; rascunho(''); }
      chips.querySelectorAll('button').forEach((b) => marca(b, texto.value.startsWith(b.dataset.comeco.trim())));
      tipos.querySelectorAll('button').forEach((b) => marca(b, b.dataset.tipo === escolhido));
      opcoes.querySelectorAll('button').forEach((b) => {
        marca(b, b.dataset.data === data.value);
        b.hidden = b.dataset.data === '' && escolhido === 'futuro';
      });
    };
    const marca = (b, sim) => { b.classList.toggle('gold', sim); b.setAttribute('aria-pressed', sim); };

    Object.entries(TIPOS).forEach(([id, tipo]) => {
      const b = botao(tipo.curto, 'pill', () => { escolhido = id; atualizar(); });
      b.dataset.tipo = id;
      tipos.append(b);
    });
    [['Sem data', ''], ['30 dias', emDias(30)], ['90 dias', emDias(90)], ['365 dias', emDias(365)]].forEach(([nome, valor]) => {
      const b = botao(nome, 'pill', () => { data.value = valor; dataEscolhida = valor; atualizar(); });
      b.dataset.data = valor;
      opcoes.append(b);
    });
    data.addEventListener('input', () => { dataEscolhida = data.value; atualizar(); });

    let aGuardar = false;
    async function guardar() {
      if (aGuardar) return;
      const falada = modo === 'falar';
      if (falada && voz.gravando()) { showToast('Pára a gravação primeiro'); return; }
      const gravada = falada ? voz.atual() : null;
      if (falada && !gravada) { showToast('Grava primeiro a tua carta'); return; }
      if (!falada && (texto.value.trim().length < 3 || soComeco(texto.value))) { showToast('Escreve primeiro a tua carta'); return; }
      const abre = data.value;
      if (escolhido === 'futuro' && !abre) { showToast('Escolhe quando a queres reler'); return; }
      if (abre && abre <= hoje()) { showToast('Escolhe uma data no futuro'); return; }
      if (abre && !confirm(`Selar a carta até ${porExtenso(abre)}? Até lá não a podes abrir.`)) return;
      const agora = Date.now();
      const carta = { id: `${agora}-${Math.random().toString(36).slice(2, 8)}`, tipo: escolhido, criada: agora, abre, texto: falada ? '' : texto.value, lida: false };
      if (falada) {
        carta.audio = gravada.segundos;
        aGuardar = true;
        try { await AUDIO.guardar(carta.id, gravada.blob, gravada.segundos); }
        catch (e) { aGuardar = false; showToast('Não há espaço para guardar o áudio'); return; }
      }
      const lista = ler();
      if (!lista || !gravar([...lista, carta])) {
        aGuardar = false;
        if (falada) AUDIO.apagar(carta.id);
        showToast(falada ? 'Não foi possível guardar' : 'Não foi possível guardar. Copia o teu texto.');
        return;
      }
      if (falada) voz.limpar(); else rascunho('');
      dataEscolhida = '';
      showToast(abre ? 'Carta selada ✦' : 'Carta guardada no envelope ✦');
      ir('arquivo'); /* mostra o envelope acabado de fechar */
    }

    atualizar();
    f.append(novo('p', 'nota', 'A app não envia avisos quando está fechada. Numa carta com data, podes criar um lembrete no calendário.'));
    return f;
  }

  function cartao(c, aberta) {
    const a = novo('article', `folha-dia carta${chegou(c) ? '' : ' selada'}`);
    const quando = `${c.audio ? `Gravada (${AUDIO.tempo(c.audio)})` : 'Escrita'} a ${porExtenso(c.criada)}`;
    a.append(novo('h3', '', tipoDe(c).nome.toUpperCase()));
    if (chegou(c) && c.id === aberta) {
      const papel = novo('div', 'papel papel-lido');
      papel.append(c.audio ? AUDIO.leitor(c.id) : novo('p', 'carta-texto', c.texto), novo('p', 'papel-ajuda', quando));
      a.append(papel, botao('FECHAR O ENVELOPE', 'pill', () => desenhar()));
    } else {
      const env = criarEnvelope();
      a.append(env);
      if (!chegou(c)) {
        a.append(novo('p', '', `Abre a ${porExtenso(c.abre)}`), novo('p', 'nota', quando),
          botao('LEMBRAR-ME NO CALENDÁRIO', 'pill', () => lembrete(c)));
      } else {
        env.addEventListener('click', () => abrirCarta(c, a, env));
        if (c.abre && !c.lida) a.append(novo('p', '', 'Chegou o dia.'));
        a.append(novo('p', 'nota', quando), botao(c.lida ? 'RELER' : 'ABRIR A CARTA ✦', 'pill gold', () => abrirCarta(c, a, env)));
      }
    }
    a.append(botao('APAGAR', 'paginas-link', () => apagar(c)));
    return a;
  }

  /* Os três cartões do menu das cartas */
  function escolha(id, titulo, frase, texto, destino, extra) {
    const c = novo('article', 'folha-dia carta-escolha');
    if (extra) c.append(extra);
    const b = botao(texto, 'pill gold', () => ir(destino));
    b.id = id;
    c.append(novo('h3', '', titulo), novo('p', 'nota', frase), b);
    return c;
  }

  function resumo(lista) {
    if (!lista.length) return 'Ainda não há cartas.';
    const proxima = lista.filter((c) => !chegou(c)).map((c) => c.abre).sort()[0];
    const n = lista.length === 1 ? '1 guardada' : `${lista.length} guardadas`;
    return proxima ? `${n} · a próxima abre a ${porExtenso(proxima)}` : n;
  }

  function desenhar(aberta) {
    AUDIO.parar();
    ecra.textContent = '';
    const titulos = { menu: 'CARTAS', escrever: 'CARTA PARA MIM', arquivo: 'AS MINHAS CARTAS', alguem: 'PARA ALGUÉM' };
    if (vista !== 'menu') ecra.append(botao('← CARTAS', 'paginas-link', () => Router.voltar('#/cartas')));
    ecra.append(novo('header', 'section-header', titulos[vista]));
    const lista = ler();
    const recentes = [...(lista || [])].sort((a, b) => b.criada - a.criada);
    /* o que chegou e está por abrir aparece logo no menu */
    const porAbrir = (c) => c.abre && chegou(c) && (!c.lida || c.id === aberta);
    if (!lista && vista !== 'alguem') ecra.append(novo('p', 'nota', 'Não foi possível ler as cartas.'));
    if (vista === 'menu') {
      ecra.append(novo('p', 'nota', 'Palavras para ti e para quem gostas.'));
      recentes.filter(porAbrir).forEach((c) => ecra.append(cartao(c, aberta)));
      const env = criarEnvelope();
      env.addEventListener('click', () => ir('escrever'));
      ecra.append(escolha('irEscrever', 'ESCREVER-ME UMA CARTA', Site.gratuito ? 'Escreve e abre quando quiseres.' : 'Escreve ou fala. Abre quando quiseres.', 'COMEÇAR ✦', 'escrever', env),
        escolha('irArquivo', 'AS MINHAS CARTAS', resumo(recentes), 'VER O ARQUIVO', 'arquivo'),
        escolha('irAlguem', 'UMA CARTA PARA ALGUÉM', 'Ao acaso, em envelope fechado.', 'ENVIAR ✦', 'alguem'));
    } else if (vista === 'escrever') {
      ecra.append(novo('p', 'nota', 'Guardada só neste telemóvel.'));
      if (lista) ecra.append(formulario());
    } else if (vista === 'arquivo') {
      ecra.append(novo('p', 'nota', 'Guardadas só neste telemóvel.'));
      if (lista && !recentes.length) ecra.append(novo('p', 'nota', 'Ainda não há cartas.'));
      recentes.forEach((c) => ecra.append(cartao(c, aberta)));
    } else {
      ecra.append(paraAlguem());
    }
    atualizarAviso();
  }

  function ir(destino) {
    Router.ir(destino === 'menu' ? '#/cartas' : `#/cartas/${destino}`);
  }

  Router.rota(/^#\/cartas(?:\/(escrever|arquivo|alguem))?$/, (destino) => {
    vista = destino || 'menu';
    Router.abrir('cartas');
    desenhar();
    ecra.scrollTop = 0;
  });
  aviso.addEventListener('click', () => ir('menu'));
  /* sair do ecrã pára a gravação e o som */
  new MutationObserver(() => {
    if (ecra.classList.contains('active')) return;
    AUDIO.parar();
    ecra.querySelectorAll('audio').forEach((a) => a.pause());
  }).observe(ecra, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', atualizarAviso);
  atualizarAviso();
})();
