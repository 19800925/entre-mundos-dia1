/* ══════════════════════════════════
   AVISOS CURTOS, por cima do menu
══════════════════════════════════ */
let avisoTimer = null;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => t.classList.remove('show'), 2200);
}
document.addEventListener('rota', () => {
  clearTimeout(avisoTimer);
  document.getElementById('toast').classList.remove('show');
});
