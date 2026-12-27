/* ══════════════════════════════════
   MENSAGEM DO DIA: escolhida pela data, como as afirmações
══════════════════════════════════ */
(() => {
  function mostrar() {
    const d = new Date();
    const dia = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    document.getElementById('dailyMessage').innerHTML = mensagensDiarias[dia % mensagensDiarias.length];
  }
  document.addEventListener('visibilitychange', mostrar);
  mostrar();
})();
