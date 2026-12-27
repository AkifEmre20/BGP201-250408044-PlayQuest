import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text } from 'react-native';

import { ICONS } from '@/constants/icons';
import { COLORS, FONT_SIZES } from '@/constants/theme';
import type { ReviewVote } from '@/types';

type VoteButtonProps = {
  type: ReviewVote;
  count: number;
  isActive: boolean;
  accessibilityLabel: string;
  onPress: () => void;
};

/** Yorumun altındaki beğen/beğenme düğmesi ve oy sayısı. */
export function VoteButton({
  type,
  count,
  isActive,
  accessibilityLabel,
  onPress,
}: VoteButtonProps) {
  const isLike = type === 'like';
  const icon = isLike ? ICONS.like : ICONS.dislike;
  const activeIcon = isLike ? ICONS.likeFilled : ICONS.dislikeFilled;
  const activeColor = isLike ? COLORS.primary : COLORS.danger;
  const activeButton = isLike ? styles.reviewVoteButtonLike : styles.reviewVoteButtonDislike;
  const activeCount = isLike ? styles.reviewVoteCountLike : styles.reviewVoteCountDislike;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.reviewVoteButton,
        isActive && activeButton,
        pressed && styles.pressed,
      ]}>
      <SymbolView
        name={isActive ? activeIcon : icon}
        tintColor={isActive ? activeColor : COLORS.textInactive}
        size={12}
      />
      <Text style={[styles.reviewVoteCount, isActive && activeCount]}>{count}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  reviewVoteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  reviewVoteButtonLike: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySurface,
  },
  reviewVoteButtonDislike: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.dangerSurface,
  },
  reviewVoteCount: {
    color: COLORS.textInactive,
    fontSize: FONT_SIZES.micro,
    fontWeight: '800',
  },
  reviewVoteCountLike: {
    color: COLORS.primary,
  },
  reviewVoteCountDislike: {
    color: COLORS.danger,
  },
  pressed: {
    opacity: 0.84,
  },
});
