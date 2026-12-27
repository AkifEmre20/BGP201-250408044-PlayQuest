import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { ICONS } from '@/constants/icons';
import { COLORS, FONT_SIZES } from '@/constants/theme';
import type { GamesStatus } from '@/types';

type SteamWarningProps = {
  status: GamesStatus;
  /** Steam'den alınamayan oyun sayısı. */
  failedCount: number;
  onRefresh: () => void;
  style?: StyleProp<ViewStyle>;
};

/** Steam verisi eksik geldiyse uyarı ve yenileme düğmesi gösterir. */
export function SteamWarning({ status, failedCount, onRefresh, style }: SteamWarningProps) {
  if (status !== 'error' && failedCount === 0) {
    return null;
  }

  return (
    <Pressable
      onPress={onRefresh}
      style={({ pressed }) => [styles.banner, style, pressed && styles.pressed]}>
      <SymbolView name={ICONS.warning} tintColor={COLORS.danger} size={14} />
      <Text style={styles.bannerText}>
        {status === 'error'
          ? "Steam'e ulaşılamadı, yerel veriler gösteriliyor."
          : `${failedCount} oyun Steam'den yüklenemedi.`}
      </Text>
      <Text style={styles.bannerAction}>Yenile</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.warningBorder,
    backgroundColor: COLORS.warningSurface,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  bannerText: {
    flex: 1,
    color: COLORS.warningText,
    fontSize: FONT_SIZES.caption,
  },
  bannerAction: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.caption,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.84,
  },
});
