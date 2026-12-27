import { StyleSheet, Text, View } from 'react-native';

import { COLORS, FONT_SIZES } from '@/constants/theme';
import type { PlayQuestGame } from '@/types';
import { averageSteamRating } from '@/utils/rating';

/** Ana sayfanın altındaki katalog özeti. */
export function StatsCard({ games }: { games: PlayQuestGame[] }) {
  return (
    <View style={styles.statsCard}>
      <StatItem label="Oyun" value={String(games.length)} />
      <View style={styles.statDivider} />
      <StatItem label="Steam'de" value={String(games.filter((game) => game.isLive).length)} />
      <View style={styles.statDivider} />
      <StatItem
        label="Ortalama"
        value={averageSteamRating(games.map((game) => game.rating)) ?? '—'}
      />
    </View>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statNumber}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  statsCard: {
    height: 86,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.stat,
    fontWeight: '900',
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.caption,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 38,
    backgroundColor: COLORS.border,
  },
});
