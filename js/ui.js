// DOM arayüzü: ekin seçici + tarla grid'i bir kez kurar, her sync'te tarla
// durumlarını (kilitli/boş/büyüyor/hazır) günceller. innerHTML yalnız değişince
// yazılır (setHTML) → boşta akıcı kalır.
const UI = (function () {
  let els = {};
  const tiles = [];
  const cropBtns = {};

  function setHTML(el, html) { if (el.__h !== html) { el.__h = html; el.innerHTML = html; } }

  function init() {
    els.money = document.getElementById('money');
    els.farm = document.getElementById('farm');
    els.cropPicker = document.getElementById('crop-picker');
    els.stats = document.getElementById('stats');
    els.toast = document.getElementById('toast');
    els.saveStatus = document.getElementById('save-status');

    document.getElementById('plant-all').addEventListener('click', () => {
      const n = plantAll(game.selected);
      if (n > 0) { toast(`🌱 ${n} tarlaya ekildi`); sync(); }
      else toast('Ekilecek boş tarla ya da yeterli para yok');
    });
    document.getElementById('harvest-all').addEventListener('click', () => {
      const r = harvestAll();
      if (r.count > 0) { toast(`🧺 ${r.count} hasat · +${formatNum(r.total)} 🪙`); sync(); }
      else toast('Olgun ürün yok');
    });
    document.getElementById('reset-btn').addEventListener('click', () => {
      if (confirm('Tüm çiftlik ilerlemen sıfırlansın mı? Bu geri alınamaz.')) { hardReset(); buildFarm(); sync(); }
    });

    buildCropPicker();
    buildFarm();
    sync();

    const rc = readyCount();
    if (rc > 0) toast(`👋 Sen yokken ${rc} ürün olgunlaştı — topla!`);
  }

  function buildCropPicker() {
    els.cropPicker.innerHTML = '';
    for (const c of CROPS) {
      const b = document.createElement('button');
      b.className = 'crop-btn';
      b.addEventListener('click', () => { selectCrop(c.id); syncCropPicker(); });
      els.cropPicker.appendChild(b);
      cropBtns[c.id] = b;
    }
    syncCropPicker();
  }

  function syncCropPicker() {
    for (const c of CROPS) {
      const b = cropBtns[c.id];
      setHTML(b, `<div class="crop-ic">${c.icon}</div><div class="crop-nm">${c.name}</div>` +
        `<div class="crop-meta">🪙${formatNum(c.seed)} · ⏱${formatTime(c.grow)} · +${formatNum(c.sell)}</div>`);
      b.classList.toggle('sel', game.selected === c.id);
      b.classList.toggle('cant', game.money < c.seed);
    }
  }

  function buildFarm() {
    els.farm.innerHTML = '';
    tiles.length = 0;
    for (let i = 0; i < MAX_PLOTS; i++) {
      const t = document.createElement('button');
      t.className = 'plot';
      const idx = i;
      t.addEventListener('click', () => onPlot(idx));
      els.farm.appendChild(t);
      tiles.push(t);
    }
  }

  function onPlot(i) {
    const p = game.plots[i];
    if (!p.unlocked) {
      const nextIdx = game.plots.findIndex(x => !x.unlocked);
      if (i === nextIdx) {
        if (buyPlot()) { toast('🚜 Yeni tarla açıldı!'); sync(); }
        else toast(`Yetersiz para (🪙${formatNum(plotCost())})`);
      }
      return;
    }
    if (p.crop) {
      if (plotReady(i)) { const g = harvestPlot(i); if (g > 0) { toast(`🧺 +${formatNum(g)} 🪙`); sync(); } }
      return;
    }
    const def = cropDef(game.selected);
    if (plantCrop(i, game.selected)) sync();
    else toast(`Yetersiz para — ${def.icon} ${def.name} tohumu 🪙${formatNum(def.seed)}`);
  }

  function syncFarm(now) {
    const nextLocked = game.plots.findIndex(x => !x.unlocked);
    for (let i = 0; i < MAX_PLOTS; i++) {
      const t = tiles[i], p = game.plots[i];
      let cls = 'plot';
      if (!p.unlocked) {
        if (i === nextLocked) {
          cls += ' buy';
          setHTML(t, `<div class="lock">🚜</div><div class="plot-cost">🪙 ${formatNum(plotCost())}</div>`);
          t.disabled = false;
        } else {
          cls += ' locked';
          setHTML(t, `<div class="lock">🔒</div>`);
          t.disabled = true;
        }
      } else if (!p.crop) {
        cls += ' empty';
        setHTML(t, `<div class="soil">＋</div>`);
        t.disabled = false;
      } else {
        const def = cropDef(p.crop);
        if (plotReady(i, now)) {
          cls += ' ready';
          setHTML(t, `<div class="crop-emoji ripe">${def.icon}</div><div class="plot-lbl">Topla</div>`);
        } else {
          cls += ' growing';
          const pr = Math.round(plotProgress(i, now) * 100);
          setHTML(t, `<div class="crop-emoji">${def.icon}</div>` +
            `<div class="pbar"><span style="width:${pr}%"></span></div>` +
            `<div class="plot-lbl">${formatTime(plotRemaining(i, now))}</div>`);
        }
        t.disabled = false;
      }
      if (t.className !== cls) t.className = cls;
    }
  }

  function syncStats() {
    const rows = [
      ['Para', formatNum(game.money)],
      ['Toplam kazanç', formatNum(game.totalEarned)],
      ['Hasat sayısı', formatNum(game.harvests)],
      ['Ekilen tohum', formatNum(game.planted)],
      ['Açık tarla', `${unlockedCount()}/${MAX_PLOTS}`],
      ['Hazır ürün', formatNum(readyCount())],
    ];
    setHTML(els.stats, rows.map(([k, v]) => `<div class="stat-row"><span>${k}</span><b>${v}</b></div>`).join(''));
  }

  function sync() {
    const now = Date.now();
    setHTML(els.money, formatNum(game.money));
    syncCropPicker();
    syncFarm(now);
    syncStats();
  }

  let toastTimer = null;
  function toast(text) {
    els.toast.innerHTML = text;
    els.toast.classList.remove('hidden');
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2200);
  }

  function flashSaved() {
    els.saveStatus.textContent = '💾 Kaydedildi';
    els.saveStatus.classList.add('flash');
    setTimeout(() => els.saveStatus.classList.remove('flash'), 600);
  }

  return { init, sync, flashSaved };
})();
