# ProjeAğı — Öğrenci Projeleri Planlama ve Dallı Harita Uygulaması

- **Canlı Site:** [https://bayramasli.github.io/proje-agi-planlayici/](https://bayramasli.github.io/proje-agi-planlayici/)
- **GitHub Deposu:** [https://github.com/bayramasli/proje-agi-planlayici](https://github.com/bayramasli/proje-agi-planlayici)

## 1. Projenin Amacı ve Özellikleri

**ProjeAğı**, CEN303 Web ve Mobil Programlama dersi final projesi kapsamında hiçbir dış kütüphane veya çerçeve kullanılmadan, tamamen saf **HTML5**, **CSS3** ve **JavaScript** ile geliştirilmiş bir öğrenci proje planlama uygulamasıdır.

- **Senkronize İki Görünüm:** Aynı proje verisi hem metin/belge düzeninde (**Proje Planı**) hem de kavisli SVG kübik Bezier bağlantılarıyla (**Dallı Harita**) görüntülenip düzenlenebilir. Bir görünümde yapılan değişiklik diğer görünümde anında yansır.
- **Ana ve Opsiyonel Dallar:** Görev düğümleri arasındaki ilişkiler düz çizgi (ana dal) veya kesikli çizgi (opsiyonel dal) olarak ayrılır; alt görevlerin tamamlanma durumuna göre düğüm durumu (*Yapılacak*, *Sürüyor*, *Tamamlandı*) otomatik hesaplanır.
- **Duyarlı Tasarım ve Tema Desteği:** Mobile-first yaklaşımıyla telefon, tablet ve masaüstü kırılma noktalarına uyum sağlar; mobilde açılır çekmece menü ve girintili dikey görev listesi sunar. Aydınlık ve karanlık tema tercihi kalıcı olarak saklanır.
- **JSON Yedekleme:** Projeler tarayıcı içinden `.json` dosyası olarak dışa aktarılabilir, başka bir tarayıcıda içe aktarılabilir veya başlangıç demo verisine sıfırlanabilir.

> **Yerel Demo Notu:** Uygulamadaki aktif profil seçimi, arayüz rolleri (*Yönetici*, *Düzenleyici*, *Görüntüleyici*), üye ekleme ve bildirim akışı sunucusuz, tamamen istemci tarafında (`localStorage`) çalışan demo işlevleridir; gerçek kimlik doğrulama veya güvenlik katmanı içermez.

## 2. Sayfaların Kısa Açıklaması

| Sayfa | Amaç ve Temel İşlevler |
|---|---|
| `index.html` | **Projelerim:** Tüm projeleri ilerleme çubuğu, teslim tarihi ve üye rozetleriyle listeler; canlı arama, durum filtresi ve modal formla yeni proje oluşturma sunar. |
| `plan.html` | **Proje Planı:** Seçilen projenin başlık/açıklamasını düzenleme, alt görevleri işaretleme, satır satır toplu alt görev dönüştürme ve yeni görev bölümü ekleme ekranıdır. |
| `harita.html` | **Dallı Harita:** Masaüstünde SVG kübik Bezier eğrili ağaç, mobilde girintili dikey liste sunar; kişi filtresi, sağ detay paneli, alt dal ekleme ve onaylı silme içerir. |
| `ekip.html` | **Ekip & Roller:** Üyelerin görev ilerleme çubuklarını gösterir; yönetici rolünde yeni üye ekleme ve rol değiştirme ile aktif profile ait yerel bildirim akışını yönetir. |
| `ayarlar.html` | **Ayarlar:** Aydınlık/karanlık tema geçişi, tüm veriyi JSON dışa/içe aktarma, onaylı demo sıfırlama ve doğrulamalı yerel e-posta tercih/öneri formu içerir. |

## 3. Teknik Gereksinimler ve Kod Karşılıkları Tablosu

| Kategori | Gereksinim | Dosya | Satır Aralığı |
|---|---|---|---|
| **HTML** | 5 ayrı sayfa ve tüm sayfalarda ortak `<nav>` menüsü | `index.html`, `plan.html`, `harita.html`, `ekip.html`, `ayarlar.html` | 16–50 |
| **HTML** | Anlamsal etiketler (`header`, `aside`, `nav`, `main`, `section`, `article`, `footer`) | `index.html` (ve tüm diğer 4 HTML sayfası) | 16, 26, 52, 63, 64, 97, 106 |
| **HTML** | Tüm sayfalarda `<meta name="viewport">` ve SVG favicon | `index.html` (ve tüm diğer 4 HTML sayfası) | 5, 7 |
| **HTML** | HTML5 form doğrulama nitelikleri (`required`, `minlength`, `type="email"`, `type="date"`) | `index.html` / `ayarlar.html` | 115–131 / 103–114 |
| **HTML** | Tüm `<img>` etiketlerinde anlamlı `alt` metni, satır içi olay yok | `index.html` (ve tüm diğer 4 HTML sayfası) | 20, 56, 98 |
| **CSS** | Tek harici stil dosyası ve `:root` / `body.dark` CSS değişkenleri | `css/style.css` | 1–34 |
| **CSS** | Flexbox yerleşimleri | `css/style.css` | 90–115, 279–315, 477–518 |
| **CSS** | CSS Grid yerleşimleri | `css/style.css` | 869, 948, 987 |
| **CSS** | İki kırılma noktalı medya sorguları (`600px` tablet, `1024px` masaüstü) | `css/style.css` | 934–999 |
| **CSS** | Mobilde açılıp kapanan çekmece menü (`.yan-menu`, `.yan-menu.acik`) | `css/style.css` / `js/ortak.js` | 154–174 / 252–291 |
| **CSS** | Geçişler (`transition`) ve yükleniyor animasyonu (`@keyframes donme`) | `css/style.css` | 52, 167, 341, 468, 611–615 |
| **CSS** | `:hover`, `:focus` ve `:focus-visible` etkileşim durumları | `css/style.css` | 55, 67–74, 344, 401–408, 471 |
| **JS — DOM & Olaylar** | Harici JS dosyaları ve 7 farklı `addEventListener` olayı (`click`, `input`, `submit`, `change`, `keydown`, `resize`, `load`) | `js/ortak.js`, `js/projeler.js`, `js/harita.js`, `js/ayarlar.js` | 269–332 (`ortak.js`), 207–241 (`projeler.js`), 556 (`harita.js`), 64 (`ayarlar.js`) |
| **JS — DOM & Olaylar** | JSON verisinden `createElement` ve SVG `createElementNS` ile dinamik üretim | `js/projeler.js` / `js/harita.js` | 68–154 / 190–246 |
| **JS — DOM & Olaylar** | Canlı arama ve durum/kişi filtreleme | `js/projeler.js` / `js/harita.js` | 27–50, 165–176 / 403–408 |
| **JS — DOM & Olaylar** | `classList` ile karanlık tema, mobil menü ve aktif durum değişimi | `js/ortak.js` | 229, 262–265 |
| **JS — Veri** | `fetch` ve `async/await` ile yerel `data/projeler.json` okuma | `js/ortak.js` | 148–184 |
| **JS — Veri** | Yükleniyor ve hata durumlarının ekranda görünür gösterilmesi | `js/projeler.js` / `js/plan.js` / `js/harita.js` | 8–9, 294–306 (`projeler.js`) |
| **JS — Veri** | `localStorage` ile tema ve uygulama verisinin kalıcı saklanması | `js/ortak.js` | 144–184, 222–232 |
| **JS — Veri** | `Blob` + `URL.createObjectURL` ile dışa aktarım, `FileReader` ile içe aktarım | `js/ayarlar.js` | 40–85 |
| **JS — Form** | `preventDefault()` ile JS doğrulaması, alan yanında hata ve başarı geri bildirimi | `js/projeler.js` / `js/ayarlar.js` | 241–291 / 133–158 |
| **Güvenli Kodlama** | Tüm çıktılarda `.textContent` kullanımı; `innerHTML`, `outerHTML`, `eval`, gizli anahtar yok | `js/ortak.js`, `js/projeler.js`, `js/plan.js`, `js/harita.js`, `js/ekip.js`, `js/ayarlar.js` | Tüm JS dosyaları (0 yasak eşleşme) |
| **Kod Yönetimi** | Saf HTML/CSS/JS modüler klasör yapısı, dış kütüphane yok | Kök dizin (`css/`, `js/`, `data/`, `img/`) | Tüm proje |

## 4. Veri Kaynağı ve Klasör Yapısı

Uygulama herhangi bir harici API veya sunucu kullanmaz. İlk açılışta başlangıç demo verileri yerel `data/projeler.json` dosyasından `fetch` + `async/await` ile yüklenir; kullanıcının yaptığı tüm değişiklikler tarayıcının `localStorage` alanında (`projeagi_veri_v1` ve `projeagi_tema` anahtarları altında) saklanır.

```text
web_final_proje/
├── index.html
├── plan.html
├── harita.html
├── ekip.html
├── ayarlar.html
├── README.md
├── css/
│   └── style.css
├── data/
│   └── projeler.json
├── img/
│   ├── logo.svg
│   ├── bos-durum.svg
│   └── ekran/
│       ├── masaustu-ayarlar-acik.png
│       ├── masaustu-ekip-acik.png
│       ├── masaustu-harita-acik.png
│       ├── masaustu-plan-acik.png
│       ├── masaustu-plan-koyu.png
│       ├── masaustu-projeler-acik.png
│       ├── masaustu-projeler-koyu.png
│       ├── mobil-ayarlar-koyu.jpeg
│       ├── mobil-ekip-acik.jpeg
│       ├── mobil-harita-acik.jpeg
│       ├── mobil-menu-acik.jpeg
│       ├── mobil-plan-acik.jpeg
│       ├── mobil-projeler-acik.jpeg
│       └── mobil-projeler-koyu.jpeg
└── js/
    ├── ortak.js
    ├── projeler.js
    ├── plan.js
    ├── harita.js
    ├── ekip.js
    └── ayarlar.js
```

### Yerelde Çalıştırma

`fetch("data/projeler.json")` isteğinin tarayıcı güvenlik politikasına takılmaması için projeyi doğrudan `file://` yerine yerel bir HTTP sunucusu üzerinden açın:

- **Python ile:** Proje klasöründe `py -m http.server 8000` komutunu çalıştırıp tarayıcıda `http://localhost:8000` adresini açın.
- **VS Code ile:** `Live Server` eklentisi üzerinden `index.html` dosyasına sağ tıklayıp *Open with Live Server* seçeneğini kullanın.

## 5. Ekran Görüntüleri

### Masaüstü (Açık Tema)

![Masaüstü Projelerim - Açık Tema](img/ekran/masaustu-projeler-acik.png)
![Masaüstü Proje Planı - Açık Tema](img/ekran/masaustu-plan-acik.png)
![Masaüstü Dallı Harita - Açık Tema](img/ekran/masaustu-harita-acik.png)
![Masaüstü Ekip ve Roller - Açık Tema](img/ekran/masaustu-ekip-acik.png)
![Masaüstü Ayarlar - Açık Tema](img/ekran/masaustu-ayarlar-acik.png)

### Masaüstü (Koyu Tema)

![Masaüstü Projelerim - Koyu Tema](img/ekran/masaustu-projeler-koyu.png)
![Masaüstü Proje Planı - Koyu Tema](img/ekran/masaustu-plan-koyu.png)

### Mobil Görünüm

![Mobil Projelerim - Açık Tema](img/ekran/mobil-projeler-acik.jpeg)
![Mobil Açılır Menü - Açık Tema](img/ekran/mobil-menu-acik.jpeg)
![Mobil Proje Planı - Açık Tema](img/ekran/mobil-plan-acik.jpeg)
![Mobil Dallı Harita - Açık Tema](img/ekran/mobil-harita-acik.jpeg)
![Mobil Ekip ve Roller - Açık Tema](img/ekran/mobil-ekip-acik.jpeg)
![Mobil Projelerim - Koyu Tema](img/ekran/mobil-projeler-koyu.jpeg)
![Mobil Ayarlar - Koyu Tema](img/ekran/mobil-ayarlar-koyu.jpeg)

## 6. Yapay Zekâ ve Kaynak Beyanı

Proje geliştirme sürecinde arayüz taslağı, SVG bağlantı hesaplamaları, hata ayıklama ve dokümantasyon düzenlemesi konularında yapay zekâ araçlarından yardımcı kaynak olarak yararlanılmıştır. Proje kapsamı, sayfa kurgusu, kodların incelenip uyarlanması, yerel/canlı ortam testleri ve GitHub Pages yayına alma süreçleri tarafımdan yürütülmüştür.
