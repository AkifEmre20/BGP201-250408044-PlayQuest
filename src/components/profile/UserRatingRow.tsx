import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GameCover } from '@/components/GameCover';
import { ICONS } from '@/constants/icons';
import { COLORS, FONT_SIZES } from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import type { PlayQuestGame, UserRating } from '@/types';

type UserRatingRowProps = {
  item: UserRating;
  /** Puanlanan oyun; katalogda yoksa undefined. */
  game: PlayQuestGame | undefined;
};

/** Kullanıcının bir oyuna verdiği puan. */
export function UserRatingRow({ item, game }: UserRatingRowProps) {
  const { openGame } = useAppNavigation();
  const title = game?.title ?? `Oyun #${item.appId}`;

  return (
    <Pressable
      onPress={() => openGame(item.appId)}
      style={({ pressed }) => [styles.ratingRow, pressed && styles.pressed]}>
      <View style={styles.smallCover}>
        <GameCover
          source={game?.imageSource ?? null}
          label={title}
          style={StyleSheet.absoluteFill}
        />
      </View>
      <View style={styles.rowInfo}>
        <Text numberOfLines={1} style={styles.rowTitle}>
          {title}
        </Text>
        <Text numberOfLines={1} style={styles.rowSubtitle}>
          {game?.genreLabel ?? ''}
        </Text>
      </View>
      <View style={styles.scoreBadge}>
        <SymbolView name={ICONS.star} tintColor={COLORS.primary} size={10} />
        <Text style={styles.scoreText}>{item.rating}/10</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    marginBottom: 10,
  },
  smallCover: {
    width: 42,
    height: 63,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
  },
  rowInfo: {
    flex: 1,
  },
  rowTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.medium,
    fontWeight: '800',
  },
  rowSubtitle: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.caption,
    marginTop: 3,
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  scoreText: {
    color: COLORS.textBright,
    fontSize: FONT_SIZES.small,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.84,
  },
});
