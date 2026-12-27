import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

import { VoteButton } from '@/components/game/VoteButton';
import { ICONS } from '@/constants/icons';
import { COLORS, FONT_SIZES } from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import type { GameReview, ReviewVote } from '@/types';
import { formatDateTime } from '@/utils/date';

type ReviewCardProps = {
  review: GameReview;
  /** Yorumu giriş yapan kullanıcı mı yazdı? */
  isOwnReview: boolean;
  /** Profilden gelinen yorum vurgulanır. */
  isFocused: boolean;
  vote: ReviewVote | undefined;
  isBusy: boolean;
  onVote: (value: ReviewVote) => void;
  onEdit: () => void;
  onDelete: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
};

/** Tek bir oyun yorumu: yazan, puan, metin, oylar ve düzenle/sil düğmeleri. */
export function ReviewCard({
  review,
  isOwnReview,
  isFocused,
  vote,
  isBusy,
  onVote,
  onEdit,
  onDelete,
  onLayout,
}: ReviewCardProps) {
  const { openProfile } = useAppNavigation();
  return (
    <View onLayout={onLayout} style={[styles.reviewCard, isFocused && styles.reviewCardFocused]}>
      <View style={styles.reviewHeader}>
        <Pressable
          accessibilityLabel={`${review.author} profilini aç`}
          onPress={() => openProfile(review.uid)}
          style={({ pressed }) => [styles.reviewAuthorButton, pressed && styles.pressed]}>
          <Text numberOfLines={1} style={styles.reviewAuthor}>
            {review.author}
            {isOwnReview ? ' (sen)' : ''}
          </Text>
          <Text style={styles.reviewAuthorArrow}>›</Text>
        </Pressable>
        <View style={styles.reviewRating}>
          <SymbolView name={ICONS.star} tintColor={COLORS.primary} size={10} />
          <Text style={styles.reviewRatingText}>{review.rating}/10</Text>
        </View>
      </View>

      <Text style={styles.reviewComment}>{review.comment}</Text>

      <View style={styles.reviewVoteRow}>
        <VoteButton
          type="like"
          count={review.likeCount}
          isActive={vote === 'like'}
          accessibilityLabel={`${review.author} yorumunu beğen`}
          onPress={() => onVote('like')}
        />
        <VoteButton
          type="dislike"
          count={review.dislikeCount}
          isActive={vote === 'dislike'}
          accessibilityLabel={`${review.author} yorumunu beğenme`}
          onPress={() => onVote('dislike')}
        />
      </View>

      <View style={styles.reviewFooter}>
        <Text style={styles.reviewDate}>
          {formatDateTime(review.createdAt)}
          {review.updatedAt ? ' · düzenlendi' : ''}
        </Text>
        {isOwnReview ? (
          <View style={styles.reviewActions}>
            <Pressable
              onPress={onEdit}
              disabled={isBusy}
              style={({ pressed }) => [styles.reviewActionButton, pressed && styles.pressed]}>
              <Text style={styles.reviewActionText}>Düzenle</Text>
            </Pressable>
            <Pressable
              onPress={onDelete}
              disabled={isBusy}
              style={({ pressed }) => [styles.reviewActionButton, pressed && styles.pressed]}>
              <Text style={[styles.reviewActionText, styles.reviewActionDanger]}>Sil</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  reviewCard: {
    borderRadius: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginTop: 10,
  },
  reviewCardFocused: {
    borderColor: COLORS.primary,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reviewAuthor: {
    color: COLORS.text,
    fontSize: FONT_SIZES.body,
    fontWeight: '800',
  },
  reviewAuthorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  reviewAuthorArrow: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.subheading,
    fontWeight: '800',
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
  reviewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 8,
  },
  reviewDate: {
    color: COLORS.textFaint,
    fontSize: FONT_SIZES.micro,
    flexShrink: 1,
  },
  reviewActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reviewActionButton: {
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 13,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewActionText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.micro,
    fontWeight: '800',
  },
  reviewActionDanger: {
    color: COLORS.danger,
  },
  reviewVoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  pressed: {
    opacity: 0.84,
  },
});
