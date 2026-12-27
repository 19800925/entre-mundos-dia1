/* ══════════════════════════════════
   FAVORITOS DO ORÁCULO
══════════════════════════════════ */
(() => {
  const CHAVE = 'entreMundosTeste.favs.v1';
  const texto = document.getElementById('oracleText');
  const botao = document.getElementById('favBtn');
  const lista = document.getElementById('favLista');

  function ler() {
    try {
      const d = JSON.parse(localStorage.getItem(CHAVE) || '[]');
      return Array.isArray(d) ? d : null;
    } catch (e) { return null; }
  }

  function alternar(frase) {
    const favs = ler();
    if (!favs) { showToast('Não foi possível guardar'); return; }
    const novos = favs.includes(frase) ? favs.filter((f) => f !== frase) : [frase, ...favs];
    try { localStorage.setItem(CHAVE, JSON.stringify(novos)); }
    catch (e) { showToast('Não foi possível guardar'); return; }
    desenhar();
  }

  function desenhar() {
    const favs = ler() || [];
    const guardado = favs.includes(texto.textContent);
    botao.textContent = guardado ? '★ GUARDADA' : '☆ GUARDAR';
    botao.setAttribute('aria-pressed', guardado);
    lista.textContent = '';
    if (!favs.length) return;
    const h = document.createElement('h3');
    h.textContent = 'FAVORITOS';
    lista.append(h);
    favs.forEach((frase) => {
      const item = document.createElement('div');
      item.className = 'fav-item';
      const p = document.createElement('p');
      p.textContent = frase;
      const b = document.createElement('button');
      b.textContent = '★';
      b.setAttribute('aria-label', 'Retirar dos favoritos');
      b.addEventListener('click', () => alternar(frase));
      item.append(p, b);
      lista.append(item);
    });
  }

  botao.addEventListener('click', () => alternar(texto.textContent));
  new MutationObserver(desenhar).observe(texto, { childList: true });
  desenhar();
})();
