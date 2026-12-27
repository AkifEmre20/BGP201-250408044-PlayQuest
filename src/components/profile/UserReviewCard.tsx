import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ICONS } from '@/constants/icons';
import { COLORS, FONT_SIZES } from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import type { GameReview, PlayQuestGame } from '@/types';
import { formatDate } from '@/utils/date';

type UserReviewCardProps = {
  review: GameReview;
  /** Yorum yapılan oyun; katalogda yoksa undefined. */
  game: PlayQuestGame | undefined;
};

/** Kullanıcının yazdığı yorum; dokununca oyun sayfasındaki yorum açılır. */
export function UserReviewCard({ review, game }: UserReviewCardProps) {
  const { openGame } = useAppNavigation();
  return (
    <Pressable
      onPress={() => openGame(review.appId, review.id)}
      style={({ pressed }) => [styles.reviewCard, pressed && styles.pressed]}>
      <View style={styles.reviewHeader}>
        <Text numberOfLines={1} style={styles.reviewGame}>
          {game?.title ?? `Oyun #${review.appId}`}
        </Text>
        <View style={styles.reviewRating}>
          <SymbolView name={ICONS.star} tintColor={COLORS.primary} size={10} />
          <Text style={styles.reviewRatingText}>{review.rating}/10</Text>
        </View>
      </View>
      <Text style={styles.reviewComment}>{review.comment}</Text>
      <Text style={styles.reviewDate}>
        {formatDate(review.createdAt)}
        {review.updatedAt ? ' · düzenlendi' : ''}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  reviewCard: {
    borderRadius: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginBottom: 10,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  reviewGame: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.small,
    fontWeight: '800',
    flexShrink: 1,
  },
  reviewRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reviewRatingText: {
    color: COLORS.textBright,
    fontSize: FONT_SIZES.caption,
    fontWeight: '800',
  },
  reviewComment: {
    color: COLORS.textBody,
    fontSize: FONT_SIZES.body,
    lineHeight: 19,
    marginTop: 6,
  },
  reviewDate: {
    color: COLORS.textFaint,
    fontSize: FONT_SIZES.micro,
    marginTop: 8,
  },
  pressed: {
    opacity: 0.84,
  },
});
