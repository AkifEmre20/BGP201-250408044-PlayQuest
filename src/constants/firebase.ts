/**
 * Firebase web uygulama yapılandırması.
 * Bu değerler istemci tarafı içindir; güvenlik Firestore kuralları ile sağlanır.
 *
 * apiKey repoya yazılmaz: proje kökündeki `.env` dosyasından okunur
 * (`.env.example` dosyasını kopyalayıp doldur).
 */
export const FIREBASE_CONFIG = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: 'playquest-85e18.firebaseapp.com',
  projectId: 'playquest-85e18',
  storageBucket: 'playquest-85e18.firebasestorage.app',
  messagingSenderId: '757969439071',
  appId: '1:757969439071:android:c5b21a53480865609e8eea',
} as const;
