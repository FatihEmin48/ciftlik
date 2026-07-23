// Çiftlik durumu + saf mantık (ekme, büyüme, hasat, tarla açma, kaydet/yükle).
// DOM'a dokunmaz → Node ile headless test edilebilir. Büyüme zaman damgasına
// dayanır (plantedAt), böylece oyun kapalıyken de ekinler olgunlaşır — döndüğünde
// hazır olanları toplarsın (ayrı "offline kazanç" hesabına gerek yok).

function createState() {
  const plots = [];
  for (let i = 0; i < MAX_PLOTS; i++) {
    plots.push({ crop: null, plantedAt: 0, unlocked: i < START_PLOTS });
  }
  return {
    money: START_MONEY,
    plots,
    selected: CROPS[0].id, // ekilecek seçili ekin
    totalEarned: 0,
    harvests: 0,
    planted: 0,
    lastSave: Date.now(),
  };
}

let game = createState();

function cropDef(id) { return CROPS.find(c => c.id === id) || null; }
function unlockedCount() { let n = 0; for (const p of game.plots) if (p.unlocked) n++; return n; }

// Bir sonraki tarlanın açılış maliyeti (hepsi açıksa Infinity).
function plotCost() {
  const n = unlockedCount();
  if (n >= MAX_PLOTS) return Infinity;
  return Math.ceil(PLOT_BASE_COST * Math.pow(PLOT_COST_MULT, n - START_PLOTS));
}

// Para yeterse bir sonraki kilitli tarlayı açar.
function buyPlot() {
  const cost = plotCost();
  if (unlockedCount() >= MAX_PLOTS || game.money < cost) return false;
  const idx = game.plots.findIndex(p => !p.unlocked);
  if (idx < 0) return false;
  game.money -= cost;
  game.plots[idx].unlocked = true;
  return true;
}

// Boş, açık bir tarlaya seçili ekini eker (tohum parasını düşer).
function plantCrop(index, cropId, now) {
  now = now || Date.now();
  const p = game.plots[index];
  const def = cropDef(cropId);
  if (!p || !p.unlocked || p.crop || !def || game.money < def.seed) return false;
  game.money -= def.seed;
  p.crop = cropId;
  p.plantedAt = now;
  game.planted += 1;
  return true;
}

function plotReady(index, now) {
  now = now || Date.now();
  const p = game.plots[index];
  if (!p || !p.crop) return false;
  return now - p.plantedAt >= cropDef(p.crop).grow * 1000;
}

// Büyüme ilerlemesi 0..1.
function plotProgress(index, now) {
  now = now || Date.now();
  const p = game.plots[index];
  if (!p || !p.crop) return 0;
  return Math.max(0, Math.min(1, (now - p.plantedAt) / (cropDef(p.crop).grow * 1000)));
}

// Olgunlaşmaya kalan süre (sn).
function plotRemaining(index, now) {
  now = now || Date.now();
  const p = game.plots[index];
  if (!p || !p.crop) return 0;
  return Math.max(0, cropDef(p.crop).grow - (now - p.plantedAt) / 1000);
}

// Hazırsa hasat eder (parayı ekler, tarlayı boşaltır). Dönüş: kazanç (0 = olmadı).
function harvestPlot(index, now) {
  now = now || Date.now();
  if (!plotReady(index, now)) return 0;
  const p = game.plots[index];
  const gain = cropDef(p.crop).sell;
  game.money += gain;
  game.totalEarned += gain;
  game.harvests += 1;
  p.crop = null;
  p.plantedAt = 0;
  return gain;
}

// Hazır tüm tarlaları toplar. Dönüş: { total, count }.
function harvestAll(now) {
  now = now || Date.now();
  let total = 0, count = 0;
  for (let i = 0; i < game.plots.length; i++) {
    if (plotReady(i, now)) { total += harvestPlot(i, now); count++; }
  }
  return { total, count };
}

function readyCount(now) {
  now = now || Date.now();
  let c = 0;
  for (let i = 0; i < game.plots.length; i++) if (plotReady(i, now)) c++;
  return c;
}

// Seçili ekini karşılanabildiği tüm boş tarlalara eker. Dönüş: ekilen sayısı.
function plantAll(cropId, now) {
  now = now || Date.now();
  let count = 0;
  for (let i = 0; i < game.plots.length; i++) {
    if (plantCrop(i, cropId, now)) count++;
  }
  return count;
}

function selectCrop(id) { if (cropDef(id)) { game.selected = id; return true; } return false; }

// --- Kaydet / yükle ---
function saveGame() {
  game.lastSave = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(game)); } catch (e) { /* yok */ }
}

function applySaveData(d) {
  if (!d || typeof d !== 'object') return false;
  const s = createState();
  s.money = +d.money || 0;
  s.totalEarned = +d.totalEarned || 0;
  s.harvests = +d.harvests || 0;
  s.planted = +d.planted || 0;
  s.selected = cropDef(d.selected) ? d.selected : CROPS[0].id;
  s.lastSave = +d.lastSave || Date.now();
  if (Array.isArray(d.plots)) {
    for (let i = 0; i < MAX_PLOTS && i < d.plots.length; i++) {
      const dp = d.plots[i];
      if (!dp || typeof dp !== 'object') continue;
      s.plots[i].unlocked = !!dp.unlocked || i < START_PLOTS;
      if (cropDef(dp.crop)) { s.plots[i].crop = dp.crop; s.plots[i].plantedAt = +dp.plantedAt || 0; }
    }
  }
  game = s;
  return true;
}

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    return applySaveData(JSON.parse(raw));
  } catch (e) {
    return false;
  }
}

function hardReset() {
  game = createState();
  saveGame();
}
