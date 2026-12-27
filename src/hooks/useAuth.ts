import { useContext } from 'react';

import { AuthContext } from '@/context/AuthContext';
import type { AuthState } from '@/types';

/** Giriş yapmış kullanıcıyı ve oturum durumunu AuthContext'ten okur. */
export function useAuth(): AuthState {
  const authState = useContext(AuthContext);
  if (!authState) {
    throw new Error('useAuth, AuthProvider içinde kullanılmalı.');
  }
  return authState;
}
