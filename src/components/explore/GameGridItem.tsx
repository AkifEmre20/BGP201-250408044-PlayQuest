import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GameCover } from '@/components/GameCover';
import { RatingBadge } from '@/components/RatingBadge';
import { COLORS, FONT_SIZES } from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import type { PlayQuestGame } from '@/types';

/** Keşfet ekranındaki iki sütunlu listede tek oyun kartı. */
export function GameGridItem({ game }: { game: PlayQuestGame }) {
  const { openGame } = useAppNavigation();
  return (
    <Pressable
      onPress={() => openGame(game.appId)}
      style={({ pressed }) => [styles.gameCard, pressed && styles.pressed]}>
      <View>
        <GameCover source={game.imageSource} label={game.title} style={styles.gameImage} />
        <RatingBadge rating={game.rating} />
      </View>
      <View style={styles.gameInfo}>
        <Text numberOfLines={1} style={styles.gameTitle}>
          {game.title}
        </Text>
        <Text numberOfLines={1} style={styles.gameGenre}>
          {game.genreLabel}
        </Text>
        {game.releaseDate ? (
          <Text numberOfLines={1} style={styles.gameMeta}>
            {game.releaseDate}
            {game.developer ? ` · ${game.developer}` : ''}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gameCard: {
    width: '48%',
    marginBottom: 18,
  },
  gameImage: {
    width: '100%',
    aspectRatio: 2 / 3,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
  },
  gameInfo: {
    marginTop: 8,
  },
  gameTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.medium,
    fontWeight: '800',
  },
  gameGenre: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
    marginTop: 3,
  },
  gameMeta: {
    color: COLORS.textFaint,
    fontSize: FONT_SIZES.caption,
    marginTop: 2,
  },
  pressed: {
    opacity: 0.84,
  },
});
