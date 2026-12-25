// Firebase istemci eklentisi (yalnızca tarayıcıda çalışır).
// Yapılandırma .env -> runtimeConfig.public.firebase üzerinden okunur; koda anahtar yazılmaz.
// Anahtarlar eksikse uygulama çökmez: demo arka uca geçer ve arayüzde bilgi bandı gösterilir.
// Firebase SDK yalnızca anahtarlar varsa dinamik olarak yüklenir; demo modunda paket boyutuna eklenmez.
import type { Backend } from '~/services/backend'
import { createDemoBackend } from '~/services/demoBackend'

async function createFirebase(config: Record<string, string>): Promise<Backend> {
  const [{ getApps, initializeApp }, { getAuth }, { initializeFirestore }, { createFirebaseBackend }] = await Promise.all([
    import('firebase/app'),
    import('firebase/auth'),
    import('firebase/firestore'),
    import('~/services/firebaseBackend')
  ])
  const app = getApps()[0] ?? initializeApp({ ...config })
  // ignoreUndefinedProperties: isteğe bağlı boş alanlar (ör. not, kat) Firestore'a yazılırken hata vermesin
  const db = initializeFirestore(app, { ignoreUndefinedProperties: true })
  return createFirebaseBackend(getAuth(app), db)
}

export default defineNuxtPlugin(async () => {
  const config = useRuntimeConfig().public.firebase
  const configured = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId)

  let backend: Backend
  if (configured) {
    try {
      backend = await createFirebase({ ...config })
    } catch (err) {
      console.error('[Turna Klon] Firebase başlatılamadı, demo moduna geçiliyor.', err)
      backend = createDemoBackend()
    }
  } else {
    console.info('[Turna Klon] Firebase anahtarları bulunamadı (.env). Demo modunda çalışılıyor: veriler bu tarayıcıda saklanır.')
    backend = createDemoBackend()
  }

  // Oturum dinleyicisini başlat: giriş/çıkışta sepet, favori ve profil yüklenir
  useAuthStore().init(backend)

  return { provide: { backend } }
})
