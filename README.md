# 🌾 Çiftlik

Tarayıcıda oynanan basit bir **çiftlik / ekin yetiştirme** oyunu. Saf HTML5 + CSS + vanilla JavaScript — framework yok, build adımı yok. `index.html`'i çift tıklayarak da çalışır.

**Canlı oyna:** https://fatihemin48.github.io/ciftlik/

## Nasıl oynanır

- Üstten bir **ekin seç** (Havuç, Patates, Mısır, Domates, Çilek, Balkabağı). Her ekinin tohum maliyeti, büyüme süresi ve satış fiyatı farklıdır.
- **Boş tarlaya** dokun → seçili ekini ekersin (tohum parası düşer).
- Ekin **gerçek zamanlı büyür**; olgunlaşınca parlar. **Olgun ürüne** dokun → hasat edip para kazanırsın.
- **🚜 tarlaya** dokun → parayla yeni tarla açarsın (maliyet her tarlada artar; en fazla 24 tarla).
- **Hepsine Ek / Hepsini Topla** ile toplu işlem yaparsın.
- Büyüme zamana dayalıdır: oyunu kapatıp döndüğünde ekinlerin sen yokken de olgunlaşmış olur — dönünce toplarsın.
- Oyun otomatik kaydedilir (localStorage).

İleri ekinler daha pahalı ve yavaştır ama daha çok kazandırır — para biriktikçe daha iyi ekinlere ve daha çok tarlaya geç.

## Çalıştırma (yerelde)

```
python3 -m http.server 8000
```

sonra `http://localhost:8000/`. Ya da `index.html`'e çift tıkla.

## Mimari

Saf mantık (`js/game.js`) DOM'dan bağımsızdır, bu yüzden Node ile test edilebilir:

| Dosya | Amaç |
|---|---|
| `js/format.js` | Sayı (K/M/B…) + süre (dk:sn) biçimlendirme |
| `js/config.js` | Sabitler: `CROPS`, tarla maliyeti, başlangıç değerleri |
| `js/game.js` | Durum + saf mantık: ekme, büyüme, hasat, tarla açma, kaydet/yükle |
| `js/ui.js` | DOM arayüzü (ekin seçici + tarla grid'i) |
| `js/main.js` | Döngü (UI tazeleme) + otomatik kayıt |

## Doğrulama

`node --check` tüm `js/*.js` dosyalarında; ayrıca `js/game.js` mantığı (ekme/büyüme/hasat, maliyet eğrisi, tarla açma, kaydet/yükle) Node'da headless test edilir.

## Sonraki sürümler (kapsam dışı)

Sulama/gübre, hayvanlar, seviye/deneyim, başarımlar, ses, offline özet, online skor tablosu.
