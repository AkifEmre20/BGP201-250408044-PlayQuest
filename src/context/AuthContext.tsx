import { createContext, useSyncExternalStore, type ReactNode } from 'react';

import { getAuthState, subscribeAuthState } from '@/services/auth';
import type { AuthState } from '@/types';

/** Oturum bilgisini tüm ekranlarla paylaşır; ekranlar `useAuth()` ile okur. */
export const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const authState = useSyncExternalStore(subscribeAuthState, getAuthState, getAuthState);

  return <AuthContext.Provider value={authState}>{children}</AuthContext.Provider>;
}
