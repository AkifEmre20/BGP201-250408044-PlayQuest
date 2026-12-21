import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';

import { getUserDisplayName, type AuthUser } from '@/services/auth';
import { db } from '@/services/firebase';

/**
 * Yorum, puan ve beğeniler Firestore'da tutulur.
 *
 * Koleksiyonlar:
 * - reviews/{reviewId}                 : { appId, uid, author, rating, comment, likeCount, dislikeCount, createdAt, updatedAt }
 * - reviewVotes/{uid}/votes/{reviewId} : { reviewId, value: 1 | -1, updatedAt }
 * - ratings/{uid}/games/{appId}        : { rating, updatedAt }
 * - ratingEvents/{uid}_{appId}         : { appId, uid, rating, updatedAt } (haftanın oyununu belirlemek için)
 * - favorites/{uid}/games/{appId}      : { createdAt }
 */

const REVIEWS_COLLECTION = 'reviews';
const REVIEW_VOTES_COLLECTION = 'reviewVotes';
const RATINGS_COLLECTION = 'ratings';
const RATING_EVENTS_COLLECTION = 'ratingEvents';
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
  likeCount: number;
  dislikeCount: number;
};

/** Yorum oyu: beğeni (like) veya beğenmeme (dislike). */
export type ReviewVote = 'like' | 'dislike';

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
    likeCount: typeof data.likeCount === 'number' ? data.likeCount : 0,
    dislikeCount: typeof data.dislikeCount === 'number' ? data.dislikeCount : 0,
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
    likeCount: 0,
    dislikeCount: 0,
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

/** Kullanıcının tüm yorum oylarını (reviewId → like/dislike) döndürür. */
export async function listUserVotes(uid: string): Promise<Record<string, ReviewVote>> {
  const snapshot = await getDocs(collection(db, REVIEW_VOTES_COLLECTION, uid, 'votes'));
  const votes: Record<string, ReviewVote> = {};

  for (const item of snapshot.docs) {
    votes[item.id] = item.data().value === 1 ? 'like' : 'dislike';
  }
  return votes;
}

/**
 * Yoruma beğeni/beğenmeme oyu verir. Aynı oya tekrar basılırsa oy kaldırılır,
 * zıt oya basılırsa oy değişir. Yorumdaki sayaçlar tek işlemde güncellenir.
 */
export async function voteReview(
  reviewId: string,
  uid: string,
  value: ReviewVote,
): Promise<void> {
  const voteRef = doc(db, REVIEW_VOTES_COLLECTION, uid, 'votes', reviewId);
  const reviewRef = doc(db, REVIEWS_COLLECTION, reviewId);
  const currentSnapshot = await getDoc(voteRef);

  const previousValue = currentSnapshot.exists()
    ? currentSnapshot.data().value === 1
      ? 1
      : -1
    : 0;
  const wantedValue = value === 'like' ? 1 : -1;
  const nextValue = previousValue === wantedValue ? 0 : wantedValue;

  const likeDelta = (nextValue === 1 ? 1 : 0) - (previousValue === 1 ? 1 : 0);
  const dislikeDelta = (nextValue === -1 ? 1 : 0) - (previousValue === -1 ? 1 : 0);

  const batch = writeBatch(db);
  if (likeDelta !== 0 || dislikeDelta !== 0) {
    batch.update(reviewRef, {
      likeCount: increment(likeDelta),
      dislikeCount: increment(dislikeDelta),
    });
  }
  if (nextValue === 0) {
    batch.delete(voteRef);
  } else {
    batch.set(voteRef, { reviewId, value: nextValue, updatedAt: serverTimestamp() });
  }

  await batch.commit();
}

/** Kullanıcının puanını kaydeder; varsa günceller (setDoc + merge). */
export async function saveUserRating(appId: number, uid: string, rating: number): Promise<void> {
  assertValidRating(rating);

  const batch = writeBatch(db);
  batch.set(
    userGameDoc(RATINGS_COLLECTION, appId, uid),
    { rating, updatedAt: serverTimestamp() },
    { merge: true },
  );
  batch.set(
    doc(db, RATING_EVENTS_COLLECTION, `${uid}_${appId}`),
    { appId, uid, rating, updatedAt: serverTimestamp() },
    { merge: true },
  );
  await batch.commit();
}

/** Haftanın başlangıcı: pazartesi 00:00 (yerel saat). */
export function getWeekStart(date: Date = new Date()): Date {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = start.getDay();
  start.setDate(start.getDate() - (day === 0 ? 6 : day - 1));
  return start;
}

/**
 * Bu hafta en çok puanı alan oyunu (puan toplamına göre) döndürür.
 * Hafta içinde puan verildikçe sıralama değişir; bu hafta puan yoksa null.
 */
export async function getWeeklyTopGameId(): Promise<number | null> {
  const snapshot = await getDocs(
    query(
      collection(db, RATING_EVENTS_COLLECTION),
      where('updatedAt', '>=', Timestamp.fromDate(getWeekStart())),
    ),
  );

  const totals = new Map<number, { sum: number; count: number }>();
  for (const item of snapshot.docs) {
    const data = item.data();
    const appId = typeof data.appId === 'number' ? data.appId : 0;
    const rating = typeof data.rating === 'number' ? data.rating : 0;
    if (!Number.isInteger(appId) || appId <= 0 || !isValidRating(rating)) {
      continue;
    }
    const entry = totals.get(appId) ?? { sum: 0, count: 0 };
    entry.sum += rating;
    entry.count += 1;
    totals.set(appId, entry);
  }

  let best: { appId: number; sum: number; count: number } | null = null;
  for (const [appId, { sum, count }] of totals) {
    if (!best || sum > best.sum || (sum === best.sum && count > best.count)) {
      best = { appId, sum, count };
    }
  }

  return best ? best.appId : null;
}

/** Kullanıcının bu oyunu beğenip beğenmediğini okur. */
export async function getUserFavorite(appId: number, uid: string): Promise<boolean> {
  const snapshot = await getDoc(userGameDoc(FAVORITES_COLLECTION, appId, uid));
  return snapshot.exists();
}

/** Kullanıcının beğendiği oyunların AppID listesini döndürür (en yeni beğeni önce). */
export async function listUserFavoriteIds(uid: string): Promise<number[]> {
  const snapshot = await getDocs(collection(db, FAVORITES_COLLECTION, uid, 'games'));

  return snapshot.docs
    .map((item) => ({
      appId: Number(item.id),
      createdAt: timestampToIso(item.data().createdAt) ?? '',
    }))
    .filter((item) => Number.isInteger(item.appId) && item.appId > 0)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((item) => item.appId);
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

/** Bir kullanıcının yazdığı tüm yorumları listeler (en yeni önce). */
export async function listUserReviews(uid: string): Promise<GameReview[]> {
  const snapshot = await getDocs(
    query(collection(db, REVIEWS_COLLECTION), where('uid', '==', uid)),
  );

  return snapshot.docs
    .map(mapReview)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export type UserRating = {
  appId: number;
  rating: number;
};

/** Kullanıcının oyunlara verdiği puanları listeler (en yeni önce). */
export async function listUserRatings(uid: string): Promise<UserRating[]> {
  const snapshot = await getDocs(collection(db, RATINGS_COLLECTION, uid, 'games'));

  return snapshot.docs
    .map((item) => ({
      appId: Number(item.id),
      rating: typeof item.data().rating === 'number' ? (item.data().rating as number) : 0,
      updatedAt: timestampToIso(item.data().updatedAt) ?? '',
    }))
    .filter((item) => Number.isInteger(item.appId) && item.appId > 0 && isValidRating(item.rating))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map(({ appId, rating }) => ({ appId, rating }));
}

/** Kullanıcının verdiği puanların ortalaması; puan yoksa null. */
export function averageUserRating(ratings: UserRating[]): number | null {
  if (ratings.length === 0) {
    return null;
  }
  const total = ratings.reduce((sum, item) => sum + item.rating, 0);
  return Math.round((total / ratings.length) * 10) / 10;
}

/** Yorumların ortalama puanı; yorum yoksa null. */
export function averageReviewRating(reviews: GameReview[]): number | null {
  if (reviews.length === 0) {
    return null;
  }
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return Math.round((total / reviews.length) * 10) / 10;
}
