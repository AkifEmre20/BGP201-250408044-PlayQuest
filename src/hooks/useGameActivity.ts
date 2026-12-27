import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import {
  createGameReview,
  deleteGameReview,
  getUserFavorite,
  getUserRating,
  listGameReviews,
  listUserVotes,
  saveUserRating,
  toggleUserFavorite,
  updateGameReview,
  voteReview as voteReviewRequest,
} from '@/services/reviews';
import type { AuthUser, GameReview, ReviewVote } from '@/types';
import { averageReviewRating } from '@/utils/rating';

export type UseGameActivityResult = {
  reviews: GameReview[];
  /** Giriş yapan kullanıcının yorumlara verdiği oylar: reviewId → like/dislike. */
  votes: Record<string, ReviewVote>;
  userRating: number | null;
  isLiked: boolean;
  isLoading: boolean;
  error: string | null;
  averageRating: number | null;
  rateGame: (rating: number) => Promise<void>;
  likeGame: () => Promise<void>;
  submitReview: (input: { rating: number; comment: string }) => Promise<void>;
  editReview: (reviewId: string, input: { rating: number; comment: string }) => Promise<void>;
  removeReview: (reviewId: string) => Promise<void>;
  voteReview: (reviewId: string, value: ReviewVote) => Promise<void>;
  reload: () => Promise<void>;
};

/** Bir oyunun Firestore'daki yorumlarını, kullanıcı puanını ve beğenisini yönetir. */
export function useGameActivity(appId: number): UseGameActivityResult {
  const { user } = useAuth();
  const uid = user?.uid ?? null;

  const [reviews, setReviews] = useState<GameReview[]>([]);
  const [votes, setVotes] = useState<Record<string, ReviewVote>>({});
  const [userRating, setUserRating] = useState<number | null>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    const list = await listGameReviews(appId);
    setReviews(list);
  }, [appId]);

  useEffect(() => {
    let isActive = true;

    void (async () => {
      try {
        const list = await listGameReviews(appId);
        if (isActive) {
          setReviews(list);
          setError(null);
        }
      } catch {
        if (isActive) {
          setError('Yorumlar yüklenemedi. İnternetini ve Firestore kurallarını kontrol et.');
        }
      }

      if (uid) {
        try {
          const [rating, favorite, userVotes] = await Promise.all([
            getUserRating(appId, uid),
            getUserFavorite(appId, uid),
            listUserVotes(uid),
          ]);
          if (isActive) {
            setUserRating(rating);
            setIsLiked(favorite);
            setVotes(userVotes);
          }
        } catch {
          // Kullanıcıya özel veriler okunamazsa ekran yine de çalışır.
        }
      } else if (isActive) {
        setUserRating(null);
        setIsLiked(false);
        setVotes({});
      }

      if (isActive) {
        setIsLoading(false);
      }
    })();

    return () => {
      isActive = false;
    };
  }, [appId, uid]);

  const requireUser = useCallback((): AuthUser => {
    if (!user) {
      throw new Error('Bu işlem için giriş yapmalısın.');
    }
    return user;
  }, [user]);

  const rateGame = useCallback(
    async (rating: number) => {
      const currentUser = requireUser();
      await saveUserRating(appId, currentUser.uid, rating);
      setUserRating(rating);
    },
    [appId, requireUser],
  );

  const likeGame = useCallback(async () => {
    const currentUser = requireUser();
    const next = await toggleUserFavorite(appId, currentUser.uid);
    setIsLiked(next);
  }, [appId, requireUser]);

  const submitReview = useCallback(
    async (input: { rating: number; comment: string }) => {
      const currentUser = requireUser();
      await createGameReview({
        appId,
        user: currentUser,
        rating: input.rating,
        comment: input.comment,
      });
      await loadReviews();
    },
    [appId, loadReviews, requireUser],
  );

  const editReview = useCallback(
    async (reviewId: string, input: { rating: number; comment: string }) => {
      requireUser();
      await updateGameReview(reviewId, input);
      await loadReviews();
    },
    [loadReviews, requireUser],
  );

  const removeReview = useCallback(
    async (reviewId: string) => {
      requireUser();
      await deleteGameReview(reviewId);
      await loadReviews();
    },
    [loadReviews, requireUser],
  );

  const voteReview = useCallback(
    async (reviewId: string, value: ReviewVote) => {
      const currentUser = requireUser();
      const previousVote = votes[reviewId];
      const nextVote: ReviewVote | null = previousVote === value ? null : value;

      await voteReviewRequest(reviewId, currentUser.uid, value);

      setVotes((previous) => {
        const copy = { ...previous };
        if (nextVote) {
          copy[reviewId] = nextVote;
        } else {
          delete copy[reviewId];
        }
        return copy;
      });

      setReviews((previous) =>
        previous.map((review) => {
          if (review.id !== reviewId) {
            return review;
          }
          let likeCount = review.likeCount;
          let dislikeCount = review.dislikeCount;
          if (previousVote === 'like') {
            likeCount -= 1;
          } else if (previousVote === 'dislike') {
            dislikeCount -= 1;
          }
          if (nextVote === 'like') {
            likeCount += 1;
          } else if (nextVote === 'dislike') {
            dislikeCount += 1;
          }
          return {
            ...review,
            likeCount: Math.max(likeCount, 0),
            dislikeCount: Math.max(dislikeCount, 0),
          };
        }),
      );
    },
    [requireUser, votes],
  );

  const reload = useCallback(async () => {
    setIsLoading(true);
    try {
      await loadReviews();
      setError(null);
    } catch {
      setError('Yorumlar yüklenemedi. İnternetini ve Firestore kurallarını kontrol et.');
    } finally {
      setIsLoading(false);
    }
  }, [loadReviews]);

  return {
    reviews,
    votes,
    userRating,
    isLiked,
    isLoading,
    error,
    averageRating: averageReviewRating(reviews),
    rateGame,
    likeGame,
    submitReview,
    editReview,
    removeReview,
    voteReview,
    reload,
  };
}
