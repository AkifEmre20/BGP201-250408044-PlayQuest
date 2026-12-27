import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ICONS } from '@/constants/icons';
import { COLORS, FONT_SIZES, SPACING } from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';

type TopBarProps = {
  title: string;
  onBack: () => void;
  /** Geri düğmesinin yanında ana sayfa düğmesi de gösterilsin mi? */
  showHome?: boolean;
  /** Sağ tarafa eklenecek düğme. */
  children?: ReactNode;
};

/** Stack ekranlarının üst çubuğu: geri, ana sayfa ve başlık. */
export function TopBar({ title, onBack, showHome = false, children }: TopBarProps) {
  const { goHome } = useAppNavigation();
  return (
    <View style={styles.topBar}>
      <Pressable
        accessibilityLabel="Geri"
        onPress={onBack}
        style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
        <Text style={styles.backIcon}>←</Text>
      </Pressable>
      {showHome ? (
        <Pressable
          accessibilityLabel="Ana sayfaya dön"
          onPress={goHome}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
          <SymbolView name={ICONS.home} tintColor={COLORS.text} size={16} />
        </Pressable>
      ) : null}
      <Text numberOfLines={1} style={styles.topBarTitle}>
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.two,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    color: COLORS.text,
    fontSize: FONT_SIZES.section,
    fontWeight: '800',
    marginTop: -2,
  },
  topBarTitle: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.84,
  },
});
