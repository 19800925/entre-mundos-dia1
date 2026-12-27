/* ══════════════════════════════════
   AS MINHAS PÁGINAS (favoritos e histórico do Livro Oráculo)
══════════════════════════════════ */
(() => {
  const CHAVE = 'entreMundosTeste.paginas.v1';
  const ecra = document.getElementById('oraculo');
  const botao = document.getElementById('paginasBtn');
  const lista = document.getElementById('histLista');

  /* Devolve null se não for possível ler, para nunca escrever por cima */
  function ler() {
    try {
      const d = JSON.parse(localStorage.getItem(CHAVE) || '[]');
      return Array.isArray(d) ? d : null;
    } catch (e) { return null; }
  }

  /* Chamado quando uma página é mostrada; guarda as 500 mais recentes */
  window.registarPagina = (frase) => {
    const h = ler();
    if (!h || (h[0] && h[0].t === frase)) return;
    try { localStorage.setItem(CHAVE, JSON.stringify([{ t: frase, d: Date.now() }, ...h].slice(0, 500))); }
    catch (e) { /* sem espaço: o histórico fica como está */ }
  };

  function desenhar() {
    lista.textContent = '';
    const titulo = document.createElement('h3');
    titulo.textContent = 'HISTÓRICO';
    lista.append(titulo);
    const h = ler() || [];
    if (!h.length) {
      const p = document.createElement('p');
      p.className = 'escrita-vazio';
      p.textContent = 'Ainda não abriste nenhuma página.';
      lista.append(p);
      return;
    }
    h.forEach((x) => {
      const item = document.createElement('div');
      item.className = 'fav-item';
      const p = document.createElement('p');
      const data = document.createElement('small');
      data.textContent = new Date(x.d).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' });
      p.append(data, x.t);
      item.append(p);
      lista.append(item);
    });
  }

  function mostrar(sim) {
    if (sim) desenhar();
    ecra.classList.toggle('paginas', sim);
    botao.textContent = sim ? '← VOLTAR AO LIVRO' : '✦ AS MINHAS PÁGINAS';
    ecra.scrollTo({ top: 0 });
  }

  botao.addEventListener('click', () => mostrar(!ecra.classList.contains('paginas')));
  document.querySelector('.nav-item[data-tab="oraculo"]').addEventListener('click', () => mostrar(false));
})();
