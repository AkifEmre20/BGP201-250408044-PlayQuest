# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Firebase (bulut arka uç)

Uygulama, Firebase Authentication (e-posta/şifre) ve Cloud Firestore kullanır.
Yapılandırma `src/constants/firebase.ts` içindedir; `apiKey` değeri `.env`
dosyasından okunur.

Proje kökünde `.env.example` dosyasını `.env` olarak kopyalayıp Firebase
Console'daki web uygulama `apiKey` değerini yaz:

```bash
cp .env.example .env
```

```dotenv
EXPO_PUBLIC_FIREBASE_API_KEY=firebase_web_api_key
```

Firebase Console'da bir kez yapılması gerekenler:

1. **Authentication → Sign-in method** → Email/Password sağlayıcısını etkinleştir.
2. **Firestore Database** → veritabanını oluştur.
3. **Firestore → Rules** sekmesine proje kökündeki `firestore.rules` dosyasının içeriğini yapıştırıp yayınla.

Kullanılan koleksiyonlar:

| Koleksiyon | Amaç |
| --- | --- |
| `profiles/{uid}` | Kullanıcı profili (`displayName`, `createdAt`) |
| `reviews/{reviewId}` | Oyun yorumları (ekleme, listeleme, güncelleme, silme) ve beğeni/beğenmeme sayaçları |
| `reviewVotes/{uid}/votes/{reviewId}` | Kullanıcının yorumlara verdiği beğeni/beğenmeme oyu |
| `ratings/{uid}/games/{appId}` | Kullanıcının 10 üzerinden puanı |
| `ratingEvents/{uid}_{appId}` | Haftanın oyununu belirlemek için haftalık puan kayıtları |
| `favorites/{uid}/games/{appId}` | Kullanıcının beğendiği oyunlar |
| `follows/{uid}/following/{targetUid}` | Kullanıcının takip ettiği kişiler |
| `followers/{uid}/followers/{followerUid}` | Kullanıcıyı takip eden kişiler |

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
