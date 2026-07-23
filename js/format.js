// Sayı biçimlendirme (para K/M/B...) ve süre (dk:sn) — çiftlik oyunu için.
function formatNum(n) {
  if (n === Infinity) return '∞';
  n = Math.max(0, n);
  if (n < 1000) return (n < 100 ? Math.floor(n * 10) / 10 : Math.floor(n)).toString();
  const units = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi'];
  const tier = Math.min(units.length - 1, Math.floor(Math.log10(n) / 3));
  const scaled = n / Math.pow(1000, tier);
  return (Math.floor(scaled * 100) / 100) + units[tier];
}

// Kalan büyüme süresi: "1:05" (dk:sn) ya da "12sn".
function formatTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m > 0) return `${m}:${s.toString().padStart(2, '0')}`;
  return `${s}sn`;
}
