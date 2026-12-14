/**
 * Firebase web uygulama yapılandırması.
 * Bu değerler istemci tarafı içindir; güvenlik Firestore kuralları ile sağlanır.
 *
 * apiKey repoya yazılmaz: proje kökündeki `.env` dosyasından okunur
 * (`.env.example` dosyasını kopyalayıp doldur).
 */
export const FIREBASE_CONFIG = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: 'playquest-ecfe4.firebaseapp.com',
  projectId: 'playquest-ecfe4',
  storageBucket: 'playquest-ecfe4.firebasestorage.app',
  messagingSenderId: '22931661256',
  appId: '1:22931661256:web:5e5478f463e878c94e20fd',
} as const;
