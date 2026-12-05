/*
 * GEP1316 Kodlama Okuryazarlığı - Ödev 6
 * Sayfa etkileşimleri: karanlık/aydınlık mod, rastgele strateji notu,
 * çalışma filtresi, canlı karakter sayacı ve güvenli form doğrulama.
 */

const temaButonu = document.getElementById("tema-butonu");
const notEtiket = document.getElementById("not-etiket");
const notMetni = document.getElementById("not-metni");
const yeniNotButonu = document.getElementById("yeni-not-butonu");
const filtreButonlari = document.querySelectorAll(".filtre-buton");
const projeKartlari = document.querySelectorAll(".proje-karti");
const filtreSayac = document.getElementById("filtre-sayac");
const iletisimFormu = document.getElementById("iletisim-formu");
const adInput = document.getElementById("ad-soyad");
const epostaInput = document.getElementById("eposta");
const mesajInput = document.getElementById("mesaj");
const karakterSayaci = document.getElementById("karakter-sayaci");
const formDurum = document.getElementById("form-durum");

const MAKSIMUM_KARAKTER = 300;
let aktifNotIndeksi = 0;

const stratejiNotlari = [
  {
    etiket: "Veri Okuryazarlığı",
    metin: "\"Korelasyon nedensellik değildir; iyi bir işletme kararı önce verinin bağlamını sorgular.\""
  },
  {
    etiket: "İş Stratejisi",
    metin: "\"Karmaşık bir süreci yapay zekâya aktarmadan önce gereksiz adımları ayıklamak en yüksek kaldıracı verir.\""
  },
  {
    etiket: "Yazılım Kalitesi",
    metin: "\"Tek bir işi yapan küçük fonksiyonlar, hem hata ayıklamayı kolaylaştırır hem ekibe devri hızlandırır.\""
  },
  {
    etiket: "Veri Gizliliği",
    metin: "\"Gerekli olmayan veriyi hiç toplamamak, sonradan korumaya çalışmaktan her zaman daha güvenlidir.\""
  },
  {
    etiket: "Ölçülebilirlik",
    metin: "\"Küçük bir işletmede düzenli tutulan basit bir satış kaydı, dağınık büyük tablolardan daha değerlidir.\""
  }
];

// Karanlık veya aydınlık temayı sayfaya uygular, düğme metnini ve erişilebilirlik durumunu günceller.
function temayiUygula(karanlikMi) {
  if (karanlikMi) {
    document.body.classList.add("karanlik-mod");
    temaButonu.textContent = "Aydınlık Mod";
    temaButonu.setAttribute("aria-pressed", "true");
  } else {
    document.body.classList.remove("karanlik-mod");
    temaButonu.textContent = "Karanlık Mod";
    temaButonu.setAttribute("aria-pressed", "false");
  }
}

// Mevcut tema durumunu tersine çevirir ve seçimi tarayıcı deposuna güvenli biçimde kaydeder.
function temaDegistir() {
  const karanlikOlacak = !document.body.classList.contains("karanlik-mod");
  temayiUygula(karanlikOlacak);
  try {
    localStorage.setItem("temaTercihi", karanlikOlacak ? "karanlik" : "aydinlik");
  } catch (hata) {
    // Bazı tarayıcılar yerel dosyalarda depolamayı kısıtlasa da sayfa çalışmaya devam eder.
  }
}

// Kayıtlı strateji notları arasından mevcut nottan farklı rastgele bir not seçip ekrana yazar.
function yeniNotGetir() {
  let yeniIndeks = aktifNotIndeksi;
  while (yeniIndeks === aktifNotIndeksi) {
    yeniIndeks = Math.floor(Math.random() * stratejiNotlari.length);
  }
  aktifNotIndeksi = yeniIndeks;
  const secilenNot = stratejiNotlari[aktifNotIndeksi];
  notEtiket.textContent = secilenNot.etiket;
  notMetni.textContent = secilenNot.metin;
}

// Seçilen kategoriye uyan proje kartlarını gösterir, diğerlerini gizler ve görünen çalışma sayısını günceller.
function calismalariFiltrele(secilenKategori) {
  let gorunenSayi = 0;

  projeKartlari.forEach(function (kart) {
    const kartKategorisi = kart.getAttribute("data-kategori");
    if (secilenKategori === "tumu" || kartKategorisi === secilenKategori) {
      kart.classList.remove("gizli");
      gorunenSayi += 1;
    } else {
      kart.classList.add("gizli");
    }
  });

  filtreButonlari.forEach(function (buton) {
    const aktifMi = buton.getAttribute("data-filtre") === secilenKategori;
    buton.classList.toggle("aktif", aktifMi);
    buton.setAttribute("aria-pressed", aktifMi ? "true" : "false");
  });

  filtreSayac.textContent = gorunenSayi + " çalışma gösteriliyor";
}

// Mesaj alanına yazılan karakter sayısını anlık hesaplar ve 250 karakterden sonra uyarı rengi uygular.
function karakterSayaciniGuncelle() {
  const mevcutUzunluk = mesajInput.value.length;
  karakterSayaci.textContent = mevcutUzunluk + " / " + MAKSIMUM_KARAKTER + " karakter";

  if (mevcutUzunluk >= 250) {
    karakterSayaci.classList.add("uyari");
  } else {
    karakterSayaci.classList.remove("uyari");
  }
}

// Girilen e-postanın boşluk içermediğini, tek bir '@' ve geçerli noktalı alan adı taşıdığını kontrol eder.
function epostaGecerliMi(eposta) {
  if (eposta.includes(" ")) {
    return false;
  }
  const parcalar = eposta.split("@");
  if (parcalar.length !== 2) {
    return false;
  }
  const yerelKisim = parcalar[0];
  const alanAdi = parcalar[1];
  if (yerelKisim.length < 1 || !alanAdi.includes(".")) {
    return false;
  }
  const alanParcalari = alanAdi.split(".");
  const uzanti = alanParcalari[alanParcalari.length - 1];
  return alanParcalari[0].length >= 1 && uzanti.length >= 2;
}

// Doğrulama sonucunu HTML yorumlamadan textContent ile yazarak XSS riskini önler.
function durumMesajiGoster(mesaj, hataMi) {
  formDurum.textContent = mesaj;
  formDurum.className = hataMi ? "form-durum hata" : "form-durum basari";
}

// Form gönderimini durdurarak ad, e-posta ve mesaj alanlarını denetler; geçerliyse güvenli onay gösterir.
function formuDogrula(olay) {
  olay.preventDefault();

  const ad = adInput.value.trim();
  const eposta = epostaInput.value.trim();
  const mesaj = mesajInput.value.trim();

  if (ad.length < 2) {
    durumMesajiGoster("Lütfen adınızı ve soyadınızı en az 2 karakter olacak şekilde giriniz.", true);
    adInput.focus();
    return;
  }

  if (!epostaGecerliMi(eposta)) {
    durumMesajiGoster("Lütfen geçerli bir e-posta adresi giriniz (ör. deniz@alanadi.com).", true);
    epostaInput.focus();
    return;
  }

  if (mesaj.length < 10) {
    durumMesajiGoster("Lütfen mesaj alanına en az 10 karakter uzunluğunda bir metin yazınız.", true);
    mesajInput.focus();
    return;
  }

  durumMesajiGoster(
    "Teşekkürler " + ad + ", mesajınız doğrulandı (örnek arayüz olduğu için sunucuya kaydedilmedi).",
    false
  );
  iletisimFormu.reset();
  karakterSayaciniGuncelle();
}

// Sayfa açıldığında kayıtlı tema tercihini yükler ve tüm etkileşimler için olay dinleyicilerini bağlar.
function sayfayiBaslat() {
  try {
    const kayitliTema = localStorage.getItem("temaTercihi");
    temayiUygula(kayitliTema === "karanlik");
  } catch (hata) {
    temayiUygula(false);
  }

  temaButonu.addEventListener("click", temaDegistir);
  yeniNotButonu.addEventListener("click", yeniNotGetir);

  filtreButonlari.forEach(function (buton) {
    buton.addEventListener("click", function () {
      calismalariFiltrele(buton.getAttribute("data-filtre"));
    });
  });

  mesajInput.addEventListener("input", karakterSayaciniGuncelle);
  iletisimFormu.addEventListener("submit", formuDogrula);
  karakterSayaciniGuncelle();
}

sayfayiBaslat();
