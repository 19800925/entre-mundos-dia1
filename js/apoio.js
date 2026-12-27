/* Contactos de apoio e política de privacidade */
(() => {
  document.querySelectorAll('[data-apoio]').forEach((b) => b.addEventListener('click', () => Router.ir('#/apoio')));
  document.getElementById('apoioVoltar').addEventListener('click', () => Router.voltar('#/hoje'));
  document.getElementById('privacidadeBtn').addEventListener('click', () => Router.ir('#/privacidade'));
  document.getElementById('privacidadeVoltar').addEventListener('click', () => Router.voltar('#/apoio'));
  Router.rota(/^#\/apoio$/, () => { Router.abrir('apoio').scrollTop = 0; });

  /* O texto vem de privacidade.html, para existir um só */
  const corpo = document.getElementById('privacidadeTexto');
  Router.rota(/^#\/privacidade$/, async () => {
    Router.abrir('privacidade').scrollTop = 0;
    if (corpo.childElementCount) return;
    try {
      const pagina = new DOMParser().parseFromString(await (await fetch('privacidade.html')).text(), 'text/html');
      pagina.querySelectorAll('main > a, main > h1').forEach((e) => e.remove());
      corpo.replaceChildren(...pagina.querySelector('main').children);
    } catch (e) {
      corpo.textContent = 'Não foi possível abrir a política de privacidade. Tenta novamente.';
    }
  });
})();
