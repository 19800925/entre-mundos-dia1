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

/* Ao sair do ecrã, a respiração para e o silêncio (com o som) fica em pausa.
   Bloquear o telemóvel não muda de ecrã, por isso o silêncio continua. */
function aoSairDoEcra(id, parar) {
  const ecra = document.getElementById(id);
  new MutationObserver(() => { if (!ecra.classList.contains('active')) parar(); })
    .observe(ecra, { attributes: true, attributeFilter: ['class'] });
}
document.addEventListener('DOMContentLoaded', () => {
  aoSairDoEcra('respiracao', () => { if (breathRunning) resetBreath(); });
  aoSairDoEcra('silencio', () => { if (silenceRunning) pauseSilence(); });
});

/* Pede ao telemóvel para não apagar os dados da app quando precisar de espaço */
navigator.storage?.persisted?.().then((sim) => sim || navigator.storage.persist()).catch(() => {});

/* Modo de teste dos percursos: só no computador de desenvolvimento, com ?dev=1 */
window.EM_TESTE = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('dev') === '1';
