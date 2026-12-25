// Nuxt yapılandırması: modüller, global CSS, runtimeConfig (.env'den okunur) ve sayfa bazlı render modları (routeRules).
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  modules: ['@pinia/nuxt'],
  css: ['@fontsource-variable/figtree', '@fontsource/nunito/latin-900.css', '~/assets/css/main.css'],
  typescript: { strict: true },
  // Bileşenler klasör adı öneki olmadan otomatik içe aktarılır: components/atoms/BaseButton.vue -> <BaseButton>
  components: [{ path: '~/components', pathPrefix: false }],
  runtimeConfig: {
    public: {
      // .env: NUXT_PUBLIC_API_BASE
      apiBase: 'http://localhost:3001/api',
      // .env: NUXT_PUBLIC_FIREBASE_API_KEY, NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN ... (bkz. .env.example)
      firebase: {
        apiKey: '',
        authDomain: '',
        projectId: '',
        storageBucket: '',
        messagingSenderId: '',
        appId: ''
      }
    }
  },
  // Render modları (README'deki tabloda gerekçeleriyle):
  // SSR  -> katalog sayfaları: arama motoru görsün, veri her istekte güncel olsun.
  // SSG  -> bilgi sayfaları: içerik değişmez, build sırasında HTML üretilir (prerender).
  // CSR  -> kişiye özel sayfalar: oturum tarayıcıdadır (Firebase), sunucuda çizmek anlamsız.
  routeRules: {
    '/': { ssr: true },
    // Ürün sekmelerinin sayfaları (turna.com'daki /otel, /otobus-bileti ... gibi)
    '/ucak-bileti': { ssr: true },
    '/ucak-bileti/**': { ssr: true },
    '/otel': { ssr: true },
    '/otel/**': { ssr: true },
    '/otobus-bileti': { ssr: true },
    '/otobus-bileti/**': { ssr: true },
    '/arac-kiralama': { ssr: true },
    '/feribot-bileti': { ssr: true },
    '/kredi-karti-puanlari': { ssr: true },
    '/kategori/**': { ssr: true },
    '/arama': { ssr: true },
    '/urun/**': { ssr: true },
    '/marka/**': { ssr: true },
    '/kampanyalar': { ssr: true },
    '/kampanyalar/**': { ssr: true },
    '/blog': { ssr: true },
    '/blog/**': { ssr: true },
    '/hakkimizda': { prerender: true },
    '/esim': { prerender: true },
    '/sss': { prerender: true },
    '/iletisim': { prerender: true },
    '/gizlilik-politikasi': { prerender: true },
    '/iade-ve-degisim-kosullari': { prerender: true },
    '/kullanim-kosullari': { prerender: true },
    '/sepet': { ssr: false },
    '/odeme/**': { ssr: false },
    '/odeme': { ssr: false },
    '/siparis/**': { ssr: false },
    '/hesabim': { ssr: false },
    '/hesabim/**': { ssr: false },
    '/giris': { ssr: false },
    '/uye-ol': { ssr: false },
    '/sifremi-unuttum': { ssr: false },
    '/rezervasyon-kontrol': { ssr: false }
  },
  // nuxt generate: crawler linkleri izleyerek SSR sayfalarını da üretir. Sorgu parametreli adresler
  // (/arama?q=..., /kampanyalar?tur=...) arama ve filtre durumlarıdır, sayıları sınırsızdır; statik
  // üretilmez, SSR'da kalır. Ayrıca Nitro bir yolun tüm ?sorgu varyantlarını aynı önbellek dosyasına
  // yazdığından paralel üretimde Windows'ta EPERM (dosya kilidi) çakışması oluşuyordu.
  nitro: {
    prerender: { ignore: [/\?/] }
  },
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'tr' },
      title: 'Turna Klon',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#01007f' }
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }]
    }
  }
})
