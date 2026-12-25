// Demo arka uç: Firebase anahtarı yokken kullanılır. Üyeler ve kullanıcı verisi bu tarayıcının localStorage'ında durur.
// Şifreler düz metin değil, SHA-256 özetiyle saklanır. İlk açılışta bir test kullanıcısı ve örnek sipariş oluşturulur.
import type { Address, AddressInput, AuthUser, Cart, FavoriteList, Order, Review, UserProfile, UserReviewInput } from '~/types'
import type { AuthBackend, Backend, DataBackend, RegisterInput } from './backend'
import { sampleOrder, testUser } from './seedData'

const PREFIX = 'turna-nuxt:'

interface StoredUser {
  uid: string
  email: string
  passwordHash: string
  displayName: string
}

class DemoError extends Error {
  constructor(public readonly code: string, message = code) {
    super(message)
  }
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function write(key: string, value: unknown): void {
  localStorage.setItem(PREFIX + key, JSON.stringify(value))
}

async function sha256(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

const newId = (prefix: string): string => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

function toAuthUser(u: StoredUser): AuthUser {
  return { uid: u.uid, email: u.email, displayName: u.displayName }
}

/** İlk açılışta test kullanıcısını ve örnek siparişini ekler */
async function seedOnce(): Promise<void> {
  if (read<boolean>('seeded', false)) return
  const users = read<StoredUser[]>('users', [])
  const uid = 'demo-test-user'
  if (!users.some((u) => u.uid === uid)) {
    users.push({ uid, email: testUser.email, passwordHash: await sha256(testUser.password), displayName: `${testUser.firstName} ${testUser.lastName}` })
    write('users', users)
    write(`profile:${uid}`, { uid, email: testUser.email, firstName: testUser.firstName, lastName: testUser.lastName, phone: testUser.phone, birthDate: '1999-05-14', gender: '', points: 250, createdAt: '2026-12-01T09:00:00.000Z' } satisfies UserProfile)
    write(`orders:${uid}`, [{ ...sampleOrder(uid), id: 'demo-order-1' }])
    write(`addresses:${uid}`, [{ ...sampleOrder(uid).billingAddress, id: 'demo-address-1', userId: uid }])
  }
  write('seeded', true)
}

function createAuth(): AuthBackend {
  const listeners = new Set<(user: AuthUser | null) => void>()
  const current = (): AuthUser | null => {
    const uid = read<string | null>('session', null)
    const user = read<StoredUser[]>('users', []).find((u) => u.uid === uid)
    return user ? toAuthUser(user) : null
  }
  const emit = (): void => listeners.forEach((cb) => cb(current()))

  return {
    onChange(callback) {
      listeners.add(callback)
      void seedOnce().then(() => callback(current()))
      return () => listeners.delete(callback)
    },
    async register(input: RegisterInput) {
      const users = read<StoredUser[]>('users', [])
      const email = input.email.trim().toLowerCase()
      if (users.some((u) => u.email === email)) throw new DemoError('auth/email-already-in-use')
      if (input.password.length < 6) throw new DemoError('auth/weak-password')
      const user: StoredUser = { uid: newId('u'), email, passwordHash: await sha256(input.password), displayName: `${input.firstName} ${input.lastName}` }
      write('users', [...users, user])
      write('session', user.uid)
      emit()
      return toAuthUser(user)
    },
    async login(email, password) {
      const hash = await sha256(password)
      const user = read<StoredUser[]>('users', []).find((u) => u.email === email.trim().toLowerCase())
      if (!user || user.passwordHash !== hash) throw new DemoError('auth/invalid-credential')
      write('session', user.uid)
      emit()
      return toAuthUser(user)
    },
    async logout() {
      localStorage.removeItem(PREFIX + 'session')
      emit()
    },
    async resetPassword(email) {
      // Demo modunda e-posta gönderilemez; yalnızca adresin kayıtlı olup olmadığını kontrol eder.
      const exists = read<StoredUser[]>('users', []).some((u) => u.email === email.trim().toLowerCase())
      if (!exists) throw new DemoError('auth/user-not-found')
    }
  }
}

function createData(): DataBackend {
  const allReviews = (): Review[] => read<Review[]>('reviews', [])
  return {
    async getProfile(uid) { return read<UserProfile | null>(`profile:${uid}`, null) },
    async saveProfile(profile) { write(`profile:${profile.uid}`, profile) },
    async getCart(uid) { return read<Cart | null>(`cart:${uid}`, null) },
    async saveCart(uid, cart) { write(`cart:${uid}`, cart) },
    async getFavorites(uid) { return read<FavoriteList | null>(`favorites:${uid}`, null) },
    async saveFavorites(uid, list) { write(`favorites:${uid}`, list) },
    async listAddresses(uid) { return read<Address[]>(`addresses:${uid}`, []) },
    async saveAddress(uid, input: AddressInput, id) {
      let list = read<Address[]>(`addresses:${uid}`, [])
      const address: Address = { ...input, id: id ?? newId('a'), userId: uid }
      if (address.isDefault) list = list.map((a) => ({ ...a, isDefault: false }))
      list = id ? list.map((a) => (a.id === id ? address : a)) : [...list, address]
      if (!list.some((a) => a.isDefault) && list[0]) list[0].isDefault = true
      write(`addresses:${uid}`, list)
      return address
    },
    async deleteAddress(uid, id) { write(`addresses:${uid}`, read<Address[]>(`addresses:${uid}`, []).filter((a) => a.id !== id)) },
    async listOrders(uid) { return read<Order[]>(`orders:${uid}`, []).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) },
    async getOrder(uid, id) { return read<Order[]>(`orders:${uid}`, []).find((o) => o.id === id) ?? null },
    async createOrder(order) {
      const saved: Order = { ...order, id: newId('o') }
      write(`orders:${order.userId}`, [...read<Order[]>(`orders:${order.userId}`, []), saved])
      return saved
    },
    async cancelOrder(uid, id) {
      write(`orders:${uid}`, read<Order[]>(`orders:${uid}`, []).map((o) => (o.id === id ? { ...o, status: 'cancelled' as const } : o)))
    },
    async listProductReviews(productId) { return allReviews().filter((r) => r.productId === productId) },
    async listUserReviews(uid) { return allReviews().filter((r) => r.userId === uid) },
    async addReview(uid, author, input: UserReviewInput) {
      const review: Review = { id: newId('r'), productId: input.productId, userId: uid, author, rating: input.rating, title: input.title, text: input.text, createdAt: new Date().toISOString(), source: 'user' }
      write('reviews', [...allReviews(), { ...review, productTitle: input.productTitle }])
      return review
    },
    async deleteReview(uid, id) { write('reviews', allReviews().filter((r) => !(r.id === id && r.userId === uid))) }
  }
}

export function createDemoBackend(): Backend {
  return { mode: 'demo', auth: createAuth(), data: createData() }
}
