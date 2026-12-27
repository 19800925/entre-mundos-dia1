/* ══════════════════════════════════
   ASSINATURA SONORA DE ABERTURA (som original, toca uma vez por abertura)
══════════════════════════════════ */
(() => {
  const CHAVE = 'entreMundos.somAbertura.v1';
  let ligado = false;
  try { ligado = localStorage.getItem(CHAVE) === 'sim'; } catch (e) { /* sem acesso: fica desligado */ }

  const som = new Audio();
  som.preload = 'auto';
  som.src = 'sounds/abertura-2.mp3';
  let aEsperaDeToque = false;

  const tocar = () => { som.currentTime = 0; return som.play(); };
  function calar() { som.pause(); }

  function desistir() {
    aEsperaDeToque = false;
    ['touchend', 'click'].forEach((t) => document.removeEventListener(t, primeiroToque, true));
  }

  /* O iPhone só deixa tocar depois de um toque: o primeiro toque serve para isso */
  function primeiroToque(ev) {
    if (!aEsperaDeToque || ev.target.closest('#somAbertura')) return;
    /* Quem vai direto para a Pausa não é surpreendido com som */
    if (!ligado || ev.target.closest('#pausaBtn')) { desistir(); return; }
    aEsperaDeToque = false;
    tocar().then(desistir).catch(() => { aEsperaDeToque = true; });
  }

  /* Carrega o som logo à abertura, para começar sem demora quando se toca */
  if (ligado) {
    fetch('sounds/abertura-2.mp3')
      .then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then((dados) => {
        if (som.paused && !som.currentTime) { som.src = URL.createObjectURL(dados); som.load(); }
      })
      .catch(() => {});
    tocar().catch(() => {
      aEsperaDeToque = true;
      ['touchend', 'click'].forEach((t) => document.addEventListener(t, primeiroToque, true));
    });
  }

  /* Nunca se sobrepõe aos sons do Silêncio nem toca com a app escondida */
  ['pausaBtn', 'startSilenceBtn'].forEach((id) => document.getElementById(id).addEventListener('click', calar));
  document.addEventListener('visibilitychange', () => { if (document.hidden) calar(); });

  /* Botão discreto no canto do ecrã Mensagem */
  const b = document.createElement('button');
  b.id = 'somAbertura';
  b.type = 'button';
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/>
    <path class="ondas" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.8a7.6 7.6 0 0 1 0 10.4"/><path class="corte" d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg>`;
  function mostrar() {
    b.classList.toggle('desligado', !ligado);
    b.setAttribute('aria-pressed', ligado);
    b.setAttribute('aria-label', 'Som de abertura');
  }
  b.addEventListener('click', () => {
    ligado = !ligado;
    desistir();
    try { localStorage.setItem(CHAVE, ligado ? 'sim' : 'nao'); } catch (e) { showToast('Não foi possível guardar'); }
    mostrar();
    if (ligado) tocar().catch(() => {});
    else calar();
    showToast(ligado ? 'Som de abertura ligado' : 'Som de abertura desligado');
  });
  mostrar();
  document.getElementById('mensagem').appendChild(b);

  /* A pergunta aparece uma vez, a quem ainda não escolheu */
  let porPerguntar = false;
  try { porPerguntar = localStorage.getItem(CHAVE) === null; } catch (e) { /* não pergunta */ }
  if (porPerguntar) {
    const c = document.createElement('div');
    c.className = 'pergunta-som';
    const p = document.createElement('p');
    p.textContent = 'Queres ouvir um som quando abres a app?';
    c.append(p);
    [['SIM', true], ['NÃO', false]].forEach(([nome, sim]) => {
      const x = document.createElement('button');
      x.className = 'pill';
      x.textContent = nome;
      x.addEventListener('click', () => {
        ligado = sim;
        try { localStorage.setItem(CHAVE, sim ? 'sim' : 'nao'); } catch (e) { /* só não se lembra */ }
        mostrar();
        if (sim) tocar().catch(() => {});
        c.remove();
      });
      c.append(x);
    });
    document.querySelector('#mensagem .msg-card-home').before(c);
  }
})();
