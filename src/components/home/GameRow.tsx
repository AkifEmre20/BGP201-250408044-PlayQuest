import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { GameCover } from '@/components/GameCover';
import { RatingBadge } from '@/components/RatingBadge';
import { COLORS, FONT_SIZES } from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import type { PlayQuestGame } from '@/types';

/** Önerilen oyunların yatay kaydırılan listesi. */
export function GameRow({ games }: { games: PlayQuestGame[] }) {
  const { openGame } = useAppNavigation();
  return (
    <FlatList
      data={games}
      horizontal
      keyExtractor={(game) => String(game.appId)}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.gameRow}
      style={styles.gameList}
      renderItem={({ item: game }) => (
        <Pressable
          onPress={() => openGame(game.appId)}
          style={({ pressed }) => [styles.gameCard, pressed && styles.pressed]}>
          <View>
            <GameCover source={game.imageSource} label={game.title} style={styles.gameImage} />
            <RatingBadge rating={game.rating} />
          </View>
          <Text numberOfLines={1} style={styles.gameTitle}>
            {game.title}
          </Text>
          <Text numberOfLines={1} style={styles.gameGenre}>
            {game.genreLabel}
          </Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  gameRow: {
    gap: 12,
    paddingRight: 16,
  },
  gameList: {
    flexGrow: 0,
  },
  gameCard: {
    width: 145,
  },
  gameImage: {
    width: 145,
    aspectRatio: 2 / 3,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
  },
  gameTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.medium,
    fontWeight: '800',
    marginTop: 8,
  },
  gameGenre: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
    marginTop: 3,
  },
  pressed: {
    opacity: 0.84,
  },
});
