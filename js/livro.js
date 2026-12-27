/* ══════════════════════════════════
   LIVRO ORÁCULO (abre o livro e mostra uma página ao acaso)
══════════════════════════════════ */
(() => {
  const ecra = document.getElementById('oraculo');
  const livro = document.getElementById('livro');
  let aEspera = null;

  function fechar() {
    clearTimeout(aEspera);
    livro.classList.remove('a-abrir');
    ecra.classList.add('fechado');
  }

  livro.addEventListener('click', () => {
    if (livro.classList.contains('a-abrir')) return;
    /* nova página: usa o mesmo sorteio do botão NOVA MENSAGEM, sem repetições seguidas */
    document.getElementById('newOracleBtn').click();
    livro.classList.add('a-abrir');
    const semAnimacao = matchMedia('(prefers-reduced-motion: reduce)').matches;
    aEspera = setTimeout(() => {
      ecra.classList.remove('fechado');
      livro.classList.remove('a-abrir');
      ecra.scrollTo({ top: 0 });
    }, semAnimacao ? 250 : 900);
  });

  /* O livro está fechado sempre que se entra no separador Oráculo */
  document.querySelector('.nav-item[data-tab="oraculo"]').addEventListener('click', fechar);
})();
