// Kullanıcıya özel veri tipleri (Firebase Auth + Firestore ya da demo modunda tarayıcı deposu).
import type { ProductType } from './catalog'

export interface AuthUser {
  uid: string
  email: string
  displayName: string
}

/** Firestore: users/{uid} */
export interface UserProfile {
  uid: string
  email: string
  firstName: string
  lastName: string
  phone: string
  birthDate: string
  gender: 'kadin' | 'erkek' | ''
  points: number
  createdAt: string
}

/** Firestore: addresses/{id} (userId alanı sahibini gösterir) */
export interface Address {
  id: string
  userId: string
  title: string
  fullName: string
  phone: string
  city: string
  district: string
  line: string
  postalCode: string
  invoiceType: 'bireysel' | 'kurumsal'
  companyName: string
  taxNumber: string
  isDefault: boolean
}

export type AddressInput = Omit<Address, 'id' | 'userId'>

/** Sepetteki bir satır: ürün + seçilen varyant + adet (kişi/gece/gün) */
export interface CartItem {
  id: string
  productId: string
  type: ProductType
  title: string
  subtitle: string
  photo: number
  variantId: string
  variantName: string
  unitPrice: number
  unit: string
  quantity: number
  addedAt: string
}

/** Firestore: carts/{uid} */
export interface Cart {
  items: CartItem[]
  couponCode: string
  updatedAt: string
}

/** Firestore: favorites/{uid} */
export interface FavoriteList {
  productIds: string[]
  updatedAt: string
}

export interface Passenger {
  firstName: string
  lastName: string
  gender: 'kadin' | 'erkek' | ''
  birthDate: string
  tcNo: string
  /** T.C. vatandaşı değilse TC Kimlik No istenmez */
  foreign?: boolean
}

export interface ContactInfo {
  email: string
  phone: string
}

/** Ödeme 2. adımı: ek hizmetler (e-ticarette "kargo seçimi" adımının karşılığı) */
export interface CheckoutExtras {
  delivery: 'email' | 'email-sms'
  ticketProtection: boolean
  flexibleChange: boolean
}

export type OrderStatus = 'confirmed' | 'cancelled'

/** Firestore: orders/{id} */
export interface Order {
  id: string
  pnr: string
  userId: string
  items: CartItem[]
  passengers: Passenger[]
  contact: ContactInfo
  billingAddress: AddressInput
  extras: CheckoutExtras
  paymentMethod: 'demo'
  subtotal: number
  discount: number
  extrasTotal: number
  serviceFee: number
  total: number
  couponCode: string
  status: OrderStatus
  createdAt: string
}

/** Firestore: reviews/{id} */
export interface UserReviewInput {
  productId: string
  productTitle: string
  rating: number
  title: string
  text: string
}
