import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, FONT_SIZES } from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { getUserDisplayName } from '@/services/auth';
import type { AuthUser } from '@/types';

/** Karşılama yazısı ve profil/giriş düğmesi. */
export function HomeHeader({ user }: { user: AuthUser | null }) {
  const { openAuth, openProfile } = useAppNavigation();
  const displayName = getUserDisplayName(user);

  return (
    <View style={styles.header}>
      <View>
        <Text style={styles.greeting}>{user ? 'Hoş geldin,' : 'Merhaba,'}</Text>
        <Text style={styles.username}>{displayName}</Text>
      </View>
      {user ? (
        <Pressable
          accessibilityLabel="Profilim"
          onPress={() => openProfile(user.uid)}
          style={({ pressed }) => [styles.profileButton, pressed && styles.pressed]}>
          <Text style={styles.profileText}>{displayName.charAt(0).toUpperCase()}</Text>
          <View style={styles.onlineDot} />
        </Pressable>
      ) : (
        <Pressable
          onPress={openAuth}
          style={({ pressed }) => [styles.loginButton, pressed && styles.pressed]}>
          <Text style={styles.loginButtonText}>Giriş Yap</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.body,
  },
  username: {
    color: COLORS.text,
    fontSize: FONT_SIZES.title,
    fontWeight: '800',
    marginTop: 2,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    color: COLORS.onPrimary,
    fontSize: FONT_SIZES.heading,
    fontWeight: '900',
  },
  loginButton: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginButtonText: {
    color: COLORS.onPrimary,
    fontSize: FONT_SIZES.small,
    fontWeight: '900',
  },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.online,
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  pressed: {
    opacity: 0.84,
  },
});
