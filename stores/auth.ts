// Auth store: oturumdaki kullanıcı, profil ve giriş/kayıt/çıkış işlemleri.
// Oturum değişikliğini arka uçtan (Firebase onAuthStateChanged ya da demo) dinler ve sepet/favorileri günceller.
import { defineStore } from 'pinia'
import { authErrorMessage, type Backend, type BackendMode, type RegisterInput } from '~/services/backend'
import type { AuthUser, UserProfile } from '~/types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const profile = ref<UserProfile | null>(null)
  /** İlk oturum kontrolü bitti mi (middleware bunu bekler) */
  const ready = ref(false)
  const mode = ref<BackendMode>('demo')
  /** Son işlenen oturum: uid ya da çıkış için '-' */
  const processed = ref('')
  let backend: Backend | null = null

  const isLoggedIn = computed(() => user.value !== null)
  const displayName = computed(() => {
    if (profile.value && (profile.value.firstName || profile.value.lastName)) return `${profile.value.firstName} ${profile.value.lastName}`.trim()
    return user.value?.displayName || user.value?.email || ''
  })
  const initials = computed(() =>
    displayName.value
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w.charAt(0).toLocaleUpperCase('tr-TR'))
      .join('')
  )

  function requireBackend(): Backend {
    if (!backend) throw new Error('Arka uç henüz hazır değil')
    return backend
  }

  function defaultProfile(u: AuthUser): UserProfile {
    const [firstName = '', ...rest] = (u.displayName || '').split(' ')
    return { uid: u.uid, email: u.email, firstName, lastName: rest.join(' '), phone: '', birthDate: '', gender: '', points: 0, createdAt: new Date().toISOString() }
  }

  /** firebase.client.ts eklentisi uygulama açılırken bir kez çağırır */
  function init(b: Backend): void {
    backend = b
    mode.value = b.mode
    b.auth.onChange(async (u) => {
      user.value = u
      try {
        profile.value = u ? ((await b.data.getProfile(u.uid)) ?? defaultProfile(u)) : null
        await useCartStore().onAuthChange(u?.uid ?? null)
        await useFavoritesStore().onAuthChange(u?.uid ?? null)
      } catch (err) {
        useUiStore().toast(authErrorMessage(err), 'error')
      }
      ready.value = true
      processed.value = u?.uid ?? '-'
    })
  }

  /** İlk oturum kontrolü bitene kadar bekler */
  function waitUntilReady(): Promise<void> {
    if (ready.value) return Promise.resolve()
    return new Promise((resolve) => {
      const stop = watch(ready, (isReady) => {
        if (isReady) {
          stop()
          resolve()
        }
      })
    })
  }

  /** Oturum değişikliği (sepet birleştirme dahil) işlenene kadar bekler */
  function waitProcessed(key: string): Promise<void> {
    if (processed.value === key) return Promise.resolve()
    return new Promise((resolve) => {
      const stop = watch(processed, (value) => {
        if (value === key) {
          stop()
          resolve()
        }
      })
    })
  }

  async function login(email: string, password: string): Promise<void> {
    const u = await requireBackend().auth.login(email, password)
    await waitProcessed(u.uid)
  }

  async function register(input: RegisterInput): Promise<void> {
    const b = requireBackend()
    const u = await b.auth.register(input)
    const newProfile: UserProfile = { uid: u.uid, email: input.email.trim().toLowerCase(), firstName: input.firstName, lastName: input.lastName, phone: input.phone, birthDate: '', gender: '', points: 100, createdAt: new Date().toISOString() }
    await b.data.saveProfile(newProfile)
    await waitProcessed(u.uid)
    profile.value = newProfile
  }

  async function logout(): Promise<void> {
    await requireBackend().auth.logout()
    await waitProcessed('-')
  }

  function resetPassword(email: string): Promise<void> {
    return requireBackend().auth.resetPassword(email)
  }

  async function updateProfile(changes: Partial<Omit<UserProfile, 'uid' | 'email' | 'createdAt'>>): Promise<void> {
    if (!profile.value) return
    const next: UserProfile = { ...profile.value, ...changes }
    await requireBackend().data.saveProfile(next)
    profile.value = next
  }

  return { user, profile, ready, mode, isLoggedIn, displayName, initials, init, waitUntilReady, login, register, logout, resetPassword, updateProfile }
})
