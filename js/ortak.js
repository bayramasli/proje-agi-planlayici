(function () {
  const VERI_ANAHTARI = "projeagi_veri_v1";
  const TEMA_ANAHTARI = "projeagi_tema";
  const YETKI_UYARISI = "Bu işlem için yetkiniz yok (Yerel demo rolü).";

  function rolIzni(rol) {
    if (rol === "yonetici") {
      return { ad: "Yönetici", ekleme: true, duzenleme: true, silme: true, yonetim: true };
    }
    if (rol === "duzenleyici") {
      return { ad: "Düzenleyici", ekleme: true, duzenleme: true, silme: false, yonetim: false };
    }
    return { ad: "Görüntüleyici", ekleme: false, duzenleme: false, silme: false, yonetim: false };
  }

  function dugumDurumuHesapla(dugum) {
    const gorevler = Array.isArray(dugum.altGorevler) ? dugum.altGorevler : [];
    if (gorevler.length === 0) {
      return "yapilacak";
    }
    let bitenSayisi = 0;
    for (let i = 0; i < gorevler.length; i += 1) {
      if (gorevler[i].bitti) {
        bitenSayisi += 1;
      }
    }
    if (bitenSayisi === 0) {
      return "yapilacak";
    }
    if (bitenSayisi === gorevler.length) {
      return "tamamlandi";
    }
    return "suruyor";
  }

  function durumEtiketi(durum) {
    if (durum === "tamamlandi") {
      return "Tamamlandı";
    }
    if (durum === "suruyor") {
      return "Sürüyor";
    }
    return "Yapılacak";
  }

  function projeIlerlemeHesapla(proje) {
    const dugumler = Array.isArray(proje.dugumler) ? proje.dugumler : [];
    let toplam = 0;
    let bitti = 0;
    for (let i = 0; i < dugumler.length; i += 1) {
      const altlar = Array.isArray(dugumler[i].altGorevler) ? dugumler[i].altGorevler : [];
      toplam += altlar.length;
      for (let j = 0; j < altlar.length; j += 1) {
        if (altlar[j].bitti) {
          bitti += 1;
        }
      }
    }
    const yuzde = toplam === 0 ? 0 : Math.round((bitti / toplam) * 100);
    let durum = "suruyor";
    if (toplam > 0 && bitti === toplam) {
      durum = "tamamlandi";
    }
    return { toplam, bitti, yuzde, durum };
  }

  function uyeBul(veri, uyeId) {
    for (let i = 0; i < veri.uyeler.length; i += 1) {
      if (veri.uyeler[i].id === uyeId) {
        return veri.uyeler[i];
      }
    }
    return null;
  }

  function aktifKullaniciBul(veri) {
    const bulunan = uyeBul(veri, veri.aktifKullaniciId);
    if (bulunan) {
      return bulunan;
    }
    return veri.uyeler[0] || { id: "k-1", ad: "Aslı Bayram", kisaAd: "AB", rol: "yonetici" };
  }

  function aktifRolIzni(veri) {
    const kullanici = aktifKullaniciBul(veri);
    return rolIzni(kullanici.rol);
  }

  function kisaAdUret(ad) {
    const parcalar = String(ad || "").trim().split(/\s+/).filter(Boolean);
    if (parcalar.length === 0) {
      return "??";
    }
    if (parcalar.length === 1) {
      return parcalar[0].slice(0, 2).toUpperCase();
    }
    return (parcalar[0][0] + parcalar[parcalar.length - 1][0]).toUpperCase();
  }

  function yeniKimlik(onek) {
    return onek + "-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1000);
  }

  function simdiTarihMetni() {
    const d = new Date();
    const yil = d.getFullYear();
    const ay = String(d.getMonth() + 1).padStart(2, "0");
    const gun = String(d.getDate()).padStart(2, "0");
    const saat = String(d.getHours()).padStart(2, "0");
    const dakika = String(d.getMinutes()).padStart(2, "0");
    return yil + "-" + ay + "-" + gun + " " + saat + ":" + dakika;
  }

  function elemanTemizle(eleman) {
    if (!eleman) {
      return;
    }
    while (eleman.firstChild) {
      eleman.removeChild(eleman.firstChild);
    }
  }

  function yetkiUygula(eleman, izinVar) {
    if (!eleman) {
      return;
    }
    eleman.disabled = !izinVar;
    if (izinVar) {
      eleman.removeAttribute("title");
    } else {
      eleman.title = YETKI_UYARISI;
    }
  }

  function mesajGoster(kutu, metin, tip) {
    if (!kutu) {
      return;
    }
    kutu.textContent = metin;
    kutu.className = "durum-mesaji " + (tip === "hata" ? "hata" : "basari");
    kutu.classList.remove("gizli");
  }

  function veriyiKaydet(veri) {
    localStorage.setItem(VERI_ANAHTARI, JSON.stringify(veri));
  }

  async function varsayilanVeriyiGetir() {
    const yanit = await fetch("data/projeler.json");
    if (!yanit.ok) {
      throw new Error("Başlangıç verisi okunamadı (HTTP " + yanit.status + ").");
    }
    return await yanit.json();
  }

  async function veriyiYukle() {
    const kayitli = localStorage.getItem(VERI_ANAHTARI);
    if (kayitli) {
      try {
        const cozulmus = JSON.parse(kayitli);
        if (cozulmus && Array.isArray(cozulmus.projeler) && Array.isArray(cozulmus.uyeler)) {
          if (!Array.isArray(cozulmus.bildirimler)) {
            cozulmus.bildirimler = [];
          }
          if (!cozulmus.ayarTercihleri) {
            cozulmus.ayarTercihleri = { eposta: "", mesaj: "" };
          }
          return cozulmus;
        }
      } catch (hata) {
        // Bozuk kayit varsa varsayilan JSON verisine donulur.
      }
    }
    const baslangicVerisi = await varsayilanVeriyiGetir();
    veriyiKaydet(baslangicVerisi);
    return baslangicVerisi;
  }

  async function demoVeriyiSifirla() {
    localStorage.removeItem(VERI_ANAHTARI);
    const baslangicVerisi = await varsayilanVeriyiGetir();
    veriyiKaydet(baslangicVerisi);
    return baslangicVerisi;
  }

  function bildirimEkle(veri, hedefUyeId, mesaj) {
    if (!Array.isArray(veri.bildirimler)) {
      veri.bildirimler = [];
    }
    veri.bildirimler.unshift({
      id: yeniKimlik("b"),
      hedefUyeId: hedefUyeId,
      mesaj: mesaj,
      tarih: simdiTarihMetni(),
      okundu: false
    });
    veriyiKaydet(veri);
    bildirimRozetiniGuncelle(veri);
  }

  function bildirimRozetiniGuncelle(veri) {
    const rozet = document.getElementById("menuBildirimRozet");
    if (!rozet || !veri) {
      return;
    }
    const aktifId = aktifKullaniciBul(veri).id;
    let okunmamis = 0;
    for (let i = 0; i < veri.bildirimler.length; i += 1) {
      const b = veri.bildirimler[i];
      if (b.hedefUyeId === aktifId && !b.okundu) {
        okunmamis += 1;
      }
    }
    rozet.textContent = String(okunmamis);
    if (okunmamis > 0) {
      rozet.classList.remove("gizli");
    } else {
      rozet.classList.add("gizli");
    }
  }

  function mevcutTema() {
    const kayitli = localStorage.getItem(TEMA_ANAHTARI);
    return kayitli === "koyu" ? "koyu" : "acik";
  }

  function temayiUygula(tema) {
    const koyuMu = tema === "koyu";
    document.body.classList.toggle("dark", koyuMu);
    localStorage.setItem(TEMA_ANAHTARI, koyuMu ? "koyu" : "acik");

    const menuTemaBtn = document.getElementById("temaDegistirBtn");
    if (menuTemaBtn) {
      menuTemaBtn.textContent = koyuMu ? "Aydınlık Temaya Geç" : "Karanlık Temaya Geç";
      menuTemaBtn.setAttribute("aria-pressed", String(koyuMu));
    }

    const ayarTemaBtn = document.getElementById("ayarTemaBtn");
    if (ayarTemaBtn) {
      ayarTemaBtn.textContent = koyuMu ? "Aydınlık Moda Geç" : "Karanlık Moda Geç";
      ayarTemaBtn.setAttribute("aria-pressed", String(koyuMu));
    }
  }

  function temaDegistir() {
    const sonraki = mevcutTema() === "koyu" ? "acik" : "koyu";
    temayiUygula(sonraki);
    return sonraki;
  }

  function mobilMenuyuBagla() {
    const acBtn = document.getElementById("menuAcBtn");
    const kapatBtn = document.getElementById("menuKapatBtn");
    const yanMenu = document.getElementById("yanMenu");
    const ortu = document.getElementById("menuOrtu");

    if (!acBtn || !yanMenu) {
      return;
    }

    function menuyuDurumaGetir(acikMi) {
      yanMenu.classList.toggle("acik", acikMi);
      acBtn.setAttribute("aria-expanded", String(acikMi));
      if (ortu) {
        ortu.classList.toggle("gizli", !acikMi);
      }
    }

    acBtn.addEventListener("click", function () {
      const suAnAcik = yanMenu.classList.contains("acik");
      menuyuDurumaGetir(!suAnAcik);
    });

    if (kapatBtn) {
      kapatBtn.addEventListener("click", function () {
        menuyuDurumaGetir(false);
      });
    }

    if (ortu) {
      ortu.addEventListener("click", function () {
        menuyuDurumaGetir(false);
      });
    }

    document.addEventListener("keydown", function (olay) {
      if (olay.key === "Escape" && yanMenu.classList.contains("acik")) {
        menuyuDurumaGetir(false);
      }
    });
  }

  function profilSeciciyiDoldur(veri) {
    const secim = document.getElementById("aktifProfilSecim");
    const rolBilgi = document.getElementById("aktifRolBilgi");
    if (!secim) {
      return;
    }
    elemanTemizle(secim);
    for (let i = 0; i < veri.uyeler.length; i += 1) {
      const uye = veri.uyeler[i];
      const izin = rolIzni(uye.rol);
      const secenek = document.createElement("option");
      secenek.value = uye.id;
      secenek.textContent = uye.ad + " (" + izin.ad + ")";
      secim.appendChild(secenek);
    }
    const aktif = aktifKullaniciBul(veri);
    secim.value = aktif.id;
    if (rolBilgi) {
      rolBilgi.textContent = "Aktif demo rolü: " + rolIzni(aktif.rol).ad;
    }
  }

  function ortakArayuzuKur(veri, profilDegisince) {
    temayiUygula(mevcutTema());
    mobilMenuyuBagla();
    profilSeciciyiDoldur(veri);
    bildirimRozetiniGuncelle(veri);

    const temaBtn = document.getElementById("temaDegistirBtn");
    if (temaBtn && !temaBtn.dataset.baglandi) {
      temaBtn.dataset.baglandi = "1";
      temaBtn.addEventListener("click", function () {
        temaDegistir();
      });
    }

    const profilSecim = document.getElementById("aktifProfilSecim");
    if (profilSecim && !profilSecim.dataset.baglandi) {
      profilSecim.dataset.baglandi = "1";
      profilSecim.addEventListener("change", function () {
        veri.aktifKullaniciId = profilSecim.value;
        veriyiKaydet(veri);
        profilSeciciyiDoldur(veri);
        bildirimRozetiniGuncelle(veri);
        if (typeof profilDegisince === "function") {
          profilDegisince();
        }
      });
    }
  }

  // Sayfa yuklenir yuklenmez tema yanip sonmesini azaltmak icin hemen uygula
  temayiUygula(mevcutTema());

  window.ProjeAgi = {
    VERI_ANAHTARI: VERI_ANAHTARI,
    TEMA_ANAHTARI: TEMA_ANAHTARI,
    YETKI_UYARISI: YETKI_UYARISI,
    rolIzni: rolIzni,
    dugumDurumuHesapla: dugumDurumuHesapla,
    durumEtiketi: durumEtiketi,
    projeIlerlemeHesapla: projeIlerlemeHesapla,
    uyeBul: uyeBul,
    aktifKullaniciBul: aktifKullaniciBul,
    aktifRolIzni: aktifRolIzni,
    kisaAdUret: kisaAdUret,
    yeniKimlik: yeniKimlik,
    simdiTarihMetni: simdiTarihMetni,
    elemanTemizle: elemanTemizle,
    yetkiUygula: yetkiUygula,
    mesajGoster: mesajGoster,
    veriyiKaydet: veriyiKaydet,
    veriyiYukle: veriyiYukle,
    demoVeriyiSifirla: demoVeriyiSifirla,
    bildirimEkle: bildirimEkle,
    bildirimRozetiniGuncelle: bildirimRozetiniGuncelle,
    mevcutTema: mevcutTema,
    temayiUygula: temayiUygula,
    temaDegistir: temaDegistir,
    profilSeciciyiDoldur: profilSeciciyiDoldur,
    ortakArayuzuKur: ortakArayuzuKur
  };
})();
