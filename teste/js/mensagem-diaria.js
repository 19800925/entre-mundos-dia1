/* ══════════════════════════════════
   DAILY MESSAGE (rotates daily)
══════════════════════════════════ */

const dayIdx = new Date().getDay();
document.getElementById('dailyMessage').innerHTML = mensagensDiarias[dayIdx];
