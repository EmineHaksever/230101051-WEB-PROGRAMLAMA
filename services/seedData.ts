// Test kullanıcısı ve örnek sipariş. Hem demo arka uç (ilk açılışta) hem de Firebase seed betiği kullanır.
// Not: Bu test hesabı yalnızca denemek içindir; kendi Firebase projende şifresini değiştirebilirsin.
import type { Order } from '~/types'

export const testUser = {
  email: 'test@turnaklon.com',
  password: 'Test1234',
  firstName: 'Deniz',
  lastName: 'Yılmaz',
  phone: '05301234567'
}

export function sampleOrder(uid: string): Omit<Order, 'id'> {
  return {
    pnr: 'TK7Q2M',
    userId: uid,
    items: [
      { id: 'ci-1', productId: 'p-001', type: 'flight', title: 'İstanbul (IST) → Antalya (AYT)', subtitle: 'AJet · Direkt uçuş', photo: 31747112, variantId: 'ekonomik', variantName: 'Ekonomik', unitPrice: 2220, unit: 'kişi', quantity: 2, addedAt: '2026-12-01T09:00:00.000Z' },
      { id: 'ci-2', productId: 'p-033', type: 'hotel', title: 'Titanic Deluxe Lara', subtitle: 'Antalya, Lara · Her Şey Dahil', photo: 31384748, variantId: 'standart', variantName: 'Standart Oda', unitPrice: 4820, unit: 'gece', quantity: 3, addedAt: '2026-12-01T09:01:00.000Z' }
    ],
    passengers: [
      { firstName: 'Deniz', lastName: 'Yılmaz', gender: 'kadin', birthDate: '1999-05-14', tcNo: '10000000146' },
      { firstName: 'Ali', lastName: 'Yılmaz', gender: 'erkek', birthDate: '1997-09-02', tcNo: '' }
    ],
    contact: { email: testUser.email, phone: testUser.phone },
    billingAddress: { title: 'Ev', fullName: 'Deniz Yılmaz', phone: testUser.phone, city: 'İzmir', district: 'Karşıyaka', line: 'Örnek Mah. Deneme Sok. No: 1 D: 2', postalCode: '35560', invoiceType: 'bireysel', companyName: '', taxNumber: '', isDefault: true },
    extras: { delivery: 'email', ticketProtection: true, flexibleChange: false },
    paymentMethod: 'demo',
    subtotal: 18900,
    discount: 100,
    extrasTotal: 298,
    serviceFee: 49,
    total: 19147,
    couponCode: 'KLON100',
    status: 'confirmed',
    createdAt: '2026-12-01T09:05:00.000Z'
  }
}
