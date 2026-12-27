/* ══════════════════════════════════
   NAVEGAÇÃO: um endereço para cada ecrã.
   Router.ir('#/cartas') muda de ecrã; o voltar do telemóvel recua um passo.
══════════════════════════════════ */
const Router = (() => {
  const rotas = [];
  const scroll = {};
  const SEPARADOR = {
    mensagem: 'mensagem', biblioteca: 'biblioteca', caminho: 'biblioteca', percurso: 'biblioteca',
    historico: 'biblioteca', escrita: 'biblioteca', cartas: 'cartas', oraculo: 'oraculo',
    respiracao: 'pausa', silencio: 'pausa',
  };
  const passo = () => history.state?.n || 0;
  const atual = () => location.hash || '#/hoje';

  /* A única função que mostra um ecrã */
  function abrir(id) {
    const antes = document.querySelector('.screen.active');
    const ecra = document.getElementById(id);
    if (antes && antes !== ecra) scroll[antes.id] = antes.scrollTop;
    document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s === ecra));
    if (SEPARADOR[id]) { /* Apoio e Privacidade mantêm o separador de onde se veio */
      document.querySelectorAll('.nav-item').forEach((b) => {
        const meu = b.id === 'pausaBtn' ? 'pausa' : b.dataset.tab;
        b.classList.toggle('active', meu === SEPARADOR[id]);
      });
    }
    return ecra;
  }

  const rota = (padrao, fazer) => rotas.push([padrao, fazer]);

  function desenhar(recuar) {
    const caminho = atual();
    const achada = rotas.find(([p]) => p.test(caminho));
    if (!achada) { history.replaceState(history.state, '', '#/hoje'); return desenhar(recuar); }
    document.querySelectorAll('.festa').forEach((f) => f.remove());
    achada[1](...caminho.match(achada[0]).slice(1).map((x) => x && decodeURIComponent(x)));
    const ecra = document.querySelector('.screen.active');
    if (ecra) ecra.scrollTop = recuar ? scroll[ecra.id] || 0 : ecra.scrollTop;
    document.dispatchEvent(new CustomEvent('rota', { detail: ecra?.id }));
  }

  function ir(destino, { substituir = false } = {}) {
    const igual = destino === atual();
    const ecra = document.querySelector('.screen.active');
    if (ecra) scroll[ecra.id] = ecra.scrollTop;
    history[substituir || igual ? 'replaceState' : 'pushState']({ n: passo() + (substituir || igual ? 0 : 1) }, '', destino);
    if (ecra) scroll[ecra.id] = ecra.scrollTop;
    desenhar(false);
  }

  /* Botões "← VOLTAR": recuam se houver de onde; senão vão ao ecrã de cima */
  function voltar(alternativa = '#/hoje') {
    if (passo() > 0) history.back();
    else ir(alternativa, { substituir: true });
  }

  function iniciar() {
    window.addEventListener('popstate', () => desenhar(true));
    const pedido = atual();
    /* Um endereço aberto diretamente fica com a Mensagem por trás */
    if (!history.state && pedido !== '#/hoje') {
      history.replaceState({ n: 0 }, '', '#/hoje');
      history.pushState({ n: 1 }, '', pedido);
    } else if (!history.state) history.replaceState({ n: 0 }, '', pedido);
    desenhar(false);
  }

  return { abrir, rota, ir, voltar, iniciar, atual };
})();
