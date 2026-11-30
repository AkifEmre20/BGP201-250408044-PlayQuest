import { STEAM_APP_DETAILS_ENDPOINT, STEAM_APP_DETAILS_FIELDS } from '@/constants/steam';

/**
 * Tarayıcıdan Steam'e yapılan istekler CORS nedeniyle engellenir.
 * Bu route istemci için aynı kaynak üzerinden bir proxy sağlar.
 */
export async function GET(request: Request) {
  const appIds = new URL(request.url).searchParams.get('appids')?.trim() ?? '';

  if (!/^\d{1,10}$/.test(appIds)) {
    return Response.json({ error: 'Gecersiz appids parametresi' }, { status: 400 });
  }

  const upstreamUrl = `${STEAM_APP_DETAILS_ENDPOINT}?appids=${appIds}&filters=${STEAM_APP_DETAILS_FIELDS}&l=turkish`;

  try {
    const upstream = await fetch(upstreamUrl);
    if (!upstream.ok) {
      return Response.json({ error: 'Steam yanit vermedi' }, { status: 502 });
    }

    return new Response(await upstream.text(), {
      headers: {
        'content-type': 'application/json',
        'cache-control': 'public, max-age=1800',
      },
    });
  } catch {
    return Response.json({ error: "Steam'e ulasilamadi" }, { status: 504 });
  }
}
