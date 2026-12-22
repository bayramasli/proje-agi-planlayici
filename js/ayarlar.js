(function () {
  const api = window.ProjeAgi;
  let uygulamaVerisi = null;

  const durumMesaji = document.getElementById("ayarDurumMesaji");
  const aktifTemaMetin = document.getElementById("aktifTemaMetin");
  const ayarTemaBtn = document.getElementById("ayarTemaBtn");

  const disaAktarBtn = document.getElementById("disaAktarBtn");
  const iceAktarInput = document.getElementById("iceAktarInput");
  const demoSifirlaBtn = document.getElementById("demoSifirlaBtn");

  const sifirlaModal = document.getElementById("sifirlaModal");
  const sifirlaVazgecBtn = document.getElementById("sifirlaVazgecBtn");
  const sifirlaOnaylaBtn = document.getElementById("sifirlaOnaylaBtn");

  const ayarEpostaForm = document.getElementById("ayarEpostaForm");
  const ayarEpostaInput = document.getElementById("ayarEposta");
  const ayarMesajInput = document.getElementById("ayarMesaj");
  const ayarEpostaHata = document.getElementById("ayarEpostaHata");
  const ayarMesajHata = document.getElementById("ayarMesajHata");

  function temaMetniniGuncelle() {
    const koyuMu = api.mevcutTema() === "koyu";
    aktifTemaMetin.textContent = koyuMu ? "Şu an karanlık tema etkin." : "Şu an aydınlık tema etkin.";
  }

  function tercihFormunuDoldur() {
    if (!uygulamaVerisi || !uygulamaVerisi.ayarTercihleri) {
      return;
    }
    ayarEpostaInput.value = uygulamaVerisi.ayarTercihleri.eposta || "";
    ayarMesajInput.value = uygulamaVerisi.ayarTercihleri.mesaj || "";
  }

  function epostaGecerliMi(deger) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(deger);
  }

  function jsonDisaAktar() {
    if (!uygulamaVerisi) {
      return;
    }
    const metin = JSON.stringify(uygulamaVerisi, null, 2);
    const blob = new Blob([metin], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const baglanti = document.createElement("a");
    baglanti.href = url;
    baglanti.download = "projeagi-yedek.json";
    document.body.appendChild(baglanti);
    baglanti.click();
    document.body.removeChild(baglanti);
    URL.revokeObjectURL(url);

    api.mesajGoster(durumMesaji, "Proje verileri JSON olarak dışa aktarıldı.", "basari");
  }

  function jsonIceAktar(dosya) {
    if (!dosya) {
      return;
    }
    const okuyucu = new FileReader();
    okuyucu.addEventListener("load", function () {
      try {
        const yuklenen = JSON.parse(String(okuyucu.result));
        if (!yuklenen || !Array.isArray(yuklenen.projeler) || !Array.isArray(yuklenen.uyeler)) {
          throw new Error("Dosya yapısı ProjeAğı biçimine uygun değil.");
        }
        if (!Array.isArray(yuklenen.bildirimler)) {
          yuklenen.bildirimler = [];
        }
        if (!yuklenen.ayarTercihleri) {
          yuklenen.ayarTercihleri = { eposta: "", mesaj: "" };
        }
        uygulamaVerisi = yuklenen;
        api.veriyiKaydet(uygulamaVerisi);
        api.profilSeciciyiDoldur(uygulamaVerisi);
        api.bildirimRozetiniGuncelle(uygulamaVerisi);
        tercihFormunuDoldur();
        api.mesajGoster(durumMesaji, "JSON yedeği başarıyla içe aktarıldı.", "basari");
      } catch (hata) {
        api.mesajGoster(durumMesaji, "İçe aktarma başarısız: " + hata.message, "hata");
      }
      iceAktarInput.value = "";
    });
    okuyucu.readAsText(dosya, "UTF-8");
  }

  function olaylariBagla() {
    ayarTemaBtn.addEventListener("click", function () {
      api.temaDegistir();
      temaMetniniGuncelle();
    });

    const menuTemaBtn = document.getElementById("temaDegistirBtn");
    if (menuTemaBtn) {
      menuTemaBtn.addEventListener("click", function () {
        setTimeout(temaMetniniGuncelle, 0);
      });
    }

    disaAktarBtn.addEventListener("click", jsonDisaAktar);

    iceAktarInput.addEventListener("change", function () {
      if (iceAktarInput.files && iceAktarInput.files[0]) {
        jsonIceAktar(iceAktarInput.files[0]);
      }
    });

    demoSifirlaBtn.addEventListener("click", function () {
      sifirlaModal.classList.remove("gizli");
    });

    sifirlaVazgecBtn.addEventListener("click", function () {
      sifirlaModal.classList.add("gizli");
    });

    sifirlaOnaylaBtn.addEventListener("click", async function () {
      try {
        uygulamaVerisi = await api.demoVeriyiSifirla();
        api.profilSeciciyiDoldur(uygulamaVerisi);
        api.bildirimRozetiniGuncelle(uygulamaVerisi);
        tercihFormunuDoldur();
        sifirlaModal.classList.add("gizli");
        api.mesajGoster(durumMesaji, "Demo verileri başlangıç durumuna sıfırlandı.", "basari");
      } catch (hata) {
        sifirlaModal.classList.add("gizli");
        api.mesajGoster(durumMesaji, "Sıfırlama sırasında hata oluştu: " + hata.message, "hata");
      }
    });

    ayarEpostaForm.addEventListener("submit", function (olay) {
      olay.preventDefault();
      ayarEpostaHata.textContent = "";
      ayarMesajHata.textContent = "";

      const eposta = ayarEpostaInput.value.trim();
      const mesaj = ayarMesajInput.value.trim();
      let gecerli = true;

      if (!epostaGecerliMi(eposta)) {
        ayarEpostaHata.textContent = "Lütfen geçerli bir e-posta adresi girin.";
        gecerli = false;
      }
      if (mesaj.length < 10) {
        ayarMesajHata.textContent = "Not veya öneri en az 10 karakter olmalıdır.";
        gecerli = false;
      }

      if (!gecerli) {
        return;
      }

      uygulamaVerisi.ayarTercihleri = { eposta: eposta, mesaj: mesaj };
      api.veriyiKaydet(uygulamaVerisi);
      api.mesajGoster(durumMesaji, "Tercihiniz yerel olarak kaydedildi.", "basari");
    });
  }

  async function sayfayiBaslat() {
    olaylariBagla();
    temaMetniniGuncelle();
    try {
      uygulamaVerisi = await api.veriyiYukle();
      api.ortakArayuzuKur(uygulamaVerisi, function () {});
      temaMetniniGuncelle();
      tercihFormunuDoldur();
    } catch (hata) {
      api.mesajGoster(durumMesaji, "Ayarlar yüklenemedi: " + hata.message, "hata");
    }
  }

  sayfayiBaslat();
})();
