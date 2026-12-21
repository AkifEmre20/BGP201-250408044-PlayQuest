import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';

import { db } from '@/services/firebase';

/**
 * Takip sistemi iki yönlü saklanır (hızlı listeleme için):
 * - follows/{followerUid}/following/{targetUid}   : takip eden → edilen
 * - followers/{targetUid}/followers/{followerUid} : takip edilen → takipçi
 */

const FOLLOWS_COLLECTION = 'follows';
const FOLLOWERS_COLLECTION = 'followers';

function timestampToIso(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value) {
    const maybeTimestamp = value as { toDate?: unknown };
    if (typeof maybeTimestamp.toDate === 'function') {
      return (maybeTimestamp.toDate as () => Date)().toISOString();
    }
  }
  return typeof value === 'string' ? value : '';
}

/** Kullanıcıyı takip eder. */
export async function followUser(followerUid: string, targetUid: string): Promise<void> {
  if (followerUid === targetUid) {
    throw new Error('Kendini takip edemezsin.');
  }

  const batch = writeBatch(db);
  batch.set(doc(db, FOLLOWS_COLLECTION, followerUid, 'following', targetUid), {
    uid: targetUid,
    createdAt: serverTimestamp(),
  });
  batch.set(doc(db, FOLLOWERS_COLLECTION, targetUid, 'followers', followerUid), {
    uid: followerUid,
    createdAt: serverTimestamp(),
  });
  await batch.commit();
}

/** Takipten çıkar. */
export async function unfollowUser(followerUid: string, targetUid: string): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, FOLLOWS_COLLECTION, followerUid, 'following', targetUid));
  batch.delete(doc(db, FOLLOWERS_COLLECTION, targetUid, 'followers', followerUid));
  await batch.commit();
}

/** Kullanıcının takip ettiği kişilerin uid listesi (en yeni takip önce). */
export async function listFollowingIds(uid: string): Promise<string[]> {
  const snapshot = await getDocs(collection(db, FOLLOWS_COLLECTION, uid, 'following'));

  return snapshot.docs
    .map((item) => ({ uid: item.id, createdAt: timestampToIso(item.data().createdAt) }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((item) => item.uid);
}

/** Kullanıcıyı takip edenlerin uid listesi (en yeni takipçi önce). */
export async function listFollowerIds(uid: string): Promise<string[]> {
  const snapshot = await getDocs(collection(db, FOLLOWERS_COLLECTION, uid, 'followers'));

  return snapshot.docs
    .map((item) => ({ uid: item.id, createdAt: timestampToIso(item.data().createdAt) }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((item) => item.uid);
}
