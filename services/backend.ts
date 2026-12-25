// Kullanıcı verisi arka ucu sözleşmesi. İki uygulaması var:
//  - firebaseBackend: Firebase Authentication + Cloud Firestore (.env'de Firebase anahtarları varsa)
//  - demoBackend: anahtar yoksa tarayıcıda (localStorage) çalışan yedek; uygulama yine de uçtan uca denenebilir.
// Store'lar yalnızca bu arayüzü bilir, hangi uygulamanın çalıştığını bilmez.
import type { Address, AddressInput, AuthUser, Cart, FavoriteList, Order, Review, UserProfile, UserReviewInput } from '~/types'

export type BackendMode = 'firebase' | 'demo'

export interface RegisterInput {
  email: string
  password: string
  firstName: string
  lastName: string
  phone: string
}

export interface AuthBackend {
  onChange(callback: (user: AuthUser | null) => void): () => void
  register(input: RegisterInput): Promise<AuthUser>
  login(email: string, password: string): Promise<AuthUser>
  logout(): Promise<void>
  resetPassword(email: string): Promise<void>
}

export interface DataBackend {
  getProfile(uid: string): Promise<UserProfile | null>
  saveProfile(profile: UserProfile): Promise<void>
  getCart(uid: string): Promise<Cart | null>
  saveCart(uid: string, cart: Cart): Promise<void>
  getFavorites(uid: string): Promise<FavoriteList | null>
  saveFavorites(uid: string, list: FavoriteList): Promise<void>
  listAddresses(uid: string): Promise<Address[]>
  saveAddress(uid: string, input: AddressInput, id?: string): Promise<Address>
  deleteAddress(uid: string, id: string): Promise<void>
  listOrders(uid: string): Promise<Order[]>
  getOrder(uid: string, id: string): Promise<Order | null>
  createOrder(order: Omit<Order, 'id'>): Promise<Order>
  cancelOrder(uid: string, id: string): Promise<void>
  listProductReviews(productId: string): Promise<Review[]>
  listUserReviews(uid: string): Promise<Review[]>
  addReview(uid: string, author: string, input: UserReviewInput): Promise<Review>
  deleteReview(uid: string, id: string): Promise<void>
}

export interface Backend {
  mode: BackendMode
  auth: AuthBackend
  data: DataBackend
}

/** Firebase/demo hata kodlarını kullanıcıya gösterilecek Türkçe mesaja çevirir */
export function authErrorMessage(err: unknown): string {
  const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : ''
  const messages: Record<string, string> = {
    'auth/invalid-credential': 'E-posta adresi ya da şifre hatalı.',
    'auth/wrong-password': 'E-posta adresi ya da şifre hatalı.',
    'auth/user-not-found': 'Bu e-posta adresiyle kayıtlı üye bulunamadı.',
    'auth/email-already-in-use': 'Bu e-posta adresiyle zaten bir üyelik var.',
    'auth/weak-password': 'Şifre en az 6 karakter olmalı.',
    'auth/invalid-email': 'Geçerli bir e-posta adresi girin.',
    'auth/too-many-requests': 'Çok fazla deneme yapıldı, biraz sonra tekrar deneyin.',
    'auth/network-request-failed': 'Bağlantı kurulamadı, internetinizi kontrol edin.',
    'permission-denied': 'Bu işlem için yetkiniz yok (Firestore güvenlik kuralları).'
  }
  return messages[code] ?? (err instanceof Error && err.message ? err.message : 'Beklenmeyen bir hata oluştu.')
}
