# AGENTS.md — Yapay zeka ajanı kural dosyası

Bu dosya, projede çalışan kodlama ajanlarının (Claude Code, Cursor, Copilot vb.) uyması gereken kuralları içerir. Ajan her oturumda önce bu dosyayı okur.

## Proje

Turna (turna.com) seyahat sitesinin ön yüzünü örnek alan ders projesi. Uçuş, otel, otobüs, araç kiralama ve feribot teklifleri "ürün" olarak modellenir. Yayımlanmaz, ticari kullanılmaz.

## Teknoloji yığını

| Katman | Teknoloji |
|---|---|
| Çatı | Nuxt 3 (dosya tabanlı rotalar, layout, auto-import, `routeRules`) |
| Bileşen | Vue 3, yalnızca `<script setup lang="ts">` (Options API yok) |
| Dil | TypeScript, `strict: true`, açık `any` yasak |
| Durum | Pinia (`stores/`) |
| Katalog verisi | Express API (`server-api/`, port 3001), veri `server-api/data/*.json` |
| Kullanıcı verisi | Firebase Authentication + Cloud Firestore (`plugins/firebase.client.ts`) |
| İkon | `@mdi/js` (Material Design Icons, Apache 2.0) |
| Yazı tipi | Figtree (SIL OFL, projeye gömülü). turna.com kendi lisanslı fontunu (turnaFont) kullanır; font dosyası kopyalanmaz, Figtree harf aralığıyla metin genişlikleri eşitlenir. Logo SVG olduğu için font gerektirmez. |

## Komutlar

- `npm run api` → Express API (http://localhost:3001/api)
- `npm run dev` → Nuxt geliştirme sunucusu (http://localhost:3000)
- `npm run build` / `npm run generate` → üretim derlemesi / statik çıktı
- `npm run typecheck` → vue-tsc ile tip kontrolü
- `npm run check:layers` → Atomic Design bağımlılık yönü kontrolü
- `npm run test:api` → API duman testi (önce `npm run api`)
- `npm run seed:firebase` → Firebase'e test kullanıcısı ve örnek veri (`.env` gerekir)
- `npm run images` → Pexels fotoğraflarının yerel kopyası (`public/images`). `BaseImage` önce bu kopyayı yükler; internetsiz sunum için gerekli.

Her değişiklikten sonra en az `npm run typecheck` ve `npm run check:layers` çalıştırılır. Yeni `utils/` ya da `composables/` dosyası eklendiyse önce `npx nuxi prepare`.

## Atomic Design kuralları

| Katman | Klasör | Kural |
|---|---|---|
| Atom | `components/atoms` | Tek sorumlu en küçük parça. Başka hiçbir proje bileşenine bağımlı değildir (atom dahil); yalnızca Nuxt'ın yerleşik `NuxtLink`'ini kullanabilir. İkon gerekiyorsa SVG yolunu `utils/icons.ts`'den alıp kendisi çizer. Store, composable veya API kullanmaz. |
| Molekül | `components/molecules` | Atomları birleştirir. Yalnızca prop ve emit ile çalışır, store'a ve API'ye erişmez. |
| Organizma | `components/organisms` | Bağımsız sayfa bölümü. Gerekirse composable veya store kullanır. |
| Şablon | `layouts/` | Sayfa iskeleti. Veri içermez, yalnızca yerleşim ve `<slot />` verir. Organizmaları (header, footer, menü) yerleştirebilir. |
| Sayfa | `pages/` | Rotaya karşılık gelir. Veriyi `useAsyncData`/`useFetch` (composable üzerinden) ile çeker, organizmaları birleştirir. |

- Bağımlılık yönü yalnızca yukarıdır: atom molekülü, molekül organizmayı kullanamaz. `npm run check:layers` bunu denetler.
- Bileşenler `pathPrefix: false` ile otomatik içe aktarılır, bu yüzden bileşen adları proje genelinde benzersiz olmalıdır.

## İsimlendirme

- Bileşen dosyaları PascalCase: `BaseButton.vue`, `ProductCard.vue`, `AppHeader.vue`. Atomların çoğu `Base` önekiyle başlar.
- Composable'lar `useXxx.ts` (`composables/`), store'lar kısa isim (`stores/cart.ts` → `useCartStore`).
- Tipler `types/` klasöründe, PascalCase arayüz adlarıyla (`Product`, `CartItem`, `ApiResponse<T>`).
- Rota adları Türkçe ve küçük harf: `/kategori/[slug]`, `/urun/[id]`, `/hesabim/siparislerim`.
- Arayüz metinleri Türkçe, kod içi adlar İngilizce.

## TypeScript kuralları

- `strict: true`; `any` yazılmaz. Bilinmeyen veri `unknown` olarak alınır ve daraltılır.
- Tüm paylaşılan tipler `types/` altındadır; Express sunucusu da aynı tipleri içe aktarır (uçtan uca tip güvenliği).
- Prop'lar `defineProps<{...}>()`, olaylar `defineEmits<{...}>()` ile tiplenir.
- API yanıtları `ApiResponse<T>` / `Paginated<T>` sarmalayıcısıyla döner.

## Render modları

`nuxt.config.ts` içindeki `routeRules` ile: katalog sayfaları SSR, bilgi sayfaları prerender (SSG), sepet/ödeme/hesap/giriş sayfaları CSR (`ssr: false`). Yeni sayfa eklerken modu da `routeRules`'a ve README'deki tabloya ekle.

## Yapılmaması gerekenler

- Gerçek firma ve otel adları hoca onayıyla örnek veri olarak kullanılır. Fiyat, puan ve yorumlar örnektir.
- Güncel ödev belgesi (proje_gereksinimleri_duzenlenmis.pdf): "Hedef sitenin kullanım izni bulunan logosu, kampanya ekranı görselleri, bannerları ve ürün fotoğrafları orijinal halleriyle kullanılabilir. Metinler doğrudan kopyalanmaz." Bu görseller `public/images/turna/` (logo `components/atoms/BaseLogo.vue` içinde SVG, firma logoları `public/brands/`) altında durur; kaynak adresleri `scripts/turna-hotel-photos.json` ve AI-LOG'da yazılıdır. Görseller sayfada görünen dosyalardan bir kez indirildi; Turna'nın API'lerine istek atılmaz.
- Turna'nın metinleri kopyalanmaz. TÜRSAB/ETBİS gibi Turna'ya ait resmî kayıt rozetleri kullanılmaz (klonu lisanslı gösterir). Ayrı QR kodu eklenmez; uygulama bandındaki Turna görseli (app-device.png) içindeki QR kodu öğrencinin kararıyla görselin parçası olarak kalır. "Eğitim amaçlı klon" notu hero altında ve footer'da kalır. Kalan görseller Pexels (ücretsiz lisans) fotoğraflarıdır.
- Turna'nın gerçek API'lerine istek atılmaz (scraping yasak). Tüm katalog verisi yerel JSON'dur.
- Gerçek şirket bilgileri (belge numaraları, telefon, adres, banka ortakları) kopyalanmaz.
- Gerçek ödeme yoktur. Kart numarası alan bir form eklenmez; ödeme adımı simüle edilir.
- API anahtarı, Firebase yapılandırması veya kişisel veri koda, commit'e ya da ajan bağlamına konmaz. Değerler yalnızca `.env` dosyasında durur (`.env.example` şablondur).
- `json-server` gibi hazır sahte API araçları kullanılmaz; Express sunucusu elle yazılır.
- Her önemli adım `AI-LOG.md`'ye dürüstçe yazılır (ne istendi, ne üretildi, ne hatalıydı, nasıl doğrulandı).
- Test edilmemiş kod commit edilmez. Büyük değişiklikler küçük, anlamlı commit'lere bölünür.
- SSR sayfalarında `Date.now()`, `Math.random()` veya `localStorage` ile render sırasında değişen içerik üretilmez (hidrasyon uyuşmazlığı). Tarayıcıya özel durum `onMounted` veya `<ClientOnly>` içinde okunur.
