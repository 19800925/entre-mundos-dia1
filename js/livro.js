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

  /* Tocar na página vira a folha e mostra a mensagem seguinte */
  const pagina = ecra.querySelector('.oracle-card');
  let aVirar = false;

  function virar() {
    if (aVirar) return;
    aVirar = true;
    const semAnimacao = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let folha = null;
    if (!semAnimacao) {
      /* cópia da página atual, que roda e deixa ver a nova por baixo */
      folha = pagina.cloneNode(true);
      folha.querySelector('p').removeAttribute('id');
      folha.removeAttribute('role');
      folha.removeAttribute('tabindex');
      folha.setAttribute('aria-hidden', 'true');
      folha.classList.add('folha-a-virar');
      pagina.parentNode.append(folha);
    }
    document.getElementById('newOracleBtn').click();
    setTimeout(() => {
      if (folha) folha.remove();
      aVirar = false;
    }, semAnimacao ? 250 : 900);
  }

  pagina.addEventListener('click', virar);
  pagina.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); virar(); }
  });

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
