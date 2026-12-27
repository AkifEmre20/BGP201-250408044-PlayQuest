import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { SymbolView } from 'expo-symbols';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { COLORS, MAX_CONTENT_WIDTH, SPACING } from '@/constants/theme';

const DOCS_URL = 'https://docs.expo.dev';

/** Web sürümünde sayfanın üstünde yüzen sekme çubuğu. */
export function WebTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.tabListContainer}>
      <ThemedView type="backgroundElement" style={styles.innerContainer}>
        <ThemedText type="smallBold" style={styles.brandText}>
          PlayQuest
        </ThemedText>

        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          return (
            <Pressable
              key={route.key}
              onPress={() => navigation.navigate(route.name)}
              style={({ pressed }) => pressed && styles.pressed}>
              <ThemedView
                type={isFocused ? 'backgroundSelected' : 'backgroundElement'}
                style={styles.tabButtonView}>
                <ThemedText type="small" themeColor={isFocused ? 'text' : 'textSecondary'}>
                  {descriptors[route.key].options.title}
                </ThemedText>
              </ThemedView>
            </Pressable>
          );
        })}

        <Pressable style={styles.externalPressable} onPress={() => Linking.openURL(DOCS_URL)}>
          <ThemedText type="link">Docs</ThemedText>
          <SymbolView
            tintColor={COLORS.text}
            name={{ ios: 'arrow.up.right.square', web: 'link' }}
            size={12}
          />
        </Pressable>
      </ThemedView>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute',
    top: 0,
    width: '100%',
    padding: SPACING.three,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  innerContainer: {
    paddingVertical: SPACING.two,
    paddingHorizontal: SPACING.five,
    borderRadius: SPACING.five,
    flexDirection: 'row',
    alignItems: 'center',
    flexGrow: 1,
    gap: SPACING.two,
    maxWidth: MAX_CONTENT_WIDTH,
  },
  brandText: {
    marginRight: 'auto',
  },
  pressed: {
    opacity: 0.7,
  },
  tabButtonView: {
    paddingVertical: SPACING.one,
    paddingHorizontal: SPACING.three,
    borderRadius: SPACING.three,
  },
  externalPressable: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.one,
    marginLeft: SPACING.three,
  },
});
