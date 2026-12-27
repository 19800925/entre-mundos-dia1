/* ══════════════════════════════════
   SILÊNCIO
══════════════════════════════════ */
let silenceTimer = null;
let silenceRunning = false;
let silenceTotal = 120;
let silenceLeft = 120;

const circumference = 2 * Math.PI * 85; // r=85
const progressEl = document.getElementById('silenceProgress');
const silenceTimeEl = document.getElementById('silenceTime');

progressEl.style.strokeDasharray = circumference;
progressEl.style.strokeDashoffset = 0;

function setPreset(secs) {
  resetSilence();
  silenceTotal = secs;
  silenceLeft = secs;
  updateSilenceUI();
}

function updateSilenceUI() {
  const m = Math.floor(silenceLeft / 60).toString().padStart(2, '0');
  const s = (silenceLeft % 60).toString().padStart(2, '0');
  silenceTimeEl.textContent = `${m}:${s}`;
  const frac = silenceLeft / silenceTotal;
  progressEl.style.strokeDashoffset = circumference * (1 - frac);
}

function startSilence() {
  if (silenceRunning || silenceLeft <= 0) return;
  silenceRunning = true;
  silenceTimer = setInterval(() => {
    silenceLeft--;
    updateSilenceUI();
    if (silenceLeft <= 0) {
      clearInterval(silenceTimer);
      silenceRunning = false;
      showToast('✦ Tempo completo ✦');
    }
  }, 1000);
}

function pauseSilence() {
  clearInterval(silenceTimer);
  silenceRunning = false;
}

function resetSilence() {
  clearInterval(silenceTimer);
  silenceRunning = false;
  silenceLeft = silenceTotal;
  updateSilenceUI();
}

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

updateSilenceUI();
