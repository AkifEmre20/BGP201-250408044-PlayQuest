import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/AnimatedSplashOverlay';
import { COLORS } from '@/constants/theme';
import { AuthProvider } from '@/context/AuthContext';

SplashScreen.preventAutoHideAsync();

/** Kök Stack navigasyonu: sekmeler, oyun detayı, profil ve giriş ekranı. */
export default function AppNavigator() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <AnimatedSplashOverlay />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.background },
          }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="game/[appId]" />
          <Stack.Screen name="profile/[uid]" />
          <Stack.Screen name="auth" />
        </Stack>
      </ThemeProvider>
    </AuthProvider>
  );
}
