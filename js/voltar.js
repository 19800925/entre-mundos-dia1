/* Voltar do telemóvel (botão ou gesto): recua um ecrã dentro da app, em vez de sair */
(() => {
  const ecraAtivo = () => document.querySelector('.screen.active');
  const botaoVoltar = () => [...(ecraAtivo()?.querySelectorAll('button') || [])]
    .find((b) => b.textContent.trim().startsWith('←') && b.getClientRects().length);
  const inicio = () => ecraAtivo()?.id === 'mensagem' && !botaoVoltar();
  const vista = () => `${ecraAtivo()?.id}|${botaoVoltar()?.textContent.trim() || ''}`;

  let anterior = vista();
  let aRecuar = false;

  /* Cada toque que muda de ecrã fica registado no histórico do navegador */
  document.addEventListener('click', () => setTimeout(() => {
    const agora = vista();
    if (!aRecuar && agora !== anterior && !inicio()) history.pushState({ vista: agora }, '');
    anterior = agora;
  }, 0), true);

  window.addEventListener('popstate', () => {
    if (inicio()) { if (history.state) history.back(); return; }
    aRecuar = true;
    (botaoVoltar() || document.querySelector('.nav-item[data-tab="mensagem"]')).click();
    setTimeout(() => { anterior = vista(); aRecuar = false; }, 0);
  });
})();

/* Política de privacidade dentro da app, com o menu inferior. O texto vem de privacidade.html */
(() => {
  const ecra = document.getElementById('privacidade');
  const corpo = document.getElementById('privacidadeTexto');
  document.getElementById('privacidadeBtn').addEventListener('click', async () => {
    document.querySelectorAll('.screen').forEach((e) => e.classList.toggle('active', e === ecra));
    ecra.scrollTop = 0;
    if (corpo.childElementCount) return;
    try {
      const pagina = new DOMParser().parseFromString(await (await fetch('privacidade.html')).text(), 'text/html');
      pagina.querySelectorAll('main > a, main > h1').forEach((e) => e.remove());
      corpo.append(...pagina.querySelector('main').children);
    } catch (e) {
      corpo.textContent = 'Não foi possível abrir a política de privacidade. Tenta novamente.';
    }
  });
  document.getElementById('privacidadeVoltar').addEventListener('click', () => {
    document.querySelectorAll('.screen').forEach((e) => e.classList.toggle('active', e.id === 'apoio'));
  });
})();
