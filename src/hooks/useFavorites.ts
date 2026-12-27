import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { listUserFavoriteIds, toggleUserFavorite } from '@/services/reviews';

export type UseFavoritesResult = {
  /** Beğenilen oyunların Steam AppID'leri. */
  favoriteIds: number[];
  /** Giriş yapılmışsa beğeniler Firestore'dan okundu mu? */
  isLoaded: boolean;
  error: string | null;
  reload: () => void;
  /** Oyunu beğenilerden çıkarır. */
  removeFavorite: (appId: number) => Promise<void>;
};

/** Giriş yapan kullanıcının beğendiği oyunları Firestore'dan okur. */
export function useFavorites(): UseFavoritesResult {
  const { user } = useAuth();
  const uid = user?.uid ?? null;

  const [state, setState] = useState<{ uid: string | null; ids: number[] }>({
    uid: null,
    ids: [],
  });
  const [error, setError] = useState<string | null>(null);

  const loadFavorites = useCallback(async () => {
    if (!uid) {
      return;
    }

    try {
      const ids = await listUserFavoriteIds(uid);
      setState({ uid, ids });
      setError(null);
    } catch {
      setError('Beğendiğin oyunlar yüklenemedi. İnternetini kontrol et.');
    }
  }, [uid]);

  useFocusEffect(
    useCallback(() => {
      void loadFavorites();
    }, [loadFavorites]),
  );

  const removeFavorite = useCallback(
    async (appId: number) => {
      if (!uid) {
        return;
      }
      await toggleUserFavorite(appId, uid);
      setState((previous) =>
        previous.uid === uid
          ? { uid, ids: previous.ids.filter((id) => id !== appId) }
          : previous,
      );
    },
    [uid],
  );

  const reload = useCallback(() => {
    void loadFavorites();
  }, [loadFavorites]);

  return {
    favoriteIds: uid && state.uid === uid ? state.ids : [],
    isLoaded: uid === null || state.uid === uid,
    error,
    reload,
    removeFavorite,
  };
}
