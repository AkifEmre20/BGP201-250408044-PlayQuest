import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

import { FIREBASE_CONFIG } from '@/constants/firebase';

/** Hızlı yeniden yüklemede ikinci kez initializeApp çağırmamak için kontrol ediyoruz. */
export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(FIREBASE_CONFIG);

export const auth = getAuth(firebaseApp);

export const db = getFirestore(firebaseApp);
