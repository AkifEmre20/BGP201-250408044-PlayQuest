import { useCallback, useEffect, useState } from 'react';

import {
  addGameReview,
  averageReviewRating,
  readGameActivity,
  saveUserRating,
  toggleGameLike,
  type GameReview,
} from '@/services/reviews';

export type UseGameActivityResult = {
  reviews: GameReview[];
  userRating: number | null;
  isLiked: boolean;
  /** Cihazdaki veriler okundu mu? */
  isReady: boolean;
  averageRating: number | null;
  rateGame: (rating: number) => Promise<void>;
  likeGame: () => Promise<void>;
  submitReview: (input: { author: string; rating: number; comment: string }) => Promise<void>;
};

/** Bir oyunun yorumlarını, kullanıcı puanını ve beğeni durumunu yönetir. */
export function useGameActivity(appId: number): UseGameActivityResult {
  const [reviews, setReviews] = useState<GameReview[]>([]);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isActive = true;

    void (async () => {
      const activity = await readGameActivity(appId);
      if (!isActive) {
        return;
      }
      setReviews(activity.reviews);
      setUserRating(activity.userRating);
      setIsLiked(activity.isLiked);
      setIsReady(true);
    })();

    return () => {
      isActive = false;
    };
  }, [appId]);

  const rateGame = useCallback(
    async (rating: number) => {
      setUserRating(rating);
      await saveUserRating(appId, rating);
    },
    [appId],
  );

  const likeGame = useCallback(async () => {
    const next = await toggleGameLike(appId);
    setIsLiked(next);
  }, [appId]);

  const submitReview = useCallback(
    async (input: { author: string; rating: number; comment: string }) => {
      const nextReviews = await addGameReview({ appId, ...input });
      setReviews(nextReviews);
    },
    [appId],
  );

  return {
    reviews,
    userRating,
    isLiked,
    isReady,
    averageRating: averageReviewRating(reviews),
    rateGame,
    likeGame,
    submitReview,
  };
}
