import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MAX_RATING, MIN_RATING } from '@/constants/review';
import { COLORS, FONT_SIZES } from '@/constants/theme';

const RATING_VALUES = Array.from(
  { length: MAX_RATING - MIN_RATING + 1 },
  (_, index) => MIN_RATING + index,
);

type RatingPickerProps = {
  userRating: number | null;
  isSignedIn: boolean;
  onRate: (value: number) => void;
};

/** Kullanıcının oyuna 1-10 arası puan verdiği bölüm. */
export function RatingPicker({ userRating, isSignedIn, onRate }: RatingPickerProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Puanın</Text>
      <Text style={styles.sectionSubtitle}>10 üzerinden değerlendir</Text>
      <View style={styles.ratingRow}>
        {RATING_VALUES.map((value) => {
          const isActive = userRating === value;
          return (
            <Pressable
              key={value}
              onPress={() => onRate(value)}
              style={({ pressed }) => [
                styles.ratingChip,
                isActive && styles.ratingChipActive,
                pressed && styles.pressed,
              ]}>
              <Text style={[styles.ratingChipText, isActive && styles.ratingChipTextActive]}>
                {value}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.ratingSummary}>
        {!isSignedIn
          ? 'Puan vermek için giriş yap.'
          : userRating === null
            ? 'Henüz puan vermedin.'
            : `Senin puanın: ${userRating}/10`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 22,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.heading,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
    marginTop: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  ratingChip: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  ratingChipText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.medium,
    fontWeight: '800',
  },
  ratingChipTextActive: {
    color: COLORS.onPrimary,
  },
  ratingSummary: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
    marginTop: 10,
  },
  pressed: {
    opacity: 0.84,
  },
});
