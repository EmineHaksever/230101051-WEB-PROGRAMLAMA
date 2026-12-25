# Turna Klon — Nuxt 3 ders projesi

Turna'nın (turna.com) seyahat arama sitesini örnek alan, **Nuxt 3 + Vue 3 + TypeScript + Pinia + Express + Firebase** ile yazılmış bir arayüz klonu. Uçuş, otel, otobüs, araç kiralama ve feribot teklifleri "ürün" olarak modellenmiştir; sepet, üç adımlı ödeme (kart bilgisi olmadan), üyelik ve hesap sayfaları uçtan uca çalışır.

> Bu site bir ders projesidir, **resmi Turna sitesi değildir** ve yayımlanmaz. Ödev belgesinin izin verdiği şekilde Turna'nın logosu, kampanya ve banner görselleri ile otel fotoğrafları yalnızca eğitim amacıyla kullanıldı (`public/images/turna/`, `public/brands/`). Diğer fotoğraflar Pexels'ten. Metinler bu proje için yazıldı, Turna'nın API'lerine istek atılmaz. Ödeme adımı bir benzetimdir, hiçbir kart bilgisi istenmez.

## Neden Turna?

- **Zengin ürün yapısı:** beş farklı ürün türü (uçak, otel, otobüs, araç, feribot) aynı listeleme, filtre ve sepet altyapısını paylaşabiliyor. Bu, Atomic Design'daki yeniden kullanımı göstermek için iyi bir örnek.
- **E-ticaret akışının tamamı var:** arama → liste → detay → sepet → çok adımlı ödeme → rezervasyon (sipariş) → hesabım.
- **Render modlarını ayırmak doğal:** katalog sayfaları arama motoruna açık (SSR), yasal metinler sabit (SSG), hesap ve ödeme kişiye özel (CSR).
- **Türkçe ve yerel bir site:** içerik, para birimi ve tarih biçimleri Türkiye'ye göre.

## Kurulum

Gerekenler: **Node.js 20.12 veya üstü** (22 önerilir) ve npm.

```bash
npm install
npm run api     # 1. terminal: Express API → http://localhost:3001/api
npm run dev     # 2. terminal: Nuxt → http://localhost:3000
```

Windows'ta `kur.bat` dosyasına çift tıklamak yeterli: paketleri kurar, API'yi ve siteyi ayrı pencerelerde açar.

**Demo hesabı:** `test@turnaklon.com` / `Test1234` (örnek bir rezervasyonu, adresi vardır).

Firebase anahtarı girilmezse uygulama **demo modunda** çalışır: üyelik, sepet, sipariş gibi kullanıcı verileri tarayıcının yerel deposunda tutulur ve sayfanın üstünde bunu söyleyen bir bilgi bandı görünür. Hiçbir şey çökmez.

### Firebase kurulumu (isteğe bağlı, önerilir)

Hiç Firebase projen yoksa **[FIREBASE-KURULUM.md](FIREBASE-KURULUM.md)** dosyasını izle; ekran ekran anlatır. Kısaca:

1. console.firebase.google.com → yeni proje → `</>` ile web uygulaması ekle, `firebaseConfig` değerlerini al.
2. `.env.example` → `.env` kopyala, altı `NUXT_PUBLIC_FIREBASE_*` satırını tırnaksız doldur.
3. Authentication → Sign-in method → Email/Password'ü aç.
4. Firestore Database → Create database (Standard, Avrupa bölgesi, production mode).
5. Firestore → Rules → `firestore.rules` içeriğini yapıştır → Publish (ya da `firebase deploy --only firestore`).
6. `npm run seed:firebase` → test kullanıcısı ve örnek veriler.
7. Siteyi yeniden başlat; demo bandı kaybolur.

Dizin gerekmez (tüm sorgular tek alanlı). Anahtarlar koda yazılmaz; `.env` git'e eklenmez.

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm run api` | Express API'yi başlatır (port 3001) |
| `npm run dev` | Nuxt geliştirme sunucusu (port 3000) |
| `npm run build` | Üretim derlemesi (SSR + SSG + CSR karışık) → `node .output/server/index.mjs` ile çalışır |
| `npm run generate` | Tamamen statik çıktı (`.output/public`). API kapalıysa kendisi açıp kapatır |
| `npm run typecheck` | `vue-tsc` ile TypeScript kontrolü |
| `npm run check:layers` | Atomic Design bağımlılık yönü denetimi |
| `npm run test:api` | API duman testi (29 durum, önce `npm run api`) |
| `npm run seed:firebase` | Firebase'e test kullanıcısı ve örnek veri |
| `npm run images` | Pexels fotoğraflarını `public/images` klasörüne indirir (yalnızca eksikleri; mevcut fotoğraflar depoyla gelir) |
| `npm run data` | `server-api/data` altındaki örnek veriyi yeniden üretir |

## Klasör yapısı

```
turna-nuxt/
├─ app.vue                 # kök: layout + sayfa + ortak pencereler (mini sepet, modallar, toast)
├─ error.vue               # 404 ve genel hata sayfası
├─ nuxt.config.ts          # routeRules (render modları), runtimeConfig, head
├─ assets/css/main.css     # renk/boşluk değişkenleri, kırılımlar, geçişler
├─ components/
│  ├─ atoms/       (21)    # BaseButton, BaseInput, BaseIcon, BaseImage, BasePrice ...
│  ├─ molecules/   (56)    # ProductCard, SearchBar, FormField, CampaignCard, CountdownBox ...
│  └─ organisms/   (54)    # AppHeader, HeroSearch, CampaignCarousel, PopularRoutes, MiniCart ...
├─ layouts/                # default, auth, checkout (adım göstergeli), account (yan menülü)
├─ pages/                  # 48 sayfa dosyası (aşağıda liste)
├─ middleware/             # auth, guest, cart-not-empty, checkout-step
├─ composables/            # useApi, useProducts, useListingQuery, useFormValidation, useSeoPage ...
├─ stores/                 # Pinia: auth, cart, favorites, catalog, ui, checkout, account, demoAccount
├─ types/                  # merkezi tipler: catalog, user, api, ui, forms
├─ utils/                  # biçimlendirme, doğrulayıcılar, fiyat hesapları, ikon haritası
├─ services/               # arka uç soyutlaması: firebaseBackend, demoBackend, seedData
├─ plugins/firebase.client.ts
├─ server-api/             # Express API: app.ts, routes/, lib/, data/*.json
├─ scripts/                # generate, check-layers, seed-firebase, test-api, download-images, generate-data
├─ firestore.rules · firebase.json · .env.example
└─ AGENTS.md · AI-LOG.md · SAVUNMA-NOTLARI.md · kur.bat
```

## Render modları

`nuxt.config.ts` içindeki `routeRules` ile her rota grubunun nasıl çizileceği belirlenir.

| Mod | Rotalar | Neden |
|---|---|---|
| **SSR** (18) | `/`, `/ucak-bileti`, `/ucak-bileti/tek-yon/[rota]/[tarih]`, `/otel`, `/otel/[sehir]`, `/otobus-bileti`, `/otobus-bileti/[rota]`, `/arac-kiralama`, `/feribot-bileti`, `/kredi-karti-puanlari`, `/kategori/**`, `/arama`, `/urun/**`, `/marka/**`, `/kampanyalar`, `/kampanyalar/**`, `/blog`, `/blog/**` | Arama motorlarının görmesi gereken katalog sayfaları. Fiyat ve stok değişebileceği için her istekte API'den taze veri çekilir; ilk açılış da hızlı olur. |
| **SSG** (7) | `/hakkimizda`, `/esim`, `/sss`, `/iletisim`, `/gizlilik-politikasi`, `/iade-ve-degisim-kosullari`, `/kullanim-kosullari` | İçerik değişmez. Derleme sırasında bir kez HTML'e çevrilir (`prerender`), sunucu yükü sıfırdır. |
| **CSR** (10 kural, 21 sayfa) | `/sepet`, `/odeme`, `/odeme/**`, `/siparis/**`, `/hesabim`, `/hesabim/**`, `/giris`, `/uye-ol`, `/sifremi-unuttum`, `/rezervasyon-kontrol` | Kişiye özel sayfalar. Oturum Firebase'de ve tarayıcıdadır; sunucu kullanıcıyı tanımadığı için bu sayfaları sunucuda çizmek anlamsız olur ve SEO'ya kapalı olmaları gerekir. |

`npm run generate` ise bütün siteyi statik dosyalara çevirir: SSR sayfaları da o anki API verisiyle HTML olur (437 rota), CSR sayfaları `200.html` kabuğuyla açılır.

**Hydration güvenliği:** sunucu çiziminde `Date.now()`, `localStorage` ya da oturum bilgisi kullanılmaz. Favori kalbi gibi kişiye özel parçalar `useHydrated()` ya da `<ClientOnly>` ile tarayıcıda gösterilir; tarihler her yerde `Europe/Istanbul` saat dilimiyle biçimlenir.

## Sayfalar

| Rota | Sayfa | Mod | Not |
|---|---|---|---|
| `/` | Ana sayfa | SSR | Turna'daki sırayla: arama kutusu, sana özel fırsatlar, kampanyalar, ayrıcalıklar, lokasyonlar, popüler rotalar, son dakika, şehir rehberi, uygulama, blog |
| `/ucak-bileti`, `/otel`, `/otobus-bileti`, `/arac-kiralama`, `/feribot-bileti` | Ürün sayfaları | SSR | Turna'daki gibi her ürün sekmesi kendi sayfasını açar: ürüne özel başlık, sağda zemine karışan fotoğraf, o ürünün arama kutusu (otobüste Bugün/Yarın, araçta saat ve sürücü yaşı, feribotta yolcu sayısı) |
| `/kredi-karti-puanlari` | Kart Puan | SSR | Puan Sorgula → Puan Aktar adımları (benzetim, kart bilgisi istenmez), Nasıl Çalışır, blog, SSS; solda ikon şeridi |
| `/ucak-bileti/tek-yon/[rota]/[tarih]` | Uçuş sonuçları | SSR | turna.com'daki adres yapısı (ör. `istanbul-tum-havalimanlari-izmir-adnan-menderes/2027-01-07?adult=1`); filtre (firma, saat, aktarma) ve sıralama adres çubuğunda; "Seç" → paket penceresi → sepet → ödeme |
| `/kategori/[slug]` | Liste (16 kategori) | SSR | filtre, sıralama, sayfalama adres çubuğunda; mobil filtre çekmecesi |
| `/arama` | Arama sonuçları | SSR | gecikmeli öneri kutusu, tür filtresi |
| `/urun/[id]` | Ürün detayı | SSR | galeri, varyant (sınıf/oda/araç paketi), yorumlar, benzer ürünler |
| `/otel/[sehir]`, `/otobus-bileti/[rota]` | Şehir otelleri ve otobüs rotası | SSR | Filtreli oteller, seferler ve seyahat bilgileri |
| `/marka/[slug]` | Marka sayfası | SSR | havayolu, otel zinciri, otobüs/araç/feribot firması |
| `/kampanyalar`, `/kampanyalar/[slug]` | Kampanyalar | SSR | tür sekmeleri; detayda bilgi kutuları, kod kopyalama, geri sayım, arama bandı, diğer kampanyalar |
| `/blog`, `/blog/[slug]` | Blog | SSR | etiket filtresi, yazı sayfası, diğer yazılar |
| `/sepet` | Sepet | CSR | adet, kupon, mini sepet çekmecesiyle eş |
| `/odeme` → `/odeme/ekstralar` → `/odeme/onay` | Çok adımlı ödeme | CSR | yolcu + iletişim + fatura → ek hizmetler → benzetim ödeme |
| `/siparis/[id]` | Rezervasyon onayı | CSR | PNR kodu |
| `/giris`, `/uye-ol`, `/sifremi-unuttum` | Üyelik | CSR | auth layout, guest middleware |
| `/hesabim` (+ 11 alt sayfa) | Profil, puan detayı ve davetiye sekmeleri; seyahatlerim (liste + detay), yolcularım, kartlarım, fatura bilgilerim (`adreslerim`), fiyat alarmlarım, favorilerim, özel kampanyalar (`promosyonlar`), yorumlarım | CSR | iç içe rota, account layout, auth middleware |
| `/rezervasyon-kontrol` | PNR ile rezervasyon arama | CSR | |
| `/hakkimizda`, `/esim`, `/sss`, `/iletisim`, `/gizlilik-politikasi`, `/iade-ve-degisim-kosullari`, `/kullanim-kosullari` | Bilgi sayfaları | SSG | |
| `/[...slug]` ve `error.vue` | 404 ve genel hata | — | |

**Pencereler:** mini sepet çekmecesi, mobil menü, mobil filtre paneli, adres modalı, giriş modalı, hızlı bakış (quick view), rezervasyon kontrol modalı, toast bildirimleri, çerez bandı.

**Dinamik ve iç içe rotalar:** `/kategori/[slug]`, `/urun/[id]`, `/marka/[slug]`, `/kampanyalar/[slug]`, `/blog/[slug]`, `/otel/[sehir]`, `/otobus-bileti/[rota]`, `/ucak-bileti/tek-yon/[rota]/[tarih]` (iki parametreli), `/siparis/[id]`, `/hesabim/siparislerim/[id]` (iç içe), `/[...slug]`.

**Doğrulamalı formlar (11):** giriş, üye ol, şifre sıfırlama, profil, adres modalı, ödeme yolcu bilgileri, ödeme iletişim, ödeme onayı, iletişim formu, ürün yorumu, rezervasyon kontrol. Hepsi `utils/validators.ts` kurallarını kullanır; yolcu listesi dışındakiler `useFormValidation` ile çalışır, yolcu sayısı değişken olduğu için o form satır satır doğrulanır (TC Kimlik No algoritması, 05XX telefon, posta kodu, şifre gücü...).

**Duyarlı tasarım:** 575 px (telefon), 767 px (büyük telefon / küçük tablet), 991 px (tablet), 1199 px (küçük masaüstü) kırılımları.

## Atomic Design

| Katman | Sayı | Kural |
|---|---|---|
| Atom | 21 | Başka bileşene bağımlı değil (yalnızca `NuxtLink`); store, composable, API yok |
| Molekül | 56 | Atomları birleştirir; yalnızca prop ve emit |
| Organizma | 54 | Sayfanın bağımsız bölümü; store ve composable kullanabilir |
| Şablon (layout) | 4 | Yerleşim ve `<slot />`; veri yok |
| Sayfa | 48 | Veriyi composable üzerinden çeker, organizmaları birleştirir |

Bağımlılık yalnızca yukarı doğrudur (atom → molekül → organizma → sayfa). `npm run check:layers` bunu her bileşen için denetler; ters yönde bir kullanım varsa hata verir.

## Express API

`server-api/` içinde elle yazılmış Express 5 uygulaması (json-server yok). CORS açık, her yanıt aynı sarmalayıcıyla döner:

```json
{ "data": { ... } }                                         // başarılı
{ "error": { "status": 404, "code": "NOT_FOUND", "message": "Ürün bulunamadı" } }   // hata
```

Hata kodları: `BAD_REQUEST` (400, geçersiz sorgu), `NOT_FOUND` (404), `INTERNAL_ERROR` (500). Tipler `types/api.ts`'de, istemci de aynı tipleri kullanır.

| Uç | Açıklama |
|---|---|
| `GET /api/health` | sunucu durumu ve kayıt sayıları |
| `GET /api/products` | **filtre** (type, category, brand, city, minPrice, maxPrice, minRating, tag) + **sıralama** (recommended, price-asc, price-desc, rating, newest) + **sayfalama** (page, limit) |
| `GET /api/products/:id` | ürün detayı (id ya da slug) |
| `GET /api/products/:id/similar` | benzer ürünler |
| `GET /api/products/:id/reviews` | ürün yorumları, sayfalı ve sıralı |
| `GET /api/search` | metin araması + filtre + sıralama + sayfalama |
| `GET /api/suggestions` | arama kutusu önerileri |
| `GET /api/categories`, `GET /api/categories/:slug` | kategori ağacı |
| `GET /api/brands`, `GET /api/brands/:slug` | markalar |
| `GET /api/cities` | şehirler |
| `GET /api/campaigns`, `GET /api/campaigns/:slug` | kampanyalar |
| `GET /api/banners` | yerleşime göre bannerlar |
| `GET /api/coupons/:code` | indirim kodu kuralı |
| `GET /api/home` | ana sayfa bölümleri tek istekte |
| `GET /api/blog`, `GET /api/blog/:slug` | blog yazıları |

Toplam 19 GET ucu. Veri: **300 ürün** (32 uçuş, 38 otel, 208 otobüs, 12 araç, 10 feribot), **16 kategori**, **28 marka**, 11 şehir, 11 kampanya, 6 blog yazısı, 1171 yorum.

## Firebase ve Firestore

- **Authentication:** e-posta + şifre (üye ol, giriş, çıkış, şifre sıfırlama).
- **Firestore koleksiyonları (6):** `users/{uid}` profil, `carts/{uid}` sepet, `favorites/{uid}` favoriler, `addresses/{id}` fatura adresleri, `orders/{id}` rezervasyonlar, `reviews/{id}` kullanıcı yorumları.
- **Güvenlik kuralları** (`firestore.rules`): herkes yalnızca kendi kayıtlarına erişir; sipariş silinemez, yalnızca durumu (iptal) değişebilir; yorumlar herkese açık okunur, puan 1–5 arası olmalıdır.
- **Yedek mod:** anahtar yoksa `services/demoBackend.ts` aynı arayüzü tarayıcı deposuyla uygular. Bileşenler hangisinin çalıştığını bilmez (`useBackend()`).

## Yapılan kontroller

- `npm run typecheck` hatasız, kodda açık `any` yok.
- `npm run build` ve `npm run generate` uyarısız tamamlanıyor (Firebase SDK yalnızca anahtar varsa yüklendiği için ana paket küçük).
- `npm run test:api`: 29 durumun hepsi geçiyor.
- `npm run check:layers`: katman ihlali yok.
- Başsız Chrome ile tarayıcı testi (geliştirici makinesinde): 17 SSR/SSG sayfada hydration uyarısı ve konsol hatası yok; giriş → sepete ekle → 3 adımlı ödeme → PNR → rezervasyon kontrol → iptal, üye ol, şifre sıfırlama, liste filtresi ve mobil çekmeceler uçtan uca geçti.

## Bilinen eksikler

- Ödeme gerçek değildir; kart formu bilerek yoktur.
- Firebase modu 19 Aralık 2026'da gerçek bir projede denendi (AI-LOG 28. kayıt). Anahtarlar depoda olmadığı için depoyu klonlayan kişi kendi `.env` dosyasını doldurmazsa site demo modunda açılır.
- Fotoğraflar önce `public/images` klasöründen yüklenir. Bir fotoğraf eksikse Pexels'ten internetle yüklenir, internet de yoksa renkli bir zemin gösterilir.
- Şifre sıfırlama demo modunda e-posta göndermez, yalnızca başarı mesajı gösterir.
- Turna'daki bazı bölümler (otel harita görünümü, koltuk seçimi, canlı fiyat takvimi) kapsam dışında bırakıldı.
- Hydration kontrolünü kendi tarayıcınızda da yapmak isterseniz: `npm run dev` açıkken sayfaları gezip konsolda "Hydration" uyarısı olmadığına bakın.

## Lisanslar ve kaynaklar

- Fotoğraflar: [Pexels](https://www.pexels.com/license/) (ücretsiz kullanım).
- Logo, kampanya/banner görselleri ve otel fotoğrafları turna.com'a, firma logoları kendi sahiplerine aittir; yalnızca eğitim amacıyla kullanılır.
- İkonlar: Material Design Icons (`@mdi/js`, Apache 2.0).
- Yazı tipleri: Figtree ve Nunito (SIL Open Font License), projeye gömülü.
- Turna adı yalnızca örnek alınan siteyi belirtmek için geçer; bu proje Turna ile bağlantılı değildir.

## İnternetsiz sunum

Sınıfta internet olmayacaksa sunumdan **önce**, internete bağlıyken bir kez:

1. `npm install` (ya da `kur.bat`) ile paketleri kurun.
2. Fotoğraflar depoyla gelir. Veriye yeni fotoğraf eklediyseniz `npm run images` eksikleri indirir.
3. Firebase kullanıyorsanız `.env` dosyasının adını `.env.kapali` yapın; site demo modunda (tarayıcı deposu) çalışır, internet istemez.

Sonra internet olmadan `npm run api` ve `npm run dev` (ya da `kur.bat`) yeterlidir. Yazı tipleri (`@fontsource`) ve ikonlar (`@mdi/js`) paketlerin içinden gelir; çalışırken hiçbir CDN'e bağlanılmaz.

