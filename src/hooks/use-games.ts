import { useCallback, useEffect, useRef, useState } from 'react';

import { buildFallbackGames, loadGames, type PlayQuestGame } from '@/services/games';

export type GamesStatus = 'loading' | 'ready' | 'error';

export type UseGamesResult = {
  games: PlayQuestGame[];
  status: GamesStatus;
  /** Steam'den alınamayan oyun sayısı. */
  failedCount: number;
  refresh: () => void;
};

/**
 * Katalogdaki oyunları Steam'den çeker.
 * İstek başarısız olursa uygulama yerel yedek veriyle çalışmaya devam eder.
 */
export function useGames(): UseGamesResult {
  const [games, setGames] = useState<PlayQuestGame[]>(buildFallbackGames);
  const [status, setStatus] = useState<GamesStatus>('loading');
  const [failedCount, setFailedCount] = useState(0);
  const isMounted = useRef(true);

  const load = useCallback(async (forceRefresh: boolean) => {
    const result = await loadGames({ forceRefresh });
    if (!isMounted.current) {
      return;
    }
    setGames(result.games);
    setFailedCount(result.failedCount);
    setStatus(result.failedCount === result.games.length ? 'error' : 'ready');
  }, []);

  useEffect(() => {
    isMounted.current = true;
    void load(false);
    return () => {
      isMounted.current = false;
    };
  }, [load]);

  const refresh = useCallback(() => {
    setStatus('loading');
    void load(true);
  }, [load]);

  return { games, status, failedCount, refresh };
}
