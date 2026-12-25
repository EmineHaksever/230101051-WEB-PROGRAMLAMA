# Firebase kurulumu (sıfırdan, adım adım)

Bu rehber, hiç Firebase projesi olmayan biri için yazıldı. Toplam 15-20 dakika sürer ve **ücretsizdir** (Spark planı, kart istemez).

> Firebase kurmasan da site çalışır: anahtar yoksa **demo modunda** açılır, veriler tarayıcıda tutulur.
> Firebase kurarsan üyelik, sepet, favori, adres, sipariş ve yorumlar gerçek bir veritabanında (Firestore) tutulur. Hocanın belgesi bunu istiyor.

Konsol İngilizce görünebilir; aşağıda düğmelerin İngilizce adları **kalın** yazıldı.

---

## 1. Proje oluştur

1. Tarayıcıda **https://console.firebase.google.com** adresine git ve Google hesabınla giriş yap.
2. **Create a project** (ya da **Add project**) düğmesine bas.
3. Proje adı yaz, örneğin `turna-klon`. Firebase altına bir **Project ID** önerir (ör. `turna-klon-4f2a1`). Bunu bir kenara not et.
4. Koşulları kabul et, **Continue**.
5. **Google Analytics** sorusu gelirse kapatabilirsin (bu projede kullanılmıyor). **Create project**.
6. "Your new project is ready" yazınca **Continue**.

## 2. Web uygulaması ekle ve yapılandırmayı al

1. Proje ana sayfasında **`</>`** (Web) simgesine bas. Görmüyorsan: sol üstteki dişli ⚙ → **Project settings** → **General** sekmesi → en altta **Your apps** → **`</>`**.
2. **App nickname**: `turna-klon-web`. **Firebase Hosting** kutusunu **işaretleme**.
3. **Register app**.
4. Ekranda şuna benzer bir kod çıkar (değerler senin projene özeldir):

   ```js
   const firebaseConfig = {
     apiKey: "AIza....",
     authDomain: "turna-klon-4f2a1.firebaseapp.com",
     projectId: "turna-klon-4f2a1",
     storageBucket: "turna-klon-4f2a1.firebasestorage.app",
     messagingSenderId: "1234567890",
     appId: "1:1234567890:web:abc123..."
   };
   ```

   Bu pencereyi açık bırak, 3. adımda kopyalayacaksın. (Sonradan yine **Project settings → General → Your apps** altında görebilirsin.)
5. **Continue to console**.

> `npm install firebase` gibi bir komut gösterirse çalıştırmana gerek yok, proje zaten içeriyor.

## 3. `.env` dosyasını doldur

1. Proje klasöründe `.env.example` dosyasının bir kopyasını oluştur ve adını **`.env`** yap.
   - Windows Gezgini'nde: dosyaya sağ tık → Kopyala → Yapıştır → adını `.env` yap. (Dosya uzantılarını göster açık olmalı, yoksa `.env.txt` olur.)
   - Ya da komut satırında: `copy .env.example .env`
2. `.env` dosyasını Not Defteri veya VS Code ile aç. Her satıra `firebaseConfig` içindeki **tırnaksız** değeri yaz:

   | `firebaseConfig` alanı | `.env` satırı |
   |---|---|
   | `apiKey` | `NUXT_PUBLIC_FIREBASE_API_KEY=` |
   | `authDomain` | `NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN=` |
   | `projectId` | `NUXT_PUBLIC_FIREBASE_PROJECT_ID=` |
   | `storageBucket` | `NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET=` |
   | `messagingSenderId` | `NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=` |
   | `appId` | `NUXT_PUBLIC_FIREBASE_APP_ID=` |

   Doğru örnek: `NUXT_PUBLIC_FIREBASE_PROJECT_ID=turna-klon-4f2a1`
   Yanlış örnek: `NUXT_PUBLIC_FIREBASE_PROJECT_ID="turna-klon-4f2a1",`

3. `NUXT_PUBLIC_API_BASE=http://localhost:3001/api` satırına dokunma.
4. Kaydet. `.env` git'e eklenmez; anahtarlarını kimseyle (yapay zekâ dahil) paylaşma.

## 4. E-posta/şifre ile girişi aç

1. Sol menü → **Build** → **Authentication** → **Get started**.
2. **Sign-in method** sekmesi → **Email/Password** → ilk anahtarı (**Enable**) aç. "Email link" kapalı kalabilir. **Save**.
3. **Settings → Authorized domains** listesinde `localhost` olduğunu gör (varsayılan olarak vardır). Yoksa **Add domain** ile `localhost` ekle.

## 5. Firestore veritabanını oluştur

1. Sol menü → **Build** → **Firestore Database** → **Create database**.
2. Sürüm (edition) sorarsa **Standard edition** seç.
3. **Database ID** `(default)` kalsın.
4. **Location**: `eur3 (europe-west)` ya da `europe-west1` gibi Avrupa'da bir yer seç. Bu sonradan değiştirilemez ama proje için fark etmez.
5. Güvenlik kuralları sorusunda **Start in production mode** seç (kuralları bir sonraki adımda biz yazacağız). **Create**.

Koleksiyonları elle oluşturmana gerek yok. Uygulama ve seed betiği şu 6 koleksiyonu kendisi açar:

| Koleksiyon | Belge kimliği | İçerik |
|---|---|---|
| `users` | kullanıcı uid | profil (ad, soyad, telefon, puan) |
| `carts` | kullanıcı uid | sepet |
| `favorites` | kullanıcı uid | favori ürün kimlikleri |
| `addresses` | otomatik | fatura adresleri (`userId` alanı) |
| `orders` | otomatik | rezervasyonlar (`userId`, `pnr`, `status`, `total`) |
| `reviews` | otomatik | ürün yorumları (`productId`, `userId`, `rating`) |

**Dizin (index) gerekmez:** sorguların hepsi tek alana (`userId` ya da `productId`) göre; sıralama tarayıcıda yapılıyor.

## 6. Güvenlik kurallarını yayınla

1. **Firestore Database** → **Rules** sekmesi.
2. Editördeki her şeyi sil.
3. Proje klasöründeki **`firestore.rules`** dosyasını aç, tamamını kopyala ve editöre yapıştır.
4. **Publish**. Birkaç saniye içinde etkin olur.

Bu kurallar her kullanıcının yalnızca kendi verisini okuyup yazmasına izin verir; yorumları herkes okuyabilir; siparişler silinemez, yalnızca iptal edilebilir.

<details>
<summary>İstersen komutla (Firebase CLI)</summary>

```bash
npm install -g firebase-tools
firebase login
firebase use --add            # listeden projeni seç, takma ad: default
firebase deploy --only firestore
```

`firebase.json`, `firestore.rules` ve `firestore.indexes.json` hazır.
</details>

## 7. Test kullanıcısını ve örnek verileri yükle

Proje klasöründe komut satırı aç ve çalıştır:

```bash
npm run seed:firebase
```

Beklenen çıktı:

```
Firebase projesi: turna-klon-4f2a1
✓ Test kullanıcısı oluşturuldu: test@turnaklon.com
✓ users: profil yazıldı
✓ addresses: fatura adresi eklendi
✓ orders: örnek sipariş eklendi (PNR TK7Q2M, id ...)
✓ favorites: 2 favori yazıldı
✓ reviews: örnek yorum eklendi

Bitti. Uygulamada test@turnaklon.com / Test1234 ile giriş yapabilirsin.
```

Tekrar çalıştırmak güvenlidir; var olanı ikinci kez eklemez.

## 8. Kontrol et

1. Firebase konsolu → **Authentication → Users**: `test@turnaklon.com` görünmeli.
2. **Firestore Database → Data**: `users`, `addresses`, `orders`, `favorites`, `reviews` koleksiyonları görünmeli. `orders` içindeki belgede `pnr: "TK7Q2M"` olmalı.
3. Siteyi yeniden başlat (`kur.bat` ya da `npm run api` + `npm run dev`). Sayfanın üstündeki sarı **demo modu** bandı **kaybolmalı**.
4. `test@turnaklon.com` / `Test1234` ile giriş yap → **Hesabım → Seyahatlerim**'de TK7Q2M rezervasyonu görünmeli.
5. Bir ürünü sepete ekleyip ödemeyi bitir → konsolda `orders` koleksiyonuna yeni bir belge düşmeli; `carts` koleksiyonu da oluşur.

## Sorun giderme

| Hata | Çözüm |
|---|---|
| `Firebase anahtarları bulunamadı` | `.env` dosyası yok ya da adı `.env.txt` olmuş. 3. adım. |
| `.env dosyasında düzeltilmesi gerekenler` | Betik hangi satırın yanlış olduğunu yazar: tırnak, virgül ya da iki farklı projeden kopyalanmış değer. |
| `auth/operation-not-allowed` | E-posta/şifre girişi açılmamış. 4. adım. |
| `auth/api-key-not-valid` | `apiKey` yanlış kopyalanmış. 2. ve 3. adım. |
| `permission-denied` | Kurallar yayınlanmamış ya da eksik yapıştırılmış. 6. adım. |
| `auth/invalid-credential` | `test@turnaklon.com` daha önce başka bir şifreyle oluşturulmuş. **Authentication → Users**'tan sil, betiği tekrar çalıştır. |
| `not-found` / `failed-precondition` | Firestore veritabanı oluşturulmamış. 5. adım. |
| Demo bandı hâlâ görünüyor | `.env`'i kaydettikten sonra `npm run dev`'i kapatıp yeniden başlat. |
| Sınıfta internet yok | Firebase internet ister. Bağlantı yoksa `.env`'i geçici olarak `.env.kapali` diye yeniden adlandır; site demo modunda açılır. |
