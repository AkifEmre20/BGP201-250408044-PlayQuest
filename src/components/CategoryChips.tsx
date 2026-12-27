import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { GENRE_FILTERS } from '@/constants/games';
import { COLORS, FONT_SIZES, SPACING } from '@/constants/theme';

type CategoryChipsProps = {
  selected: string;
  onSelect: (category: string) => void;
};

/** Oyun türüne göre filtreleme çipleri. */
export function CategoryChips({ selected, onSelect }: CategoryChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.categoryRow}>
      {GENRE_FILTERS.map((category) => {
        const isSelected = selected === category;
        return (
          <Pressable
            key={category}
            onPress={() => onSelect(category)}
            style={[styles.categoryChip, isSelected && styles.categoryChipSelected]}>
            <Text style={[styles.categoryText, isSelected && styles.categoryTextSelected]}>
              {category}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  categoryRow: {
    gap: 8,
    paddingVertical: SPACING.three,
  },
  categoryChip: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
  },
  categoryTextSelected: {
    color: COLORS.onPrimary,
  },
});
