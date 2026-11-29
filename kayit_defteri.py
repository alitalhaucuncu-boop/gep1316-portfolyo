"""
GEP1316 Kodlama Okuryazarlığı - Ödev 4
Uygulama: Kafe Sipariş ve Satış Kayıt Defteri
Veri Yapısı: Sözlüklerden oluşan liste (list[dict])
"""


def tarih_gecerli_mi(tarih_metni):
    """Tarihin YYYY-AA-GG biçiminde ve mantıklı aralıklarda olduğunu doğrular."""
    parcalar = tarih_metni.split("-")
    if len(parcalar) != 3:
        return False
    yil, ay, gun = parcalar
    if not (yil.isdigit() and ay.isdigit() and gun.isdigit()):
        return False
    if len(yil) != 4 or len(ay) != 2 or len(gun) != 2:
        return False
    return 1 <= int(ay) <= 12 and 1 <= int(gun) <= 31


def pozitif_sayi_al(mesaj, tam_sayi=False):
    """Kullanıcıdan program çökmeden geçerli ve pozitif bir sayı alır."""
    while True:
        # Virgülle yazılan ondalıkları (örn. 145,50) Python biçimine uyarlar.
        girdi = input(mesaj).strip().replace(",", ".")
        try:
            deger = int(girdi) if tam_sayi else float(girdi)
            if deger <= 0:
                print("Hata: Değer 0'dan büyük olmalıdır.")
                continue
            return deger
        except ValueError:
            beklenen = "tam sayı (örn. 3)" if tam_sayi else "sayı (örn. 145.50)"
            print(f"Hata: Lütfen geçerli bir {beklenen} giriniz.")


def kayit_ekle(kayitlar, urun, tarih, adet, tutar):
    """Yeni sipariş kaydı sözlüğü oluşturur, listeye ekler ve kaydı döndürür."""
    yeni_kayit = {
        "urun": urun.strip(),
        "tarih": tarih.strip(),
        "adet": adet,
        "tutar": tutar,
    }
    kayitlar.append(yeni_kayit)
    return yeni_kayit


def kayitlari_listele(kayitlar):
    """Kayıtları hizalı tablo halinde ekrana yazdırır ve kayıt sayısını döndürür."""
    if not kayitlar:
        print("\nListelenecek kayıt bulunamadı.")
        return 0

    print(f"\n{'No':<4}{'Ürün':<20}{'Tarih':<12}{'Adet':>6}{'Tutar (TL)':>14}")
    print("-" * 56)
    for indeks, kayit in enumerate(kayitlar, start=1):
        print(
            f"{indeks:<4}"
            f"{kayit['urun']:<20}"
            f"{kayit['tarih']:<12}"
            f"{kayit['adet']:>6}"
            f"{kayit['tutar']:>14.2f}"
        )
    return len(kayitlar)


def tarihe_gore_filtrele(kayitlar, baslangic_tarihi):
    """Belirtilen tarih ve sonrasındaki kayıtları yeni bir liste olarak döndürür."""
    # YYYY-AA-GG biçimi alfabetik sırada kronolojiyi koruduğu için >= karşılaştırması doğrudur.
    sonuclar = []
    for kayit in kayitlar:
        if kayit["tarih"] >= baslangic_tarihi:
            sonuclar.append(kayit)
    return sonuclar


def ozet_hesapla(kayitlar):
    """Toplam adet, ciro, ortalama tutar ve en yüksek siparişi sözlük olarak döndürür."""
    if not kayitlar:
        return None

    toplam_adet = 0
    toplam_tutar = 0.0
    en_yuksek_kayit = kayitlar[0]

    for kayit in kayitlar:
        toplam_adet += kayit["adet"]
        toplam_tutar += kayit["tutar"]
        if kayit["tutar"] > en_yuksek_kayit["tutar"]:
            en_yuksek_kayit = kayit

    ortalama_tutar = toplam_tutar / len(kayitlar)

    return {
        "kayit_sayisi": len(kayitlar),
        "toplam_adet": toplam_adet,
        "toplam_tutar": toplam_tutar,
        "ortalama_tutar": ortalama_tutar,
        "en_yuksek_kayit": en_yuksek_kayit,
    }


def menu_calistir():
    """Kullanıcı çıkışı seçene kadar tekrar eden ana menü döngüsünü yönetir."""
    # Uygulamanın açılışta hemen test edilebilmesi için başlangıç örnek kayıtları
    kayitlar = [
        {"urun": "Filtre Kahve", "tarih": "2026-11-25", "adet": 3, "tutar": 270.00},
        {"urun": "Latte", "tarih": "2026-11-27", "adet": 2, "tutar": 240.00},
        {"urun": "Cheesecake", "tarih": "2026-11-29", "adet": 4, "tutar": 640.00},
    ]

    while True:
        print("\n=== KAFE SİPARİŞ VE SATIŞ KAYIT DEFTERİ ===")
        print("1. Yeni sipariş kaydı ekle")
        print("2. Tüm kayıtları listele")
        print("3. Tarihe göre filtrele (belirli tarihten sonrakiler)")
        print("4. Satış özetini görüntüle")
        print("5. Çıkış")

        secim = input("Seçiminiz (1-5): ").strip()

        if secim == "1":
            urun = input("Ürün adı: ").strip()
            if not urun:
                print("Hata: Ürün adı boş bırakılamaz.")
                continue

            tarih = input("Tarih (YYYY-AA-GG, örn. 2026-11-29): ").strip()
            if not tarih_gecerli_mi(tarih):
                print("Hata: Geçersiz tarih biçimi. Lütfen YYYY-AA-GG şeklinde giriniz.")
                continue

            adet = pozitif_sayi_al("Adet: ", tam_sayi=True)
            tutar = pozitif_sayi_al("Toplam tutar (TL): ", tam_sayi=False)

            eklenen = kayit_ekle(kayitlar, urun, tarih, adet, tutar)
            print(
                f"Kayıt eklendi: {eklenen['urun']} ({eklenen['tarih']}) - "
                f"{eklenen['tutar']:.2f} TL"
            )

        elif secim == "2":
            kayitlari_listele(kayitlar)

        elif secim == "3":
            baslangic = input("Başlangıç tarihi (YYYY-AA-GG): ").strip()
            if not tarih_gecerli_mi(baslangic):
                print("Hata: Geçersiz tarih biçimi. Lütfen YYYY-AA-GG şeklinde giriniz.")
                continue

            filtrelenenler = tarihe_gore_filtrele(kayitlar, baslangic)
            if filtrelenenler:
                print(f"\n{baslangic} ve sonrasındaki kayıtlar ({len(filtrelenenler)} adet):")
                kayitlari_listele(filtrelenenler)
            else:
                print(f"\n{baslangic} ve sonrasında eşleşen kayıt bulunamadı.")

        elif secim == "4":
            ozet = ozet_hesapla(kayitlar)
            if ozet is None:
                print("\nÖzet hesaplamak için en az bir kayıt olmalıdır.")
            else:
                en_yuksek = ozet["en_yuksek_kayit"]
                print("\n--- SATIŞ ÖZETİ ---")
                print(f"Toplam Kayıt Sayısı : {ozet['kayit_sayisi']}")
                print(f"Toplam Satılan Adet : {ozet['toplam_adet']}")
                print(f"Toplam Ciro         : {ozet['toplam_tutar']:.2f} TL")
                print(f"Ortalama Sipariş    : {ozet['ortalama_tutar']:.2f} TL")
                print(
                    f"En Yüksek Sipariş   : {en_yuksek['urun']} "
                    f"({en_yuksek['tarih']}) - {en_yuksek['tutar']:.2f} TL"
                )

        elif secim == "5":
            print("Programdan çıkılıyor. İyi çalışmalar!")
            break

        else:
            print("Geçersiz seçim! Lütfen 1 ile 5 arasında bir değer giriniz.")


if __name__ == "__main__":
    menu_calistir()
