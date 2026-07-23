// Başlatma + döngü. Büyüme zaman damgasına dayalı olduğu için "tick" yok;
// döngü sadece UI'yi tazeler (ilerleme çubukları, hazır durumu) ve kaydeder.
let lastTime = 0;
let uiAccum = 0;
let saveAccum = 0;

function frame(now) {
  const dt = (now - lastTime) / 1000;
  lastTime = now;

  uiAccum += dt;
  if (uiAccum >= 0.25) { UI.sync(); uiAccum = 0; } // ~4 fps yeterli

  saveAccum += dt;
  if (saveAccum >= AUTOSAVE_SEC) { saveGame(); UI.flashSaved(); saveAccum = 0; }

  requestAnimationFrame(frame);
}

window.addEventListener('DOMContentLoaded', () => {
  loadGame();
  UI.init();

  window.addEventListener('beforeunload', saveGame);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });

  lastTime = performance.now();
  requestAnimationFrame(frame);
});
