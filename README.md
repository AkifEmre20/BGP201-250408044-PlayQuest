# PlayQuest

Oyunları keşfetmek, puanlamak ve yorumlamak için geliştirilmiş bir React Native (Expo) mobil uygulaması.

| | |
| --- | --- |
| **Ders** | BGP 201 Mobil Programlama – Dönem Projesi |
| **Öğrenci** | Akif Emre Gök |
| **Öğrenci No** | 250408044 |
| **Kategori** | Hobi ve Koleksiyon |
| **Çalışma şekli** | Bireysel |
| **Demo videosu** | [docs/PlayQuest-Demo.mp4](docs/PlayQuest-Demo.mp4) |

## Uygulamanın amacı

PlayQuest, oyuncuların yeni oyunlar bulmasını ve oyunlar hakkındaki görüşlerini paylaşmasını sağlar. Oyun bilgileri Steam'den güncel olarak alınır. Kullanıcılar oyunlara puan verir, yorum yazar, favori listesi oluşturur ve diğer oyuncuları takip eder.

## Özellikler

- **Kayıt ve giriş:** E-posta ve şifreyle hesap açma, giriş ve çıkış
- **Ana sayfa:** Haftanın en çok puan alan oyunu ve türe göre öneriler
- **Keşfet:** 50 oyunluk katalogda ada veya türe göre arama, kategori filtresi, aşağı çekerek yenileme
- **Oyun detayı:** Steam bilgileri, 1-10 arası puanlama ve benzer oyunlar
- **Yorumlar:** Ekleme, listeleme, düzenleme, silme ve beğenme/beğenmeme
- **Favoriler:** Beğenilen oyunların kişisel listesi
- **Profil:** Kullanıcının puanları, yorumları, favorileri ve takip listeleri
- **Durum yönetimi:** Yükleniyor, hata ve boş liste mesajları; Steam'e ulaşılamazsa yerel oyun listesi

## Ekran görüntüleri

| Ana Sayfa | Keşfet | Oyun Detayı |
| --- | --- | --- |
| <img src="docs/ekran-goruntuleri/01-ana-sayfa.png" width="240" alt="Ana sayfa"> | <img src="docs/ekran-goruntuleri/02-kesfet.png" width="240" alt="Keşfet ekranı"> | <img src="docs/ekran-goruntuleri/03-oyun-detayi.png" width="240" alt="Oyun detayı ekranı"> |

| Profil | Giriş / Kayıt | Favoriler |
| --- | --- | --- |
| <img src="docs/ekran-goruntuleri/04-profil.png" width="240" alt="Profil ekranı"> | <img src="docs/ekran-goruntuleri/05-giris.png" width="240" alt="Giriş ve kayıt ekranı"> | <img src="docs/ekran-goruntuleri/06-favoriler.png" width="240" alt="Favoriler ekranı"> |

Görüntüler uygulamanın web sürümünden alınmıştır. Telefonda sekmeler ekranın altındadır.

## Kullanılan kütüphaneler ve API'ler

| Kütüphane / API | Kullanım amacı |
| --- | --- |
| React Native, Expo SDK 58, TypeScript | Uygulamanın temeli |
| React Navigation (`native`, `native-stack`, `bottom-tabs`) | Stack ve Tab navigasyonu |
| Firebase Authentication | Kayıt, giriş ve çıkış |
| Cloud Firestore | Yorum, puan, favori, profil ve takip verileri |
| Steam mağaza API'si (`store.steampowered.com/api/appdetails`) | Oyun adı, tür, açıklama, puan ve çıkış tarihi |
| expo-image | Oyun kapaklarını gösterme |
| expo-symbols | İkonlar |
| react-native-reanimated | Açılış animasyonu |
| react-native-safe-area-context | Çentikli ekranlara uyum |

## Kurulum ve çalıştırma

Gerekenler: Node.js ve telefonda Expo Go (veya bir emülatör).

1. Paketleri yükleyin:

   ```bash
   npm install
   ```

2. Proje kök klasöründe `.env` dosyasını oluşturun ve Firebase anahtarını yazın:

   ```dotenv
   EXPO_PUBLIC_FIREBASE_API_KEY=firebase_web_api_key
   ```

   > `.env` dosyası güvenlik nedeniyle depoda yoktur; öğretim elemanına depo dışından iletilir. Gerekli değişkenin örneği `.env.example` dosyasındadır. Anahtar olmadan uygulama Firebase'e bağlanamaz.

3. Uygulamayı başlatın ve QR kodu Expo Go ile okutun:

   ```bash
   npx expo start
   ```

Kod kontrolleri:

```bash
npx tsc --noEmit
npx expo lint
```

### Firebase ayarları

Proje kendi Firebase projesine bağlıdır. Yeni bir Firebase projesiyle kurmak için `src/constants/firebase.ts` içindeki değerler değiştirilir ve konsolda şu adımlar yapılır:

1. **Authentication → Sign-in method:** Email/Password etkinleştirilir.
2. **Firestore Database:** Veritabanı oluşturulur.
3. **Firestore → Rules:** `firestore.rules` dosyasının içeriği yayınlanır.

| Koleksiyon | İçerik |
| --- | --- |
| `profiles/{uid}` | Kullanıcı profili |
| `reviews/{reviewId}` | Oyun yorumları ve beğeni sayaçları |
| `reviewVotes/{uid}/votes/{reviewId}` | Kullanıcının yorumlara verdiği oylar |
| `ratings/{uid}/games/{appId}` | Kullanıcının oyunlara verdiği puanlar |
| `ratingEvents/{uid}_{appId}` | Haftanın oyununu belirleyen puan kayıtları |
| `favorites/{uid}/games/{appId}` | Favori oyunlar |
| `follows/{uid}/following/{targetUid}` | Takip edilen kişiler |
| `followers/{uid}/followers/{followerUid}` | Takipçiler |

## Klasör yapısı

```text
├── App.tsx            # giriş dosyası, sağlayıcıları ve navigasyonu başlatır
├── firestore.rules    # veritabanı güvenlik kuralları
├── docs/              # ekran görüntüleri, sunum ve demo videosu
└── src/
    ├── screens/       # ekranlar
    ├── components/    # tekrar kullanılan bileşenler ve ekran parçaları
    ├── navigation/    # AppNavigator (Stack), TabNavigator (Tab), parametre tipleri, bağlantı adresleri
    ├── context/       # AuthContext: oturum bilgisini ekranlarla paylaşır
    ├── services/      # Firebase ve Steam API çağrıları
    ├── hooks/         # özel hook'lar
    ├── types/         # veri modelleri
    ├── utils/         # form doğrulama, tarih ve puan hesapları
    └── constants/     # tema (renk, yazı boyutu), ikonlar, oyun kataloğu
```

Navigasyon React Navigation ile kurulmuştur. `AppNavigator.tsx` kök Stack'i (sekmeler, oyun detayı, profil, giriş), `TabNavigator.tsx` ise üç sekmeyi (Ana Sayfa, Keşfet, Favoriler) tanımlar. Ekran parametrelerinin tipleri `navigation/types.ts` dosyasındadır.

Web sürümünde tarayıcı Steam API'sine doğrudan erişime izin vermez (CORS); orada yerel oyun listesi gösterilir. Telefonda güncel Steam bilgileri kullanılır.

## Yapay zekâ kullanım beyanı

Bu projede yapay zekâ araçları yardımcı olarak kullanılmıştır:

- **Claude (Claude Code):** Projenin ders yönergesine göre incelenmesi, klasör yapısının ve dosya adlarının düzenlenmesi, renk ve yazı boyutlarının tema dosyasına taşınması, uzun ekranların bileşenlere bölünmesi, navigasyonun React Navigation'a geçirilmesi, ekran görüntülerinin alınması, APK ayarları, README ve sunum taslağı.
- **DeepSeek ve Claude (ilk geliştirme aşaması):** Uygulama geliştirilirken yardımcı araç olarak kullanıldı.
