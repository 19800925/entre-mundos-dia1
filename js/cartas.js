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
    alguem: { nome: 'Carta a alguém', curto: 'A alguém', ajuda: 'Só sai do teu telemóvel se carregares em Enviar.', inicio: 'Há algo que te quero dizer…' },
    nunca: { nome: 'Carta que nunca vou enviar', curto: 'Que nunca vou enviar', ajuda: 'O que ficou por dizer a alguém? Esta carta fica só contigo.', inicio: 'Nunca te disse que…' },
  };
  const tipoDe = (c) => TIPOS[c.tipo] || TIPOS.futuro; /* as cartas antigas eram para o futuro */
  let escolhido = 'futuro';
  let dataEscolhida = '';
  let paraQuem = '';

  const emDias = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return dia(d);
  };

  /* Envelope azul com selo dourado em lua (desenho fixo, sem texto do utilizador) */
  function envelope() {
    const e = novo('div', 'envelope');
    e.innerHTML = `<svg viewBox="0 0 240 150" aria-hidden="true">
      <rect class="env-fundo" x="4" y="4" width="232" height="142" rx="10"/>
      <rect class="env-folha" x="30" y="22" width="180" height="104" rx="4"/>
      <path class="env-frente" d="M4 14 L120 92 L236 14 V136 Q236 146 226 146 H14 Q4 146 4 136 Z"/>
      <path class="env-vinco" d="M6 144 L96 76 M234 144 L144 76"/>
      <path class="env-aba" d="M4 14 Q4 4 14 4 H226 Q236 4 236 14 L120 92 Z"/>
      <g class="env-selo">
        <circle cx="120" cy="86" r="24"/>
        <path d="M126 73 a14 14 0 1 0 0 26 a17 17 0 0 1 0 -26 Z"/>
      </g>
    </svg>`;
    return e;
  }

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
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([linhas.join('\r\n')], { type: 'text/calendar' }));
    a.download = 'carta-entre-mundos.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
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
    desenhar();
  }

  /* A carta enviada é uma imagem em papel antigo, feita no telemóvel */
  const fundoPapel = new Image();
  fundoPapel.src = 'papel-carta.webp';
  const saudacao = (c) => (c.para ? `Para ${c.para},` : '');

  async function imagemDaCarta(c) {
    const letra = '500 50px "Dancing Script", "Cormorant Garamond", cursive';
    try { await Promise.all([document.fonts.load(letra, c.texto), fundoPapel.decode()]); } catch (e) { /* usa o que houver */ }
    const tela = document.createElement('canvas');
    let g = tela.getContext('2d');
    g.font = letra;
    const linhas = [];
    const cabe = (t) => g.measureText(t).width <= 840;
    c.texto.trim().split('\n').forEach((paragrafo) => {
      let linha = '';
      paragrafo.split(' ').forEach((palavra) => {
        const junta = linha ? `${linha} ${palavra}` : palavra;
        if (cabe(junta)) { linha = junta; return; }
        if (linha) linhas.push(linha);
        linha = '';
        for (const sinal of palavra) { /* palavras maiores do que a folha */
          if (!cabe(linha + sinal)) { linhas.push(linha); linha = ''; }
          linha += sinal;
        }
      });
      linhas.push(linha);
    });
    const topo = c.para ? 300 : 200;
    const altura = Math.max(1350, topo + linhas.length * 74 + 240);
    if (altura > 14000) return null; /* demasiado longa para imagem: segue como texto */
    tela.width = 1080;
    tela.height = altura;
    g = tela.getContext('2d');
    g.fillStyle = '#e9d9b0';
    g.fillRect(0, 0, 1080, altura);
    if (fundoPapel.naturalWidth) g.drawImage(fundoPapel, 0, 0, 1080, altura);
    g.fillStyle = '#3b2a14';
    g.font = letra;
    if (c.para) g.fillText(saudacao(c), 120, 190);
    linhas.forEach((l, i) => g.fillText(l, 120, topo + i * 74));
    g.textAlign = 'center';
    g.font = '30px "Cinzel", serif';
    g.fillText('✦ ENTRE MUNDOS ✦', 540, altura - 110);
    const blob = await new Promise((ok) => tela.toBlob(ok, 'image/jpeg', 0.9));
    return blob && new File([blob], 'carta-entre-mundos.jpg', { type: 'image/jpeg' });
  }

  /* A imagem é preparada antes do toque: o iPhone só deixa partilhar logo a seguir a ele */
  function botaoEnviar(c) {
    let ficheiro = null;
    const enviar = async () => {
      if (ficheiro && navigator.canShare && navigator.canShare({ files: [ficheiro] })) {
        try { await navigator.share({ files: [ficheiro] }); return; }
        catch (e) { if (e.name === 'AbortError') return; }
      }
      if (ficheiro && !navigator.share) {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(ficheiro);
        a.download = ficheiro.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        showToast('Imagem guardada ✦');
        return;
      }
      shareText([saudacao(c), c.texto].filter(Boolean).join('\n\n'));
    };
    const b = botao('ENVIAR ✦', 'pill gold enviar', enviar);
    b.disabled = true;
    imagemDaCarta(c).catch(() => null).then((f) => { ficheiro = f; b.disabled = false; });
    return b;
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

    const papel = novo('div', 'papel');
    const titulo = novo('p', 'papel-titulo');
    const ajuda = novo('p', 'papel-ajuda');
    const texto = novo('textarea');
    texto.id = 'cartaTexto';
    texto.rows = 9;
    texto.setAttribute('aria-label', 'A tua carta');
    texto.value = rascunho();
    texto.addEventListener('input', () => rascunho(texto.value));
    papel.append(titulo, ajuda, texto);
    const para = novo('input');
    para.type = 'text';
    para.id = 'cartaPara';
    para.maxLength = 30;
    para.placeholder = 'Para quem? (opcional)';
    para.setAttribute('aria-label', 'Para quem é a carta');
    para.value = paraQuem;
    para.addEventListener('input', () => { paraQuem = para.value; });
    papel.insertBefore(para, texto);
    const pergunta = novo('h3');
    const opcoes = novo('div', 'carta-datas');
    const data = novo('input');
    data.type = 'date';
    data.id = 'cartaData';
    data.setAttribute('aria-label', 'Data para abrir a carta');
    data.min = emDias(1);
    data.value = dataEscolhida;
    const selar = botao('', 'pill gold', () => guardar());
    const outroDia = novo('p', 'nota', 'Ou escolhe o dia:');
    f.append(papel, pergunta, opcoes, outroDia, data, selar);

    const atualizar = () => {
      const tipo = TIPOS[escolhido];
      titulo.textContent = tipo.nome;
      ajuda.textContent = tipo.ajuda;
      texto.placeholder = tipo.inicio;
      pergunta.textContent = escolhido === 'futuro' ? 'QUANDO A QUERES RELER?' : 'QUERES RELÊ-LA NUMA DATA?';
      selar.textContent = data.value ? 'SELAR A CARTA ✦' : 'GUARDAR NO ENVELOPE ✦';
      if (escolhido === 'futuro') selar.textContent = 'SELAR A CARTA ✦';
      const paraAlguem = escolhido === 'alguem';
      para.hidden = !paraAlguem;
      [pergunta, opcoes, outroDia, data].forEach((x) => { x.hidden = paraAlguem; });
      if (paraAlguem) selar.textContent = 'GUARDAR NO ENVELOPE ✦';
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

    function guardar() {
      if (texto.value.trim().length < 3) { showToast('Escreve primeiro a tua carta'); return; }
      const abre = escolhido === 'alguem' ? '' : data.value;
      if (escolhido === 'futuro' && !abre) { showToast('Escolhe quando a queres reler'); return; }
      if (abre && abre <= hoje()) { showToast('Escolhe uma data no futuro'); return; }
      if (abre && !confirm(`Selar a carta até ${porExtenso(abre)}? Até lá não a podes abrir.`)) return;
      const lista = ler();
      const agora = Date.now();
      const carta = { id: `${agora}-${Math.random().toString(36).slice(2, 8)}`, tipo: escolhido, criada: agora, abre, texto: texto.value, lida: false };
      if (escolhido === 'alguem' && para.value.trim()) carta.para = para.value.trim();
      if (!lista || !gravar([...lista, carta])) { showToast('Não foi possível guardar. Copia o teu texto.'); return; }
      rascunho('');
      paraQuem = '';
      dataEscolhida = '';
      showToast(abre ? 'Carta selada ✦' : 'Carta guardada no envelope ✦');
      desenhar();
    }

    atualizar();
    f.append(novo('p', 'nota', 'A app não envia avisos quando está fechada. Numa carta com data, podes criar um lembrete no calendário.'));
    return f;
  }

  function cartao(c, aberta) {
    const a = novo('article', `folha-dia carta${chegou(c) ? '' : ' selada'}`);
    const quando = `Escrita a ${porExtenso(c.criada)}`;
    a.append(novo('h3', '', (c.para ? `Carta para ${c.para}` : tipoDe(c).nome).toUpperCase()));
    if (chegou(c) && c.id === aberta) {
      const papel = novo('div', 'papel papel-lido');
      if (c.para) papel.append(novo('p', 'carta-texto', saudacao(c)));
      papel.append(novo('p', 'carta-texto', c.texto), novo('p', 'papel-ajuda', quando));
      a.append(papel, botao('FECHAR O ENVELOPE', 'pill', () => desenhar()));
    } else {
      const env = envelope();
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
    if (c.tipo === 'alguem') a.append(botaoEnviar(c));
    a.append(botao('APAGAR', 'paginas-link', () => apagar(c)));
    return a;
  }

  function desenhar(aberta) {
    ecra.textContent = '';
    ecra.append(botao('← BIBLIOTECA', 'paginas-link', () => $('caminhoBtn').click()),
      novo('header', 'section-header', 'CARTA PARA MIM'),
      novo('p', 'nota', 'Guardada só neste telemóvel.'));
    const lista = ler();
    if (!lista) ecra.append(novo('p', 'nota', 'Não foi possível ler as cartas.'));
    else {
      /* primeiro o que chegou hoje por abrir, depois escrever, depois o arquivo */
      const porAbrir = (c) => c.abre && chegou(c) && (!c.lida || c.id === aberta);
      const recentes = [...lista].sort((a, b) => b.criada - a.criada);
      recentes.filter(porAbrir).forEach((c) => ecra.append(cartao(c, aberta)));
      ecra.append(formulario());
      if (recentes.some((c) => !porAbrir(c))) ecra.append(novo('h3', 'carta-arquivo', 'AS TUAS CARTAS'));
      recentes.filter((c) => !porAbrir(c)).forEach((c) => ecra.append(cartao(c, aberta)));
    }
    atualizarAviso();
  }

  function mostrar() {
    desenhar();
    document.querySelectorAll('.screen').forEach((e) => e.classList.remove('active'));
    ecra.classList.add('active');
    ecra.scrollTop = 0;
  }

  $('cartasBtn').addEventListener('click', mostrar);
  aviso.addEventListener('click', () => {
    document.querySelector('#caminhoBtn').click();
    mostrar();
  });
  document.addEventListener('visibilitychange', atualizarAviso);
  atualizarAviso();
})();
