import { router } from 'expo-router';

import { HOME_HREF } from '@/constants/routes';

/** Oyun detayını açar; yorum verilirse sayfa o yoruma kaydırılır. */
export function openGame(appId: number, reviewId?: string) {
  router.push({
    pathname: '/game/[appId]',
    params: reviewId
      ? { appId: String(appId), focus: 'reviews', reviewId }
      : { appId: String(appId) },
  });
}

export function openProfile(uid: string) {
  router.push({ pathname: '/profile/[uid]', params: { uid } });
}

export function openAuth() {
  router.push('/auth');
}

/** Açık sayfaları kapatıp ana sayfaya döner. */
export function goHome() {
  router.dismissTo(HOME_HREF);
}
