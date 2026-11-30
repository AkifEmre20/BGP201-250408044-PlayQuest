import { Platform } from 'react-native';

import {
  STEAM_APP_DETAILS_ENDPOINT,
  STEAM_APP_DETAILS_FIELDS,
  STEAM_PROXY_PATH,
} from '@/constants/steam';

/**
 * Steam mağaza uç noktası üzerinden oyun bilgisi çeker.
 *
 * Not: `api.steampowered.com` (resmî Steam Web API) mağaza meta verisi
 * vermez; kapak, tür ve açıklama yalnızca mağaza sayfasının kullandığı
 * `store.steampowered.com/api/appdetails` ucundan gelir. Bu uç Valve
 * tarafından belgelenmemiştir, bu yüzden yanıtlar doğrulanır ve
 * başarısızlıkta uygulama yerel yedek veriye düşer.
 */

const REQUEST_TIMEOUT_MS = 10_000;
const CACHE_TTL_MS = 30 * 60 * 1000;
const FAILURE_TTL_MS = 60 * 1000;
const MAX_CONCURRENT_REQUESTS = 4;

export type SteamGame = {
  appId: number;
  name: string;
  genres: string[];
  releaseDate: string | null;
  developers: string[];
  metacriticScore: number | null;
  /** Yatay kapak görseli. */
  headerImage: string | null;
  shortDescription: string | null;
};

type CacheEntry = { value: SteamGame | null; expiresAt: number };

const cache = new Map<number, CacheEntry>();
const pendingRequests = new Map<number, Promise<SteamGame | null>>();

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => asString(item) !== null) : [];
}

function asScore(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function readObject(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
}

function normalize(appId: number, data: Record<string, unknown>): SteamGame | null {
  const name = asString(data.name);
  if (!name) {
    return null;
  }

  const genres = Array.isArray(data.genres)
    ? data.genres
        .map((genre) => asString(readObject(genre)?.description))
        .filter((genre): genre is string => genre !== null)
    : [];

  return {
    appId,
    name,
    genres,
    releaseDate: asString(readObject(data.release_date)?.date),
    developers: asStringArray(data.developers),
    metacriticScore: asScore(readObject(data.metacritic)?.score),
    headerImage: asString(data.header_image),
    shortDescription: asString(data.short_description),
  };
}

function buildRequestUrl(appId: number): string {
  const query = `appids=${appId}&filters=${STEAM_APP_DETAILS_FIELDS}&l=turkish`;
  return Platform.OS === 'web'
    ? `${STEAM_PROXY_PATH}?appids=${appId}`
    : `${STEAM_APP_DETAILS_ENDPOINT}?${query}`;
}

async function requestGame(appId: number): Promise<SteamGame | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const url = buildRequestUrl(appId);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      return null;
    }

    const payload: unknown = await response.json();
    const entry = readObject(readObject(payload)?.[String(appId)]);
    if (!entry || entry.success !== true) {
      return null;
    }

    const data = readObject(entry.data);
    return data ? normalize(appId, data) : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Tek bir oyunun bilgilerini önbellekli olarak döndürür; başarısızsa null. */
export async function getSteamGame(
  appId: number,
  options: { forceRefresh?: boolean } = {},
): Promise<SteamGame | null> {
  const cached = cache.get(appId);
  if (!options.forceRefresh && cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const pending = pendingRequests.get(appId);
  if (pending) {
    return pending;
  }

  const request = requestGame(appId)
    .then((value) => {
      cache.set(appId, { value, expiresAt: Date.now() + (value ? CACHE_TTL_MS : FAILURE_TTL_MS) });
      return value;
    })
    .finally(() => {
      pendingRequests.delete(appId);
    });

  pendingRequests.set(appId, request);
  return request;
}

async function mapWithConcurrency<T>(items: T[], limit: number, task: (item: T) => Promise<void>): Promise<void> {
  let cursor = 0;
  const workerCount = Math.max(1, Math.min(limit, items.length));

  const workers = Array.from({ length: workerCount }, async () => {
    while (cursor < items.length) {
      const item = items[cursor];
      cursor += 1;
      await task(item);
    }
  });

  await Promise.all(workers);
}

/**
 * Birden fazla oyunu sınırlı eşzamanlılıkla çeker.
 * Steam istek limitini aşmamak için aynı anda en fazla 4 istek gönderilir.
 */
export async function getSteamGames(
  appIds: number[],
  options: { forceRefresh?: boolean } = {},
): Promise<{ games: SteamGame[]; failedAppIds: number[] }> {
  const uniqueIds = [...new Set(appIds)];
  const games: SteamGame[] = [];
  const failedAppIds: number[] = [];

  await mapWithConcurrency(uniqueIds, MAX_CONCURRENT_REQUESTS, async (appId) => {
    const game = await getSteamGame(appId, options);
    if (game) {
      games.push(game);
    } else {
      failedAppIds.push(appId);
    }
  });

  games.sort((a, b) => uniqueIds.indexOf(a.appId) - uniqueIds.indexOf(b.appId));
  return { games, failedAppIds };
}
