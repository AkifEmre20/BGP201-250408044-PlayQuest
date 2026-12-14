import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';

import { getUserDisplayName, type AuthUser } from '@/services/auth';
import { db } from '@/services/firebase';

/**
 * Yorum, puan ve beğeniler Firestore'da tutulur.
 *
 * Koleksiyonlar:
 * - reviews/{reviewId}                 : { appId, uid, author, rating, comment, createdAt, updatedAt }
 * - ratings/{uid}/games/{appId}        : { rating, updatedAt }
 * - favorites/{uid}/games/{appId}      : { createdAt }
 */

const REVIEWS_COLLECTION = 'reviews';
const RATINGS_COLLECTION = 'ratings';
const FAVORITES_COLLECTION = 'favorites';

export const MIN_RATING = 1;
export const MAX_RATING = 10;
export const MAX_COMMENT_LENGTH = 500;

export type GameReview = {
  id: string;
  appId: number;
  /** Yorumu yazan kullanıcının Firebase kimliği. */
  uid: string;
  author: string;
  /** 10 üzerinden puan. */
  rating: number;
  comment: string;
  /** ISO tarih metni. */
  createdAt: string;
  /** Düzenlendiyse ISO tarih metni. */
  updatedAt: string | null;
};

function isValidRating(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= MIN_RATING &&
    value <= MAX_RATING
  );
}

function assertValidRating(value: number): void {
  if (!isValidRating(value)) {
    throw new Error('Puan 1 ile 10 arasında olmalı.');
  }
}

function normalizeComment(value: string): string {
  const comment = value.trim().slice(0, MAX_COMMENT_LENGTH);
  if (comment.length === 0) {
    throw new Error('Yorum boş olamaz.');
  }
  return comment;
}

function timestampToIso(value: unknown): string | null {
  if (value && typeof value === 'object' && 'toDate' in value) {
    const maybeTimestamp = value as { toDate?: unknown };
    if (typeof maybeTimestamp.toDate === 'function') {
      return (maybeTimestamp.toDate as () => Date)().toISOString();
    }
  }
  return typeof value === 'string' ? value : null;
}

function mapReview(snapshot: QueryDocumentSnapshot<DocumentData>): GameReview {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    appId: typeof data.appId === 'number' ? data.appId : 0,
    uid: typeof data.uid === 'string' ? data.uid : '',
    author: typeof data.author === 'string' ? data.author : 'Oyuncu',
    rating: typeof data.rating === 'number' ? data.rating : 0,
    comment: typeof data.comment === 'string' ? data.comment : '',
    createdAt: timestampToIso(data.createdAt) ?? new Date().toISOString(),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

function userGameDoc(collectionName: string, appId: number, uid: string) {
  return doc(db, collectionName, uid, 'games', String(appId));
}

/** Bir oyunun tüm yorumlarını listeler (en yeni önce). */
export async function listGameReviews(appId: number): Promise<GameReview[]> {
  const snapshot = await getDocs(
    query(collection(db, REVIEWS_COLLECTION), where('appId', '==', appId)),
  );

  return snapshot.docs
    .map(mapReview)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Yeni yorum ekler (Firestore create). */
export async function createGameReview(input: {
  appId: number;
  user: AuthUser;
  rating: number;
  comment: string;
}): Promise<void> {
  assertValidRating(input.rating);
  const comment = normalizeComment(input.comment);

  await addDoc(collection(db, REVIEWS_COLLECTION), {
    appId: input.appId,
    uid: input.user.uid,
    author: getUserDisplayName(input.user),
    rating: input.rating,
    comment,
    createdAt: serverTimestamp(),
    updatedAt: null,
  });
}

/** Var olan yorumu günceller (Firestore update). */
export async function updateGameReview(
  reviewId: string,
  input: { rating: number; comment: string },
): Promise<void> {
  assertValidRating(input.rating);
  const comment = normalizeComment(input.comment);

  await updateDoc(doc(db, REVIEWS_COLLECTION, reviewId), {
    rating: input.rating,
    comment,
    updatedAt: serverTimestamp(),
  });
}

/** Yorumu siler (Firestore delete). */
export async function deleteGameReview(reviewId: string): Promise<void> {
  await deleteDoc(doc(db, REVIEWS_COLLECTION, reviewId));
}

/** Kullanıcının bu oyuna verdiği puanı okur. */
export async function getUserRating(appId: number, uid: string): Promise<number | null> {
  const snapshot = await getDoc(userGameDoc(RATINGS_COLLECTION, appId, uid));
  if (!snapshot.exists()) {
    return null;
  }
  const value = snapshot.data().rating;
  return isValidRating(value) ? value : null;
}

/** Kullanıcının puanını kaydeder; varsa günceller (setDoc + merge). */
export async function saveUserRating(appId: number, uid: string, rating: number): Promise<void> {
  assertValidRating(rating);

  await setDoc(
    userGameDoc(RATINGS_COLLECTION, appId, uid),
    { rating, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

/** Kullanıcının bu oyunu beğenip beğenmediğini okur. */
export async function getUserFavorite(appId: number, uid: string): Promise<boolean> {
  const snapshot = await getDoc(userGameDoc(FAVORITES_COLLECTION, appId, uid));
  return snapshot.exists();
}

/** Beğeni durumunu değiştirir ve yeni durumu döndürür. */
export async function toggleUserFavorite(appId: number, uid: string): Promise<boolean> {
  const reference = userGameDoc(FAVORITES_COLLECTION, appId, uid);
  const snapshot = await getDoc(reference);

  if (snapshot.exists()) {
    await deleteDoc(reference);
    return false;
  }

  await setDoc(reference, { createdAt: serverTimestamp() });
  return true;
}

/** Yorumların ortalama puanı; yorum yoksa null. */
export function averageReviewRating(reviews: GameReview[]): number | null {
  if (reviews.length === 0) {
    return null;
  }
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return Math.round((total / reviews.length) * 10) / 10;
}
