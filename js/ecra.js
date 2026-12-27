/* Mantém o ecrã aceso durante a respiração e o silêncio (onde o telemóvel deixar) */
const Ecra = (() => {
  const pedidos = new Set();
  let bloqueio = null;
  async function rever() {
    try {
      if (pedidos.size && !document.hidden && !bloqueio && navigator.wakeLock) {
        bloqueio = await navigator.wakeLock.request('screen');
        bloqueio.addEventListener('release', () => { bloqueio = null; });
        if (!pedidos.size) await bloqueio?.release();
      } else if (!pedidos.size && bloqueio) {
        await bloqueio.release();
      }
    } catch (e) { bloqueio = null; }
  }
  document.addEventListener('visibilitychange', rever);
  return { acordado(quem, sim) { if (sim) pedidos.add(quem); else pedidos.delete(quem); rever(); } };
})();
