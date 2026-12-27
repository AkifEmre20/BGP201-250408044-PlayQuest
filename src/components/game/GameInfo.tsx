import { StyleSheet, Text, View } from 'react-native';

import { GameCover } from '@/components/GameCover';
import { COLORS, FONT_SIZES } from '@/constants/theme';
import type { PlayQuestGame } from '@/types';

type GameInfoProps = {
  game: PlayQuestGame;
  reviewCount: number;
};

/** Oyunun kapağı, Steam bilgileri ve açıklaması. */
export function GameInfo({ game, reviewCount }: GameInfoProps) {
  return (
    <>
      <View style={styles.hero}>
        <GameCover
          source={game.wideImageSource}
          label={game.title}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.heroOverlay} />
        <View style={styles.heroContent}>
          <Text style={styles.heroTitle}>{game.title}</Text>
          <Text numberOfLines={2} style={styles.heroGenres}>
            {game.genreLabel}
          </Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <InfoItem label="Steam Puanı" value={game.rating ? `${game.rating}/10` : '—'} />
        <View style={styles.infoDivider} />
        <InfoItem label="Çıkış" value={game.releaseDate ?? '—'} />
        <View style={styles.infoDivider} />
        <InfoItem label="Yorum" value={String(reviewCount)} />
      </View>

      {game.developer ? <Text style={styles.developer}>Yapımcı: {game.developer}</Text> : null}

      {game.description ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Oyun Hakkında</Text>
          <Text style={styles.description}>{game.description}</Text>
        </View>
      ) : null}
    </>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoItem}>
      <Text style={styles.infoValue}>{value}</Text>
      <Text style={styles.infoLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    width: '100%',
    aspectRatio: 16 / 9,
    maxHeight: 340,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.gameHeroOverlay,
  },
  heroContent: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
  },
  heroTitle: {
    color: COLORS.textBright,
    fontSize: FONT_SIZES.gameTitle,
    fontWeight: '900',
  },
  heroGenres: {
    color: COLORS.textHero,
    fontSize: FONT_SIZES.small,
    marginTop: 6,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 14,
    marginTop: 14,
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  infoValue: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.large,
    fontWeight: '900',
  },
  infoLabel: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.micro,
    marginTop: 4,
  },
  infoDivider: {
    width: 1,
    height: 30,
    backgroundColor: COLORS.border,
  },
  developer: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
    marginTop: 10,
  },
  section: {
    marginTop: 22,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.heading,
    fontWeight: '800',
  },
  description: {
    color: COLORS.textBody,
    fontSize: FONT_SIZES.body,
    lineHeight: 20,
    marginTop: 8,
  },
});
