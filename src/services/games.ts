import { GAME_CATALOG, normalizeGenre, type GameCatalogEntry, type GameImageSource } from '@/constants/games';
import { steamHeroUrl, steamPosterUrl } from '@/constants/steam';
import { getSteamGames, type SteamGame } from '@/services/steam';

export type PlayQuestGame = {
  appId: number;
  title: string;
  /** Filtreleme için normalize edilmiş türler. */
  genres: string[];
  /** Kart üzerinde gösterilecek tür metni. */
  genreLabel: string;
  /** 10 üzerinden puan; Steam puanı yoksa null. */
  rating: string | null;
  /** Dikey kart görseli (poster). */
  imageSource: GameImageSource | null;
  /** Geniş yatay görsel (ana sayfa ve detay sayfası kahraman kartı). */
  wideImageSource: GameImageSource | null;
  description: string | null;
  releaseDate: string | null;
  developer: string | null;
  /** Bilgiler Steam'den mi geldi, yoksa yerel yedeğe mi düşüldü. */
  isLive: boolean;
};

export type GamesResult = {
  games: PlayQuestGame[];
  failedCount: number;
};

/** Steam meta puanı 100 üzerinden gelir; kartlarda 10 üzerinden gösterilir. */
function ratingFromScore(score: number | null): string | null {
  return score === null ? null : (score / 10).toFixed(1);
}

function toGame(entry: GameCatalogEntry, steam: SteamGame | null): PlayQuestGame {
  const genres = [
    ...(steam ? steam.genres.map(normalizeGenre) : []),
    ...(entry.extraGenres ?? []),
  ];
  const uniqueGenres = [...new Set(genres)];
  // Görsel adresleri AppID'den üretilir; Steam bilgisi gelmese bile doğru kapak görünür.
  const posterImage: GameImageSource = { uri: steamPosterUrl(entry.appId) };
  const heroImage: GameImageSource = { uri: steamHeroUrl(entry.appId) };

  return {
    appId: entry.appId,
    title: steam?.name ?? entry.fallbackTitle,
    genres: uniqueGenres,
    genreLabel: uniqueGenres.length > 0 ? uniqueGenres.join(' / ') : 'Tür bilgisi yok',
    rating: ratingFromScore(steam?.metacriticScore ?? null),
    imageSource: posterImage,
    wideImageSource: heroImage,
    description: steam?.shortDescription ?? null,
    releaseDate: steam?.releaseDate ?? null,
    developer: steam?.developers.length ? steam.developers.join(', ') : null,
    isLive: steam !== null,
  };
}

export function buildFallbackGames(): PlayQuestGame[] {
  return GAME_CATALOG.map((entry) => toGame(entry, null));
}

/**
 * Hedef oyunun türlerine en çok benzeyen oyunları döndürür.
 * Ortak tür sayısı eşitse Steam puanı yüksek olan öne çıkar.
 */
export function findSimilarGames(
  games: PlayQuestGame[],
  target: PlayQuestGame,
  limit = 3,
): PlayQuestGame[] {
  return games
    .filter((game) => game.appId !== target.appId)
    .map((game) => ({
      game,
      sharedGenres: game.genres.filter((genre) => target.genres.includes(genre)).length,
      score: Number(game.rating ?? 0),
    }))
    .filter((item) => item.sharedGenres > 0)
    .sort((a, b) => b.sharedGenres - a.sharedGenres || b.score - a.score)
    .slice(0, limit)
    .map((item) => item.game);
}

/** Katalogdaki oyunları Steam bilgileriyle birleştirir; başarısız olanlar yerel veriyle kalır. */
export async function loadGames(options: { forceRefresh?: boolean } = {}): Promise<GamesResult> {
  const { games: steamGames, failedAppIds } = await getSteamGames(
    GAME_CATALOG.map((entry) => entry.appId),
    options,
  );
  const steamById = new Map(steamGames.map((game) => [game.appId, game]));

  return {
    games: GAME_CATALOG.map((entry) => toGame(entry, steamById.get(entry.appId) ?? null)),
    failedCount: failedAppIds.length,
  };
}
