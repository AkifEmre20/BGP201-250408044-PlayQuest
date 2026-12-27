import type { GameReview, UserRating } from '@/types';

/** Puanların ortalamasını tek ondalıkla döndürür; puan yoksa null. */
function averageOf(values: number[]): number | null {
  if (values.length === 0) {
    return null;
  }
  const total = values.reduce((sum, value) => sum + value, 0);
  return Math.round((total / values.length) * 10) / 10;
}

/** Kullanıcının verdiği puanların ortalaması; puan yoksa null. */
export function averageUserRating(ratings: UserRating[]): number | null {
  return averageOf(ratings.map((item) => item.rating));
}

/** Yorumların ortalama puanı; yorum yoksa null. */
export function averageReviewRating(reviews: GameReview[]): number | null {
  return averageOf(reviews.map((review) => review.rating));
}

/** Oyunların Steam puan ortalaması; puanı olan oyun yoksa null. */
export function averageSteamRating(ratings: (string | null)[]): string | null {
  const values = ratings
    .filter((rating): rating is string => rating !== null)
    .map((rating) => Number(rating))
    .filter((value) => Number.isFinite(value));

  if (values.length === 0) {
    return null;
  }

  return (values.reduce((total, value) => total + value, 0) / values.length).toFixed(1);
}
