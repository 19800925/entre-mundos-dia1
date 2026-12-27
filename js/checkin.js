/* ══════════════════════════════════
   CHECK-IN EMOCIONAL DIÁRIO (guardado só neste telemóvel)
══════════════════════════════════ */
(() => {
  const CHAVE = 'entreMundos.checkin.v1';
  const botoes = document.querySelectorAll('.estado');
  const nota = document.getElementById('checkinNota');

  const hoje = () => {
    const d = new Date();
    const dois = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
  };

  /* Devolve null se não for possível ler, para nunca escrever por cima */
  function ler() {
    try {
      const d = JSON.parse(localStorage.getItem(CHAVE) || '{}');
      return d && typeof d === 'object' && !Array.isArray(d) ? d : null;
    } catch (e) { return null; }
  }

  function desenhar() {
    const escolhido = (ler() || {})[hoje()];
    botoes.forEach((b) => {
      const ativo = b.textContent === escolhido;
      b.classList.toggle('gold', ativo);
      b.setAttribute('aria-pressed', ativo);
    });
    nota.textContent = escolhido ? 'Registado hoje ✦' : '';
  }

  botoes.forEach((b) => b.addEventListener('click', () => {
    const registos = ler();
    if (!registos) { showToast('Não foi possível guardar'); return; }
    registos[hoje()] = b.textContent;
    try { localStorage.setItem(CHAVE, JSON.stringify(registos)); }
    catch (e) { showToast('Não foi possível guardar'); return; }
    desenhar();
  }));

  document.addEventListener('visibilitychange', desenhar);
  desenhar();
})();
