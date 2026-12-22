(function () {
  const api = window.ProjeAgi;
  let uygulamaVerisi = null;
  let aktifProjeId = null;

  const projeSecim = document.getElementById("planProjeSecim");
  const haritaGecisLink = document.getElementById("haritaGecisLink");
  const yukleniyorKutu = document.getElementById("planYukleniyor");
  const durumMesaji = document.getElementById("planDurumMesaji");

  const genelForm = document.getElementById("planGenelForm");
  const baslikInput = document.getElementById("planBaslikInput");
  const baslikHata = document.getElementById("planBaslikHata");
  const aciklamaInput = document.getElementById("planAciklamaInput");
  const kaydetBtn = document.getElementById("planKaydetBtn");

  const bolumlerKutu = document.getElementById("gorevBolumleri");
  const bosKutu = document.getElementById("planBosKutu");

  const yeniBolumForm = document.getElementById("yeniBolumForm");
  const yeniBolumBaslik = document.getElementById("yeniBolumBaslik");
  const yeniBolumBaslikHata = document.getElementById("yeniBolumBaslikHata");
  const yeniBolumUst = document.getElementById("yeniBolumUst");
  const yeniBolumTur = document.getElementById("yeniBolumTur");
  const yeniBolumAtanan = document.getElementById("yeniBolumAtanan");
  const yeniBolumNot = document.getElementById("yeniBolumNot");
  const yeniBolumEkleBtn = document.getElementById("yeniBolumEkleBtn");

  function aktifProjeyiBul() {
    for (let i = 0; i < uygulamaVerisi.projeler.length; i += 1) {
      if (uygulamaVerisi.projeler[i].id === aktifProjeId) {
        return uygulamaVerisi.projeler[i];
      }
    }
    return uygulamaVerisi.projeler[0] || null;
  }

  function projeSeciciyiDoldur() {
    api.elemanTemizle(projeSecim);
    for (let i = 0; i < uygulamaVerisi.projeler.length; i += 1) {
      const p = uygulamaVerisi.projeler[i];
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.baslik;
      projeSecim.appendChild(opt);
    }
    if (aktifProjeId) {
      projeSecim.value = aktifProjeId;
    }
  }

  function formSecicileriniDoldur(proje) {
    api.elemanTemizle(yeniBolumUst);
    const kokSecenek = document.createElement("option");
    kokSecenek.value = "";
    kokSecenek.textContent = "Kök Bölüm (Üst dal yok)";
    yeniBolumUst.appendChild(kokSecenek);

    for (let i = 0; i < proje.dugumler.length; i += 1) {
      const d = proje.dugumler[i];
      const opt = document.createElement("option");
      opt.value = d.id;
      opt.textContent = d.baslik;
      yeniBolumUst.appendChild(opt);
    }

    api.elemanTemizle(yeniBolumAtanan);
    for (let i = 0; i < uygulamaVerisi.uyeler.length; i += 1) {
      const u = uygulamaVerisi.uyeler[i];
      const opt = document.createElement("option");
      opt.value = u.id;
      opt.textContent = u.ad;
      yeniBolumAtanan.appendChild(opt);
    }
  }

  function bolumKartiOlustur(proje, dugum, izin) {
    const kart = document.createElement("article");
    kart.className = "kart";

    const ust = document.createElement("div");
    ust.className = "gorev-bolum-ust";

    const baslik = document.createElement("h3");
    baslik.textContent = dugum.baslik;

    const etiketler = document.createElement("div");
    etiketler.className = "filtre-grubu";

    const uye = api.uyeBul(uygulamaVerisi, dugum.atananId);
    const uyeEtiket = document.createElement("span");
    uyeEtiket.className = "etiket";
    uyeEtiket.textContent = uye ? uye.ad : "Atanmadı";

    const turEtiket = document.createElement("span");
    turEtiket.className = "etiket";
    turEtiket.textContent = dugum.tur === "opsiyonel" ? "Opsiyonel Dal" : "Ana Dal";

    const durum = api.dugumDurumuHesapla(dugum);
    const durumEtiket = document.createElement("span");
    durumEtiket.className = "etiket durum-" + durum;
    durumEtiket.textContent = api.durumEtiketi(durum);

    etiketler.appendChild(uyeEtiket);
    etiketler.appendChild(turEtiket);
    etiketler.appendChild(durumEtiket);

    ust.appendChild(baslik);
    ust.appendChild(etiketler);

    const notGrup = document.createElement("div");
    notGrup.className = "form-grup";

    const notEtiket = document.createElement("label");
    const notId = "not-" + dugum.id;
    notEtiket.htmlFor = notId;
    notEtiket.textContent = "Bölüm Açıklaması";

    const notAlani = document.createElement("textarea");
    notAlani.id = notId;
    notAlani.className = "metin-alani";
    notAlani.value = dugum.not || "";
    api.yetkiUygula(notAlani, izin.duzenleme);

    notAlani.addEventListener("change", function () {
      if (!api.aktifRolIzni(uygulamaVerisi).duzenleme) {
        return;
      }
      dugum.not = notAlani.value.trim();
      api.veriyiKaydet(uygulamaVerisi);
      api.mesajGoster(durumMesaji, "Bölüm açıklaması güncellendi.", "basari");
    });

    notGrup.appendChild(notEtiket);
    notGrup.appendChild(notAlani);

    const gorevListe = document.createElement("ul");
    gorevListe.className = "alt-gorev-liste";

    if (dugum.altGorevler.length === 0) {
      const bosOge = document.createElement("li");
      bosOge.className = "alt-aciklama";
      bosOge.textContent = "Henüz alt görev eklenmedi.";
      gorevListe.appendChild(bosOge);
    } else {
      for (let i = 0; i < dugum.altGorevler.length; i += 1) {
        const alt = dugum.altGorevler[i];
        const li = document.createElement("li");
        li.className = "alt-gorev-oge" + (alt.bitti ? " bitti" : "");

        const kutucuk = document.createElement("input");
        kutucuk.type = "checkbox";
        kutucuk.checked = Boolean(alt.bitti);
        api.yetkiUygula(kutucuk, izin.duzenleme);

        kutucuk.addEventListener("change", function () {
          alt.bitti = kutucuk.checked;
          api.veriyiKaydet(uygulamaVerisi);
          planiCiz();
        });

        const metin = document.createElement("span");
        metin.textContent = alt.metin;

        li.appendChild(kutucuk);
        li.appendChild(metin);
        gorevListe.appendChild(li);
      }
    }

    // Toplu alt gorev ekleme alani
    const topluKutu = document.createElement("div");
    topluKutu.className = "toplu-ekle-kutu";

    const topluEtiket = document.createElement("label");
    const topluId = "toplu-" + dugum.id;
    topluEtiket.htmlFor = topluId;
    topluEtiket.textContent = "Toplu Alt Görev Ekle (her satıra bir madde)";

    const topluMetin = document.createElement("textarea");
    topluMetin.id = topluId;
    topluMetin.className = "metin-alani";
    topluMetin.placeholder = "Örn:\nTaslağı kontrol et\nGörselleri ekle";
    api.yetkiUygula(topluMetin, izin.duzenleme);

    const topluHata = document.createElement("span");
    topluHata.className = "alan-hata";

    const donusturBtn = document.createElement("button");
    donusturBtn.type = "button";
    donusturBtn.className = "btn btn-kucuk";
    donusturBtn.textContent = "Listeye Dönüştür";
    api.yetkiUygula(donusturBtn, izin.duzenleme);

    donusturBtn.addEventListener("click", function () {
      topluHata.textContent = "";
      const satirlar = topluMetin.value
        .split("\n")
        .map(function (s) { return s.trim(); })
        .filter(Boolean);

      if (satirlar.length === 0) {
        topluHata.textContent = "Lütfen her satıra en az bir madde yazın.";
        return;
      }

      for (let i = 0; i < satirlar.length; i += 1) {
        dugum.altGorevler.push({ metin: satirlar[i], bitti: false });
      }
      api.veriyiKaydet(uygulamaVerisi);
      planiCiz();
      api.mesajGoster(durumMesaji, satirlar.length + " alt görev eklendi.", "basari");
    });

    topluKutu.appendChild(topluEtiket);
    topluKutu.appendChild(topluMetin);
    topluKutu.appendChild(topluHata);
    topluKutu.appendChild(donusturBtn);

    kart.appendChild(ust);
    kart.appendChild(notGrup);
    kart.appendChild(gorevListe);
    kart.appendChild(topluKutu);
    return kart;
  }

  function planiCiz() {
    const proje = aktifProjeyiBul();
    if (!proje) {
      return;
    }
    aktifProjeId = proje.id;
    projeSeciciyiDoldur();
    haritaGecisLink.href = "harita.html?proje=" + encodeURIComponent(proje.id);

    const izin = api.aktifRolIzni(uygulamaVerisi);
    baslikInput.value = proje.baslik;
    aciklamaInput.value = proje.aciklama;
    api.yetkiUygula(baslikInput, izin.duzenleme);
    api.yetkiUygula(aciklamaInput, izin.duzenleme);
    api.yetkiUygula(kaydetBtn, izin.duzenleme);

    api.yetkiUygula(yeniBolumBaslik, izin.ekleme);
    api.yetkiUygula(yeniBolumUst, izin.ekleme);
    api.yetkiUygula(yeniBolumTur, izin.ekleme);
    api.yetkiUygula(yeniBolumAtanan, izin.ekleme);
    api.yetkiUygula(yeniBolumNot, izin.ekleme);
    api.yetkiUygula(yeniBolumEkleBtn, izin.ekleme);

    formSecicileriniDoldur(proje);
    api.elemanTemizle(bolumlerKutu);

    if (proje.dugumler.length === 0) {
      bosKutu.classList.remove("gizli");
      return;
    }

    bosKutu.classList.add("gizli");
    for (let i = 0; i < proje.dugumler.length; i += 1) {
      bolumlerKutu.appendChild(bolumKartiOlustur(proje, proje.dugumler[i], izin));
    }
  }

  function olaylariBagla() {
    projeSecim.addEventListener("change", function () {
      aktifProjeId = projeSecim.value;
      durumMesaji.classList.add("gizli");
      planiCiz();
    });

    genelForm.addEventListener("submit", function (olay) {
      olay.preventDefault();
      baslikHata.textContent = "";

      const proje = aktifProjeyiBul();
      if (!proje || !api.aktifRolIzni(uygulamaVerisi).duzenleme) {
        return;
      }

      const yeniBaslik = baslikInput.value.trim();
      if (yeniBaslik.length < 3) {
        baslikHata.textContent = "Proje başlığı en az 3 karakter olmalıdır.";
        return;
      }

      proje.baslik = yeniBaslik;
      proje.aciklama = aciklamaInput.value.trim();
      api.veriyiKaydet(uygulamaVerisi);
      projeSeciciyiDoldur();
      api.mesajGoster(durumMesaji, "Proje planı kaydedildi (haritayla senkronize).", "basari");
    });

    yeniBolumForm.addEventListener("submit", function (olay) {
      olay.preventDefault();
      yeniBolumBaslikHata.textContent = "";

      const proje = aktifProjeyiBul();
      if (!proje || !api.aktifRolIzni(uygulamaVerisi).ekleme) {
        return;
      }

      const baslik = yeniBolumBaslik.value.trim();
      if (baslik.length < 3) {
        yeniBolumBaslikHata.textContent = "Görev başlığı en az 3 karakter olmalıdır.";
        return;
      }

      const yeniDugum = {
        id: api.yeniKimlik("d"),
        ustId: yeniBolumUst.value ? yeniBolumUst.value : null,
        baslik: baslik,
        tur: yeniBolumTur.value === "opsiyonel" ? "opsiyonel" : "ana",
        atananId: yeniBolumAtanan.value,
        not: yeniBolumNot.value.trim(),
        altGorevler: []
      };

      proje.dugumler.push(yeniDugum);
      api.veriyiKaydet(uygulamaVerisi);

      const aktifKullanici = api.aktifKullaniciBul(uygulamaVerisi);
      if (yeniDugum.atananId && yeniDugum.atananId !== aktifKullanici.id) {
        api.bildirimEkle(
          uygulamaVerisi,
          yeniDugum.atananId,
          aktifKullanici.ad + ", '" + proje.baslik + "' içinde '" + yeniDugum.baslik + "' bölümünü size atadı."
        );
      }

      yeniBolumForm.reset();
      planiCiz();
      api.mesajGoster(durumMesaji, "Yeni görev bölümü eklendi.", "basari");
    });
  }

  async function sayfayiBaslat() {
    olaylariBagla();
    try {
      uygulamaVerisi = await api.veriyiYukle();
      yukleniyorKutu.classList.add("gizli");
      const parametreler = new URLSearchParams(window.location.search);
      const urlProje = parametreler.get("proje");
      if (urlProje) {
        aktifProjeId = urlProje;
      } else if (uygulamaVerisi.projeler.length > 0) {
        aktifProjeId = uygulamaVerisi.projeler[0].id;
      }
      api.ortakArayuzuKur(uygulamaVerisi, planiCiz);
      planiCiz();
    } catch (hata) {
      yukleniyorKutu.classList.add("gizli");
      api.mesajGoster(durumMesaji, "Plan yüklenemedi: " + hata.message, "hata");
    }
  }

  sayfayiBaslat();
})();
