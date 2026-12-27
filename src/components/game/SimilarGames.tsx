import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GameCover } from '@/components/GameCover';
import { COLORS, FONT_SIZES } from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import type { PlayQuestGame } from '@/types';

type SimilarGamesProps = {
  /** Sayfası açık olan oyunun adı. */
  title: string;
  games: PlayQuestGame[];
};

/** Ortak türlere göre önerilen oyunlar; öneri yoksa görünmez. */
export function SimilarGames({ title, games }: SimilarGamesProps) {
  const { openGame } = useAppNavigation();
  if (games.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Bu oyunu da sevebilirsiniz</Text>
      <Text style={styles.sectionSubtitle}>{title} hoşuna gittiyse bunlara da göz at</Text>
      {games.map((game) => (
        <Pressable
          key={game.appId}
          onPress={() => openGame(game.appId)}
          style={({ pressed }) => [styles.similarCard, pressed && styles.pressed]}>
          <GameCover source={game.imageSource} label={game.title} style={styles.similarImage} />
          <View style={styles.similarInfo}>
            <Text numberOfLines={1} style={styles.similarTitle}>
              {game.title}
            </Text>
            <Text numberOfLines={1} style={styles.similarGenre}>
              {game.genreLabel}
            </Text>
            {game.rating ? (
              <Text style={styles.similarRating}>Steam {game.rating}/10</Text>
            ) : null}
          </View>
          <Text style={styles.similarArrow}>→</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 22,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.heading,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
    marginTop: 4,
  },
  similarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    marginTop: 10,
  },
  similarImage: {
    width: 64,
    height: 96,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
  },
  similarInfo: {
    flex: 1,
  },
  similarTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.medium,
    fontWeight: '800',
  },
  similarGenre: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.caption,
    marginTop: 3,
  },
  similarRating: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.caption,
    fontWeight: '800',
    marginTop: 6,
  },
  similarArrow: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.subheading,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.84,
  },
});
