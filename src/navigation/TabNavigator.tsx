import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { Platform } from 'react-native';

import { WebTabBar } from '@/components/WebTabBar';
import { ICONS } from '@/constants/icons';
import { COLORS } from '@/constants/theme';
import type { TabParamList } from '@/navigation/types';
import ExploreScreen from '@/screens/ExploreScreen';
import FavoritesScreen from '@/screens/FavoritesScreen';
import HomeScreen from '@/screens/HomeScreen';

const Tab = createBottomTabNavigator<TabParamList>();

const ICON_SIZE = 24;

/** Web'de sekmeler üstte gösterilir; telefonda React Navigation'ın alt çubuğu kullanılır. */
const renderTabBar =
  Platform.OS === 'web' ? (props: BottomTabBarProps) => <WebTabBar {...props} /> : undefined;

/** Sekmeler: Ana Sayfa, Keşfet ve Favoriler. */
export default function TabNavigator() {
  return (
    <Tab.Navigator
      tabBar={renderTabBar}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: COLORS.background },
        tabBarActiveTintColor: COLORS.text,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: { backgroundColor: COLORS.background, borderTopColor: COLORS.border },
      }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Ana Sayfa',
          tabBarIcon: ({ color }) => (
            <Image
              source={require('@/assets/images/tabIcons/home.png')}
              tintColor={color}
              style={{ width: ICON_SIZE, height: ICON_SIZE }}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Explore"
        component={ExploreScreen}
        options={{
          title: 'Keşfet',
          tabBarIcon: ({ color }) => (
            <Image
              source={require('@/assets/images/tabIcons/explore.png')}
              tintColor={color}
              style={{ width: ICON_SIZE, height: ICON_SIZE }}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          title: 'Favoriler',
          tabBarIcon: ({ color, focused }) => (
            <SymbolView
              name={focused ? ICONS.heartFilled : ICONS.heart}
              tintColor={color}
              size={ICON_SIZE}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
