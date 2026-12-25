// Firebase seed betiği: npm run seed:firebase
// Kendi Firebase projende test kullanıcısını (test@turnaklon.com / Test1234) oluşturur ve
// profil, fatura adresi, örnek sipariş, favoriler ve bir yorum yazar. Tekrar çalıştırmak güvenlidir.
// Anahtarlar .env dosyasından okunur (NUXT_PUBLIC_FIREBASE_*); koda anahtar yazılmaz.
import { existsSync } from 'node:fs'
import { initializeApp } from 'firebase/app'
import { createUserWithEmailAndPassword, getAuth, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth'
import { addDoc, collection, doc, getDoc, getDocs, initializeFirestore, query, setDoc, terminate, where } from 'firebase/firestore'
import { sampleOrder, testUser } from '../services/seedData'
import type { Cart, FavoriteList, Order, UserProfile, UserReviewInput } from '../types'

if (existsSync('.env')) process.loadEnvFile('.env')

const config = {
  apiKey: process.env.NUXT_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket: process.env.NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: process.env.NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.NUXT_PUBLIC_FIREBASE_APP_ID ?? ''
}

if (!config.apiKey || !config.projectId || !config.appId) {
  console.error('Firebase anahtarları bulunamadı. .env.example dosyasını .env olarak kopyalayıp kendi projenin değerlerini yaz (README > Firebase kurulumu).')
  process.exit(1)
}

// Sık yapılan kopyalama hataları: tırnak, boşluk ya da yanlış satır
const problems: string[] = []
for (const [key, value] of Object.entries(config)) {
  if (/^["'\s]|["',;\s]$/.test(value)) problems.push(`${key}: başında/sonunda tırnak, virgül veya boşluk var; yalnızca değerin kendisini bırak.`)
}
if (config.authDomain && !config.authDomain.startsWith(config.projectId)) problems.push('AUTH_DOMAIN, PROJECT_ID ile başlamıyor; iki satırı aynı projeden kopyaladığından emin ol.')
if (problems.length) {
  console.error('.env dosyasında düzeltilmesi gerekenler:\n- ' + problems.join('\n- '))
  process.exit(1)
}
console.log(`Firebase projesi: ${config.projectId}`)

function codeOf(err: unknown): string {
  return typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : ''
}

async function main(): Promise<void> {
  const app = initializeApp(config)
  const auth = getAuth(app)
  const db = initializeFirestore(app, { ignoreUndefinedProperties: true })
  const displayName = `${testUser.firstName} ${testUser.lastName}`

  // 1) Test kullanıcısı: yoksa oluştur, varsa giriş yap
  let uid: string
  try {
    const cred = await createUserWithEmailAndPassword(auth, testUser.email, testUser.password)
    await updateProfile(cred.user, { displayName })
    uid = cred.user.uid
    console.log(`✓ Test kullanıcısı oluşturuldu: ${testUser.email}`)
  } catch (err) {
    if (codeOf(err) !== 'auth/email-already-in-use') throw err
    uid = (await signInWithEmailAndPassword(auth, testUser.email, testUser.password)).user.uid
    console.log(`✓ Test kullanıcısı zaten vardı, giriş yapıldı: ${testUser.email}`)
  }

  // 2) users/{uid}
  const profile: UserProfile = { uid, email: testUser.email, firstName: testUser.firstName, lastName: testUser.lastName, phone: testUser.phone, birthDate: '1999-05-14', gender: '', points: 250, createdAt: new Date().toISOString() }
  await setDoc(doc(db, 'users', uid), profile)
  console.log('✓ users: profil yazıldı')

  // 3) addresses (başlık bazlı kontrol: Ev ve İş adresleri)
  const order = sampleOrder(uid)
  const addresses = await getDocs(query(collection(db, 'addresses'), where('userId', '==', uid)))
  const existingTitles = new Set(addresses.docs.map((d) => String(d.data().title ?? '')))
  const seedAddresses = [
    order.billingAddress,
    { title: 'İş', fullName: 'Deniz Yılmaz', phone: testUser.phone, city: 'İstanbul', district: 'Şişli', line: 'Büyükdere Cad. No: 120 K: 4', postalCode: '34394', invoiceType: 'kurumsal' as const, companyName: 'Örnek Teknoloji A.Ş.', taxNumber: '1234567890', isDefault: false }
  ]
  for (const addr of seedAddresses) {
    if (!existingTitles.has(addr.title)) {
      await addDoc(collection(db, 'addresses'), { ...addr, userId: uid })
      console.log(`✓ addresses: "${addr.title}" adresi eklendi`)
    } else {
      console.log(`• addresses: "${addr.title}" zaten var, atlandı`)
    }
  }

  // 4) orders (PNR bazlı kontrol: iki farklı örnek sipariş)
  const secondOrder: Omit<Order, 'id'> = {
    pnr: 'TK9M4R',
    userId: uid,
    items: [
      { id: 'ci-3', productId: 'p-087', type: 'bus', title: 'İzmir → Muğla', subtitle: 'Pamukkale Turizm · 2+1 Rahat', photo: 386009, variantId: 'tekli', variantName: 'Tekli Koltuk', unitPrice: 480, unit: 'koltuk', quantity: 1, addedAt: '2026-12-10T11:30:00.000Z' }
    ],
    passengers: [
      { firstName: 'Deniz', lastName: 'Yılmaz', gender: 'kadin', birthDate: '1999-05-14', tcNo: '10000000146' }
    ],
    contact: { email: testUser.email, phone: testUser.phone },
    billingAddress: order.billingAddress,
    extras: { delivery: 'email-sms', ticketProtection: false, flexibleChange: true },
    paymentMethod: 'demo',
    subtotal: 480,
    discount: 0,
    extrasTotal: 79,
    serviceFee: 29,
    total: 588,
    couponCode: '',
    status: 'confirmed',
    createdAt: '2026-12-10T11:35:00.000Z'
  }
  const orders = await getDocs(query(collection(db, 'orders'), where('userId', '==', uid)))
  const existingPnrs = new Set(orders.docs.map((d) => String(d.data().pnr ?? '')))
  for (const ord of [order, secondOrder]) {
    if (!existingPnrs.has(ord.pnr)) {
      const ref = await addDoc(collection(db, 'orders'), ord)
      console.log(`✓ orders: örnek sipariş eklendi (PNR ${ord.pnr}, id ${ref.id})`)
    } else {
      console.log(`• orders: ${ord.pnr} zaten var, atlandı`)
    }
  }

  // 5) carts/{uid} (sepet boşsa 1 örnek ürün yaz)
  const cartRef = doc(db, 'carts', uid)
  const cartSnap = await getDoc(cartRef)
  if (!cartSnap.exists() || !Array.isArray(cartSnap.data()?.items) || cartSnap.data().items.length === 0) {
    const sampleCart: Cart = {
      items: [
        { id: 'ci-seed-1', productId: 'p-002', type: 'flight', title: 'İstanbul (SAW) → İzmir (ADB)', subtitle: 'Pegasus · Direkt uçuş', photo: 31747112, variantId: 'ekonomik', variantName: 'Ekonomik', unitPrice: 1850, unit: 'kişi', quantity: 1, addedAt: new Date().toISOString() }
      ],
      couponCode: '',
      updatedAt: new Date().toISOString()
    }
    await setDoc(cartRef, sampleCart)
    console.log('✓ carts: örnek sepet ürünü yazıldı')
  } else {
    console.log('• carts: sepette zaten ürün var, atlandı')
  }

  // 6) favorites/{uid}
  const favorites: FavoriteList = { productIds: ['p-033', 'p-001', 'p-087'], updatedAt: new Date().toISOString() }
  await setDoc(doc(db, 'favorites', uid), favorites)
  console.log('✓ favorites: 3 favori yazıldı')

  // 7) reviews (ürün bazlı kontrol: iki farklı ürün yorumu)
  const reviews = await getDocs(query(collection(db, 'reviews'), where('userId', '==', uid)))
  const reviewedProducts = new Set(reviews.docs.map((d) => String(d.data().productId ?? '')))
  const seedReviews: UserReviewInput[] = [
    { productId: 'p-033', productTitle: 'Lara Kumsal Resort', rating: 5, title: 'Aile için çok rahat', text: 'Odalar temiz, havuz alanı geniş. Çocuklu aileler için önerilir.' },
    { productId: 'p-001', productTitle: 'İstanbul (IST) → Antalya (AYT)', rating: 5, title: 'Zamanında kalkış', text: 'Biniş süreci hızlıydı, koltuk mesafesi beklentiyi karşıladı.' }
  ]
  for (const input of seedReviews) {
    if (!reviewedProducts.has(input.productId)) {
      await addDoc(collection(db, 'reviews'), { ...input, userId: uid, author: displayName, createdAt: new Date().toISOString(), source: 'user' })
      console.log(`✓ reviews: "${input.productTitle}" için yorum eklendi`)
    } else {
      console.log(`• reviews: "${input.productTitle}" yorumu zaten var, atlandı`)
    }
  }

  await signOut(auth)
  await terminate(db)
  console.log('\nBitti. Uygulamada test@turnaklon.com / Test1234 ile giriş yapabilirsin.')
}

main().then(
  () => process.exit(0),
  (err: unknown) => {
    const code = codeOf(err)
    console.error('Seed başarısız:', code || err)
    if (code === 'auth/operation-not-allowed') console.error('Firebase konsolu > Authentication > Sign-in method bölümünde E-posta/Şifre girişini aç.')
    if (code === 'permission-denied') console.error('firestore.rules dosyasını Firebase konsoluna yapıştırıp yayınla (FIREBASE-KURULUM.md, adım 6).')
    if (code === 'auth/invalid-api-key' || code === 'auth/api-key-not-valid.-please-pass-a-valid-api-key.') console.error('.env içindeki NUXT_PUBLIC_FIREBASE_API_KEY yanlış. Firebase konsolundaki firebaseConfig.apiKey değerini tekrar kopyala.')
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') console.error('test@turnaklon.com daha önce başka bir şifreyle oluşturulmuş. Authentication > Users bölümünden bu kullanıcıyı silip tekrar çalıştır.')
    if (code === 'not-found' || code === 'failed-precondition') console.error('Firestore veritabanı oluşturulmamış görünüyor. FIREBASE-KURULUM.md, adım 5.')
    process.exit(1)
  }
)
