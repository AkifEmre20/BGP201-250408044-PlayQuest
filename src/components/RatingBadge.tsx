import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { ICONS } from '@/constants/icons';
import { COLORS, FONT_SIZES } from '@/constants/theme';

/** Oyun kapağının köşesindeki Steam puanı; puan yoksa görünmez. */
export function RatingBadge({ rating }: { rating: string | null }) {
  if (!rating) {
    return null;
  }

  return (
    <View style={styles.ratingBadge}>
      <SymbolView name={ICONS.star} tintColor={COLORS.primary} size={10} />
      <Text style={styles.ratingText}>{rating}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ratingBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    height: 25,
    paddingHorizontal: 7,
    borderRadius: 13,
    backgroundColor: COLORS.badgeOverlay,
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    color: COLORS.textBright,
    fontSize: FONT_SIZES.caption,
    fontWeight: '800',
    marginLeft: 4,
  },
});
