/* ══════════════════════════════════
   TABS
══════════════════════════════════ */
const navBtns = document.querySelectorAll('.nav-item');
const screens = document.querySelectorAll('.screen');

navBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    screens.forEach(s => s.classList.remove('active'));
    navBtns.forEach(b => b.classList.remove('active'));
    document.getElementById(tab).classList.add('active');
    btn.classList.add('active');
  });
});

/* Pausa: um separador com dois ecrãs, Respirar e Silêncio */
document.querySelectorAll('[data-pausa]').forEach(b => {
  b.addEventListener('click', () => {
    const pausa = document.getElementById('pausaBtn');
    pausa.dataset.tab = b.dataset.pausa; /* lembra a última escolha */
    pausa.click();
  });
});
