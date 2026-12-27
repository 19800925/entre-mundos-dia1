/* ══════════════════════════════════
   RESPIRAÇÃO: ritmo e duração à escolha
══════════════════════════════════ */
const Respiracao = (() => {
  const CHAVE = 'entreMundos.respiracao.v1';
  const RITMOS = {
    '446': { nome: '4-4-6', fases: [4, 4, 6] },
    caixa: { nome: '4-4-4-4', fases: [4, 4, 4, 4] },
    '478': { nome: '4-7-8', fases: [4, 7, 8] },
    coerencia: { nome: '5-5', fases: [5, 0, 5] },
  };
  const NOMES = ['INSPIRA', 'RETÉM', 'EXPIRA', 'PAUSA'];
  const DURACOES = { c3: '3 CICLOS', c5: '5 CICLOS', c10: '10 CICLOS', m3: '3 MIN', m5: '5 MIN' };
  const $ = (id) => document.getElementById(id);
  const orbe = $('breathVisual');
  const ecra = $('respiracao');

  let escolha = { ritmo: '446', duracao: 'c3', sino: false };
  try {
    const g = JSON.parse(localStorage.getItem(CHAVE) || '{}');
    if (RITMOS[g.ritmo]) escolha.ritmo = g.ritmo;
    if (DURACOES[g.duracao]) escolha.duracao = g.duracao;
    escolha.sino = g.sino === true;
  } catch (e) { /* fica o ritmo de sempre */ }
  const gravar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(escolha)); } catch (e) { /* só se perde a preferência */ } };

  let estado = 'parada'; /* parada, a-decorrer, em-pausa */
  let timer = null;
  let fase = 0;
  let ciclo = 0;
  let resta = 0;

  const fases = () => RITMOS[escolha.ritmo].fases;
  const totalCiclos = () => {
    const n = Number(escolha.duracao.slice(1));
    return escolha.duracao[0] === 'c' ? n : Math.ceil((n * 60) / fases().reduce((a, b) => a + b, 0));
  };
  const sinoInicio = new Audio();
  const sinoFim = new Audio();
  const tocarSino = (som, ficheiro) => {
    if (!escolha.sino) return;
    if (!som.src) som.src = ficheiro;
    som.currentTime = 0;
    som.play().catch(() => {});
  };

  function circulo(escala, segundos) {
    orbe.style.transition = `transform ${segundos}s ease-in-out`;
    orbe.style.transform = `scale(${escala})`;
  }

  /* Começa a fase: o círculo cresce, mantém o tamanho ou encolhe */
  function iniciarFase(duracao) {
    if (fase === 0) circulo(1.1, duracao);
    else if (fase === 2) circulo(0.85, duracao);
    orbe.classList.toggle('a-reter', fase === 1);
    mostrar();
  }

  function mostrar() {
    $('breathStage').innerHTML = `${NOMES[fase]}<br><strong>${resta}s</strong>`;
    $('cycleCount').textContent = `CICLO ${ciclo + 1} DE ${totalCiclos()}`;
  }

  function tick() {
    resta -= 1;
    if (resta > 0) { mostrar(); return; }
    do {
      fase += 1;
      if (fase >= fases().length) {
        fase = 0;
        ciclo += 1;
        if (ciclo >= totalCiclos()) { terminar(); return; }
      }
    } while (!fases()[fase]);
    resta = fases()[fase];
    if (navigator.vibrate) navigator.vibrate(20);
    iniciarFase(resta);
  }

  function correr() {
    estado = 'a-decorrer';
    Ecra.acordado('respiracao', true);
    clearInterval(timer);
    timer = setInterval(tick, 1000);
    botoes();
  }

  function comecar() {
    if (estado === 'a-decorrer') return;
    if (estado === 'parada') {
      fase = 0;
      ciclo = 0;
      resta = fases()[0];
      orbe.style.transition = 'none';
      orbe.style.transform = 'scale(0.85)';
      void orbe.offsetWidth;
      tocarSino(sinoInicio, 'sounds/taca.mp3');
    }
    iniciarFase(resta);
    correr();
  }

  function pausar() {
    if (estado !== 'a-decorrer') return;
    clearInterval(timer);
    estado = 'em-pausa';
    /* fica no tamanho em que estava (o ecrã já pode estar escondido, por isso é calculado) */
    const feito = (fases()[fase] - resta) / fases()[fase];
    circulo([0.85 + 0.25 * feito, 1.1, 1.1 - 0.25 * feito, 0.85][fase], 0);
    Ecra.acordado('respiracao', false);
    botoes();
  }

  function parar() {
    clearInterval(timer);
    estado = 'parada';
    fase = 0;
    ciclo = 0;
    circulo(1, 0.3);
    orbe.classList.remove('a-reter');
    $('breathStage').innerHTML = `INSPIRA<br><strong>${fases()[0]}s</strong>`;
    $('cycleCount').textContent = escolha.duracao[0] === 'c' ? DURACOES[escolha.duracao] : `${DURACOES[escolha.duracao]} · ${totalCiclos()} CICLOS`;
    Ecra.acordado('respiracao', false);
    botoes();
  }

  function terminar() {
    parar();
    tocarSino(sinoFim, 'sounds/taca-3.mp3');
    $('cycleDone').classList.add('show');
    document.dispatchEvent(new CustomEvent('respiracao-completa'));
  }

  function botoes() {
    $('startBreathBtn').textContent = estado === 'em-pausa' ? 'CONTINUAR' : estado === 'a-decorrer' ? 'PAUSA' : 'COMEÇAR';
    $('breathPergunta').hidden = estado !== 'em-pausa';
    ecra.querySelectorAll('[data-ritmo], [data-duracao]').forEach((b) => {
      const sim = b.dataset.ritmo === escolha.ritmo || b.dataset.duracao === escolha.duracao;
      b.classList.toggle('gold', sim);
      b.setAttribute('aria-pressed', sim);
    });
    $('breathRitmo').textContent = fases().filter(Boolean).join(' • ');
    $('breathSino').textContent = escolha.sino ? 'SINO: LIGADO' : 'SINO: DESLIGADO';
    $('breathSino').setAttribute('aria-pressed', escolha.sino);
  }

  function opcoes(zona, atributo, lista, chave) {
    Object.entries(lista).forEach(([id, v]) => {
      const b = document.createElement('button');
      b.className = 'pill';
      b.dataset[atributo] = id;
      b.textContent = v.nome || v;
      b.addEventListener('click', () => { escolha[chave] = id; gravar(); parar(); });
      zona.append(b);
    });
  }
  opcoes($('breathRitmos'), 'ritmo', RITMOS, 'ritmo');
  opcoes($('breathDuracoes'), 'duracao', DURACOES, 'duracao');

  $('startBreathBtn').addEventListener('click', () => (estado === 'a-decorrer' ? pausar() : comecar()));
  $('resetBreathBtn').addEventListener('click', parar);
  $('breathSino').addEventListener('click', () => { escolha.sino = !escolha.sino; gravar(); botoes(); });
  $('closeCycleBtn').addEventListener('click', () => $('cycleDone').classList.remove('show'));
  /* Ao sair do ecrã ou esconder a app, fica em pausa e pergunta ao voltar */
  document.addEventListener('rota', (e) => { if (e.detail !== 'respiracao') pausar(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });
  parar();

  return { pausar, estado: () => estado };
})();
