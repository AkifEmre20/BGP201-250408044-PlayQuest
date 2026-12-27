import { FlatList, Pressable, StyleSheet, Text } from 'react-native';

import { GameCover } from '@/components/GameCover';
import { COLORS, FONT_SIZES } from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import type { PlayQuestGame } from '@/types';

/** Profildeki favori oyunların yatay listesi. */
export function FavoriteRow({ games }: { games: PlayQuestGame[] }) {
  const { openGame } = useAppNavigation();
  return (
    <FlatList
      horizontal
      data={games}
      keyExtractor={(game) => String(game.appId)}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.favoriteRow}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => openGame(item.appId)}
          style={({ pressed }) => [styles.favoriteCard, pressed && styles.pressed]}>
          <GameCover source={item.imageSource} label={item.title} style={styles.favoriteCover} />
          <Text numberOfLines={1} style={styles.favoriteTitle}>
            {item.title}
          </Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  favoriteRow: {
    gap: 12,
    paddingRight: 4,
  },
  favoriteCard: {
    width: 104,
  },
  favoriteCover: {
    width: 104,
    height: 156,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
  },
  favoriteTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.small,
    fontWeight: '700',
    marginTop: 6,
  },
  pressed: {
    opacity: 0.84,
  },
});
