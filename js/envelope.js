/* O envelope das cartas: o mesmo na app e na página de quem recebe */
function criarEnvelope() {
  const e = document.createElement('div');
  e.className = 'envelope';
  e.setAttribute('aria-hidden', 'true');
  e.innerHTML = '<img class="env-fundo" src="envelope-fundo.webp" alt="">' +
    '<div class="env-folha"></div>' +
    '<img class="env-frente" src="envelope-frente.webp" alt="">' +
    '<div class="env-aba"><img src="envelope-aba.webp" alt=""><img class="env-forro" src="envelope-forro.webp" alt=""></div>' +
    '<img class="env-selo" src="envelope-selo.webp" alt="">';
  return e;
}
