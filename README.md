# INKSPIRA — 3B Dövme Deneme Stüdyosu

Tarayıcıda çalışan etkileşimli **3B dövme ön izleme ve teklif brifi** web uygulaması. Kullanıcılar hazır vektör şablonları veya kendi arka plansız PNG/SVG tasarımlarını 3B insan vücudu üzerinde kıvrımlara sararak deneyebilir, konum/boyut/açı ayarı yapabilir, kombinlerini tarayıcıya kaydedebilir ve dövme sanatçısına göndermek üzere yüksek çözünürlüklü **Teklif Brifi Kartı (PNG)** oluşturabilir.

> **Canlı Demo:** [https://inkspira-web.vercel.app](https://inkspira-web.vercel.app)

---

## Öne Çıkan Özellikler

- **Gerçek 3B Yüzey Kaplama (*Decal Projection*):** `Three.js`, `Raycaster` ve `DecalGeometry` kullanılarak 2B şablonlar 3B vücut kıvrımlarına (omuz, ön kol, sırt, göğüs vb.) sarılır.
- **Pürüzsüz Normal & Sızma Filtresi:** Çok parçalı 3B modelde (*multi-mesh GLB*) köşe normalleri *barycentric* interpolasyonla yumuşatılır; ters bakan ve başka uzva taşan üçgenler temizlenir.
- **İmlece Odaklı Yakınlaştırma (*Zoom-to-Cursor*):** Fare tekerleği imlecin gösterdiği tam bölgeye (baş, bilek, omuz vb.) yakınlaşır ve dönüş eksenini oraya kaydırır.
- **Tam Dönüşüm, Mürekkep & Işık Kontrolleri (V2):** 12 vektör şablon + anlık arama, 4 gerçekçi mürekkep tonu (Siyah, İyileşmiş Füme, Kırmızı, Koyu Lacivert), boyut (`~cm`), hassas açı (`-180°..+180°`), hızlı `±45°`, yatay/dikey aynalama, 4 ten tonu, 3 stüdyo ışık modu (Stüdyo / Gün Işığı / Gece) ve tek tıkla **360° Vitrin Dönüşü (*Turntable*)**.
- **Tam Mobil Uyumluluk:** Telefon ekranlarında `Katalog` / `3B Sahne` / `Ayarlar` alt sekme geçişiyle tam ekran 3B inceleme.
- **Özel Yazı Dövmesi Üretici (V2.5):** İsim, tarih, Roma rakamı veya kısa sözleri 5 farklı dövme yazı tipi (*Gotik, Kaligrafi, El Yazısı, Roma / Klasik, Daktilo*) ve isteğe bağlı çizgi/yıldız süslemeleriyle anında 1024×1024 arka plansız PNG şablona dönüştürüp 3B vücuda uygular.
- **Kendi Tasarımını Yükle (Güvenli Doğrulama):** Yalnızca izin verilen dosya tipleri (`PNG`, `SVG`, `WEBP`) ve `4 MB` üst sınır kontrolüyle istemci tarafında güvenli ön izleme.
- **Tarayıcı Kaydı (`localStorage`):** Otomatik taslak koruma ve isimlendirilebilir **Kayıtlı Kombinler** (depolama kotası taşma korumalı).
- **İndirilebilir Teklif Brifi Kartı (1200×1540 PNG) + DM Özeti:** Sanatçıların tasarım kopyalanması kaygısını gözeterek *"birebir kopya yerine özgün sanatçı yorumu için konum/boyut referansı"* notu ve tahmini seans süresiyle profesyonel özet kartı üretir.

---

## Teknoloji Yığını

- **Arayüz:** React 19 + Tailwind CSS v4 + Lucide Icons
- **3B Motor:** Three.js (`GLTFLoader`, `OrbitControls`, `DecalGeometry`, `Raycaster`)
- **Derleme Aracı:** Vite 6
- **Güvenlik Başlıkları:** `vercel.json` ve `public/_headers` içinde `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` ve `Permissions-Policy` yapılandırması.

---

## Yerel Kurulum

```bash
git clone https://github.com/Yunus19-hub/inkspira-web-.git
cd inkspira-web-
npm install
npm run dev
```

Üretim derlemesi almak için:

```bash
npm run build
npm run preview
```

---

## Proje Yapısı

```text
inkspira-web/
├── public/
│   ├── models/body.glb          # 3B insan vücudu modeli
│   └── _headers                 # Netlify güvenlik başlıkları
├── src/
│   ├── components/
│   │   ├── TattooCanvas3D.jsx   # Three.js sahnesi, DecalGeometry ve Zoom-to-Cursor
│   │   └── QuoteBriefModal.jsx  # Teklif Brifi ön izleme ve dışa aktarma penceresi
│   ├── data/
│   │   └── tattoos.js           # 8 arka plansız vektör şablon ve ten tonları
│   ├── utils/
│   │   ├── storage.js           # Kota korumalı localStorage yöneticisi
│   │   └── briefCardGenerator.js# 1200x1540 HTML5 Canvas PNG brif üreteci
│   ├── App.jsx
│   └── main.jsx
├── vercel.json                  # Vercel güvenlik başlıkları
└── vite.config.js
```

---

## Lisans ve Varlık Notu

- Uygulama kodu portfolyo ve eğitim amaçlı geliştirilmiştir.
- `public/models/body.glb` 3B insan modeli yalnızca görselleştirme/demo amaçlı üçüncü taraf bir 3B varlıktır; ticari kullanımdan önce ilgili model lisansının doğrulanması gerekir.
