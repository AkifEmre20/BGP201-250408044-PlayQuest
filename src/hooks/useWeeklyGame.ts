import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';

import { getWeeklyTopGameId } from '@/services/reviews';

export type UseWeeklyGameResult = {
  /** Bu hafta en çok puan alan oyunun AppID'si; yoksa null. */
  appId: number | null;
  isLoaded: boolean;
};

/** Haftanın oyununu (hafta içinde en çok puan alan) Firestore'dan belirler. */
export function useWeeklyGame(): UseWeeklyGameResult {
  const [state, setState] = useState<UseWeeklyGameResult>({ appId: null, isLoaded: false });

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      void (async () => {
        try {
          const appId = await getWeeklyTopGameId();
          if (isActive) {
            setState({ appId, isLoaded: true });
          }
        } catch {
          if (isActive) {
            setState({ appId: null, isLoaded: true });
          }
        }
      })();

      return () => {
        isActive = false;
      };
    }, []),
  );

  return state;
}
