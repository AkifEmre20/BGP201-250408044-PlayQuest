import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, FONT_SIZES } from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { signOutCurrentUser } from '@/services/auth';

/** Kendi profilinin altındaki oturum kapatma düğmesi. */
export function SignOutSection() {
  const { goHome } = useAppNavigation();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await signOutCurrentUser();
      setError(null);
      goHome();
    } catch {
      setError('Çıkış yapılamadı. Lütfen tekrar dene.');
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <View style={styles.signOutSection}>
      {error ? <Text style={styles.signOutError}>{error}</Text> : null}
      <Pressable
        onPress={handleSignOut}
        disabled={isSigningOut}
        style={({ pressed }) => [
          styles.signOutButton,
          isSigningOut && styles.signOutButtonDisabled,
          pressed && styles.pressed,
        ]}>
        <Text style={styles.signOutText}>
          {isSigningOut ? 'Çıkış yapılıyor...' : 'Oturumu Kapat'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  signOutSection: {
    marginTop: 28,
    alignItems: 'center',
  },
  signOutError: {
    color: COLORS.danger,
    fontSize: FONT_SIZES.small,
    marginBottom: 10,
  },
  signOutButton: {
    height: 46,
    alignSelf: 'stretch',
    borderRadius: 23,
    backgroundColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutButtonDisabled: {
    opacity: 0.6,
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
