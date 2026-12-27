/* ══════════════════════════════════
   SHARE / COPY
══════════════════════════════════ */
async function shareText(text, label) {
  if (navigator.share) {
    try { await navigator.share({ text }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copiado ✦');
  } catch(e) { showToast('Partilha indisponível'); }
}

document.getElementById('shareOracleBtn').addEventListener('click', () => {
  const txt = document.getElementById('oracleText').innerText;
  shareText('✦ Entre Mundos — Oráculo ✦\n\n' + txt);
});
