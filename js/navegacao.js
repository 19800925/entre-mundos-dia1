/* ══════════════════════════════════
   MENU E ECRÃS SIMPLES
══════════════════════════════════ */
let pausaEscolhida = 'respirar';
document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.id === 'pausaBtn') Router.ir(`#/pausa/${pausaEscolhida}`);
    else if (btn.id !== 'caminhoBtn') Router.ir({ mensagem: '#/hoje', cartas: '#/cartas', oraculo: '#/oraculo' }[btn.dataset.tab]);
  });
});
document.querySelectorAll('[data-pausa]').forEach((b) => {
  b.addEventListener('click', () => Router.ir(b.dataset.pausa === 'respiracao' ? '#/pausa/respirar' : '#/pausa/silencio', { substituir: /^#\/pausa/.test(Router.atual()) }));
});

Router.rota(/^#\/hoje$/, () => Router.abrir('mensagem'));
Router.rota(/^#\/oraculo$/, () => Router.abrir('oraculo'));
Router.rota(/^#\/pausa\/(respirar|silencio)$/, (qual) => {
  pausaEscolhida = qual;
  Router.abrir(qual === 'respirar' ? 'respiracao' : 'silencio');
});

/* Pede ao telemóvel para não apagar os dados da app quando precisar de espaço */
navigator.storage?.persisted?.().then((sim) => sim || navigator.storage.persist()).catch(() => {});

/* Modo de teste dos percursos: só no computador de desenvolvimento, com ?dev=1 */
window.EM_TESTE = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('dev') === '1';
