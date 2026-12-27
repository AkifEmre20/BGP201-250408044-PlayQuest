import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GameCover } from '@/components/GameCover';
import { ICONS } from '@/constants/icons';
import { COLORS, FONT_SIZES } from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import type { PlayQuestGame } from '@/types';

type HeroCardProps = {
  game: PlayQuestGame;
  /** Oyun, bu hafta en çok puan alan oyun mu? */
  isWeeklyChampion: boolean;
};

/** Ana sayfanın üstündeki büyük oyun kartı. */
export function HeroCard({ game, isWeeklyChampion }: HeroCardProps) {
  const { openGame } = useAppNavigation();
  return (
    <Pressable
      onPress={() => openGame(game.appId)}
      style={({ pressed }) => [styles.hero, pressed && styles.pressed]}>
      <GameCover source={game.wideImageSource} label={game.title} style={styles.heroImage} />
      <View style={styles.heroOverlay} />
      <View style={styles.heroContent}>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>
            {isWeeklyChampion ? 'HAFTANIN OYUNU' : 'ÖNE ÇIKAN OYUN'}
          </Text>
        </View>
        <Text numberOfLines={2} style={styles.heroTitle}>
          {game.title}
        </Text>
        <View style={styles.heroMeta}>
          {game.rating ? (
            <>
              <SymbolView name={ICONS.star} tintColor={COLORS.primary} size={14} />
              <Text style={styles.heroRating}>{game.rating}</Text>
            </>
          ) : null}
          <Text numberOfLines={1} style={styles.heroGenre}>
            {game.genreLabel}
          </Text>
        </View>
      </View>
      <View style={styles.playButton}>
        <SymbolView name={ICONS.play} tintColor={COLORS.onPrimary} size={18} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: {
    width: '100%',
    aspectRatio: 16 / 9,
    maxHeight: 340,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
  },
  heroImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.homeHeroOverlay,
  },
  heroContent: {
    position: 'absolute',
    left: 18,
    right: 80,
    bottom: 18,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginBottom: 9,
  },
  heroBadgeText: {
    color: COLORS.onPrimary,
    fontSize: FONT_SIZES.badge,
    fontWeight: '900',
  },
  heroTitle: {
    color: COLORS.textBright,
    fontSize: FONT_SIZES.heroTitle,
    fontWeight: '900',
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
  },
  heroRating: {
    color: COLORS.textBright,
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
    marginLeft: 5,
  },
  heroGenre: {
    color: COLORS.textHero,
    fontSize: FONT_SIZES.small,
    marginLeft: 10,
    flexShrink: 1,
  },
  playButton: {
    position: 'absolute',
    right: 18,
    bottom: 18,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.84,
  },
});
