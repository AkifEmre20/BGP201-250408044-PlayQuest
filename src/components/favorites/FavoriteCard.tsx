import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GameCover } from '@/components/GameCover';
import { ICONS } from '@/constants/icons';
import { COLORS, FONT_SIZES } from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import type { PlayQuestGame } from '@/types';

type FavoriteCardProps = {
  game: PlayQuestGame;
  onRemove: (appId: number) => void;
};

/** Favoriler listesinde tek oyun; kalbe dokununca listeden çıkar. */
export function FavoriteCard({ game, onRemove }: FavoriteCardProps) {
  const { openGame } = useAppNavigation();
  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => openGame(game.appId)}
        style={({ pressed }) => [styles.cardMain, pressed && styles.pressed]}>
        <GameCover source={game.imageSource} label={game.title} style={styles.cover} />
        <View style={styles.info}>
          <Text numberOfLines={1} style={styles.gameTitle}>
            {game.title}
          </Text>
          <Text numberOfLines={2} style={styles.gameGenre}>
            {game.genreLabel}
          </Text>
          {game.rating ? (
            <View style={styles.ratingRow}>
              <SymbolView name={ICONS.star} tintColor={COLORS.primary} size={10} />
              <Text style={styles.ratingText}>{game.rating}/10</Text>
            </View>
          ) : null}
        </View>
      </Pressable>
      <Pressable
        accessibilityLabel={`${game.title} oyununu beğenilerden çıkar`}
        onPress={() => onRemove(game.appId)}
        hitSlop={8}
        style={({ pressed }) => [styles.heartButton, pressed && styles.pressed]}>
        <SymbolView name={ICONS.heartFilled} tintColor={COLORS.primary} size={16} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    marginBottom: 12,
  },
  cardMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cover: {
    width: 64,
    height: 96,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
  },
  info: {
    flex: 1,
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
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  ratingText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.caption,
    fontWeight: '800',
  },
  heartButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  pressed: {
    opacity: 0.84,
  },
});
