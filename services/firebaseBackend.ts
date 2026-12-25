// Firebase arka ucu: Authentication (e-posta/şifre) + Cloud Firestore.
// Koleksiyonlar: users/{uid}, carts/{uid}, favorites/{uid}, addresses/{id}, orders/{id}, reviews/{id}
// Güvenlik kuralları firestore.rules dosyasındadır: kullanıcı yalnızca kendi verisine erişir.
import type { Auth } from 'firebase/auth'
import { createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth'
import type { Firestore } from 'firebase/firestore'
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where, writeBatch } from 'firebase/firestore'
import type { Address, AddressInput, AuthUser, Cart, FavoriteList, Order, Review, UserProfile } from '~/types'
import type { Backend, DataBackend } from './backend'

function toAuthUser(user: { uid: string; email: string | null; displayName: string | null }): AuthUser {
  return { uid: user.uid, email: user.email ?? '', displayName: user.displayName ?? '' }
}

function createData(db: Firestore): DataBackend {
  /** Belgeyi okur; yoksa null */
  async function one<T>(path: string, id: string): Promise<T | null> {
    const snap = await getDoc(doc(db, path, id))
    return snap.exists() ? (snap.data() as T) : null
  }
  /** userId alanına göre sorgu (kurallar sorgunun bu filtreyi içermesini ister) */
  async function mine<T>(path: string, uid: string): Promise<T[]> {
    const snap = await getDocs(query(collection(db, path), where('userId', '==', uid)))
    return snap.docs.map((d) => ({ ...(d.data() as T), id: d.id }))
  }

  return {
    getProfile: (uid) => one<UserProfile>('users', uid),
    saveProfile: (profile) => setDoc(doc(db, 'users', profile.uid), profile),
    getCart: (uid) => one<Cart>('carts', uid),
    saveCart: (uid, cart) => setDoc(doc(db, 'carts', uid), cart),
    getFavorites: (uid) => one<FavoriteList>('favorites', uid),
    saveFavorites: (uid, list) => setDoc(doc(db, 'favorites', uid), list),

    listAddresses: (uid) => mine<Address>('addresses', uid),
    async saveAddress(uid, input: AddressInput, id) {
      const data = { ...input, userId: uid }
      // Yeni varsayılan adres seçildiyse diğerlerinin işaretini kaldır
      if (input.isDefault) {
        const batch = writeBatch(db)
        ;(await mine<Address>('addresses', uid)).filter((a) => a.id !== id && a.isDefault).forEach((a) => batch.update(doc(db, 'addresses', a.id), { isDefault: false }))
        await batch.commit()
      }
      if (id) {
        await setDoc(doc(db, 'addresses', id), data)
        return { ...data, id }
      }
      const ref = await addDoc(collection(db, 'addresses'), data)
      return { ...data, id: ref.id }
    },
    deleteAddress: (_uid, id) => deleteDoc(doc(db, 'addresses', id)),

    async listOrders(uid) {
      const list = await mine<Order>('orders', uid)
      // Bileşik dizin gerektirmesin diye sıralama tarayıcıda yapılır
      return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    },
    async getOrder(uid, id) {
      // Başkasının ya da olmayan bir sipariş kimliği kurallarca reddedilir: bunu "bulunamadı" sayarız
      try {
        const order = await one<Order>('orders', id)
        return order && order.userId === uid ? { ...order, id } : null
      } catch (err) {
        if (typeof err === 'object' && err !== null && 'code' in err && (err as { code: unknown }).code === 'permission-denied') return null
        throw err
      }
    },
    async createOrder(order) {
      const ref = await addDoc(collection(db, 'orders'), order)
      return { ...order, id: ref.id }
    },
    cancelOrder: (_uid, id) => updateDoc(doc(db, 'orders', id), { status: 'cancelled' }),

    async listProductReviews(productId) {
      const snap = await getDocs(query(collection(db, 'reviews'), where('productId', '==', productId)))
      return snap.docs.map((d) => ({ ...(d.data() as Review), id: d.id }))
    },
    listUserReviews: (uid) => mine<Review>('reviews', uid),
    async addReview(uid, author, input) {
      const data: Omit<Review, 'id'> = { productId: input.productId, productTitle: input.productTitle, userId: uid, author, rating: input.rating, title: input.title, text: input.text, createdAt: new Date().toISOString(), source: 'user' }
      const ref = await addDoc(collection(db, 'reviews'), data)
      return { ...data, id: ref.id }
    },
    deleteReview: (_uid, id) => deleteDoc(doc(db, 'reviews', id))
  }
}

export function createFirebaseBackend(auth: Auth, db: Firestore): Backend {
  return {
    mode: 'firebase',
    auth: {
      onChange: (callback) => onAuthStateChanged(auth, (user) => callback(user ? toAuthUser(user) : null)),
      async register(input) {
        const cred = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password)
        const displayName = `${input.firstName} ${input.lastName}`
        await updateProfile(cred.user, { displayName })
        return { ...toAuthUser(cred.user), displayName }
      },
      async login(email, password) {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password)
        return toAuthUser(cred.user)
      },
      logout: () => signOut(auth),
      resetPassword: (email) => sendPasswordResetEmail(auth, email.trim())
    },
    data: createData(db)
  }
}
