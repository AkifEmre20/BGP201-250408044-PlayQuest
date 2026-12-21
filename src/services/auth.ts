import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { Platform } from 'react-native';

import { auth } from '@/services/firebase';
import { ensureUserProfile } from '@/services/profiles';

export type AuthUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
};

export type AuthState = {
  user: AuthUser | null;
  /** Firebase oturumu okundu mu? */
  isReady: boolean;
};

let authState: AuthState = { user: null, isReady: false };
const listeners = new Set<() => void>();
let isListening = false;

function toAuthUser(user: User): AuthUser {
  return { uid: user.uid, email: user.email, displayName: user.displayName };
}

function setAuthState(next: AuthState): void {
  authState = next;
  listeners.forEach((listener) => listener());
}

/**
 * Firebase oturumunu dinlemeye başlar ve durumu tüm ekranlara yayar.
 * Web sunucu tarafında (SSR) çalıştırılmaz; ilk render sunucu ile aynı kalır.
 */
function ensureAuthListener(): void {
  if (isListening) {
    return;
  }
  if (Platform.OS === 'web' && typeof window === 'undefined') {
    return;
  }

  isListening = true;
  onAuthStateChanged(auth, (user) => {
    const nextUser = user ? toAuthUser(user) : null;
    setAuthState({ user: nextUser, isReady: true });

    if (nextUser) {
      void ensureUserProfile(nextUser.uid, getUserDisplayName(nextUser)).catch(() => {
        // Profil dokümanı oluşturulamazsa oturum yine de çalışmaya devam eder.
      });
    }
  });
}

export function getAuthState(): AuthState {
  return authState;
}

export function subscribeAuthState(listener: () => void): () => void {
  ensureAuthListener();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Giriş yapmış kullanıcının ekranda gösterilecek adı. */
export function getUserDisplayName(user: AuthUser | null): string {
  if (!user) {
    return 'Oyuncu';
  }
  const name = user.displayName?.trim();
  if (name) {
    return name;
  }
  return user.email?.split('@')[0] ?? 'Oyuncu';
}

export async function registerWithEmail(input: {
  email: string;
  password: string;
  displayName: string;
}): Promise<AuthUser> {
  const credential = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
  const displayName = input.displayName.trim();

  if (displayName.length > 0) {
    await updateProfile(credential.user, { displayName });
  }

  const user: AuthUser = {
    uid: credential.user.uid,
    email: credential.user.email,
    displayName: displayName || credential.user.displayName,
  };
  setAuthState({ user, isReady: true });

  await ensureUserProfile(user.uid, getUserDisplayName(user)).catch(() => {
    // Profil oluşturulamazsa kayıt yine de tamamlanmış sayılır.
  });

  return user;
}

export async function signInWithEmail(email: string, password: string): Promise<void> {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  const user = toAuthUser(credential.user);

  await ensureUserProfile(user.uid, getUserDisplayName(user)).catch(() => {
    // Profil oluşturulamazsa giriş yine de tamamlanmış sayılır.
  });
}

export async function signOutCurrentUser(): Promise<void> {
  await signOut(auth);
}

/** Firebase hata kodlarını Türkçe mesajlara çevirir. */
export function getAuthErrorMessage(error: unknown): string {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Geçersiz e-posta adresi.';
    case 'auth/missing-password':
      return 'Şifre alanı boş olamaz.';
    case 'auth/weak-password':
      return 'Şifre en az 6 karakter olmalı.';
    case 'auth/email-already-in-use':
      return 'Bu e-posta ile kayıtlı bir hesap zaten var.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-posta veya şifre hatalı.';
    case 'auth/too-many-requests':
      return 'Çok fazla deneme yapıldı, biraz sonra tekrar dene.';
    case 'auth/network-request-failed':
      return 'Ağ hatası: internet bağlantını kontrol et.';
    case 'auth/operation-not-allowed':
      return 'E-posta/şifre girişi Firebase konsolunda etkin değil.';
    case 'auth/configuration-not-found':
      return 'Firebase Authentication yapılandırması bulunamadı.';
    default:
      return 'Bir hata oluştu. Lütfen tekrar dene.';
  }
}
