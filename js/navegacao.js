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
