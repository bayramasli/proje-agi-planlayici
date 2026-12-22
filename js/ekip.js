(function () {
  const api = window.ProjeAgi;
  let uygulamaVerisi = null;
  let aktifSekme = "tumu";

  const durumMesaji = document.getElementById("ekipDurumMesaji");
  const uyeListesiKutu = document.getElementById("uyeListesi");
  const uyeEkleForm = document.getElementById("uyeEkleForm");
  const uyeAdInput = document.getElementById("uyeAd");
  const uyeEpostaInput = document.getElementById("uyeEposta");
  const uyeRolSecim = document.getElementById("uyeRol");
  const uyeAdHata = document.getElementById("uyeAdHata");
  const uyeEpostaHata = document.getElementById("uyeEpostaHata");
  const uyeEkleBtn = document.getElementById("uyeEkleBtn");

  const bildirimSekmeleri = document.querySelectorAll(".bildirim-sekme");
  const tumunuOkunduBtn = document.getElementById("tumunuOkunduBtn");
  const bildirimListesiKutu = document.getElementById("bildirimListesi");
  const bildirimBosKutu = document.getElementById("bildirimBosKutu");

  function uyeIsYukuHesapla(uyeId) {
    let toplam = 0;
    let biten = 0;
    for (let i = 0; i < uygulamaVerisi.projeler.length; i += 1) {
      const dugumler = uygulamaVerisi.projeler[i].dugumler;
      for (let j = 0; j < dugumler.length; j += 1) {
        if (dugumler[j].atananId === uyeId) {
          const altlar = dugumler[j].altGorevler;
          toplam += altlar.length;
          for (let k = 0; k < altlar.length; k += 1) {
            if (altlar[k].bitti) {
              biten += 1;
            }
          }
        }
      }
    }
    const yuzde = toplam === 0 ? 0 : Math.round((biten / toplam) * 100);
    return { toplam: toplam, biten: biten, yuzde: yuzde };
  }

  function uyeKartlariniCiz() {
    api.elemanTemizle(uyeListesiKutu);
    const izin = api.aktifRolIzni(uygulamaVerisi);

    api.yetkiUygula(uyeAdInput, izin.yonetim);
    api.yetkiUygula(uyeEpostaInput, izin.yonetim);
    api.yetkiUygula(uyeRolSecim, izin.yonetim);
    api.yetkiUygula(uyeEkleBtn, izin.yonetim);

    for (let i = 0; i < uygulamaVerisi.uyeler.length; i += 1) {
      const uye = uygulamaVerisi.uyeler[i];
      const yuk = uyeIsYukuHesapla(uye.id);

      const kart = document.createElement("article");
      kart.className = "kart";

      const ust = document.createElement("div");
      ust.className = "proje-kart-ust";

      const kimlik = document.createElement("div");
      const adBaslik = document.createElement("h3");
      adBaslik.textContent = uye.ad;
      const epostaYazi = document.createElement("p");
      epostaYazi.className = "alt-aciklama";
      epostaYazi.textContent = uye.eposta;

      kimlik.appendChild(adBaslik);
      kimlik.appendChild(epostaYazi);

      const rozet = document.createElement("span");
      rozet.className = "uye-rozet";
      rozet.textContent = uye.kisaAd;

      ust.appendChild(kimlik);
      ust.appendChild(rozet);

      const ilerlemeKutu = document.createElement("div");
      ilerlemeKutu.className = "ilerleme-kapsayici";

      const ilerlemeBaslik = document.createElement("div");
      ilerlemeBaslik.className = "ilerleme-baslik";

      const solYazi = document.createElement("span");
      solYazi.textContent = "Görev İlerlemesi";
      const sagYazi = document.createElement("span");
      sagYazi.textContent = yuk.biten + "/" + yuk.toplam + " görev · %" + yuk.yuzde;

      ilerlemeBaslik.appendChild(solYazi);
      ilerlemeBaslik.appendChild(sagYazi);

      const iz = document.createElement("div");
      iz.className = "ilerleme-iz";
      const dolgu = document.createElement("div");
      dolgu.className = "ilerleme-dolgu" + (yuk.toplam > 0 && yuk.biten === yuk.toplam ? " tamamlandi" : "");
      dolgu.style.width = yuk.yuzde + "%";
      iz.appendChild(dolgu);

      ilerlemeKutu.appendChild(ilerlemeBaslik);
      ilerlemeKutu.appendChild(iz);

      const alt = document.createElement("div");
      alt.className = "proje-kart-alt";

      const rolSecim = document.createElement("select");
      rolSecim.className = "secim";
      rolSecim.setAttribute("aria-label", uye.ad + " için rol seçimi");

      const roller = [
        { deger: "yonetici", metin: "Yönetici" },
        { deger: "duzenleyici", metin: "Düzenleyici" },
        { deger: "goruntuleyici", metin: "Görüntüleyici" }
      ];
      for (let r = 0; r < roller.length; r += 1) {
        const opt = document.createElement("option");
        opt.value = roller[r].deger;
        opt.textContent = roller[r].metin;
        rolSecim.appendChild(opt);
      }
      rolSecim.value = uye.rol;
      api.yetkiUygula(rolSecim, izin.yonetim);

      rolSecim.addEventListener("change", function () {
        if (!api.aktifRolIzni(uygulamaVerisi).yonetim) {
          return;
        }
        uye.rol = rolSecim.value;
        api.veriyiKaydet(uygulamaVerisi);
        api.profilSeciciyiDoldur(uygulamaVerisi);
        ekipSayfasiniCiz();
        api.mesajGoster(durumMesaji, uye.ad + " için demo rolü güncellendi.", "basari");
      });

      const gorevLink = document.createElement("a");
      gorevLink.href = "harita.html?uye=" + encodeURIComponent(uye.id);
      gorevLink.className = "btn btn-kucuk";
      gorevLink.textContent = "Görevlerini Gör";

      alt.appendChild(rolSecim);
      alt.appendChild(gorevLink);

      kart.appendChild(ust);
      kart.appendChild(ilerlemeKutu);
      kart.appendChild(alt);
      uyeListesiKutu.appendChild(kart);
    }
  }

  function bildirimleriCiz() {
    api.elemanTemizle(bildirimListesiKutu);
    const aktifId = api.aktifKullaniciBul(uygulamaVerisi).id;

    const filtreli = uygulamaVerisi.bildirimler.filter(function (b) {
      if (b.hedefUyeId !== aktifId) {
        return false;
      }
      if (aktifSekme === "okunmamis") {
        return !b.okundu;
      }
      return true;
    });

    if (filtreli.length === 0) {
      bildirimBosKutu.classList.remove("gizli");
      return;
    }

    bildirimBosKutu.classList.add("gizli");
    for (let i = 0; i < filtreli.length; i += 1) {
      const b = filtreli[i];
      const oge = document.createElement("article");
      oge.className = "bildirim-oge" + (b.okundu ? "" : " okunmamis");

      const metin = document.createElement("p");
      metin.textContent = b.mesaj;

      const tarih = document.createElement("div");
      tarih.className = "bildirim-tarih";
      tarih.textContent = b.tarih + (b.okundu ? " · Okundu" : " · Yeni");

      oge.appendChild(metin);
      oge.appendChild(tarih);

      if (!b.okundu) {
        const okunduBtn = document.createElement("button");
        okunduBtn.type = "button";
        okunduBtn.className = "btn btn-kucuk ust-bosluk";
        okunduBtn.textContent = "Okundu İşaretle";
        okunduBtn.addEventListener("click", function () {
          b.okundu = true;
          api.veriyiKaydet(uygulamaVerisi);
          api.bildirimRozetiniGuncelle(uygulamaVerisi);
          bildirimleriCiz();
        });
        oge.appendChild(okunduBtn);
      }

      bildirimListesiKutu.appendChild(oge);
    }
  }

  function ekipSayfasiniCiz() {
    uyeKartlariniCiz();
    bildirimleriCiz();
  }

  function epostaGecerliMi(deger) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(deger);
  }

  function olaylariBagla() {
    for (let i = 0; i < bildirimSekmeleri.length; i += 1) {
      bildirimSekmeleri[i].addEventListener("click", function () {
        aktifSekme = this.dataset.sekme;
        for (let j = 0; j < bildirimSekmeleri.length; j += 1) {
          bildirimSekmeleri[j].classList.toggle("aktif", bildirimSekmeleri[j] === this);
        }
        bildirimleriCiz();
      });
    }

    tumunuOkunduBtn.addEventListener("click", function () {
      const aktifId = api.aktifKullaniciBul(uygulamaVerisi).id;
      for (let i = 0; i < uygulamaVerisi.bildirimler.length; i += 1) {
        if (uygulamaVerisi.bildirimler[i].hedefUyeId === aktifId) {
          uygulamaVerisi.bildirimler[i].okundu = true;
        }
      }
      api.veriyiKaydet(uygulamaVerisi);
      api.bildirimRozetiniGuncelle(uygulamaVerisi);
      bildirimleriCiz();
      api.mesajGoster(durumMesaji, "Tüm bildirimler okundu olarak işaretlendi.", "basari");
    });

    uyeEkleForm.addEventListener("submit", function (olay) {
      olay.preventDefault();
      uyeAdHata.textContent = "";
      uyeEpostaHata.textContent = "";

      if (!api.aktifRolIzni(uygulamaVerisi).yonetim) {
        return;
      }

      const ad = uyeAdInput.value.trim();
      const eposta = uyeEpostaInput.value.trim();
      const rol = uyeRolSecim.value;
      let gecerli = true;

      if (ad.length < 2) {
        uyeAdHata.textContent = "Ad soyad en az 2 karakter olmalıdır.";
        gecerli = false;
      }
      if (!epostaGecerliMi(eposta)) {
        uyeEpostaHata.textContent = "Geçerli bir e-posta adresi girin.";
        gecerli = false;
      }

      if (!gecerli) {
        return;
      }

      const yeniUye = {
        id: api.yeniKimlik("k"),
        ad: ad,
        kisaAd: api.kisaAdUret(ad),
        eposta: eposta,
        rol: rol
      };

      uygulamaVerisi.uyeler.push(yeniUye);
      api.veriyiKaydet(uygulamaVerisi);
      api.profilSeciciyiDoldur(uygulamaVerisi);
      uyeEkleForm.reset();
      ekipSayfasiniCiz();
      api.mesajGoster(durumMesaji, yeniUye.ad + " ekibe eklendi.", "basari");
    });
  }

  async function sayfayiBaslat() {
    olaylariBagla();
    try {
      uygulamaVerisi = await api.veriyiYukle();
      api.ortakArayuzuKur(uygulamaVerisi, ekipSayfasiniCiz);
      ekipSayfasiniCiz();
    } catch (hata) {
      api.mesajGoster(durumMesaji, "Ekip verileri yüklenemedi: " + hata.message, "hata");
    }
  }

  sayfayiBaslat();
})();
