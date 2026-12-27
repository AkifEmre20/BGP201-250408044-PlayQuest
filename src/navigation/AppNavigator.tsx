import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/AnimatedSplashOverlay';
import { COLORS } from '@/constants/theme';
import { linking } from '@/navigation/linking';
import TabNavigator from '@/navigation/TabNavigator';
import type { RootStackParamList } from '@/navigation/types';
import AuthScreen from '@/screens/AuthScreen';
import GameDetailScreen from '@/screens/GameDetailScreen';
import ProfileScreen from '@/screens/ProfileScreen';

SplashScreen.preventAutoHideAsync();

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Kök Stack navigasyonu: sekmeler, oyun detayı, profil ve giriş ekranı. */
export default function AppNavigator() {
  const colorScheme = useColorScheme();

  return (
    <NavigationContainer
      linking={linking}
      theme={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <Stack.Navigator
        initialRouteName="Tabs"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.background },
        }}>
        <Stack.Screen name="Tabs" component={TabNavigator} options={{ title: 'PlayQuest' }} />
        <Stack.Screen
          name="GameDetail"
          component={GameDetailScreen}
          options={{ title: 'Oyun Detayı' }}
        />
        <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
        <Stack.Screen name="Auth" component={AuthScreen} options={{ title: 'Hesap' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
