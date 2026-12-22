(function () {
  const api = window.ProjeAgi;
  let uygulamaVerisi = null;
  let aktifFiltre = "tumu";
  let aramaMetni = "";

  const projeListesiKutu = document.getElementById("projeListesi");
  const yukleniyorKutu = document.getElementById("yukleniyorKutu");
  const hataKutu = document.getElementById("hataKutu");
  const bosDurumKutu = document.getElementById("bosDurumKutu");
  const durumMesaji = document.getElementById("durumMesaji");
  const aramaInput = document.getElementById("projeAramaInput");
  const filtreButonlari = document.querySelectorAll(".filtre-btn");
  const filtreTemizleBtn = document.getElementById("filtreTemizleBtn");

  const yeniProjeAcBtn = document.getElementById("yeniProjeAcBtn");
  const yeniProjeModal = document.getElementById("yeniProjeModal");
  const yeniProjeForm = document.getElementById("yeniProjeForm");
  const yeniProjeVazgecBtn = document.getElementById("yeniProjeVazgecBtn");
  const projeBaslikInput = document.getElementById("projeBaslik");
  const projeAciklamaInput = document.getElementById("projeAciklama");
  const projeTeslimInput = document.getElementById("projeTeslim");
  const projeBaslikHata = document.getElementById("projeBaslikHata");
  const projeAciklamaHata = document.getElementById("projeAciklamaHata");
  const projeTeslimHata = document.getElementById("projeTeslimHata");

  function projeAramayaUygunMu(proje, sorgu) {
    if (!sorgu) {
      return true;
    }
    const kucuk = sorgu.toLocaleLowerCase("tr-TR");
    if (proje.baslik.toLocaleLowerCase("tr-TR").indexOf(kucuk) !== -1) {
      return true;
    }
    if (proje.aciklama.toLocaleLowerCase("tr-TR").indexOf(kucuk) !== -1) {
      return true;
    }
    for (let i = 0; i < proje.dugumler.length; i += 1) {
      const dugum = proje.dugumler[i];
      if (dugum.baslik.toLocaleLowerCase("tr-TR").indexOf(kucuk) !== -1) {
        return true;
      }
      for (let j = 0; j < dugum.altGorevler.length; j += 1) {
        if (dugum.altGorevler[j].metin.toLocaleLowerCase("tr-TR").indexOf(kucuk) !== -1) {
          return true;
        }
      }
    }
    return false;
  }

  function projeUyeleriniBul(proje) {
    const gorulen = {};
    const liste = [];
    for (let i = 0; i < proje.dugumler.length; i += 1) {
      const id = proje.dugumler[i].atananId;
      if (id && !gorulen[id]) {
        const uye = api.uyeBul(uygulamaVerisi, id);
        if (uye) {
          gorulen[id] = true;
          liste.push(uye);
        }
      }
    }
    return liste;
  }

  function projeKartiOlustur(proje) {
    const ilerleme = api.projeIlerlemeHesapla(proje);
    const kart = document.createElement("article");
    kart.className = "kart kart-etkilesimli";

    const ust = document.createElement("div");
    ust.className = "proje-kart-ust";

    const baslik = document.createElement("h2");
    baslik.textContent = proje.baslik;

    const durumEtiket = document.createElement("span");
    durumEtiket.className = "etiket durum-" + ilerleme.durum;
    durumEtiket.textContent = api.durumEtiketi(ilerleme.durum);

    ust.appendChild(baslik);
    ust.appendChild(durumEtiket);

    const aciklama = document.createElement("p");
    aciklama.className = "proje-aciklama";
    aciklama.textContent = proje.aciklama;

    const ilerlemeKutu = document.createElement("div");
    ilerlemeKutu.className = "ilerleme-kapsayici";

    const ilerlemeBaslik = document.createElement("div");
    ilerlemeBaslik.className = "ilerleme-baslik";

    const teslimYazi = document.createElement("span");
    teslimYazi.textContent = "Teslim: " + (proje.teslimTarihi || "Belirtilmedi");

    const yuzdeYazi = document.createElement("span");
    yuzdeYazi.textContent = "%" + ilerleme.yuzde + " (" + ilerleme.bitti + "/" + ilerleme.toplam + " görev)";

    ilerlemeBaslik.appendChild(teslimYazi);
    ilerlemeBaslik.appendChild(yuzdeYazi);

    const iz = document.createElement("div");
    iz.className = "ilerleme-iz";

    const dolgu = document.createElement("div");
    dolgu.className = "ilerleme-dolgu" + (ilerleme.durum === "tamamlandi" ? " tamamlandi" : "");
    dolgu.style.width = ilerleme.yuzde + "%";
    iz.appendChild(dolgu);

    ilerlemeKutu.appendChild(ilerlemeBaslik);
    ilerlemeKutu.appendChild(iz);

    const alt = document.createElement("div");
    alt.className = "proje-kart-alt";

    const rozetGrup = document.createElement("div");
    rozetGrup.className = "uye-rozet-grubu";

    const uyeler = projeUyeleriniBul(proje);
    for (let i = 0; i < uyeler.length; i += 1) {
      const rozet = document.createElement("span");
      rozet.className = "uye-rozet";
      rozet.textContent = uyeler[i].kisaAd;
      rozet.title = uyeler[i].ad;
      rozetGrup.appendChild(rozet);
    }

    const butonlar = document.createElement("div");
    butonlar.className = "filtre-grubu";

    const planLink = document.createElement("a");
    planLink.href = "plan.html?proje=" + encodeURIComponent(proje.id);
    planLink.className = "btn btn-kucuk";
    planLink.textContent = "Planı Aç";

    const haritaLink = document.createElement("a");
    haritaLink.href = "harita.html?proje=" + encodeURIComponent(proje.id);
    haritaLink.className = "btn btn-ana btn-kucuk";
    haritaLink.textContent = "Haritayı Aç";

    butonlar.appendChild(planLink);
    butonlar.appendChild(haritaLink);

    alt.appendChild(rozetGrup);
    alt.appendChild(butonlar);

    kart.appendChild(ust);
    kart.appendChild(aciklama);
    kart.appendChild(ilerlemeKutu);
    kart.appendChild(alt);
    return kart;
  }

  function projeListesiniCiz() {
    if (!uygulamaVerisi) {
      return;
    }
    const izin = api.aktifRolIzni(uygulamaVerisi);
    api.yetkiUygula(yeniProjeAcBtn, izin.ekleme);

    api.elemanTemizle(projeListesiKutu);

    const suzulenler = uygulamaVerisi.projeler.filter(function (proje) {
      const ilerleme = api.projeIlerlemeHesapla(proje);
      if (aktifFiltre !== "tumu" && ilerleme.durum !== aktifFiltre) {
        return false;
      }
      return projeAramayaUygunMu(proje, aramaMetni);
    });

    if (suzulenler.length === 0) {
      bosDurumKutu.classList.remove("gizli");
      return;
    }

    bosDurumKutu.classList.add("gizli");
    for (let i = 0; i < suzulenler.length; i += 1) {
      projeListesiKutu.appendChild(projeKartiOlustur(suzulenler[i]));
    }
  }

  function hataMetinleriniTemizle() {
    projeBaslikHata.textContent = "";
    projeAciklamaHata.textContent = "";
    projeTeslimHata.textContent = "";
  }

  function modaliAc() {
    const izin = api.aktifRolIzni(uygulamaVerisi);
    if (!izin.ekleme) {
      return;
    }
    yeniProjeForm.reset();
    hataMetinleriniTemizle();
    yeniProjeModal.classList.remove("gizli");
    projeBaslikInput.focus();
  }

  function modaliKapat() {
    yeniProjeModal.classList.add("gizli");
  }

  function olaylariBagla() {
    aramaInput.addEventListener("input", function () {
      aramaMetni = aramaInput.value.trim();
      projeListesiniCiz();
    });

    for (let i = 0; i < filtreButonlari.length; i += 1) {
      filtreButonlari[i].addEventListener("click", function () {
        aktifFiltre = this.dataset.filtre;
        for (let j = 0; j < filtreButonlari.length; j += 1) {
          filtreButonlari[j].classList.toggle("aktif", filtreButonlari[j] === this);
        }
        projeListesiniCiz();
      });
    }

    filtreTemizleBtn.addEventListener("click", function () {
      aramaMetni = "";
      aramaInput.value = "";
      aktifFiltre = "tumu";
      for (let i = 0; i < filtreButonlari.length; i += 1) {
        filtreButonlari[i].classList.toggle("aktif", filtreButonlari[i].dataset.filtre === "tumu");
      }
      projeListesiniCiz();
    });

    yeniProjeAcBtn.addEventListener("click", modaliAc);
    yeniProjeVazgecBtn.addEventListener("click", modaliKapat);

    yeniProjeModal.addEventListener("click", function (olay) {
      if (olay.target === yeniProjeModal) {
        modaliKapat();
      }
    });

    yeniProjeForm.addEventListener("submit", function (olay) {
      olay.preventDefault();
      hataMetinleriniTemizle();

      const baslik = projeBaslikInput.value.trim();
      const aciklama = projeAciklamaInput.value.trim();
      const teslim = projeTeslimInput.value;
      let gecerli = true;

      if (baslik.length < 3) {
        projeBaslikHata.textContent = "Proje adı en az 3 karakter olmalıdır.";
        gecerli = false;
      }
      if (aciklama.length < 10) {
        projeAciklamaHata.textContent = "Kısa açıklama en az 10 karakter olmalıdır.";
        gecerli = false;
      }
      if (!teslim) {
        projeTeslimHata.textContent = "Lütfen bir teslim tarihi seçin.";
        gecerli = false;
      }

      if (!gecerli) {
        return;
      }

      const aktifKullanici = api.aktifKullaniciBul(uygulamaVerisi);
      const yeniProje = {
        id: api.yeniKimlik("p"),
        baslik: baslik,
        aciklama: aciklama,
        teslimTarihi: teslim,
        dugumler: [
          {
            id: api.yeniKimlik("d"),
            ustId: null,
            baslik: "Başlangıç Planı",
            tur: "ana",
            atananId: aktifKullanici.id,
            not: "İlk görev adımlarını buradan ekleyebilirsiniz.",
            altGorevler: []
          }
        ]
      };

      uygulamaVerisi.projeler.unshift(yeniProje);
      api.veriyiKaydet(uygulamaVerisi);
      modaliKapat();
      projeListesiniCiz();
      api.mesajGoster(durumMesaji, "Yeni proje oluşturuldu.", "basari");
    });
  }

  async function sayfayiBaslat() {
    olaylariBagla();
    try {
      uygulamaVerisi = await api.veriyiYukle();
      yukleniyorKutu.classList.add("gizli");
      api.ortakArayuzuKur(uygulamaVerisi, projeListesiniCiz);
      projeListesiniCiz();
    } catch (hata) {
      yukleniyorKutu.classList.add("gizli");
      hataKutu.textContent = "Veriler yüklenemedi: " + hata.message;
      hataKutu.classList.remove("gizli");
    }
  }

  sayfayiBaslat();
})();
