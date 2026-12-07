import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Yorum, puan ve beğeniler cihazda saklanır; uygulamanın bir sunucusu yok.
 * Anahtarlar tek bir JSON kaydında tutulur: { [appId]: ... }
 */

const REVIEWS_KEY = 'playquest:reviews';
const RATINGS_KEY = 'playquest:ratings';
const LIKES_KEY = 'playquest:likes';

export const MIN_RATING = 1;
export const MAX_RATING = 10;
export const MAX_COMMENT_LENGTH = 500;

export type GameReview = {
  id: string;
  appId: number;
  author: string;
  /** 10 üzerinden puan. */
  rating: number;
  comment: string;
  /** ISO tarih metni. */
  createdAt: string;
};

export type GameActivity = {
  reviews: GameReview[];
  userRating: number | null;
  isLiked: boolean;
};

type ReviewMap = Record<string, GameReview[]>;
type RatingMap = Record<string, number>;

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as T) : null;
  } catch {
    return null;
  }
}

async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Depolama başarısız olursa ekran verisi bu oturumla sınırlı kalır.
  }
}

function isValidRating(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= MIN_RATING &&
    value <= MAX_RATING
  );
}

function sanitizeReviews(value: unknown): GameReview[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is GameReview => {
    if (!item || typeof item !== 'object') {
      return false;
    }
    const review = item as Partial<GameReview>;
    return (
      typeof review.id === 'string' &&
      typeof review.appId === 'number' &&
      typeof review.author === 'string' &&
      typeof review.comment === 'string' &&
      typeof review.createdAt === 'string' &&
      isValidRating(review.rating)
    );
  });
}

function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Bir oyunun yorumlarını, kullanıcı puanını ve beğeni durumunu birlikte okur. */
export async function readGameActivity(appId: number): Promise<GameActivity> {
  const [reviewMap, ratingMap, likedIds] = await Promise.all([
    readJson<ReviewMap>(REVIEWS_KEY),
    readJson<RatingMap>(RATINGS_KEY),
    readJson<number[]>(LIKES_KEY),
  ]);

  const userRating = ratingMap?.[String(appId)];

  return {
    reviews: sanitizeReviews(reviewMap?.[String(appId)]),
    userRating: isValidRating(userRating) ? userRating : null,
    isLiked: Array.isArray(likedIds) && likedIds.includes(appId),
  };
}

export type NewReview = {
  appId: number;
  author: string;
  rating: number;
  comment: string;
};

/** Yeni yorumu kaydeder ve oyunun güncel yorum listesini döndürür. */
export async function addGameReview(input: NewReview): Promise<GameReview[]> {
  if (!isValidRating(input.rating)) {
    throw new Error('Puan 1 ile 10 arasında olmalı.');
  }

  const comment = input.comment.trim().slice(0, MAX_COMMENT_LENGTH);
  if (comment.length === 0) {
    throw new Error('Yorum boş olamaz.');
  }

  const reviewMap = (await readJson<ReviewMap>(REVIEWS_KEY)) ?? {};
  const key = String(input.appId);
  const review: GameReview = {
    id: createId(),
    appId: input.appId,
    author: input.author.trim() || 'Oyuncu',
    rating: input.rating,
    comment,
    createdAt: new Date().toISOString(),
  };

  const reviews = [review, ...sanitizeReviews(reviewMap[key])];
  await writeJson(REVIEWS_KEY, { ...reviewMap, [key]: reviews });

  return reviews;
}

/** Kullanıcının bu oyuna verdiği puanı kaydeder (veya kaldırır). */
export async function saveUserRating(appId: number, rating: number | null): Promise<void> {
  const ratingMap = (await readJson<RatingMap>(RATINGS_KEY)) ?? {};
  const key = String(appId);

  if (rating === null) {
    delete ratingMap[key];
  } else if (isValidRating(rating)) {
    ratingMap[key] = rating;
  } else {
    throw new Error('Puan 1 ile 10 arasında olmalı.');
  }

  await writeJson(RATINGS_KEY, ratingMap);
}

/** Beğeni durumunu değiştirir ve yeni durumu döndürür. */
export async function toggleGameLike(appId: number): Promise<boolean> {
  const stored = await readJson<number[]>(LIKES_KEY);
  const likedIds = Array.isArray(stored) ? stored.filter((id) => typeof id === 'number') : [];
  const isLiked = likedIds.includes(appId);
  const next = isLiked ? likedIds.filter((id) => id !== appId) : [...likedIds, appId];

  await writeJson(LIKES_KEY, next);
  return !isLiked;
}

/** Yorumların ortalama puanı; yorum yoksa null. */
export function averageReviewRating(reviews: GameReview[]): number | null {
  if (reviews.length === 0) {
    return null;
  }
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return Math.round((total / reviews.length) * 10) / 10;
}
