import { useSyncExternalStore } from 'react';

import { getAuthState, subscribeAuthState, type AuthState } from '@/services/auth';

/** Firebase oturum durumunu (giriş yapmış kullanıcı) tüm ekranlarda dinler. */
export function useAuth(): AuthState {
  return useSyncExternalStore(subscribeAuthState, getAuthState, getAuthState);
}
