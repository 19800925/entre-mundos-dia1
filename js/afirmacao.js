/* ══════════════════════════════════
   AFIRMAÇÃO DO DIA (a mesma durante todo o dia)
══════════════════════════════════ */
(() => {
  const alvo = document.getElementById('afirmacao');
  function mostrar() {
    const d = new Date();
    const dia = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    alvo.textContent = afirmacoes[dia % afirmacoes.length];
  }
  document.addEventListener('visibilitychange', mostrar);
  mostrar();
})();
