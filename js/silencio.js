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
const taca = document.getElementById('somTaca');
const tacaBtn = document.getElementById('tacaBtn');
let somEscolhido = '';
let comTaca = false;

progressEl.style.strokeDasharray = circumference;
progressEl.style.strokeDashoffset = 0;

function tocar(audio) {
  audio.play().catch((e) => {
    if (e.name !== 'AbortError') showToast('Não foi possível tocar o som');
  });
}

function tocarTaca() {
  taca.currentTime = 0;
  tocar(taca);
}

function updateSilenceUI() {
  const m = Math.floor(silenceLeft / 60).toString().padStart(2, '0');
  const s = (silenceLeft % 60).toString().padStart(2, '0');
  silenceTimeEl.textContent = `${m}:${s}`;
  const frac = silenceLeft / silenceTotal;
  progressEl.style.strokeDashoffset = circumference * (1 - frac);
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
  if (comTaca) tocarTaca();
  showToast('✦ Tempo completo ✦');
  document.dispatchEvent(new CustomEvent('silencio-completo', { detail: silenceTotal }));
}

function startSilence() {
  if (silenceRunning || silenceLeft <= 0) return;
  silenceRunning = true;
  silenceEnd = Date.now() + silenceLeft * 1000;
  if (somEscolhido) tocar(fundo);
  if (comTaca) {
    if (silenceLeft === silenceTotal) tocarTaca();
    else {
      /* prepara a taça neste toque, para o iPhone a deixar tocar no fim */
      taca.muted = true;
      taca.play().then(() => { taca.pause(); taca.muted = false; }).catch(() => { taca.muted = false; });
    }
  }
  silenceTimer = setInterval(contar, 250);
}

function pauseSilence() {
  contar();
  clearInterval(silenceTimer);
  silenceRunning = false;
  fundo.pause();
  taca.pause();
}

function resetSilence() {
  clearInterval(silenceTimer);
  silenceRunning = false;
  fundo.pause();
  taca.pause();
  if (somEscolhido) fundo.currentTime = 0;
  silenceLeft = silenceTotal;
  updateSilenceUI();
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

tacaBtn.addEventListener('click', () => {
  comTaca = !comTaca;
  tacaBtn.classList.toggle('gold', comTaca);
  tacaBtn.setAttribute('aria-pressed', comTaca);
  tacaBtn.textContent = comTaca ? '🔔 TAÇA: SIM' : '🔔 TAÇA: NÃO';
  if (comTaca) tocarTaca(); else taca.pause();
});

updateSilenceUI();
