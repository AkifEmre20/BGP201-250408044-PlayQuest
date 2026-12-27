import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryChips } from '@/components/CategoryChips';
import { GameRow } from '@/components/home/GameRow';
import { HeroCard } from '@/components/home/HeroCard';
import { HomeHeader } from '@/components/home/HomeHeader';
import { StatsCard } from '@/components/home/StatsCard';
import { SteamWarning } from '@/components/SteamWarning';
import {
  COLORS,
  FONT_SIZES,
  MAX_CONTENT_WIDTH,
  SPACING,
  WEB_TAB_BAR_INSET,
} from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { useAuth } from '@/hooks/useAuth';
import { useGames } from '@/hooks/useGames';
import { useWeeklyGame } from '@/hooks/useWeeklyGame';

/** Bu hafta puan alan oyun yoksa ana sayfa kartında gösterilecek yedek oyun. */
const HERO_APP_ID = 1091500;

export default function HomeScreen() {
  const [selectedCategory, setSelectedCategory] = useState<string>('Hepsi');
  const { games, status, failedCount, refresh } = useGames();
  const { appId: weeklyAppId } = useWeeklyGame();
  const { user } = useAuth();
  const { openExplore } = useAppNavigation();

  const weeklyGame =
    weeklyAppId !== null ? games.find((game) => game.appId === weeklyAppId) : undefined;
  const hero = weeklyGame ?? games.find((game) => game.appId === HERO_APP_ID) ?? games[0];
  const recommendations = games.filter((game) => game.appId !== hero?.appId);
  const visibleGames =
    selectedCategory === 'Hepsi'
      ? recommendations
      : recommendations.filter((game) => game.genres.includes(selectedCategory));

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <HomeHeader user={user} />

          <SteamWarning
            status={status}
            failedCount={failedCount}
            onRefresh={refresh}
            style={styles.warning}
          />

          {hero ? <HeroCard game={hero} isWeeklyChampion={weeklyGame !== undefined} /> : null}

          <CategoryChips selected={selectedCategory} onSelect={setSelectedCategory} />

          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Senin için seçtik</Text>
              <Text style={styles.sectionSubtitle}>
                {status === 'loading'
                  ? "Steam'den güncelleniyor..."
                  : 'Steam verilerine göre önerildi'}
              </Text>
            </View>
            <Pressable onPress={openExplore}>
              <Text style={styles.seeAll}>Tümünü gör</Text>
            </Pressable>
          </View>

          {status === 'loading' && recommendations.every((game) => !game.isLive) ? (
            <View style={styles.loadingCard}>
              <ActivityIndicator color={COLORS.primary} />
              <Text style={styles.loadingText}>Oyunlar yükleniyor</Text>
            </View>
          ) : visibleGames.length > 0 ? (
            <GameRow games={visibleGames} />
          ) : (
            <View style={styles.emptyRow}>
              <Text style={styles.emptyRowText}>Bu kategoride oyun yok.</Text>
            </View>
          )}

          <StatsCard games={games} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    paddingHorizontal: SPACING.three,
    paddingTop: WEB_TAB_BAR_INSET,
    paddingBottom: SPACING.four,
    maxWidth: MAX_CONTENT_WIDTH,
    width: '100%',
    alignSelf: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 6,
    marginBottom: 12,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.section,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
    marginTop: 3,
  },
  seeAll: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.small,
    fontWeight: '800',
  },
  loadingCard: {
    height: 210,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
    marginTop: 10,
  },
  emptyRow: {
    height: 120,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyRowText: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
  },
  warning: {
    marginBottom: SPACING.three,
  },
});
