/* ══════════════════════════════════
   SILÊNCIO
══════════════════════════════════ */
let silenceTimer = null;
let silenceRunning = false;
let silenceTotal = 120;
let silenceLeft = 120;
let silenceEnd = 0;

const circumference = 2 * Math.PI * 85; // r=85
const progressEl = document.getElementById('silenceProgress');
const silenceTimeEl = document.getElementById('silenceTime');
const fundo = document.getElementById('somFundo');
let somEscolhido = '';

progressEl.style.strokeDasharray = circumference;
progressEl.style.strokeDashoffset = 0;

function tocar(audio) {
  audio.play().catch((e) => {
    if (e.name !== 'AbortError') showToast('Não foi possível tocar o som');
  });
}

function updateSilenceUI() {
  const m = Math.floor(silenceLeft / 60).toString().padStart(2, '0');
  const s = (silenceLeft % 60).toString().padStart(2, '0');
  silenceTimeEl.textContent = `${m}:${s}`;
  const frac = silenceLeft / silenceTotal;
  progressEl.style.strokeDashoffset = circumference * (1 - frac);
  miniLeitor();
}

/* Leitor pequeno por cima do menu, para o silêncio continuar visível noutros ecrãs (menos no Respirar) */
function miniLeitor() {
  const mini = document.getElementById('miniSilencio');
  const emCurso = silenceRunning || (silenceLeft > 0 && silenceLeft < silenceTotal);
  const noEcra = document.getElementById('silencio').classList.contains('active');
  const noRespirar = document.getElementById('respiracao').classList.contains('active');
  mini.hidden = !emCurso || noEcra || noRespirar;
  document.body.classList.toggle('com-leitor', !mini.hidden);
  document.getElementById('miniTempo').textContent = silenceTimeEl.textContent;
  document.getElementById('miniPausa').textContent = silenceRunning ? 'PAUSA' : 'CONTINUAR';
  Ecra.acordado('silencio', silenceRunning);
}

/* Conta pela hora real, para não se atrasar se o iPhone abrandar a app */
function contar() {
  if (!silenceRunning) return;
  silenceLeft = Math.max(0, Math.ceil((silenceEnd - Date.now()) / 1000));
  updateSilenceUI();
  if (silenceLeft > 0) return;
  clearInterval(silenceTimer);
  silenceRunning = false;
  fundo.pause();
  miniLeitor();
  showToast('✦ Tempo completo ✦');
  document.dispatchEvent(new CustomEvent('silencio-completo', { detail: silenceTotal }));
}

function startSilence() {
  if (silenceRunning || silenceLeft <= 0) return;
  silenceRunning = true;
  silenceEnd = Date.now() + silenceLeft * 1000;
  if (somEscolhido) tocar(fundo);
  silenceTimer = setInterval(contar, 250);
  miniLeitor();
}

function pauseSilence() {
  contar();
  clearInterval(silenceTimer);
  silenceRunning = false;
  fundo.pause();
  miniLeitor();
}

function resetSilence() {
  clearInterval(silenceTimer);
  silenceRunning = false;
  fundo.pause();
  if (somEscolhido) fundo.currentTime = 0;
  silenceLeft = silenceTotal;
  updateSilenceUI();
  miniLeitor();
}

function setPreset(secs) {
  resetSilence();
  silenceTotal = secs;
  silenceLeft = secs;
  updateSilenceUI();
}

/* Enquanto há som, o iPhone continua a avisar mesmo com o ecrã bloqueado */
fundo.addEventListener('timeupdate', contar);
document.addEventListener('visibilitychange', contar);

document.getElementById('startSilenceBtn').addEventListener('click', startSilence);
document.getElementById('pauseSilenceBtn').addEventListener('click', pauseSilence);
document.getElementById('resetSilenceBtn').addEventListener('click', resetSilence);

document.querySelectorAll('.preset').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.preset').forEach(b => b.classList.remove('active', 'gold'));
    btn.classList.add('active', 'gold');
    setPreset(parseInt(btn.dataset.seconds));
  });
});

document.querySelectorAll('.som').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.som').forEach(b => {
      b.classList.toggle('gold', b === btn);
      b.setAttribute('aria-pressed', b === btn);
    });
    somEscolhido = btn.dataset.som;
    fundo.pause();
    if (somEscolhido) {
      fundo.src = `sounds/${somEscolhido}.mp3`;
      if (silenceRunning) tocar(fundo);
    }
  });
});

updateSilenceUI();

document.getElementById('miniPausa').addEventListener('click', () => (silenceRunning ? pauseSilence() : startSilence()));
document.getElementById('miniParar').addEventListener('click', resetSilence);
document.getElementById('miniAbrir').addEventListener('click', () => Router.ir('#/pausa/silencio'));
/* Ao ir respirar, o silêncio fica em pausa: as duas práticas não correm ao mesmo tempo */
document.addEventListener('rota', (e) => (e.detail === 'respiracao' && silenceRunning ? pauseSilence() : miniLeitor()));
