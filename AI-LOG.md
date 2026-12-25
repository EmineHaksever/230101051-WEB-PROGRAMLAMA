# AI-LOG — Yapay zeka ile çalışma günlüğü

Bu projede kodun büyük kısmını bir yapay zeka kodlama ajanı (Anthropic Claude) yazdı; ben (öğrenci) hedefi, siteyi ve kuralları verdim, çıktıları kontrol ettim ve geri bildirimle yön değiştirdim. Commit'ler öğrencinin adıyla atıldı; Claude her commit'te "Co-Authored-By" satırıyla ortak yazar olarak belirtildi. Aşağıdaki kayıtlar ne istendiğini, ne üretildiğini, nerede hata yapıldığını ve nasıl doğrulandığını dürüstçe anlatır.

---

### 1. İlk sürüm: Vue + Vite ile Turna klonu
- **İstek:** "Turna'nın klonunu Atomic Design ile Vue'da yapalım; her türde 10–15 örnek, giriş, sepet, kartsız ödeme olsun."
- **Üretilen:** Vue 3 + Vite projesi, örnek veriler, sepet ve demo ödeme.
- **Geri bildirim:** Görseller vektörel çizimdi ve "absürt" duruyordu; header ortalanmıştı, ikonlar küçük ve laciverdi, kampanya kartları açılmıyordu.
- **Düzeltme:** Pexels fotoğrafları, Turna'daki gibi solda logo ve büyük siyah ikonlar, kampanya detay sayfaları. Turna'nın kendi logosu ve görselleri kullanılmadı; logo "turna klon" yazısı olarak kaldı.

### 2. Hocanın gereksinim belgesi geldi: Nuxt 3'e yeniden yazma kararı
- **İstek:** "Hoca bunu attı, buna göre projeyi gözden geçir."
- **Karar:** Belge Nuxt 3, TypeScript strict, Pinia, routeRules, Express API ve Firebase istiyordu. Eski Vite projesini dönüştürmek yerine yeni bir Nuxt projesi kurmak daha temiz bulundu. Nuxt 4 çıkmış olsa da belge "Nuxt 3" dediği için sürüm 3.21'e sabitlendi.
- **Doğrulama:** Belgedeki her madde bir kontrol listesine çevrildi ve README'de karşılıkları gösterildi.

### 3. Express API elle yazıldı
- **Üretilen:** `server-api/` altında 17 GET ucu, ortak hata biçimi (`BAD_REQUEST`, `NOT_FOUND`, `INTERNAL_ERROR`), sorgu doğrulama, sayfalama. 110 ürün `scripts/generate-data.ts` ile üretildi.
- **Neden json-server değil:** Belge yasaklıyordu; ayrıca filtre + sıralama + sayfalama mantığını savunabilmek için kodun bizde olması gerekiyordu.
- **Doğrulama:** `scripts/test-api.mjs` 26 durumu deniyor (doğru sıralama, yanlış `sort` değerine 400, olmayan ürüne 404...). Hepsi geçti.

### 4. Firebase anahtarları ve demo modu
- **Kural:** Firebase projesini ben kuracağım; anahtarlar ajana verilmedi ve koda yazılmadı.
- **Üretilen:** `services/backend.ts` arayüzü, iki uygulaması (`firebaseBackend`, `demoBackend`), `.env.example`, `firestore.rules`, `npm run seed:firebase`.
- **Sonuç:** Anahtar yoksa site çökmeden demo moduna geçiyor ve bunu bir bantla söylüyor.
- **Dürüst not:** Firebase modu ajanın ortamında gerçek bir projeyle denenemedi. Kendi projemle bir kez denemem gerekiyor.

### 5. Atomic Design kuralı ile kod çelişti
- **Sorun:** AGENTS.md'de "atom başka bileşen kullanamaz" yazıyordu ama `BaseButton` içinde `BaseIcon` vardı.
- **Düzeltme:** Kural "atom yalnızca başka atomları ve NuxtLink'i kullanabilir" olarak netleştirildi.
- **Denetim:** `npm run check:layers` betiği yazıldı. Her bileşenin kullandığı bileşenleri ve store/API erişimini tarıyor. Bilerek hatalı bir deneme dosyasıyla yakaladığı da kontrol edildi.

### 6. TypeScript hataları
- **Sorun 1:** Yeni `utils` dosyası eklendikten sonra `isIconName bulunamadı` hatası. **Neden:** Nuxt'ın otomatik içe aktarma listesi eskiydi. **Çözüm:** `npx nuxi prepare` sonra tip kontrolü.
- **Sorun 2:** `maxlength="80"` yazılınca "string, number'a atanamaz" hatası. **Çözüm:** `:maxlength="80"`.
- **Sonuç:** `npm run typecheck` hatasız; projede açık `any` yok (grep ile kontrol edildi).

### 7. Hydration güvenliği
- **Risk:** Sunucuda çizilen sayfada kullanıcıya özel bilgi (favori kalbi, sepet sayısı) ya da saat dilimine bağlı tarih olursa tarayıcıdaki çizimle uyuşmaz.
- **Önlem:** `useHydrated()` composable'ı, `<ClientOnly>`, tarihlerin `Europe/Istanbul` ile biçimlenmesi, SSR sırasında `localStorage` ve `Date.now()` kullanılmaması.
- **Doğrulama:** Başsız Chrome ile 17 SSR/SSG sayfası geliştirme modunda açıldı; "Hydration mismatch" uyarısı çıkmadı.

### 8. Stil çakışması
- **Sorun:** Hesap sayfaları için genel `.acc__head` sınıfı eklenince SSS'deki açılır satırlar (`AccordionItem`) bozulacaktı, çünkü aynı sınıf adını kullanıyordu.
- **Çözüm:** AccordionItem'ın sınıfları `ai__` önekine çevrildi.

### 9. Paket boyutu uyarısı
- **Sorun:** `npm run build` "500 kB'den büyük parça" uyarısı verdi (666 kB). Neden: Firebase SDK'sı her sayfada yükleniyordu.
- **Çözüm:** `plugins/firebase.client.ts` Firebase'i yalnızca anahtarlar varsa `import()` ile yüklüyor. Uyarı kalktı, ana parça küçüldü.

### 10. Tarayıcı testi kurmak
- **Sorun:** Playwright'ın Chrome indirmesi ajanın ağında engellendi.
- **Çözüm:** npm üzerinden gelen bir Chromium (`@sparticuz/chromium` + `puppeteer-core`) ajanın kendi test klasörüne kuruldu; projeye bağımlılık olarak eklenmedi.
- **Sınır:** Ajanın ortamı Pexels'e erişemediği için fotoğraflar testte yüklenmedi; görsel kontrolü benim tarayıcımda yapılmalı.

### 11. Tarayıcı testinin bulduğu gerçek hatalar
- **Hata 1:** `/hesabim` üst rotası birden fazla kök düğüm döndürüyordu ve sayfa geçişinde Vue uyarı veriyordu. İlk düzeltmede şablona eklenen HTML yorumu da ayrı düğüm sayıldı; yorum script'e taşınınca uyarı kalktı.
- **Hata 2:** Mini sepet çekmecesi Esc tuşuyla kapanmıyordu (modallar kapanıyordu). `DrawerShell`'e klavye dinleyicisi eklendi.

### 12. Testin kendi hatası
- **Sorun:** Test "Ödemeyi tamamla" düğmesine basamıyor gibi göründü. Sebep sitede değil testteydi: metin seçici, aynı ifadeyi içeren açıklama paragrafına tıklıyordu.
- **Çözüm:** Seçici `button` ile sınırlandı. Sonrasında giriş → sepete ekle → 3 adımlı ödeme → PNR → rezervasyon kontrol → iptal akışı ile üye olma, şifre sıfırlama, liste filtresi ve mobil çekmeceler geçti.

### 13. Yerel fotoğraf yedeği eksikti
- **Sorun:** `BaseImage` internet yoksa `/images/px-<id>.jpg` yerel kopyasını deniyordu ama bu dosyaları indiren betik yeni projeye taşınmamıştı.
- **Çözüm:** `npm run images` betiği eklendi (113 fotoğraf). Sınıfta internet yoksa önceden çalıştırılmalı.

### 14. Firebase'i sıfırdan kurmak
- **İstek:** Firebase'de projem yoktu; adım adım ne yapacağımı söylemesini istedim.
- **Ajanın yaptığı:** `FIREBASE-KURULUM.md` adlı 8 adımlı rehber (proje, web uygulaması, `.env`, Email/Password girişi, Firestore, kurallar, seed, kontrol). Seed betiği `.env` değerlerini kontrol edip hatada hangi adımın eksik olduğunu söylüyor. `firestore.indexes.json` eklendi, `undefined` alanlar yüzünden yazma hatası düzeltildi.
- **Sınır:** Ajan benim anahtarlarımı görmedi; gerçek bir Firebase projesine karşı denenmedi, o adımı ben yapacağım.

### 15. Header ve sayfa düzeni Turna'ya göre yeniden
- **Sorun:** Header hâlâ ortadaki kapta duruyordu; ana sayfa e-ticaret gibi görünüyordu, footer koyu maviydi.
- **Çözüm:** Turna ekran görüntüleriyle bölüm bölüm karşılaştırıldı. Header tam genişlik (menü ve logo solda, Rezervasyon Kontrol / Yardım / TRY / Puan / sepet / Giriş Yap sağda), ana sayfa Turna'daki bölüm sırasıyla yeniden kuruldu (12 yeni bileşen), footer beyaz ve 8 sütunlu oldu, kampanya detay sayfası bilgi kutuları, geri sayım ve arama bandıyla yeniden yapıldı, blog sayfaları eklendi.
- **Etik:** Turna'nın fotoğrafları kullanılmadı; yönergede hedef sitenin fotoğraflarını kopyalamak yasak. Fotoğraflar Pexels'ten.

### 16. İnternetsiz sunum
- **Sorun:** Sunum internetsiz olacak; fotoğraflar Pexels'ten yükleniyordu.
- **Çözüm:** `BaseImage` artık önce `public/images` içindeki yerel kopyayı yüklüyor. `npm run images` eksik fotoğrafları indiriyor, internet yoksa 3 denemeden sonra açık bir mesajla duruyor; `kur.bat` bu adımı kendisi çalıştırıyor. Yazı tipleri ve ikonlar zaten paketin içinde.
- **Sınır:** Ajanın ortamı Pexels'e bağlanamadığı için fotoğraflar zip'e konamadı; `npm run images` komutunu internete bağlıyken bir kez ben çalıştırmalıyım.

### 17. Belgeler
- README, AGENTS.md, bu günlük ve SAVUNMA-NOTLARI.md ajan tarafından taslak olarak yazıldı; içerikteki sayılar (uç, ürün, bileşen, sayfa) komutlarla sayılarak kontrol edildi.
- **Bana kalan:** demo videosu, rapor, Firebase projesini kurup seed betiğini çalıştırmak ve savunmadan önce notları kendi cümlelerimle tekrar etmek.

### 18. Arayüzü turna.com ile ölçerek birebir eşleme
- **Sorun:** Bölüm sırası doğruydu ama ayrıntılar tutmuyordu: renkler, yazı boyutları, kap genişliği, boşluklar, arama kutusunun yapısı ve kart düzenleri gerçek siteden farklıydı.
- **Ajanın yaptığı:** turna.com ve yerel site 1440px genişlikte yan yana açıldı; gerçek sayfanın her bölümünün kutu ölçüleri, renkleri, yazı boyutları ve boşlukları tarayıcıda JavaScript ile okunup (yalnızca görünen sayfa, API isteği yok) bileşenlere uygulandı. Değişenler: tasarım belirteçleri (`#01007f` lacivert, `#55339e` mor, `#1d1e20` metin, 16px gövde, 1248px kap + 48px kenar, 29px bölüm başlıkları, 72px bölüm arası), header, arama alanı (radyo düğmeli Tek Yön/Gidiş Dönüş/Çoklu Uçuş, ayrı "Yolcu ve Sınıf" kutusu, "Dönüş Ekle", "Sadece direkt uçuşlar", 1280px altında kare arama düğmesi), Puan sekmesi, bilet biçimli kuponlar, kampanya kartları ve noktalı kaydırıcı, ayrıcalıklar, lokasyon/rota/son dakika/şehir rehberi kartları, üyelik ve uygulama bantları, blog kartları, "Neden Turna" metin kutusu ve footer.
- **Doğrulama:** Bölüm başlıklarının sayfa içindeki konumları iki sitede sayısal olarak karşılaştırıldı (fark birkaç piksel, kalan fark veri sayısından); 1440px, 1024px ve 375px'te ekran görüntüleriyle bakıldı; `npm run typecheck` ve `npm run check:layers` hatasız.
- **Etik:** Logo, fotoğraflar, yazı tipi (turnaFont) ve metinler yine kopyalanmadı; "Neden Turna" metni bu proje için yeniden yazıldı, istatistikler "demo veri" olarak işaretlendi.

### 19. Hocanın gösterdiği farklar: logo, sağ üst görsel, arama kutusu, sekme sayfaları
- **Sorun:** Ekran görüntüsüyle karşılaştırınca logo, arama alanının sağındaki görsel ve Nereden/Nereye kutusu gerçek siteden farklıydı; ayrıca gerçek sitede sekmeler ayrı sayfa açıyor, kutulara tıklayınca öneri listesi, iki aylık takvim ve yolcu penceresi çıkıyordu.
- **Ajanın yaptığı:** turna.com'da kutulara tıklanıp açılan pencereler ölçüldü (yalnızca görünen sayfa). Yeni bileşenler: `BaseFloatInput` (yüzen etiket), `PlaceDropdown`, `CalendarPanel`, `PassengerPicker`, `HeroCollage`, `SearchHero`, `HomeSections`; yer listesi `utils/places.ts`. `HeroSearch` beş ürün türü için gerçek genişliklerle yeniden yazıldı. Sekmeler artık `/ucak-bileti`, `/otel`, `/otobus-bileti`, `/arac-kiralama`, `/feribot-bileti` sayfalarını açıyor (SSR, routeRules'a eklendi).
- **Bilerek farklı bırakılan:** Logo yönerge gereği kopyalanmadı; aynı boyut ve renkte özgün bir işaret çizildi. Kolajdaki fotoğraflar Pexels'ten, biçimler bu proje için çizildi. Havalimanı listesi elle yazılmış sabit veridir (API isteği yok).
- **Doğrulama:** Öneri listesi, takvim, yolcu penceresi ve beş sekme sayfası tarayıcıda gerçek siteyle yan yana denendi; `npm run typecheck` ve `npm run check:layers` hatasız.

### 20. Menü turna.com'a göre yeniden
- **Sorun:** Menü sağdan/soldan açılan "Menü" başlıklı bir çekmeceydi; ürün bağlantıları gerçek sitedeki ürün sayfaları yerine /kategori listelerine gidiyordu, öğeler de gerçekte olmayan (Favorilerim, Blog ...) bağlantılardı.
- **Ajanın yaptığı:** Gerçek menü masaüstünde ve 375px'te açılıp ölçüldü. Masaüstü: header'ın altından kayan 244px panel, 51px satırlar, gruplar arasında çizgi (Uçak/Otel/Otobüs/Araç/Feribot · Kart Puan · Kampanyalar/Mobil Uygulama), arka plan %60 koyu, menü düğmesi X olur. Mobil: tam ekran; Giriş Yap/Kayıt Ol (girişliyse hesap kartı), beyaz kartlarda ürünler ve Yardım/SSS/Hakkımızda, "Tercihler" (Dil, Para Birimi). Mobilde header'da logo solda, menü düğmesi sağda. Bağlantılar /ucak-bileti, /otel ... sayfalarına gider. Yeni ikonlar `utils/icons.ts`'e eklendi.
- **Doğrulama:** İki boyutta gerçek siteyle yan yana bakıldı; typecheck ve check:layers hatasız.

### 21. Header öğeleri, Kart Puan ve Yardım sayfaları turna.com'a göre
- **Sorun:** Header'daki Puan, Giriş Yap, TRY ve Rezervasyon Kontrol gerçek sitedeki gibi davranmıyordu; "Puan" sekmesi Hesabım'a gidiyordu, Yardım SSS'ye gidiyordu.
- **Ajanın yaptığı:** Her öğe gerçek sitede açılıp ölçüldü. Puan → açılır kutu (`PointsPopover`), Giriş Yap → sayfadan ayrılmadan Kayıt Ol / Giriş Yap penceresi (`LoginModal`, doğrulamalı), TRY → Dil / Para Birimi penceresi (`CurrencyModal`), Rezervasyon Kontrol → tür seçimi + Rezervasyon Numarası + Soyadı (`BookingLookupModal`, sayfa da soyadıyla arar), Yardım → yeniden yapılan `/iletisim`. Yeni Kart Puan sayfası (`/kredi-karti-puanlari`, SSR). Kart Puan, Kampanyalar, Yardım ve SSS'de solda 72px ikon şeridi (`SideRail`, `definePageMeta({ sideRail: true })`). Ortak yeni parçalar: `BaseOutlinedInput`, yenilenen `ModalShell` ve `AccordionItem`.
- **Yönergeye göre bilerek farklı:** Kart Puan sayfası kart numarası/CVV istemez ("kart numarası alan form eklenmez"); kutular demo kartla dolu ve kilitli, sorgu ve aktarma benzetimdir (aktarılan puan Firebase/demo profiline eklenir). Sosyal giriş düğmeleri yalnızca bilgi verir. İletişim bilgileri örnektir, gerçek şirket bilgisi kopyalanmadı. Banka logoları ve tanıtım videosu yerine kendi çizimimiz kullanıldı.
- **Doğrulama:** Giriş penceresiyle demo hesaba girildi, puan sorgulama/aktarma ve iletişim formu doğrulaması tarayıcıda denendi; typecheck ve check:layers hatasız.

### 22. Uçuş arama akışı turna.com'a göre
- **Sorun:** Uçuş araması genel arama sayfasına (ürün ızgarası, "Sepete ekle") düşüyordu; gerçek sitede kendi sonuç sayfası, paket seçimi ve rezervasyon adımları var.
- **Ajanın yaptığı:** Gerçek sonuç sayfası ve "Gidiş paketini seçin" penceresi ölçüldü. Yeni dinamik/iç içe rota `/ucak-bileti/tek-yon/[rota]/[tarih]` (eski `/ucak-bileti` sayfası `pages/ucak-bileti/index.vue` oldu). `FlightResults` (yapışkan özet, filtreler, gün şeridi, En Ucuz/En Hızlı/Önce Aktarmasız/Diğer, kupon, sağ sütun), `FlightCard`, `PackageModal`; adres yardımcıları `utils/places.ts`. Arama kutusu uçuşta bu sayfaya gider.
- **Yönergeyle uyum:** Paketler ürünlerin mevcut varyantlarıdır; "Seç ve İlerle" seçileni sepete ekleyip ödeme adımına geçer, yani sepet, mini sepet ve çok adımlı ödeme korunur.
- **Doğrulama:** typecheck ve check:layers hatasız. Tarayıcı denemesi sırasında Express API kapalıydı; API yeniden başlatılınca uçtan uca denenecek.

### 23. Rezervasyon (ödeme) adımları turna.com'a göre
- **Sorun:** Paket seçildikten sonra açılan ödeme sayfaları eski, genel e-ticaret görünümündeydi; gerçek sitede adım göstergeli rezervasyon sayfası var.
- **Ajanın yaptığı:** Videodaki rezervasyon sayfası örnek alındı. Üst şerit `CheckoutHeader` (logo, "Uçuş Seçimi ✓ — Yolcu Bilgileri — Ek Hizmetler — Ödeme", TRY/Puan/kullanıcı); sağ sütun `ReservationAside` (uçuş kartı + Ödeme Detayı); altta sabit `CheckoutBottomBar` (Toplam tutar + düğme). Yeni `PackageSummaryCard`, `PassengerFields` (Ad, Soyad, Gün/Ay/Yıl, T.C. Kimlik No + "T.C. vatandaşı değil", Erkek/Kadın, Yolcu Listeme Ekle), `BaseOutlinedSelect`, `useCartProducts`. Bagaj kutusu ve "%90 iade" güvencesi eklendi. `Passenger` tipine isteğe bağlı `foreign` alanı eklendi. Mobil menüde "Kart Puan" artık Kart Puan sayfasına gidiyor.
- **Yönergeyle uyum:** Üç adım ve sıra korundu (yolcu + fatura adresi → ek hizmetler/teslimat → ödeme), middleware'ler aynı. Kart numarası alanı yok, ödeme benzetim. Layout store kullanmasın diye üst şerit organizmaya taşındı (check:layers).
- **Doğrulama:** typecheck ve check:layers hatasız. Tarayıcıda boş formla "Devam Et" hataları gösterdi; test verisiyle üç adım sırayla geçildi (sipariş oluşturulmadı). 1440 px ve 375 px genişlikte yatay taşma yok. Express API kapalı olduğundan uçuş kartındaki saat/havalimanı ayrıntıları ve sonuç sayfası henüz tarayıcıda görülemedi.

### 24. Uçuş sonuçları gerçek siteyle karşılaştırma ve düzeltmeler
- **Karşılaştırma:** API çalışırken sonuç sayfası ve paket penceresi turna.com ile yan yana açıldı; düzen, filtre sütunu, gün şeridi, sekmeler, kupon, uçuş kartı ve "Gidiş paketini seçin" penceresi örtüşüyor.
- **Düzeltilenler:** "Daha ucuza uçabilirsin" bandı tek satır ve gerçekteki cümle yapısında ("Uçuşunu 1 gün erteleyerek … daha ucuza uçabilirsin"). Filtrelere "Bagaj" ve "Kalkış Havalimanları" grupları eklendi (adres çubuğunda `bagaj`, `kalkis`). Özet çubuğuna "Günlük Tahmini Fiyatlar" açılır listesi eklendi (güzergâhtaki her tarihin en düşük fiyatı, tıklayınca o güne gider). Paket seçilince sepetteki önceki uçuş çıkarılıyor; aynı uçuş iki kez seçilince yolcu sayısı artmıyor.
- **Doğrulama:** typecheck ve check:layers hatasız; Seç → paket → bekleme → Yolcu Bilgileri akışı tarayıcıda denendi. Not: Claude'un test tarayıcısı 3001 portuna istemci isteği gönderemiyor (sunucu tarafı istekler çalışıyor). Sağ sütundaki uçuş kartı bu yüzden test verisiyle elle doldurularak görüldü; CORS ayarı açık olduğu için normal tarayıcıda API'den gelir.

### 25. Çoklu ajan (orkestra) düzeni ve genel denetim
- **Kurulum:** Claude Code'a yerel bir MCP sunucusu eklendi. Bu sunucu işleri dört ajana dağıtabiliyor: OpenAI Codex, Google Antigravity CLI, Qwen Code ve OpenCode. Varsayılan mod salt okunur. Yazma izni yalnızca görev bunu gerektirdiğinde açılıyor. Silme ve `git push` gibi komutlar engelli. Claude şef rolünde: işi böler, ajanlara dağıtır, sonucu kendisi doğrular.
- **Denetim (salt okunur, paralel):** Gereksinim belgesinin maddeleri dört parçaya bölündü. Qwen TypeScript ve Atomic Design kurallarını, Codex render modlarını, SEO'yu ve sayfa durumlarını, OpenCode Express API ve Firebase katmanını, Antigravity sayfa listesini denetledi. Antigravity salt okunur modda izin verilmeyen bir komut denediği için yanıt veremedi; onun işini Claude dosya listesinden kendisi yaptı.
- **Bulgular:** Sayısal gereksinimlerin hepsi karşılanıyor. Codex bazı sayfalarda yükleme, hata ve boş durum ekranlarının eksik olduğunu buldu. Qwen `CampaignCard` molekülünün bir composable kullandığını işaretledi.
- **Ders:** Ajanların raporları iddia olarak değerlendirildi. Örneğin Codex'in "package.json yok" yanıtı ilk bakışta yanlış sanıldı, ama doğruydu: dosya bir alt klasördeydi.

### 26. `nuxt generate` hatası (Windows dosya kilidi)
- **Sorun:** `npm run generate` 26 adreste 500 hatası verip duruyordu (`/arama?q=...`, `/kampanyalar?tur=...`). Üretim sunucusunda aynı sayfalar sorunsuz açılıyordu, yani sorun sayfalarda değildi.
- **Teşhis:** Ayrıntılı log (`--logLevel verbose`) gerçek hatayı gösterdi: `EPERM: operation not permitted, rename ... .nuxt/cache/nitro/prerender/payload_arama-...`. Nitro, bir yolun bütün `?sorgu` varyantlarını aynı önbellek dosyasına yazıyor. Paralel yazmalar Windows'ta (OneDrive klasöründe) dosya kilidine takılıyor.
- **Karar:** Sorgu parametreli adresler arama ve filtre durumlarıdır, sayıları sınırsızdır, statik üretilmeleri anlamsızdır. `nitro.prerender.ignore: [/\?/]` ile prerender dışında bırakıldılar ve SSR'da kaldılar. İlk denemede yalnızca `/arama` hariç tutulmuştu; `/kampanyalar?tur=` aynı hatayı verince kural genelleştirildi.
- **Doğrulama:** `npm run generate` 361 sayfayı hatasız üretiyor.

### 27. Yükleme / hata / boş durum ekranları (üç ajan paralel)
- **Dağıtım:** Dosyalar çakışmasın diye üç ayrı küme oluşturuldu. Codex ürün, kategori, marka ve kampanya detaylarını; Qwen blog ve Kart Puan sayfalarını; OpenCode ana sayfayı, beş ürün sekmesini ve ödemedeki adres adımını yaptı. Her ajan iş bitince `typecheck` ve `check:layers` çalıştırdı.
- **Claude'un düzelttikleri:** Codex yükleme koşulunu yalnızca `pending` olarak yazmıştı. Bu yüzden "Tekrar dene" sırasında mevcut içerik bir anlığına kayboluyordu; koşul `pending && !veri` yapıldı. OpenCode aynı `hasContent` kodunu altı dosyaya kopyalamıştı; kod `utils/home.ts` içindeki `hasHomeContent` fonksiyonuna taşındı. Ödeme adımında adres yükleme hatası önceden sessizce yutuluyordu; artık "Tekrar dene" düğmesiyle gösteriliyor.
- **Çapraz inceleme:** Değişiklikleri Qwen salt okunur modda inceledi. Blog detayında hiçbir koşulun tutmadığı durumda sayfanın boş kalabileceğini buldu; "Yazı bulunamadı" boş durumu eklendi. Qwen'in "istemci içi gezinmede 404 yerine hata görünür" uyarısı geçersiz sayıldı, çünkü Nuxt parametre değişince sayfa bileşenini yeniden oluşturuyor.
- **Katman düzeltmesi:** `CampaignCard` molekülünde `useHydrated()` yerine yerel `ref` + `onMounted` kullanıldı. Böylece molekül yalnızca prop ve emit ile çalışıyor.
- **Doğrulama:** `typecheck`, `check:layers`, `build` ve `generate` hatasız. Üretim sunucusunda sekiz sayfa açıldı ve konsolda hidrasyon uyarısı çıkmadı. API kapatılınca blog, marka ve ürün sayfaları "İçerik yüklenemedi · Tekrar dene" ekranını gösterdi.

### 28. Firebase gerçek projeye bağlandı ve uçtan uca denendi
- **Kural:** Anahtarlar yapay zekânın bağlamına girmemeliydi. Bu yüzden konsolda değer kopyalamak yerine Firebase CLI kullanıldı. Google girişini öğrenci kendi terminalinde yaptı (`npx firebase-tools login`). Claude `firebase apps:sdkconfig ... --json` çıktısını küçük bir Node betiğiyle doğrudan `.env` dosyasına yazdırdı. Betik değerleri ekrana basmadı, yalnızca hangi alanın dolduğunu ve kaç karakter olduğunu raporladı.
- **Yapılanlar:** Proje (`turna-klon`), web uygulaması ve Firestore öğrenci tarafından konsolda zaten oluşturulmuştu. `firebase deploy --only firestore:rules` ile `firestore.rules` yayınlandı. `npm run seed:firebase` test kullanıcısını ve eksik örnek verileri tamamladı.
- **Engel:** Uygulamanın içinden npm ile kurulan programlar `%APPDATA%` sanallaştırması yüzünden kullanıcının kendi terminalinde görünmüyordu. Çözüm olarak terminalde `npx` kullanıldı. CLI'nin etkileşimli olmayan ortamda istediği tek kullanımlık kod da bu sayede gerekmedi.
- **Doğrulama (tarayıcıda, gerçek Firebase ile):** Demo bandı kayboldu. `test@turnaklon.com` ile giriş yapıldı (Authentication). Seyahatlerim sayfası örnek siparişi (TK7Q2M) Firestore'dan getirdi (`orders`). Sepetteki önceki ürün geri geldi (`carts`). Otel sepete eklendi, üç adımlı ödeme test verisiyle geçildi (boş alanlarda doğrulama hataları görüldü). Yeni sipariş (PNR L649ND) Firestore kimliğiyle oluştu ve listede göründü. Konsolda izin (`permission-denied`) hatası yok. Bu kayıt 4. kayıttaki "Firebase modu denenemedi" notunu kapatır.

### 29. turna.com ile görsel karşılaştırma (masaüstü + mobil) ve düzeltmeler
- **Yöntem:** İki site tarayıcıda yan yana açıldı. Ekran görüntüsü yerine her sayfadan başlık sırası, bölüm yükseklikleri, yazı boyutu ve renkler, header yüksekliği ve sayfa genişliği/yüksekliği koddan ölçüldü. Turna'nın API'lerine istek atılmadı; yalnızca sayfalar normal ziyaretçi gibi görüntülendi. Metin, logo ve fotoğraf kopyalanmadı.
- **Bulgular:** (1) Masaüstü ana sayfa zaten çok yakındı: başlık boyutları ve renkleri aynı, header 93px, sayfa yüksekliği 6996 ile 7028 px. (2) Beş ürün sayfası (/ucak-bileti, /otel, /otobus-bileti, /arac-kiralama, /feribot-bileti) ana sayfanın aynısıydı; Turna'da her birinin kendi bölüm dizisi var. (3) Mobilde oturum açıkken header 375px'e sığmıyor, sayfa 425px'e taşıyordu. (4) Mobil ana sayfa 11007px uzunluğundaydı (Turna 7607px): ayrıcalıklar, lokasyonlar, şehir rehberi ve blog alt alta diziliyordu, Turna'da ise yana kaydırmalı. (5) Turna mobil ana sayfada arama formu yerine 3×2 ürün kutusu gösteriyor.
- **Orkestrasyon:** Dosyaları çakışmayacak şekilde üç ajan paralel çalıştı. codex: VerticalSections, BrandShowcase, LinkDirectory, FaqSection, VerticalRoutes ve `utils/verticals.ts` (SSS ve açıklama metinleri bu proje için yazıldı), beş sayfa ve WhyTurnaSection'a isteğe bağlı başlık. antigravity: dört bölümde mobil yatay şerit (scroll-snap) ve SearchHero'da yalnızca CSS ile mobil ürün kutuları. opencode: AppHeader mobil taşması (ad ve ok gizlendi, yükseklik 60px).
- **Düzeltilen:** codex AI-LOG'a farklı biçimde kendi kaydını eklemişti; bu kayıtla değiştirildi. codex PopularRoutes'a dokunma sınırı yüzünden ayrı bir VerticalRoutes yazdı; kabul edildi.
- **Doğrulama (Claude):** check:layers ✓ (113 dosya), typecheck ✓, build ✓. 375px'te ana sayfa ve beş ürün sayfasında taşma yok, ana sayfa yüksekliği 7457px, header 60px. Masaüstünde otobüs sayfasının bölüm sırası Turna ile aynı. Üretim sunucusunda altı sayfa 200 döndü ve hidrasyon uyarısı çıkmadı. Tablet boyutu ayrıca ölçülmedi.

### 30. Gerçek firma/otel adları ve iç sayfalar (şehir otelleri, otobüs rotası, otel detayı)
- **İstek:** Öğrenci, hocasıyla konuşup gerçek firma ve otel adlarının kullanılmasına onay aldığını söyledi ve Turna'nın içeriklerinin aynısını istedi. Ajan, firma ve otel adlarını (kamuya açık bilgi) uyguladı. Turna'nın fotoğraflarını, metinlerini ve firma logolarını kopyalamayı ise ödev belgesindeki yazılı kural ve telif nedeniyle reddetti. Bunun yerine marka kartlarına `public/brands/<slug>.png` desteği eklendi; logo dosyasını öğrenci kendisi koyabilir. AGENTS.md'ye bu karar not edildi.
- **Karşılaştırma:** Turna'da `/otel/bodrum` (şehir otel listesi: solda filtreler, sıralama sekmeleri, geniş otel kartları), `/otobus-bileti/bursa-istanbul` (rota sayfası) ve otel detayı (fotoğraf ızgarası, yapışkan sekmeler, oda satırları) incelendi. Bizde ilk ikisi 404 veriyordu, otel detayı ise genel ürün düzenindeydi.
- **Orkestrasyon:** codex: katalog verisi (Pamukkale, Metro, Kamil Koç…; Avis, Budget…; İDO, BUDO, GESTAŞ, Ertürk; Rixos, Hilton, Wyndham… zincirleri ve şehrine uygun 38 otel), logo yedeği. İkinci codex oturumu: `/otel/[sehir]` ve `/otobus-bileti/[rota]` (dikey sayfalar `git mv` ile `index.vue`'ya taşındı). antigravity: otel detay düzeni (HotelHeader, HotelGalleryGrid, HotelTabs, HotelRooms, HotelOverview, HotelPolicies).
- **Hatalar ve düzeltmeler (Claude):** (1) `HotelTabs.vue` defineProps varsayılanında yerel değişkene başvuruyordu; typecheck geçmesine rağmen sayfa derlenirken 500 verdi, varsayılan defineProps içine alındı. (2) Otel galerisinde fotoğraflar en-boy oranıyla 565px'e uzayıp sekme çubuğunun altında kalıyordu; ızgara satırı sabitlendi. (3) `slugify` "Swissôtel"i `swiss-tel` yapıyordu; Türkçe dışı aksanlar NFD ile temizlendi. (4) Önceden beri var olan hata: `class="container section"` birlikte kullanılınca `.section { padding: 32px 0 }` yan boşlukları sıfırlıyor, ürün ve kategori sayfaları ekran kenarına yapışıyordu; `.section` yalnız `padding-block` verir oldu. (5) Sıralama sekmeleri kutulu görünüyordu; Turna'daki gibi kart içinde altı çizili sekmeye çevrildi. Ajanların AI-LOG'a farklı biçimde eklediği kayıtlar bu kayıtla değiştirildi.
- **Doğrulama:** check:layers ✓ (120 dosya), typecheck ✓. API yeni veriyle yeniden başlatıldı. Tarayıcıda: /otel/bodrum (6 otel, "En Yüksek Puan" sıralaması), /otel/istanbul, /otobus-bileti/istanbul-ankara (bölüm sırası Turna ile aynı), /otel/yokyer 404, otel detayı p-043 ve p-048, /marka/pamukkale-turizm açıldı; hidrasyon veya çalışma hatası görülmedi. Üretim derlemesi bu turda alınmadı (geliştirme sunucusu açıktı); mobilde yeni sayfalar ayrıca ölçülmedi.

### 31. Header'da sepet simgesi ve ana sayfa hero görseli
- **İstek:** Öğrenci, Turna'nın header'ında sepet simgesi olmadığını ve ana sayfa hero görselinin orijinalinin kullanılmasını istedi. Ardından etik notunda "Hedef sitenin orijinal görselleri kullanılabilir; metinleri doğrudan kopyalanmaz." yazan güncel ödev belgesini (`proje_gereksinimleri_duzenlenmis.pdf`) paylaştı. Önceki belgede görsel kopyalamak yasaktı; ajan bu yüzden önce reddetmiş, Turna düzenine benzeyen kendi kolajını antigravity'ye çizdirmeye başlamıştı.
- **Sepet:** Belge "Mini sepet çekmecesi"ni zorunlu tutuyor, simge kaldırılamadı. Simge yalnızca sepette ürün varken görünür oldu; boş sepette header Turna'yla aynı. Ürün eklenince mini sepet zaten kendiliğinden açılıyor.
- **Hero görseli:** Turna'nın görseli tek dosya olarak (1366×1092 PNG, Turna logosu içermiyor) elle bir kez indirildi ve `public/images/turna/home-hero.png` yapıldı. Turna'daki yerleşim ölçüldü (650×520, başlığın 88px üstünden başlıyor, sağda taşıyor) ve aynısı uygulandı. AGENTS.md görsel kuralı güncel belgeye göre değiştirildi (yalnız tek tek, elle; toplu/otomatik indirme yok; metin kopyalanmaz).
- **Doğrulama:** check:layers ✓, typecheck ✓. Tarayıcıda iki site yan yana: görselin sol kenarı 398px ve üst kenarı 54px her ikisinde aynı; başlık 141px (Turna 142px); sayfa yana taşmıyor.

### 32. Güncel belgeye göre Turna logosu, otel fotoğrafları, banner ve kampanya görselleri
- **İstek:** Öğrenci ödev belgesinin bir sürümünü daha paylaştı. Etik notu şimdi şöyle: "Hedef sitenin kullanım izni bulunan logosu, kampanya ekranı görselleri, bannerları ve ürün fotoğrafları orijinal halleriyle kullanılabilir. … Metinler doğrudan kopyalanmaz. Gerçek API'lere otomatik istek atılması (scraping) yasaktır." Öğrenci logolar ve görseller dahil sitenin birebir aynı olmasını istedi.
- **Otel fotoğrafları (Claude):** Turna'nın 7 şehir sayfası tarayıcıda açılıp oteller okundu; katalogdaki 38 otel Turna'da gerçekten listelenen otellerle değiştirildi (şehir başına otel sayısı aynı kaldığı için ürün numaraları kaymadı). Her otelin sayfasındaki ilk 5 fotoğraf bir kez indirildi, 1200px'e küçültüldü (194 MB → 34 MB) ve `public/images/turna/hotels/9000000NN.jpg` olarak kondu. Kaynak adresleri `scripts/turna-hotel-photos.json`'da. `utils/photos.ts` 900000000 üstü numaraları bu klasöre yönlendiriyor. Dedeman zincirinin Turna'da oteli olmadığı için yerine Kempinski geldi; Wyndham için Ramada Plaza Antalya eklendi.
- **Logo (Claude):** Header'daki SVG logo turna.com'dakiyle aynı (ölçü 136×28, konum 80,32 her iki sitede aynı). Uygulama bannerında 176px, kupon kartında 72px kullanılıyor.
- **Görseller (Claude indirdi, codex bağladı):** ana sayfa mobil ürün simgeleri, 3 ayrıcalık simgesi, 6 popüler lokasyon, 6 şehir rehberi görseli (Antalya'nınki 403 verdi, Pexels kaldı), kayıt bannerı, uygulama bannerı telefon görseli, 13 kampanya görseli (`Campaign.image` alanı eklendi, 10 kampanyanın 7'sine konusu uyan görsel atandı) ve 17 firma logosu (`public/brands/`, yeni `BaseBrandLogo` atomu; Kamil Koç ve GESTAŞ bulunamadı, kod rozeti kaldı).
- **Claude düzeltmeleri:** Codex masaüstü ürün sekmelerine de SVG dosyalarını koymuştu; Turna masaüstünde bu dosyaları kullanmadığı için geri alındı. Popüler Lokasyonlar alt alta 6 kart (2060px) olmuştu; Turna'daki gibi tek kartlık yatay karusel + noktalar yapıldı (474px; Turna 432px).
- **Bilinçli olarak alınmayanlar:** TÜRSAB ve ETBİS rozetleri/QR kodları (Turna'nın resmî kayıt belgeleri; klonu lisanslı gösterir) ve metinler. Hero altındaki ve footer'daki "resmi Turna sitesi değildir" notu duruyor; footer notu görsel kaynaklarını da söylüyor.
- **Doğrulama:** check:layers ✓ (121 dosya), typecheck ✓. Tarayıcıda: /otel/bodrum'da otel fotoğrafları yükleniyor; ana sayfada kırık görsel yok, sayfa yana taşmıyor. Production build bu turda çalıştırılmadı.

### 33. "Sana özel fırsatlar", "Kampanyalar" ve yazı tipi
- **İstek:** Öğrenci iki bölümün ve header yazı tipinin Turna'dan farklı olduğunu, birebir aynı olmasını istedi.
- **Kampanyalar (Claude):** Kampanya listesi turna.com ana sayfasındaki sıraya göre yeniden kuruldu. Banka, havayolu ve feribot firması ortaklı kampanyalar alınmadı (AGENTS.md: banka ortakları kopyalanmaz). İndirim değerleri görsellerin üzerinde yazanla eşitlendi: önceki turda araç kampanyası %10 iken görselde %40, termal %20 iken görselde 2.500 TL yazıyordu. Başlık ve açıklamalar bu proje için yeniden yazıldı. Kupon kodları OTEL2500, ARAC40, UCUS500, OTOBUS60 ve KLON100 oldu. "Sana özel fırsatlar" Turna'daki sırayla (Uçak 500 TL, Otobüs 60 TL, Otel 2500 TL, Araç %40) gösteriliyor. Kampanya karuseli Turna ölçüsüne getirildi: kart 210px, ara 24.33px, ilk kart container kenarında. Kartlar ve kuponlar iki sitede aynı x konumunda ve aynı boyutta. API veriyi açılışta okuduğu için yeniden başlatıldı; önceki turda kampanya görsellerinin görünmemesinin sebebi buydu.
- **Hero:** Yükseklik 516px'ten Turna'daki 512px'e indirildi, alt yasal not 11px/17px yapıldı. Sonraki bölümler artık Turna'yla aynı y konumunda başlıyor (±1px).
- **Yazı tipi:** turna.com "turnaFont" adlı kendine özel bir font kullanıyor. Font dosyası lisanslı ve ödev belgesinin izin listesinde (logo, kampanya görseli, banner, ürün fotoğrafı) yok. Dosyayı CDN'den doğrudan indirme denemesi araç izin denetiminde reddedildi. Bunun yerine Turna'daki metin genişlikleri canvas ile ölçüldü ve ~100 ücretsiz Google Fontu aynı metinlerle karşılaştırıldı. Birebir eşleşen yok; Figtree yine en yakın olanlardan. Harf aralığı ayarlandı: gövde -0.008em, başlıklar +0.01em; buton ve input da artık bunu miras alıyor. Sonuç: başlık ve header metin genişlikleri Turna'yla 0–4px farkla aynı. Harf şekilleri birebir aynı değil.
- **Doğrulama:** check:layers ✓, typecheck ✓. Tarayıcıda iki site yan yana ölçüldü. Production build bu turda çalıştırılmadı.
- **Ek (kupon katmanları):** Öğrenci kuponların iç katmanlarının farklı olduğunu söyledi. Turna'daki kupon DOM'u ölçülerek `CouponTicket` aynı katmanlarla yeniden kuruldu: kesikli çizgi (4px çizgi, 4px boşluk), 14px çentik halkaları (dış yarısı kesilir), gövdenin arkasında sağa 7px taşan ikinci bilet katmanı ve 125px'te "…" ile kesilen tutar. Sağdaki çıkıntı orijinalde de var. İki site yan yana yakınlaştırılarak karşılaştırıldı.

### 34. Ana sayfa bölümleri tek tek Turna ile eşitlendi
- **İstek:** Öğrenci Popüler Lokasyonlar ve Şehir Rehberi'nin orijinalden farklı olduğunu, benzer hataların da düzeltilmesini istedi.
- **Yöntem (Claude):** Her bölüm iki sitede aynı genişlikte (1009px) açıldı, öğelerin konum, boyut, yazı ve renk değerleri betikle okunup karşılaştırıldı, ardından ekran görüntüleriyle kontrol edildi.
- **Popüler Lokasyonlar:** Şehirler ve sırası Turna'daki gibi oldu (İstanbul, Ankara, İzmir, Antalya, Erzurum, Nevşehir; görseller Turna'nın). Turna'da olmayan noktalar kaldırıldı, kart arası 24px, degrade ve alt şerit ölçüleri eşitlendi.
- **Şehir Rehberi:** İki sıralı 3'lü ızgara yerine Turna'daki tek sıra yatay karusel (261x240 kart, 24px ara). Şehirler ve sırası: Ankara, İstanbul, İzmir, Eskişehir, Antalya, Adana, Mardin.
- **Popüler Rotalar:** 4 sütun yerine 3 sütun, sekme başına 14 rota (API'de 12'den 14'e çıktı).
- **Son Dakika:** Turna'da olmayan "Direkt" etiketi kaldırıldı, firma kutusu 38px, sekme altı boşluk 32px.
- **Blog:** Görsel yüksekliği 234px, yazar ve tarih aralığı eşitlendi, Turna'daki karusel göstergesi eklendi.
- **Uygulama bandı:** Telefon görseli bandın altına oturtuldu, Turna'da olmayan alt yazı kaldırıldı, "seyahat" altı çizgisi ve degrade eşitlendi.
- **Neden Turna:** Metin 16px/22px, paragraf arası 24px, kapalıyken degrade yok, "Daha Fazla Göster" 18px, dekor boyutu Turna'daki gibi.
- **Sonuç:** Bölüm başlangıçları iki sitede ±1px aynı y konumunda (Son Dakika, kart içeriğine göre birkaç px değişir). Üyelik bandı yalnızca çıkış yapmış kullanıcıya göründüğü için bu turda ölçülmedi.
- **Doğrulama:** check:layers ✓, typecheck ✓, test:api ✓.
- **Ek:** Uygulama bandındaki Turna görselinde (app-device.png) Turna'nın QR kodu bulunuyor. Öğrenci görselin olduğu gibi kalmasına karar verdi; AGENTS.md'deki QR kuralı buna göre güncellendi.

### 35. Geniş ekran (1440px) ve iç sayfalar Turna ile eşitlendi
- **İstek:** Öğrenci farkları tek tek göstermek yerine sayfaların gezilip farkların bulunmasını, işin alt ajanlarla yürütülmesini istedi.
- **Yöntem (orkestra):** Claude sayfaları iki sitede 1440px'te açıp öğe ölçülerini betikle okudu, farkları ölçüleriyle yazıp ajanlara dağıttı. Antigravity şehir otel listesini, Codex ürün sayfalarının ortak bölümlerini yaptı (ayrı dosyalarda). Claude ana sayfa kırılımlarını ve kampanyalar sayfasını kendisi düzeltti, ajan çıktılarını tarayıcıda ölçüp doğruladı.
- **Ana sayfa:** 1024px üstünde Popüler Lokasyonlar 3 sütunlu ızgara (400x298 kart), 1280px üstünde Popüler Rotalar 4 sütun, Şehir Rehberi 6 kart (188px), blog görseli 239px, uygulama görseli 375x340.
- **Şehir otel listesi (/otel/[sehir], Antigravity):** Yan menü, 294px filtre sütunu (aramalı İlçe/Bölge, puan, yıldız), Özel Fırsatlar şeridi (DealStrip), 56px sıralama sekmeleri, 930x224 yatay otel kartı. Claude ürün sekmesiz 380px kısa hero ekledi (SearchHero `compact`).
- **Ürün sayfaları (Codex):** Firma kutuları 230x134 kaydırmalı şerit, otobüs rotaları görselli 294x253 kart, uçak rotaları sekmeli 230x240 şehir kartı, Popüler Varış Noktaları şehir karuseli, lokasyon bağlantıları 4 sütun, SSS açık liste.
- **Kampanyalar:** Gri üst bant, 6 tür kartı (198x74), arama kutusu, 4 sütunlu ızgara. Metinler Turna'dan kopyalanmadı.
- **Doğrulama:** Bölüm konum ve boyutları Turna ile ölçülerek karşılaştırıldı (kampanyalar ve otobüs sayfasında birebir; otel listesinde ±5px). check:layers ✓, typecheck ✓, test:api ✓ (29/29).

### 36. Kalan iç sayfalar Turna ile eşitlendi (araç, feribot, otel ana sayfası, otel detayı, SSS)
- **Yöntem (orkestra):** Claude sayfaları 1440px'te iki sitede ölçtü. Codex araç, feribot ve otel ana sayfası bölümlerini (Vertical* bileşenleri), Antigravity otel detay sayfasını (Hotel* bileşenleri) yaptı; dosyalar çakışmadı. Claude SSS sayfasını kendisi yazdı ve tüm ajan çıktılarını tarayıcıda ölçtü.
- **Araç kiralama (Codex):** Sınıf sekmeli, oklu araç karuseli (400x355 kart, firma logosu, araç görseli, vites/yakıt/koltuk satırı, fiyat), 3 sekmeli lokasyon bağlantıları. Claude, verideki koltuk bilgisini kullanmak için "Km belirtilmedi" yer tutucusunu kaldırdı.
- **Feribot (Codex):** Görselli 3 rota kartı (400x253), sekmeli ada kartları (188x242), iki satırlı (rota + başlangıç fiyatı) feribot aramaları; bölüm sırası Turna'daki gibi.
- **Otel ana sayfası (Codex):** Sana özel fırsatlar eklendi, şehir kartlı Popüler Rotalar (230x240), 8 kartlı Otel Temaları ızgarası (294x200, ikon + açıklama), 4 sekmeli lokasyon bağlantıları.
- **Otel detayı (Antigravity):** Yan menü, Turna'daki gibi tam genişlikte gri "Odalar" bandı: tarih/konuk çubuğu (gece sayısı tarihlerden hesaplanır), Özel Fırsatlar şeridi, 1248x248 oda kartları. Sepete ekleme akışı korundu (tarayıcıda denendi).
- **SSS (Claude):** Gri zemin, büyük başlık, soru arama kutusu, 9 kategori kartı (400x136, 3 sütun); ürün kategorilerinin soruları ürün sayfalarındaki SSS ile aynı kaynaktan gelir. Metinler kendi cümlelerimiz.
- **Karşılaştırılıp değiştirilmeyenler:** İletişim sayfası zaten Turna ile aynıydı. Turna'nın blogu ayrı bir WordPress sitesi (kendi logosu ve teması) olduğundan blog sayfalarına dokunulmadı.
- **Doğrulama:** Bölüm konum ve boyutları Turna ile ölçülerek karşılaştırıldı. check:layers ✓ (128 dosya), typecheck ✓, test:api ✓ (29/29).

### 37. Video öncesi teslim denetimi
- **İstenen:** Store, bileşen ve şablonların nerede kullanıldığının çıkarılması, ajanlara teyit ettirilmesi ve video için anlatım sırası.
- **Yöntem:** Claude bir betikle kullanım envanteri çıkardı. Antigravity bileşenleri, Codex store, rota, API ve belgeleri salt okunur denetledi. Antigravity betiğin bazı satır numaralarını kaydırdığını buldu; betik düzeltildi.
- **Bulunan ve düzeltilenler:** 9 atom başka atom kullanıyordu (belgeye aykırı); ikonlarını artık kendileri çiziyor ve `check:layers` bunu denetliyor. Kullanılmayan 4 bileşen ve 4 store üyesi silindi. `/otel/[sehir]` ve `/otobus-bileti/[rota]` sayfalarına description ve Open Graph etiketleri ile yükleme ekranı eklendi. Logosu olmayan firmalar ve depoya girmeyen Pexels fotoğrafları konsolda 404 üretiyordu; ikisi de giderildi. README ve SAVUNMA-NOTLARI'ndaki eski sayılar ve yanlış cümleler düzeltildi.
- **Doğrulama:** Temiz klasörde `npm install`, `build` ve `generate` hatasız (437 rota). typecheck ✓, check:layers ✓, test:api ✓ (29/29). Arama → ürün → sepet → ödeme → sipariş akışı değişikliklerden önceki derlemede demo modunda denendi.

### 38. Güncel sürümde gerçek Firebase ile sipariş
- **Yöntem:** Test hesabına girişi öğrenci kendisi yaptı (şifre yapay zekâya girdirilmedi). Kalan adımları Claude tarayıcıda tamamladı.
- **Akış:** Misafirken İzmir → Muğla otobüs bileti sepete eklendi. `/odeme` adresi `auth` middleware ile girişe yönlendirdi. Girişten sonra ödeme sayfası açıldı ve misafir sepeti üye sepetine aktarıldı. Yolcu bilgileri, ek hizmetler ve benzetim ödeme tamamlandı.
- **Sonuç:** Sipariş Firestore kimliğiyle oluştu (PNR AY96VB, 799 TL). Sayfa yenilendikten sonra Seyahatlerim listesinde göründü, sepet boşaldı, Rezervasyon Kontrol aynı siparişi PNR ve soyadı ile buldu. Konsolda hata yok.
- **Yakalanan hata:** Rezervasyon Kontrol sayfasının açıklaması e-posta istiyordu, form ise soyadı istiyor. Metin düzeltildi.

### 39. Kısa rapor taslağı
- **İstenen:** Belgedeki "kısa rapor (en çok 2 sayfa)" teslimi için taslak: zorluklar, yapay zekânın katkısı ve yetersiz kaldığı noktalar.
- **Üretilen:** `RAPOR.md` ve ondan üretilen `RAPOR.pdf`. Taslağı Claude bu günlükteki kayıtlara dayanarak yazdı; öğrencinin okuyup kendi cümleleriyle düzeltmesi gerekiyor.
- **Doğrulama:** PDF 2 sayfa. Bileşen sayısı, commit yazarlığı ve Firestore kuralı koddan kontrol edildi. Raporda bilinen eksikler de yazılı.

### 40. Uçuş sonuçları tasarımını gerçek siteyle eşitleme (22.12.2026)
- **İstenen:** Öğrenci turna.com ve klonun aynı aramaya ait ekran görüntülerini verdi; görünen tasarım farklarının giderilmesi istendi.
- **Hatalı olanlar:** Filtre yazıları kutudan kopup sağa kayıyordu (`justify-content: space-between`). Demo bandı açıkken sol ikon şeridinin üstü header'ın altında kalıyordu (`position: fixed`). Yurt içi aramada yalnızca yurt dışında geçerli UCUS500 kuponu gösteriliyordu.
- **Üretilen:** Yeni `TimeRangeFilter` (iki tutamaklı kalkış saati kaydırıcısı) ve `InfoSlider` (noktalı bilgi kutusu) molekülleri. Özet çubuğu, onay kutuları, sekme ayraçları, tarih bandı, çentikli kupon bileti, araç kutusu ve header'daki kullanıcı simgesi yenilendi. "1 aktarma" filtresi eklendi. İşaretlenen kupon, paket seçilince sepete uygulanıyor. Adresteki `saat` artık `10:00-15:00` biçiminde.
- **Farklı kalanlar:** Örnek veride bu güzergâhta iki uçuş var ve hepsi direkt; yazı tipi Figtree; araç kutusunda Pexels fotoğrafı kullanılıyor.
- **Doğrulama:** typecheck ve check:layers hatasız. Filtreler, kaydırıcı ve kupon akışı tarayıcıda denendi (sipariş oluşturulmadı).

### 41. Hesabım sayfaları ve kullanıcı menüsü (22.12.2026)
- **İstenen:** Header'daki kullanıcı menüsü, sol hesap menüsü, profil sekmeleri/formu ve diğer hesap sayfalarının turna.com düzenine getirilmesi; store, servis, API ve Firebase koduna dokunulmaması.
- **Üretilen:** Ortak bağlantı listesi `utils/accountMenu.ts`, `AccountTabs` molekülü, `.acc__card` kart dili. Yeni sayfalar: puan-detaylari, davetiye, yolcularim, kartlarim, fiyat-alarmlarim. "Adreslerim" sayfasının adı "Fatura Bilgilerim" oldu (adresi aynı). "Yorumlarım" bağlantısı Seyahatlerim sayfasına taşındı.
- **Yalnızca görünüm olanlar:** "Doğrulandı" etiketi, "Normal" rozeti, telefon "Doğrula" düğmesi (SMS yok), kart ve fiyat alarmı sayfaları (boş durum). T.C. Kimlik No denetlenir ama kaydedilmez.
- **Ajanın hatası:** Geliştirme sunucusu açıkken `nuxi prepare` çalıştırıldı ve `.nuxt/manifest/meta/dev.json` silindi; konsolda 404 hatası çıktı. Dosya yeniden oluşturuldu.
- **Doğrulama:** typecheck ve check:layers hatasız. Menüler, 8 sol bağlantı, 3 sekme, form hataları ve kayıt tarayıcıda denendi; 375 px'te yatay taşma yok. Korunan dosyaların sağlama toplamları değişmedi. Firebase modunda denenmedi.

### 42. Kopya bileşenler tek kaynakta toplandı (22.12.2026)
- **İstenen:** Header/kullanıcı menüsü, hesap menüsü ve liste filtrelerindeki kopyaların bulunup ortak bileşenlere taşınması; store, servis, API ve Firebase koduna dokunulmaması.
- **Bulunan:** Üç farklı kullanıcı menüsü (header, ödeme, mobil), üç farklı sol filtre yapısı (kategori, otel, uçuş), üç kopya adres çubuğu filtre kodu, altı kopya bayrak SVG'si. Otobüs rota sayfasında filtre yoktu. Kırık bağlantı bulunmadı.
- **Üretilen:** `UserMenu` + `UserMenuPanel` + `useLogout`; `FilterSidebar` + `FilterSection` + `FilterOptions` + `useQueryFilters`; `BusTripResults`; `BaseFlagTr`; `utils/clock.ts`, `utils/filterOptions.ts`.
- **Silinen:** `FilterGroup`, `HotelFilterGroup`, `MobileFilterDrawer` (çekmece artık `FilterSidebar` içinde).
- **Davranış değişikliği:** Otel ve uçuş filtreleri mobilde çekmecede açılır. Kategori, arama, marka ve otobüs rota sayfalarına sol ikon şeridi geldi.
- **Doğrulama:** Tarama betiği 354 iç adresi açtı, 404 yok. typecheck ve check:layers hatasız. Filtreler ve menüler tarayıcıda denendi. Firebase modunda denenmedi.

### 43. Üç Claude alt ajanıyla tutarlılık denetimi (22.12.2026)
- **Yöntem:** Üç alt ajan salt okunur çalıştı (yeni ortak bileşenler, hesap ve ödeme sayfaları, ürün ve bilgi sayfaları). Bulguları ana ajan kodda doğruladı ve düzeltmeleri kendisi yaptı.
- **Düzeltilen görünür hatalar:** Otel detayında hep 5 yıldız yazması, konaklama gecesinin "Yetişkin" sayılması, rezervasyon penceresindeki ürün türünün yok sayılması, işlevsiz "Beni hatırla" kutusu, puanların ödemede kullanılabildiğini söyleyen metinler, mobil ödemede kullanıcı menüsünün ve "Geri" düğmesinin olmaması, filtre sonucu boşken temizleme düğmesinin görünmemesi.
- **Birleştirilen:** Beş tanıtım sayfası `VerticalLanding` + `useLandingData`; sipariş tutarları `OrderTotals`; ödeme adımlarının stilleri `.co__*`; metin okuma `utils/product.ts`; otel yardımcıları `utils/hotel.ts`.
- **Uygulanmayan:** Örnek veride karşılığı olmayan popüler şehir/ada bağlantıları (boş sonuç açar) ve kayıtlı yolcunun ödeme formunda seçilmesi öğrenciye bırakıldı.
- **Ajanın hatası:** Test için açılan ikinci geliştirme sunucusu 3001 portuna yerleşip API'yi kısa süre gölgeledi (sayfalar 502 verdi). Kapatılınca düzeldi, taramalar tekrarlandı.
- **Doğrulama:** typecheck, check:layers ve 350 adreslik bağlantı taraması hatasız; değişen akışlar demo modunda tarayıcıda denendi.

### 44. Favoriler sayfası, örnek hesap kayıtları ve otobüs verisi (22.12.2026)
- **İstenen:** Favoriler sayfasını turna.com düzenine getirmek; kart, alarm, puan hareketi ve doğrulama akışlarını çalışır yapmak; otobüs seferlerini çoğaltmak.
- **Üretilen:** `FavoriteHotelCard`, `CodeVerifyModal`, `stores/demoAccount.ts` (tarayıcıda, üyeye özel saklanır; Firebase'e yazılmaz). Üst demo bandı kaldırıldı.
- **Veri:** Üreticiye 190 sefer eklendi; 26 rotanın her birinde 8 sefer var (toplam 300 ürün). İlk 110 ürünün kimliği, fiyatı ve yorumları aynı kaldı; otellere birkaç örnek özellik (mavi bayrak, şarj istasyonu, servis) eklendi.
- **Kurala uyum:** Yeni kart formu kart numarası, tarih ya da güvenlik kodu istemez; maskeli test numarası rastgele üretilir. Doğrulama kodu ekranda yazar, mesaj gönderilmez.
- **Bulunan hata:** Otobüs rota sayfası 60'tan fazla seferde 502 veriyordu (`useDestinationProducts` ikinci istekte Nuxt bağlamını kaybediyordu); `runWithContext` ile düzeltildi.
- **Sınır:** Karttaki "13 gece, 2 Yetişkin" sabit örnek süredir; toplam fiyat gecelik fiyattan hesaplanır.
- **Doğrulama:** typecheck, check:layers, 540 adreslik bağlantı taraması, API testi ve üretim derlemesi; akışlar demo modunda tarayıcıda denendi. Firebase modunda denenmedi.

### 45. Özel Kampanyalar sayfası (22.12.2026)
- **İstenen:** turna.com'daki hesap içi "Özel Kampanyalar" ekranı ile genel `/kampanyalar` sayfasını çakışmadan hizalamak.
- **Üretilen:** `pages/hesabim/promosyonlar.vue` ve `PromoTicketCard`. Hesap menüsü ve kullanıcı menüsü bu sayfaya, sol ikon şeridi ve footer genel sayfaya gider. Genel sayfa istenen düzende olduğu için değiştirilmedi.
- **Uygula düğmesi:** Mevcut `cart.applyCoupon` işlevini çağırır; sepet boşsa kodu kopyalayıp ürün aramasına götürür. `stores/`, `services/` ve `server-api/` değişmedi.
- **Sınır:** Örnek veride feribota özel kampanya yok; o filtrede yalnızca tüm ürünlerde geçerli olanlar görünür.
- **Doğrulama:** typecheck, check:layers ve tarayıcı denemesi (filtreler, Uygula, Detaylar, mobil görünüm).

### 46. Sol şeritte eSIM ve hesap menüsünde Çıkış Yap (22.12.2026)
- **Düzeltilen:** Sol ikon şeridi ve menü panelinde feribotun altında "Kart Puan" yerine eSIM var (turna.com'daki gibi). Hesap sayfalarının sol menüsüne "Çıkış Yap" eklendi; mevcut `useLogout` kullanılır.
- **Eklenen:** `/esim` bilgi sayfası (SSG); paket satışı yoktur. Kart Puan sayfasına arama kutusundaki "Puan" sekmesi ve header'daki Puan penceresinden gidilir.
- **Doğrulama:** typecheck, check:layers ve tarayıcı denemesi.
