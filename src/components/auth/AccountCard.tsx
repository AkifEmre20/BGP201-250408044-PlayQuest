import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, FONT_SIZES } from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { getAuthErrorMessage, getUserDisplayName, signOutCurrentUser } from '@/services/auth';
import type { AuthUser } from '@/types';

/** Giriş yapmış kullanıcının hesap bilgisi ve çıkış düğmesi. */
export function AccountCard({ user }: { user: AuthUser }) {
  const { goHome, openProfile } = useAppNavigation();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const displayName = getUserDisplayName(user);

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await signOutCurrentUser();
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <View style={styles.accountCard}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{displayName.charAt(0).toUpperCase()}</Text>
      </View>
      <Text style={styles.accountName}>{displayName}</Text>
      <Text style={styles.accountEmail}>{user.email ?? 'E-posta yok'}</Text>
      <Text style={styles.accountHint}>
        Yorumların, puanların ve beğenilerin bu hesapla Firestore&apos;a kaydediliyor.
      </Text>

      {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

      <Pressable
        onPress={() => openProfile(user.uid)}
        style={({ pressed }) => [styles.profileButton, pressed && styles.pressed]}>
        <Text style={styles.profileButtonText}>Profilimi Gör</Text>
      </Pressable>

      <Pressable
        onPress={handleSignOut}
        disabled={isSigningOut}
        style={({ pressed }) => [
          styles.signOutButton,
          isSigningOut && styles.buttonDisabled,
          pressed && styles.pressed,
        ]}>
        <Text style={styles.signOutText}>{isSigningOut ? 'Çıkış yapılıyor...' : 'Çıkış Yap'}</Text>
      </Pressable>

      <Pressable
        onPress={goHome}
        style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}>
        <Text style={styles.linkButtonText}>Ana Sayfaya Dön</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  errorText: {
    color: COLORS.danger,
    fontSize: FONT_SIZES.small,
    marginTop: 12,
    lineHeight: 17,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  linkButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    paddingVertical: 6,
  },
  linkButtonText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.small,
    fontWeight: '700',
  },
  accountCard: {
    borderRadius: 22,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 22,
    marginTop: 10,
    alignItems: 'center',
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.onPrimary,
    fontSize: FONT_SIZES.screenTitle,
    fontWeight: '900',
  },
  accountName: {
    color: COLORS.text,
    fontSize: FONT_SIZES.title,
    fontWeight: '900',
    marginTop: 14,
  },
  accountEmail: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.body,
    marginTop: 4,
  },
  accountHint: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 12,
  },
  signOutButton: {
    height: 44,
    paddingHorizontal: 28,
    borderRadius: 22,
    backgroundColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  profileButton: {
    height: 44,
    paddingHorizontal: 28,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    alignSelf: 'stretch',
  },
  profileButtonText: {
    color: COLORS.onPrimary,
    fontSize: FONT_SIZES.body,
    fontWeight: '900',
  },
  signOutText: {
    color: COLORS.onDanger,
    fontSize: FONT_SIZES.body,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.84,
  },
});
