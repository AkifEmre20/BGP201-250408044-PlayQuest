import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text } from 'react-native';

import { ICONS } from '@/constants/icons';
import { COLORS, FONT_SIZES } from '@/constants/theme';

type LikeButtonProps = {
  isLiked: boolean;
  onPress: () => void;
};

/** Oyunu favorilere ekleyen veya çıkaran düğme. */
export function LikeButton({ isLiked, onPress }: LikeButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.likeButton,
        isLiked && styles.likeButtonActive,
        pressed && styles.pressed,
      ]}>
      <SymbolView
        name={isLiked ? ICONS.heartFilled : ICONS.heart}
        tintColor={isLiked ? COLORS.onPrimary : COLORS.text}
        size={14}
      />
      <Text style={[styles.likeText, isLiked && styles.likeTextActive]}>
        {isLiked ? 'Beğendin' : 'Beğen'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  likeButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  likeText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.small,
    fontWeight: '800',
  },
  likeTextActive: {
    color: COLORS.onPrimary,
  },
  pressed: {
    opacity: 0.84,
  },
});
