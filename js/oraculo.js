/* ══════════════════════════════════
   ORÁCULO
══════════════════════════════════ */

let oraculoIndex = 0;
let oraculoShuffled = [...Array(frases.length).keys()];

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

shuffle(oraculoShuffled);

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
  oraculoIndex = (oraculoIndex + 1) % frases.length;
  if (oraculoIndex === 0) {
    const ultima = oraculoShuffled[oraculoShuffled.length - 1];
    shuffle(oraculoShuffled);
    if (oraculoShuffled[0] === ultima) oraculoShuffled.push(oraculoShuffled.shift());
  }
  showOracle(oraculoIndex);
});
