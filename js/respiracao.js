/* ══════════════════════════════════
   RESPIRAÇÃO
══════════════════════════════════ */
let breathTimer = null;
let breathRunning = false;
let currentCycle = 0;
const totalCycles = 3;
const phases = [
  { label: 'INSPIRA', secs: 4, class: 'expanding' },
  { label: 'RETÉM',   secs: 4, class: 'holding' },
  { label: 'EXPIRA',  secs: 6, class: 'exhaling' }
];
let phaseIdx = 0;
let countdown = 0;

const breathOrb = document.getElementById('breathVisual');
const breathStage = document.getElementById('breathStage');
const cycleCountEl = document.getElementById('cycleCount');

function updateBreathUI() {
  const p = phases[phaseIdx];
  breathStage.innerHTML = `${p.label}<br><strong>${countdown}s</strong>`;
  cycleCountEl.textContent = `CICLO ${currentCycle + 1} DE ${totalCycles}`;
  breathOrb.className = 'breath-orb ' + p.class;
}

function startBreath() {
  if (breathRunning) return;
  breathRunning = true;
  phaseIdx = 0;
  currentCycle = 0;
  countdown = phases[0].secs;
  updateBreathUI();
  breathTimer = setInterval(tick, 1000);
}

function tick() {
  countdown--;
  if (countdown <= 0) {
    phaseIdx++;
    if (phaseIdx >= phases.length) {
      phaseIdx = 0;
      currentCycle++;
      if (currentCycle >= totalCycles) {
        resetBreath();
        document.getElementById('cycleDone').classList.add('show');
        document.dispatchEvent(new CustomEvent('respiracao-completa'));
        return;
      }
    }
    countdown = phases[phaseIdx].secs;
  }
  updateBreathUI();
}

function resetBreath() {
  clearInterval(breathTimer);
  breathRunning = false;
  phaseIdx = 0;
  currentCycle = 0;
  countdown = phases[0].secs;
  breathOrb.className = 'breath-orb';
  breathStage.innerHTML = `INSPIRA<br><strong>4s</strong>`;
  cycleCountEl.textContent = `${totalCycles} CICLOS`;
}

document.getElementById('startBreathBtn').addEventListener('click', startBreath);
document.getElementById('resetBreathBtn').addEventListener('click', resetBreath);
document.getElementById('closeCycleBtn').addEventListener('click', () => {
  document.getElementById('cycleDone').classList.remove('show');
});
