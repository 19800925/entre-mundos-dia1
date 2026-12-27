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
  /* meses à frente, sem saltar para o mês seguinte (31 jan + 1 mês = 28 fev) */
  const daquiA = (meses) => {
    const d = new Date();
    const n = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + meses);
    d.setDate(Math.min(n, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    return dia(d);
  };
  const porExtenso = (x) => new Date(typeof x === 'string' ? `${x}T12:00:00` : x)
    .toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
  const chegou = (c) => c.abre <= hoje();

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
    aviso.hidden = !(ler() || []).some((c) => chegou(c) && !c.lida);
  }

  function apagar(carta) {
    if (!confirm('Apagar esta carta? Não é possível recuperar.')) return;
    const lista = ler();
    if (!lista || !gravar(lista.filter((c) => c.id !== carta.id))) { showToast('Não foi possível apagar'); return; }
    desenhar();
  }

  function abrirCarta(carta) {
    const lista = ler();
    if (lista) gravar(lista.map((c) => (c.id === carta.id ? { ...c, lida: true } : c)));
    desenhar(carta.id);
  }

  function formulario() {
    const f = novo('article', 'folha-dia');
    f.append(novo('h3', '', 'ESCREVE PARA TI'));
    const texto = novo('textarea');
    texto.id = 'cartaTexto';
    texto.rows = 8;
    texto.placeholder = 'Olá, sou eu. Quando leres isto…';
    texto.setAttribute('aria-label', 'A tua carta');
    texto.value = rascunho();
    texto.addEventListener('input', () => rascunho(texto.value));
    f.append(texto, novo('h3', '', 'QUANDO A QUERES RELER?'));

    const opcoes = novo('div', 'carta-datas');
    const data = novo('input');
    data.type = 'date';
    data.id = 'cartaData';
    data.setAttribute('aria-label', 'Data para abrir a carta');
    const amanha = new Date();
    amanha.setDate(amanha.getDate() + 1);
    data.min = dia(amanha);
    const marcar = () => opcoes.querySelectorAll('button').forEach((b) => {
      const ativo = b.dataset.data === data.value;
      b.classList.toggle('gold', ativo);
      b.setAttribute('aria-pressed', ativo);
    });
    [['1 mês', 1], ['6 meses', 6], ['1 ano', 12]].forEach(([nome, meses]) => {
      const b = botao(nome, 'pill', () => { data.value = daquiA(meses); marcar(); });
      b.dataset.data = daquiA(meses);
      opcoes.append(b);
    });
    data.addEventListener('input', marcar);
    f.append(opcoes, novo('p', 'nota', 'Ou escolhe o dia:'), data);

    f.append(botao('SELAR A CARTA ✦', 'pill gold', () => {
      if (texto.value.trim().length < 3) { showToast('Escreve primeiro a tua carta'); return; }
      if (!data.value || data.value <= hoje()) { showToast('Escolhe uma data no futuro'); return; }
      if (!confirm(`Selar a carta até ${porExtenso(data.value)}? Até lá não a podes abrir.`)) return;
      const lista = ler();
      const agora = Date.now();
      const carta = { id: `${agora}-${Math.random().toString(36).slice(2, 8)}`, criada: agora, abre: data.value, texto: texto.value, lida: false };
      if (!lista || !gravar([...lista, carta])) { showToast('Não foi possível guardar. Copia o teu texto.'); return; }
      rascunho('');
      showToast('Carta selada ✦');
      desenhar();
    }), novo('p', 'nota', 'A app não envia avisos quando está fechada. No dia escolhido, o aviso aparece quando a abrires.'));
    return f;
  }

  function cartao(c, aberta) {
    const a = novo('article', `folha-dia carta${chegou(c) ? '' : ' selada'}`);
    const quando = `Escrita a ${porExtenso(c.criada)}`;
    if (!chegou(c)) {
      a.append(novo('div', 'selo-carta', '✦'), novo('h3', '', 'CARTA SELADA'),
        novo('p', '', `Abre a ${porExtenso(c.abre)}`), novo('p', 'nota', quando));
    } else if (c.id === aberta) {
      a.append(novo('h3', '', quando.toUpperCase()), novo('p', 'carta-texto', c.texto));
    } else {
      a.append(novo('div', 'selo-carta', '✉'), novo('h3', '', c.lida ? 'CARTA ABERTA' : 'CHEGOU O DIA'),
        novo('p', 'nota', quando), botao(c.lida ? 'RELER' : 'ABRIR A CARTA ✦', 'pill gold', () => abrirCarta(c)));
    }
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
      const prontas = lista.filter(chegou).sort((a, b) => b.abre.localeCompare(a.abre));
      const seladas = lista.filter((c) => !chegou(c)).sort((a, b) => a.abre.localeCompare(b.abre));
      prontas.forEach((c) => ecra.append(cartao(c, aberta)));
      ecra.append(formulario());
      seladas.forEach((c) => ecra.append(cartao(c)));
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
