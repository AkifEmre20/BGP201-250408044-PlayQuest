import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import {
  listUserFavoriteIds,
  listUserRatings,
  listUserReviews,
  type GameReview,
  type UserRating,
} from '@/services/reviews';
import { getUserProfile, type UserProfile } from '@/services/profiles';

export type UseUserProfileResult = {
  profile: UserProfile | null;
  reviews: GameReview[];
  ratings: UserRating[];
  favoriteIds: number[];
  /** Profil verileri Firestore'dan okundu mu? */
  isLoaded: boolean;
  error: string | null;
  reload: () => void;
};

type ProfileData = {
  uid: string;
  profile: UserProfile | null;
  reviews: GameReview[];
  ratings: UserRating[];
  favoriteIds: number[];
};

/** Bir kullanıcının profilini, yorumlarını, puanlarını ve beğenilerini Firestore'dan okur. */
export function useUserProfile(uid: string | null): UseUserProfileResult {
  const [state, setState] = useState<ProfileData>({
    uid: '',
    profile: null,
    reviews: [],
    ratings: [],
    favoriteIds: [],
  });
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    if (!uid) {
      return;
    }

    try {
      const [profile, reviews, ratings, favoriteIds] = await Promise.all([
        getUserProfile(uid),
        listUserReviews(uid),
        listUserRatings(uid),
        listUserFavoriteIds(uid),
      ]);
      setState({ uid, profile, reviews, ratings, favoriteIds });
      setError(null);
    } catch {
      setError('Profil bilgileri yüklenemedi. İnternetini kontrol et.');
    }
  }, [uid]);

  useFocusEffect(
    useCallback(() => {
      void loadProfile();
    }, [loadProfile]),
  );

  const reload = useCallback(() => {
    void loadProfile();
  }, [loadProfile]);

  const current = uid !== null && state.uid === uid;

  return {
    profile: current ? state.profile : null,
    reviews: current ? state.reviews : [],
    ratings: current ? state.ratings : [],
    favoriteIds: current ? state.favoriteIds : [],
    isLoaded: current,
    error,
    reload,
  };
}
