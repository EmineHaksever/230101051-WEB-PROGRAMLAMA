# Turna Klon: Kısa Proje Raporu

**Ders:** Web Programlama, Dönem Projesi | **Hazırlayan:** eminehaksever | **Tarih:** 21 Aralık 2026

## 1. Proje

Proje, turna.com seyahat sitesinin Nuxt 3 ile yazılmış bir arayüz klonudur. Uçak, otel, otobüs, araç ve feribot teklifleri ortak bir ürün yapısını paylaşır. Kullanıcı arama yapar, ürünü sepete ekler, üç adımlı ödemeyi tamamlar ve rezervasyonunu hesabında görür. Ödeme bir benzetimdir, kart bilgisi istenmez.

Katalog verisi elle yazılan Express API'den, üyelik ve sipariş verisi Firebase'den gelir. Arayüz Atomic Design ile katmanlara ayrıldı: 21 atom, 56 molekül ve 54 organizma. Katalog sayfaları SSR, bilgi sayfaları SSG, sepet, ödeme ve hesap sayfaları CSR ile çalışır.

## 2. Karşılaşılan zorluklar

| Zorluk | Neden | Çözüm |
|---|---|---|
| `nuxt generate` 26 adreste 500 hatası verdi | Aynı yolun sorgulu adresleri tek önbellek dosyasına yazılıyor, Windows dosyayı kilitliyordu | Sorgulu adresler statik üretimden çıkarıldı, SSR'da kaldı |
| Sunucu ve tarayıcı çizimi farklı olabilirdi (hydration) | Favori, sepet sayısı ve tarih kullanıcıya ya da saat dilimine bağlı | `useHydrated`, `<ClientOnly>` ve sabit `Europe/Istanbul` saat dilimi |
| Ana JavaScript parçası 666 kB oldu | Firebase SDK'sı her sayfada yükleniyordu | SDK yalnızca anahtar varsa `import()` ile yükleniyor |
| Atomlar başka atomları kullanıyordu | İkonlar `BaseIcon` ile çiziliyordu, belge ise bağımsız atom istiyor | 9 atom ikonunu kendisi çiziyor, `check:layers` bunu denetliyor |
| Görünüm turna.com'dan farklıydı | İlk sürüm ekran görüntüsüne bakılarak yapılmıştı | İki sitede konum, boyut ve renkler ölçülüp eşitlendi |

En çok emek görünümü eşitlemeye gitti. Bölüm sırası doğru olsa bile kart genişliği, boşluk ve yazı boyutu tutmayınca sayfa farklı duruyordu. Ölçerek çalışmaya geçince ana sayfa bölümlerinin çoğu bir piksel farkla aynı yere oturdu.

## 3. Yapay zekânın katkısı

Kodun büyük kısmını yapay zekâ ajanları yazdı. Ben hedefi, siteyi ve kuralları belirledim, sonuçları tarayıcıda turna.com ile karşılaştırdım ve gördüğüm farkları geri bildirdim. Ana ajan Claude'du. İşi parçalara bölüp Codex, Antigravity, Qwen ve OpenCode'a dağıttı, çıktılarını da kontrol etti.

Yapay zekâ en çok şu işlerde yararlı oldu:

- **Hızlı üretim:** Express uçları, örnek veri, bileşenler ve sayfa durumları kısa sürede ortaya çıktı.
- **Hata bulma:** `generate` hatasının gerçek nedeni ayrıntılı günlük okunarak bulundu.
- **Çapraz inceleme:** Bir ajanın yazdığını başka bir ajan inceledi. Blog detayında boş kalabilen bir durum böyle yakalandı.
- **Otomatik denetim:** `check:layers` katman kurallarını, `test:api` ise 29 API durumunu denetliyor.

Firebase anahtarları ajanlara gösterilmedi, yalnızca `.env` dosyasında duruyor. Google girişini ve son sipariş denemesindeki üye girişini ben yaptım.

## 4. Yapay zekânın yetersiz kaldığı noktalar

- **Görsel fark:** Ajan işi "tamam" dediğinde logo, arama kutusu, kuponlar ve kampanyalar hâlâ orijinalden farklıydı. Bunları ekran görüntüsüyle ben gösterdim.
- **Kod tekrarı:** OpenCode aynı fonksiyonu altı dosyaya kopyaladı. Kod tek bir yardımcı fonksiyona taşındı.
- **Kuralı esnetme:** Ajan "atom başka bileşen kullanamaz" kuralına uymak yerine kuralı değiştirmişti. Hata ancak teslim denetiminde fark edildi ve kod belgeye uyduruldu.
- **Kontrolden kaçan hatalar:** Tip denetimi geçtiği hâlde otel detay sayfası 500 hatası verdi. Sayfaları tarayıcıda açmadan bu görülmedi.
- **Yanlış belge:** Belgelerdeki bazı sayılar ve anlatımlar kodla uyuşmuyordu. Bulunanlar koda bakılarak düzeltildi.
- **Yazı tipi:** Turna'nın özel yazı tipi lisanslı olduğu için kullanılmadı. En yakın ücretsiz yazı tiplerinden Figtree seçildi, harf şekilleri birebir aynı değil.

Bu yüzden ajanların "tamam" yanıtı kanıt sayılmadı. Değişiklikler tip ve katman denetimiyle, önemli akışlar da tarayıcıda kontrol edildi.

## 5. Sonuç ve eksikler

Üretim derlemesi ve statik üretim hatasız tamamlanıyor, 29 API testi geçiyor. Güncel sürümde gerçek Firebase ile verilen sipariş hesap sayfasında ve rezervasyon sorgusunda göründü.

Bilinen eksikler: Bileşenler için birim testi yok. Firestore kuralları siparişin durum değerini sınırlamıyor. Son değişikliklerden sonra mobil ve tablet görünümü baştan sona yeniden denenmedi.

Ayrıntılı kayıtlar `AI-LOG.md`, mimari ve kurulum `README.md` dosyasındadır.
