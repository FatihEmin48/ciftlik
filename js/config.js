// Çiftlik oyunu sabitleri. Yeni ekin eklemek = CROPS'a bir obje eklemek.

const SAVE_KEY = 'ciftlik_save';

const START_MONEY = 20;   // başlangıç parası (birkaç havuç tohumu)
const START_PLOTS = 6;    // açık başlayan tarla sayısı
const MAX_PLOTS = 24;     // en fazla tarla (4 sütunlu grid → 6 satır)

// Ekinler: tohum maliyeti (seed), büyüme süresi (grow, sn), satış fiyatı (sell).
// İleri ekinler daha pahalı + yavaş ama saniyelik kârı yüksek (klasik eğri).
const CROPS = [
  { id: 'havuc',     name: 'Havuç',     icon: '🥕', seed: 5,   grow: 15,  sell: 12 },
  { id: 'patates',   name: 'Patates',   icon: '🥔', seed: 15,  grow: 40,  sell: 40 },
  { id: 'misir',     name: 'Mısır',     icon: '🌽', seed: 40,  grow: 90,  sell: 120 },
  { id: 'domates',   name: 'Domates',   icon: '🍅', seed: 100, grow: 180, sell: 320 },
  { id: 'cilek',     name: 'Çilek',     icon: '🍓', seed: 250, grow: 300, sell: 850 },
  { id: 'balkabagi', name: 'Balkabağı', icon: '🎃', seed: 600, grow: 600, sell: 2200 },
];

// Yeni tarla maliyeti açılmış tarla sayısına göre artar:
//   maliyet = PLOT_BASE_COST · PLOT_COST_MULT^(açık − START_PLOTS)
const PLOT_BASE_COST = 50;
const PLOT_COST_MULT = 1.6;

const AUTOSAVE_SEC = 15;
