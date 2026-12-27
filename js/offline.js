/* Abre sem internet; quando há uma versão nova, pergunta antes de atualizar */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registo = await navigator.serviceWorker.register('sw.js');
      let pedido = false;
      const avisar = (novo) => {
        if (document.getElementById('versaoNova') || !navigator.serviceWorker.controller) return;
        const b = document.createElement('button');
        b.id = 'versaoNova';
        b.className = 'versao-nova';
        b.textContent = 'Há uma versão nova — atualizar';
        b.addEventListener('click', () => { pedido = true; (registo.waiting || novo).postMessage('atualizar'); });
        document.querySelector('.app-shell').append(b);
      };
      if (registo.waiting) avisar(registo.waiting);
      registo.addEventListener('updatefound', () => {
        const novo = registo.installing;
        novo.addEventListener('statechange', () => { if (novo.state === 'installed') avisar(novo); });
      });
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (pedido) location.reload(); });
      document.addEventListener('visibilitychange', () => { if (!document.hidden) registo.update().catch(() => {}); });
    } catch (e) { /* sem service worker, a app funciona com internet */ }
  });
}
