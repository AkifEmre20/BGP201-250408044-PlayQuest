import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { db } from '@/services/firebase';
import type { UserProfile } from '@/types';
import { timestampToIso } from '@/utils/date';

/**
 * Kullanıcı profilleri Firestore'da tutulur.
 * - profiles/{uid} : { displayName, createdAt, updatedAt }
 */

const PROFILES_COLLECTION = 'profiles';
const MAX_DISPLAY_NAME_LENGTH = 40;

function normalizeDisplayName(displayName: string): string {
  const name = displayName.trim().slice(0, MAX_DISPLAY_NAME_LENGTH);
  return name.length > 0 ? name : 'Oyuncu';
}

/** Profil dokümanı yoksa oluşturur, ad değiştiyse günceller. */
export async function ensureUserProfile(uid: string, displayName: string): Promise<void> {
  const reference = doc(db, PROFILES_COLLECTION, uid);
  const snapshot = await getDoc(reference);
  const name = normalizeDisplayName(displayName);

  if (!snapshot.exists()) {
    await setDoc(reference, {
      displayName: name,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return;
  }

  const current = snapshot.data().displayName;
  if (typeof current !== 'string' || current !== name) {
    await setDoc(reference, { displayName: name, updatedAt: serverTimestamp() }, { merge: true });
  }
}

/** Profili okur; doküman yoksa null döner. */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snapshot = await getDoc(doc(db, PROFILES_COLLECTION, uid));
  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.data();
  return {
    uid,
    displayName:
      typeof data.displayName === 'string' && data.displayName.trim().length > 0
        ? data.displayName
        : 'Oyuncu',
    createdAt: timestampToIso(data.createdAt),
  };
}
