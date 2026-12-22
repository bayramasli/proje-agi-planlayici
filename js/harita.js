(function () {
  const api = window.ProjeAgi;
  const SVG_NS = "http://www.w3.org/2000/svg";

  let uygulamaVerisi = null;
  let aktifProjeId = null;
  let seciliDugumId = null;
  let seciliUyeFiltre = "tumu";

  const projeSecim = document.getElementById("haritaProjeSecim");
  const uyeFiltre = document.getElementById("haritaUyeFiltre");
  const planGecisLink = document.getElementById("planGecisLink");
  const yukleniyorKutu = document.getElementById("haritaYukleniyor");
  const durumMesaji = document.getElementById("haritaDurumMesaji");

  const haritaKapsayici = document.getElementById("haritaKapsayici");
  const haritaSvg = document.getElementById("haritaSvg");
  const haritaSutunlar = document.getElementById("haritaSutunlar");
  const mobilAgac = document.getElementById("mobilAgac");
  const haritaBosKutu = document.getElementById("haritaBosKutu");

  const detayBosMetin = document.getElementById("detayBosMetin");
  const detayIcerik = document.getElementById("detayIcerik");
  const detayDuzenleForm = document.getElementById("detayDuzenleForm");
  const detayBaslikInput = document.getElementById("detayBaslikInput");
  const detayBaslikHata = document.getElementById("detayBaslikHata");
  const detayAtananSecim = document.getElementById("detayAtananSecim");
  const detayTurSecim = document.getElementById("detayTurSecim");
  const detayNotInput = document.getElementById("detayNotInput");
  const detayKaydetBtn = document.getElementById("detayKaydetBtn");
  const detayAltGorevListe = document.getElementById("detayAltGorevListe");
  const detayYeniAltGorevForm = document.getElementById("detayYeniAltGorevForm");
  const detayYeniAltGorevInput = document.getElementById("detayYeniAltGorevInput");
  const detayAltGorevHata = document.getElementById("detayAltGorevHata");
  const detayAltGorevEkleBtn = document.getElementById("detayAltGorevEkleBtn");
  const altDalEkleAcBtn = document.getElementById("altDalEkleAcBtn");
  const dugumSilAcBtn = document.getElementById("dugumSilAcBtn");

  const altDalModal = document.getElementById("altDalModal");
  const altDalForm = document.getElementById("altDalForm");
  const altDalBaslik = document.getElementById("altDalBaslik");
  const altDalBaslikHata = document.getElementById("altDalBaslikHata");
  const altDalTur = document.getElementById("altDalTur");
  const altDalAtanan = document.getElementById("altDalAtanan");
  const altDalNot = document.getElementById("altDalNot");
  const altDalVazgecBtn = document.getElementById("altDalVazgecBtn");

  const silOnayModal = document.getElementById("silOnayModal");
  const silOnayMetin = document.getElementById("silOnayMetin");
  const silVazgecBtn = document.getElementById("silVazgecBtn");
  const silOnaylaBtn = document.getElementById("silOnaylaBtn");

  function aktifProjeyiBul() {
    for (let i = 0; i < uygulamaVerisi.projeler.length; i += 1) {
      if (uygulamaVerisi.projeler[i].id === aktifProjeId) {
        return uygulamaVerisi.projeler[i];
      }
    }
    return uygulamaVerisi.projeler[0] || null;
  }

  function dugumBul(proje, dugumId) {
    for (let i = 0; i < proje.dugumler.length; i += 1) {
      if (proje.dugumler[i].id === dugumId) {
        return proje.dugumler[i];
      }
    }
    return null;
  }

  function dugumDerinligiBul(proje, dugum) {
    let derinlik = 0;
    let mevcut = dugum;
    const ziyaret = {};
    while (mevcut && mevcut.ustId && !ziyaret[mevcut.ustId]) {
      ziyaret[mevcut.ustId] = true;
      const ust = dugumBul(proje, mevcut.ustId);
      if (!ust) {
        break;
      }
      derinlik += 1;
      mevcut = ust;
    }
    return derinlik;
  }

  function secicileriDoldur() {
    api.elemanTemizle(projeSecim);
    for (let i = 0; i < uygulamaVerisi.projeler.length; i += 1) {
      const p = uygulamaVerisi.projeler[i];
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.baslik;
      projeSecim.appendChild(opt);
    }
    projeSecim.value = aktifProjeId;

    api.elemanTemizle(uyeFiltre);
    const tumuOpt = document.createElement("option");
    tumuOpt.value = "tumu";
    tumuOpt.textContent = "Tüm Kişiler";
    uyeFiltre.appendChild(tumuOpt);

    api.elemanTemizle(detayAtananSecim);
    api.elemanTemizle(altDalAtanan);

    for (let i = 0; i < uygulamaVerisi.uyeler.length; i += 1) {
      const u = uygulamaVerisi.uyeler[i];

      const fOpt = document.createElement("option");
      fOpt.value = u.id;
      fOpt.textContent = u.ad;
      uyeFiltre.appendChild(fOpt);

      const dOpt = document.createElement("option");
      dOpt.value = u.id;
      dOpt.textContent = u.ad;
      detayAtananSecim.appendChild(dOpt);

      const aOpt = document.createElement("option");
      aOpt.value = u.id;
      aOpt.textContent = u.ad;
      altDalAtanan.appendChild(aOpt);
    }
    uyeFiltre.value = seciliUyeFiltre;
  }

  function dugumButonuOlustur(dugum) {
    const durum = api.dugumDurumuHesapla(dugum);
    const uye = api.uyeBul(uygulamaVerisi, dugum.atananId);
    const toplam = dugum.altGorevler.length;
    let biten = 0;
    for (let i = 0; i < toplam; i += 1) {
      if (dugum.altGorevler[i].bitti) {
        biten += 1;
      }
    }

    const buton = document.createElement("button");
    buton.type = "button";
    buton.className = "dugum-kutu";
    buton.dataset.dugumId = dugum.id;

    if (dugum.id === seciliDugumId) {
      buton.classList.add("dugum-secili");
    }
    if (seciliUyeFiltre !== "tumu" && dugum.atananId !== seciliUyeFiltre) {
      buton.classList.add("dugum-pasif");
    }

    const ust = document.createElement("div");
    ust.className = "dugum-ust";

    const baslik = document.createElement("span");
    baslik.className = "dugum-baslik";
    baslik.textContent = dugum.baslik;

    const nokta = document.createElement("span");
    nokta.className = "durum-nokta " + durum;
    nokta.title = api.durumEtiketi(durum);

    ust.appendChild(baslik);
    ust.appendChild(nokta);

    const alt = document.createElement("div");
    alt.className = "dugum-alt";

    const turMetin = document.createElement("span");
    turMetin.textContent = dugum.tur === "opsiyonel" ? "Opsiyonel" : "Ana Dal";

    const sagMetin = document.createElement("span");
    sagMetin.textContent = (uye ? uye.kisaAd : "--") + " · " + biten + "/" + toplam;

    alt.appendChild(turMetin);
    alt.appendChild(sagMetin);

    buton.appendChild(ust);
    buton.appendChild(alt);

    buton.addEventListener("click", function () {
      seciliDugumId = dugum.id;
      haritayiCiz();
      detayPaneliGuncelle();
    });

    return buton;
  }

  function cizgileriGuncelle() {
    const proje = aktifProjeyiBul();
    if (!proje || !haritaSvg || !haritaKapsayici) {
      return;
    }

    api.elemanTemizle(haritaSvg);
    const genislik = haritaKapsayici.scrollWidth;
    const yukseklik = haritaKapsayici.scrollHeight;
    if (genislik === 0 || yukseklik === 0) {
      return;
    }

    haritaSvg.setAttribute("width", String(genislik));
    haritaSvg.setAttribute("height", String(yukseklik));

    const kapRect = haritaKapsayici.getBoundingClientRect();
    const still = getComputedStyle(document.body);
    const anaRenk = still.getPropertyValue("--primary").trim() || "#2563eb";
    const opsiyonelRenk = still.getPropertyValue("--accent").trim() || "#0ea5e9";

    for (let i = 0; i < proje.dugumler.length; i += 1) {
      const altDugum = proje.dugumler[i];
      if (!altDugum.ustId) {
        continue;
      }

      const ustEleman = haritaSutunlar.querySelector('[data-dugum-id="' + altDugum.ustId + '"]');
      const altEleman = haritaSutunlar.querySelector('[data-dugum-id="' + altDugum.id + '"]');
      if (!ustEleman || !altEleman) {
        continue;
      }

      const ustRect = ustEleman.getBoundingClientRect();
      const altRect = altEleman.getBoundingClientRect();

      const x1 = ustRect.right - kapRect.left;
      const y1 = ustRect.top - kapRect.top + ustRect.height / 2;
      const x2 = altRect.left - kapRect.left;
      const y2 = altRect.top - kapRect.top + altRect.height / 2;
      const dx = Math.max(40, (x2 - x1) * 0.5);

      const path = document.createElementNS(SVG_NS, "path");
      const d = "M " + x1 + " " + y1 + " C " + (x1 + dx) + " " + y1 + ", " + (x2 - dx) + " " + y2 + ", " + x2 + " " + y2;
      path.setAttribute("d", d);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", altDugum.tur === "opsiyonel" ? opsiyonelRenk : anaRenk);
      path.setAttribute("stroke-width", "2.2");

      if (altDugum.tur === "opsiyonel") {
        path.setAttribute("stroke-dasharray", "6 5");
      }

      haritaSvg.appendChild(path);
    }
  }

  function mobilListeyiCiz(proje) {
    api.elemanTemizle(mobilAgac);

    function altlariEkle(ustId, derinlik) {
      for (let i = 0; i < proje.dugumler.length; i += 1) {
        const d = proje.dugumler[i];
        const eslesti = ustId === null ? (!d.ustId || !dugumBul(proje, d.ustId)) : d.ustId === ustId;
        if (!eslesti) {
          continue;
        }
        const satir = document.createElement("div");
        satir.className = "mobil-dugum-satir";
        satir.style.paddingLeft = (derinlik * 16) + "px";
        satir.appendChild(dugumButonuOlustur(d));
        mobilAgac.appendChild(satir);
        altlariEkle(d.id, derinlik + 1);
      }
    }

    altlariEkle(null, 0);
  }

  function haritayiCiz() {
    const proje = aktifProjeyiBul();
    if (!proje) {
      return;
    }

    aktifProjeId = proje.id;
    planGecisLink.href = "plan.html?proje=" + encodeURIComponent(proje.id);
    secicileriDoldur();

    api.elemanTemizle(haritaSutunlar);
    api.elemanTemizle(mobilAgac);
    api.elemanTemizle(haritaSvg);

    if (proje.dugumler.length === 0) {
      haritaBosKutu.classList.remove("gizli");
      seciliDugumId = null;
      detayPaneliGuncelle();
      return;
    }

    haritaBosKutu.classList.add("gizli");

    if (!seciliDugumId || !dugumBul(proje, seciliDugumId)) {
      seciliDugumId = proje.dugumler[0].id;
    }

    const sutunGruplari = [];
    for (let i = 0; i < proje.dugumler.length; i += 1) {
      const d = proje.dugumler[i];
      const seviye = dugumDerinligiBul(proje, d);
      if (!sutunGruplari[seviye]) {
        sutunGruplari[seviye] = [];
      }
      sutunGruplari[seviye].push(d);
    }

    for (let s = 0; s < sutunGruplari.length; s += 1) {
      const grup = sutunGruplari[s] || [];
      const sutun = document.createElement("div");
      sutun.className = "harita-sutun";
      for (let j = 0; j < grup.length; j += 1) {
        sutun.appendChild(dugumButonuOlustur(grup[j]));
      }
      haritaSutunlar.appendChild(sutun);
    }

    mobilListeyiCiz(proje);
    detayPaneliGuncelle();
    requestAnimationFrame(cizgileriGuncelle);
  }

  function detayPaneliGuncelle() {
    const proje = aktifProjeyiBul();
    const dugum = proje && seciliDugumId ? dugumBul(proje, seciliDugumId) : null;

    if (!dugum) {
      detayBosMetin.classList.remove("gizli");
      detayIcerik.classList.add("gizli");
      return;
    }

    detayBosMetin.classList.add("gizli");
    detayIcerik.classList.remove("gizli");

    const izin = api.aktifRolIzni(uygulamaVerisi);
    detayBaslikInput.value = dugum.baslik;
    detayAtananSecim.value = dugum.atananId || uygulamaVerisi.uyeler[0].id;
    detayTurSecim.value = dugum.tur || "ana";
    detayNotInput.value = dugum.not || "";

    api.yetkiUygula(detayBaslikInput, izin.duzenleme);
    api.yetkiUygula(detayAtananSecim, izin.duzenleme);
    api.yetkiUygula(detayTurSecim, izin.duzenleme);
    api.yetkiUygula(detayNotInput, izin.duzenleme);
    api.yetkiUygula(detayKaydetBtn, izin.duzenleme);
    api.yetkiUygula(detayYeniAltGorevInput, izin.duzenleme);
    api.yetkiUygula(detayAltGorevEkleBtn, izin.duzenleme);
    api.yetkiUygula(altDalEkleAcBtn, izin.ekleme);
    api.yetkiUygula(dugumSilAcBtn, izin.silme);

    api.elemanTemizle(detayAltGorevListe);
    if (dugum.altGorevler.length === 0) {
      const bosLi = document.createElement("li");
      bosLi.className = "alt-aciklama";
      bosLi.textContent = "Alt görev yok.";
      detayAltGorevListe.appendChild(bosLi);
    } else {
      for (let i = 0; i < dugum.altGorevler.length; i += 1) {
        const alt = dugum.altGorevler[i];
        const li = document.createElement("li");
        li.className = "alt-gorev-oge" + (alt.bitti ? " bitti" : "");

        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = Boolean(alt.bitti);
        api.yetkiUygula(cb, izin.duzenleme);

        cb.addEventListener("change", function () {
          alt.bitti = cb.checked;
          api.veriyiKaydet(uygulamaVerisi);
          haritayiCiz();
        });

        const yazi = document.createElement("span");
        yazi.textContent = alt.metin;

        li.appendChild(cb);
        li.appendChild(yazi);
        detayAltGorevListe.appendChild(li);
      }
    }
  }

  function bagliAltDugumleriTopla(proje, kokId) {
    const silinecekler = [kokId];
    let degisti = true;
    while (degisti) {
      degisti = false;
      for (let i = 0; i < proje.dugumler.length; i += 1) {
        const d = proje.dugumler[i];
        if (d.ustId && silinecekler.indexOf(d.ustId) !== -1 && silinecekler.indexOf(d.id) === -1) {
          silinecekler.push(d.id);
          degisti = true;
        }
      }
    }
    return silinecekler;
  }

  function olaylariBagla() {
    projeSecim.addEventListener("change", function () {
      aktifProjeId = projeSecim.value;
      seciliDugumId = null;
      haritayiCiz();
    });

    uyeFiltre.addEventListener("change", function () {
      seciliUyeFiltre = uyeFiltre.value;
      haritayiCiz();
    });

    detayDuzenleForm.addEventListener("submit", function (olay) {
      olay.preventDefault();
      detayBaslikHata.textContent = "";

      const proje = aktifProjeyiBul();
      const dugum = proje ? dugumBul(proje, seciliDugumId) : null;
      if (!dugum || !api.aktifRolIzni(uygulamaVerisi).duzenleme) {
        return;
      }

      const yeniBaslik = detayBaslikInput.value.trim();
      if (yeniBaslik.length < 3) {
        detayBaslikHata.textContent = "Düğüm başlığı en az 3 karakter olmalıdır.";
        return;
      }

      const oncekiAtanan = dugum.atananId;
      dugum.baslik = yeniBaslik;
      dugum.atananId = detayAtananSecim.value;
      dugum.tur = detayTurSecim.value === "opsiyonel" ? "opsiyonel" : "ana";
      dugum.not = detayNotInput.value.trim();
      api.veriyiKaydet(uygulamaVerisi);

      if (oncekiAtanan !== dugum.atananId) {
        const aktifKullanici = api.aktifKullaniciBul(uygulamaVerisi);
        api.bildirimEkle(
          uygulamaVerisi,
          dugum.atananId,
          aktifKullanici.ad + ", '" + dugum.baslik + "' düğümünü size atadı."
        );
      }

      haritayiCiz();
      api.mesajGoster(durumMesaji, "Düğüm bilgileri güncellendi.", "basari");
    });

    detayYeniAltGorevForm.addEventListener("submit", function (olay) {
      olay.preventDefault();
      detayAltGorevHata.textContent = "";

      const proje = aktifProjeyiBul();
      const dugum = proje ? dugumBul(proje, seciliDugumId) : null;
      if (!dugum || !api.aktifRolIzni(uygulamaVerisi).duzenleme) {
        return;
      }

      const metin = detayYeniAltGorevInput.value.trim();
      if (!metin) {
        detayAltGorevHata.textContent = "Lütfen bir alt görev metni yazın.";
        return;
      }

      dugum.altGorevler.push({ metin: metin, bitti: false });
      detayYeniAltGorevInput.value = "";
      api.veriyiKaydet(uygulamaVerisi);
      haritayiCiz();
    });

    altDalEkleAcBtn.addEventListener("click", function () {
      if (!api.aktifRolIzni(uygulamaVerisi).ekleme || !seciliDugumId) {
        return;
      }
      altDalForm.reset();
      altDalBaslikHata.textContent = "";
      altDalModal.classList.remove("gizli");
      altDalBaslik.focus();
    });

    altDalVazgecBtn.addEventListener("click", function () {
      altDalModal.classList.add("gizli");
    });

    altDalForm.addEventListener("submit", function (olay) {
      olay.preventDefault();
      altDalBaslikHata.textContent = "";

      const proje = aktifProjeyiBul();
      if (!proje || !seciliDugumId || !api.aktifRolIzni(uygulamaVerisi).ekleme) {
        return;
      }

      const baslik = altDalBaslik.value.trim();
      if (baslik.length < 3) {
        altDalBaslikHata.textContent = "Alt dal başlığı en az 3 karakter olmalıdır.";
        return;
      }

      const yeniDugum = {
        id: api.yeniKimlik("d"),
        ustId: seciliDugumId,
        baslik: baslik,
        tur: altDalTur.value === "opsiyonel" ? "opsiyonel" : "ana",
        atananId: altDalAtanan.value,
        not: altDalNot.value.trim(),
        altGorevler: []
      };

      proje.dugumler.push(yeniDugum);
      api.veriyiKaydet(uygulamaVerisi);

      const aktifKullanici = api.aktifKullaniciBul(uygulamaVerisi);
      if (yeniDugum.atananId !== aktifKullanici.id) {
        api.bildirimEkle(
          uygulamaVerisi,
          yeniDugum.atananId,
          aktifKullanici.ad + ", '" + yeniDugum.baslik + "' alt dalını size atadı."
        );
      }

      altDalModal.classList.add("gizli");
      seciliDugumId = yeniDugum.id;
      haritayiCiz();
      api.mesajGoster(durumMesaji, "Yeni alt dal haritaya eklendi.", "basari");
    });

    dugumSilAcBtn.addEventListener("click", function () {
      const proje = aktifProjeyiBul();
      const dugum = proje ? dugumBul(proje, seciliDugumId) : null;
      if (!dugum || !api.aktifRolIzni(uygulamaVerisi).silme) {
        return;
      }
      silOnayMetin.textContent = "'" + dugum.baslik + "' düğümü ve bağlı alt dalları kalıcı olarak silinecek. Emin misiniz?";
      silOnayModal.classList.remove("gizli");
    });

    silVazgecBtn.addEventListener("click", function () {
      silOnayModal.classList.add("gizli");
    });

    silOnaylaBtn.addEventListener("click", function () {
      const proje = aktifProjeyiBul();
      if (!proje || !seciliDugumId || !api.aktifRolIzni(uygulamaVerisi).silme) {
        return;
      }

      const silinecekKimlikler = bagliAltDugumleriTopla(proje, seciliDugumId);
      proje.dugumler = proje.dugumler.filter(function (d) {
        return silinecekKimlikler.indexOf(d.id) === -1;
      });
      seciliDugumId = proje.dugumler.length > 0 ? proje.dugumler[0].id : null;
      api.veriyiKaydet(uygulamaVerisi);
      silOnayModal.classList.add("gizli");
      haritayiCiz();
      api.mesajGoster(durumMesaji, "Düğüm ve bağlı alt dallar silindi.", "basari");
    });

    window.addEventListener("resize", cizgileriGuncelle);
  }

  async function sayfayiBaslat() {
    olaylariBagla();
    try {
      uygulamaVerisi = await api.veriyiYukle();
      yukleniyorKutu.classList.add("gizli");

      const parametreler = new URLSearchParams(window.location.search);
      const urlProje = parametreler.get("proje");
      const urlUye = parametreler.get("uye");

      if (urlProje) {
        aktifProjeId = urlProje;
      } else if (uygulamaVerisi.projeler.length > 0) {
        aktifProjeId = uygulamaVerisi.projeler[0].id;
      }

      if (urlUye && api.uyeBul(uygulamaVerisi, urlUye)) {
        seciliUyeFiltre = urlUye;
      }

      api.ortakArayuzuKur(uygulamaVerisi, haritayiCiz);
      haritayiCiz();
    } catch (hata) {
      yukleniyorKutu.classList.add("gizli");
      api.mesajGoster(durumMesaji, "Harita yüklenemedi: " + hata.message, "hata");
    }
  }

  sayfayiBaslat();
})();
