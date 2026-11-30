import { GAME_CATALOG, normalizeGenre, type GameCatalogEntry, type GameImageSource } from '@/constants/games';
import { steamPosterUrl } from '@/constants/steam';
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
  /** Yatay kapak görseli (ana sayfa kahraman kartı). */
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
  const headerImage = steam?.headerImage ? { uri: steam.headerImage } : null;
  const posterImage = steam ? { uri: steamPosterUrl(entry.appId) } : null;

  return {
    appId: entry.appId,
    title: steam?.name ?? entry.fallbackTitle,
    genres: uniqueGenres,
    genreLabel: uniqueGenres.length > 0 ? uniqueGenres.join(' / ') : 'Tür bilgisi yok',
    rating: ratingFromScore(steam?.metacriticScore ?? null),
    imageSource: posterImage ?? entry.localImage ?? headerImage,
    wideImageSource: headerImage ?? entry.localImage ?? posterImage,
    description: steam?.shortDescription ?? null,
    releaseDate: steam?.releaseDate ?? null,
    developer: steam?.developers.length ? steam.developers.join(', ') : null,
    isLive: steam !== null,
  };
}

export function buildFallbackGames(): PlayQuestGame[] {
  return GAME_CATALOG.map((entry) => toGame(entry, null));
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
