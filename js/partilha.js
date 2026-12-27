/* ══════════════════════════════════
   SHARE / COPY
══════════════════════════════════ */
async function shareText(text, label) {
  if (navigator.share) {
    try { await navigator.share({ text }); return; } catch(e) {}
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copiado ✦');
  } catch(e) { showToast('Partilha indisponível'); }
}

document.getElementById('shareMsgBtn').addEventListener('click', () => {
  const txt = document.getElementById('dailyMessage').innerText;
  shareText('✦ Entre Mundos ✦\n\n' + txt);
});
document.getElementById('shareOracleBtn').addEventListener('click', () => {
  const txt = document.getElementById('oracleText').innerText;
  shareText('✦ Entre Mundos — Oráculo ✦\n\n' + txt);
});
