/** Steam mağaza (storefront) uç noktası ve istenen alanlar. */
export const STEAM_APP_DETAILS_ENDPOINT = 'https://store.steampowered.com/api/appdetails';
export const STEAM_APP_DETAILS_FIELDS = 'basic,genres,release_date,developers,metacritic';

/**
 * Web hedefinde tarayıcı CORS nedeniyle Steam'e doğrudan gidemez;
 * istekler bu Expo Router API route'u üzerinden proxy'lenir.
 */
export const STEAM_PROXY_PATH = '/api/steam';

/** Dikey (poster) kutu görseli — 600x900, büyük kartlarda da net kalır. */
export function steamPosterUrl(appId: number): string {
  return `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appId}/library_600x900_2x.jpg`;
}

/** Geniş (yatay) kahraman görseli — Steam kütüphane afişi, yazısız geniş sanat. */
export function steamHeroUrl(appId: number): string {
  return `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appId}/library_hero.jpg`;
}
