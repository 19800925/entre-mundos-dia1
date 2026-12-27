/* ══════════════════════════════════
   ORÁCULO
══════════════════════════════════ */

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* O baralho e a posição ficam guardados: só repete depois de passar por todas */
const BARALHO = 'entreMundos.oraculo.v1';
let oraculoIndex = 0;
let oraculoShuffled = null;
try {
  const g = JSON.parse(localStorage.getItem(BARALHO) || 'null');
  const serve = g && Array.isArray(g.ordem) && g.ordem.length === frases.length && new Set(g.ordem).size === frases.length
    && g.ordem.every((n) => Number.isInteger(n) && n >= 0 && n < frases.length) && Number.isInteger(g.posicao);
  if (serve) { oraculoShuffled = g.ordem; oraculoIndex = g.posicao; }
} catch (e) { /* baralho novo */ }

function guardarBaralho() {
  try { localStorage.setItem(BARALHO, JSON.stringify({ ordem: oraculoShuffled, posicao: oraculoIndex })); }
  catch (e) { /* sem espaço: só não se lembra */ }
}

function avancarBaralho() {
  oraculoIndex += 1;
  if (oraculoIndex >= frases.length || oraculoIndex < 0) {
    const ultima = oraculoShuffled[oraculoShuffled.length - 1];
    shuffle(oraculoShuffled);
    if (oraculoShuffled[0] === ultima) oraculoShuffled.push(oraculoShuffled.shift());
    oraculoIndex = 0;
  }
  guardarBaralho();
}

if (oraculoShuffled) avancarBaralho();
else { oraculoShuffled = shuffle([...Array(frases.length).keys()]); guardarBaralho(); }

function showOracle(idx) {
  const el = document.getElementById('oracleText');
  el.style.opacity = '0';
  el.style.transform = 'translateY(8px)';
  setTimeout(() => {
    el.textContent = frases[oraculoShuffled[idx]];
    el.style.transition = 'all 0.4s ease';
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
  }, 200);
}

showOracle(oraculoIndex);

document.getElementById('newOracleBtn').addEventListener('click', () => {
  avancarBaralho();
  showOracle(oraculoIndex);
});
