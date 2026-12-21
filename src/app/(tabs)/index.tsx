import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GameCover } from '@/components/game-cover';
import { GENRE_FILTERS } from '@/constants/games';
import { Icons } from '@/constants/icons';
import { BottomTabInset, MaxContentWidth, Spacing, WebTabBarInset } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useGames } from '@/hooks/use-games';
import { useWeeklyGame } from '@/hooks/use-weekly-game';
import { getUserDisplayName } from '@/services/auth';

/** Bu hafta puan alan oyun yoksa ana sayfa kartında gösterilecek yedek oyun. */
const HERO_APP_ID = 1091500;

function openGame(appId: number) {
  router.push({ pathname: '/game/[appId]', params: { appId: String(appId) } });
}

export default function HomeScreen() {
  const [selectedCategory, setSelectedCategory] = useState<string>('Hepsi');
  const { games, status, failedCount, refresh } = useGames();
  const { appId: weeklyAppId } = useWeeklyGame();
  const { user } = useAuth();
  const displayName = getUserDisplayName(user);

  const weeklyGame =
    weeklyAppId !== null ? games.find((game) => game.appId === weeklyAppId) : undefined;
  const hero = weeklyGame ?? games.find((game) => game.appId === HERO_APP_ID) ?? games[0];
  const isWeeklyChampion = weeklyGame !== undefined;
  const recommendations = games.filter((game) => game.appId !== hero?.appId);
  const visibleGames =
    selectedCategory === 'Hepsi'
      ? recommendations
      : recommendations.filter((game) => game.genres.includes(selectedCategory));

  const hasWarning = status === 'error' || failedCount > 0;

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>{user ? 'Hoş geldin,' : 'Merhaba,'}</Text>
              <Text style={styles.username}>{displayName}</Text>
            </View>
            {user ? (
              <Pressable
                accessibilityLabel="Profilim"
                onPress={() =>
                  router.push({ pathname: '/profile/[uid]', params: { uid: user.uid } })
                }
                style={({ pressed }) => [styles.profileButton, pressed && styles.pressed]}>
                <Text style={styles.profileText}>{displayName.charAt(0).toUpperCase()}</Text>
                <View style={styles.onlineDot} />
              </Pressable>
            ) : (
              <Pressable
                onPress={() => router.push('/auth')}
                style={({ pressed }) => [styles.loginButton, pressed && styles.pressed]}>
                <Text style={styles.loginButtonText}>Giriş Yap</Text>
              </Pressable>
            )}
          </View>

          {hasWarning ? (
            <Pressable
              onPress={refresh}
              style={({ pressed }) => [styles.banner, pressed && styles.pressed]}>
              <SymbolView name={Icons.warning} tintColor="#FF6B81" size={14} />
              <Text style={styles.bannerText}>
                {status === 'error'
                  ? "Steam'e ulaşılamadı, yerel veriler gösteriliyor."
                  : `${failedCount} oyun Steam'den yüklenemedi.`}
              </Text>
              <Text style={styles.bannerAction}>Yenile</Text>
            </Pressable>
          ) : null}

          {hero ? (
            <Pressable
              onPress={() => openGame(hero.appId)}
              style={({ pressed }) => [styles.hero, pressed && styles.pressed]}>
              <GameCover
                source={hero.wideImageSource}
                label={hero.title}
                style={styles.heroImage}
              />
              <View style={styles.heroOverlay} />
              <View style={styles.heroContent}>
                <View style={styles.heroBadge}>
                  <Text style={styles.heroBadgeText}>
                    {isWeeklyChampion ? 'HAFTANIN OYUNU' : 'ÖNE ÇIKAN OYUN'}
                  </Text>
                </View>
                <Text numberOfLines={2} style={styles.heroTitle}>
                  {hero.title}
                </Text>
                <View style={styles.heroMeta}>
                  {hero.rating ? (
                    <>
                      <SymbolView name={Icons.star} tintColor="#C8FF3D" size={14} />
                      <Text style={styles.heroRating}>{hero.rating}</Text>
                    </>
                  ) : null}
                  <Text numberOfLines={1} style={styles.heroGenre}>
                    {hero.genreLabel}
                  </Text>
                </View>
              </View>
              <View style={styles.playButton}>
                <SymbolView name={Icons.play} tintColor="#101308" size={18} />
              </View>
            </Pressable>
          ) : null}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}>
            {GENRE_FILTERS.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <Pressable
                  key={category}
                  onPress={() => setSelectedCategory(category)}
                  style={[styles.categoryChip, isSelected && styles.categoryChipSelected]}>
                  <Text style={[styles.categoryText, isSelected && styles.categoryTextSelected]}>
                    {category}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Senin için seçtik</Text>
              <Text style={styles.sectionSubtitle}>
                {status === 'loading'
                  ? "Steam'den güncelleniyor..."
                  : 'Steam verilerine göre önerildi'}
              </Text>
            </View>
            <Pressable onPress={() => router.push('/explore')}>
              <Text style={styles.seeAll}>Tümünü gör</Text>
            </Pressable>
          </View>

          {status === 'loading' && recommendations.every((game) => !game.isLive) ? (
            <View style={styles.loadingCard}>
              <ActivityIndicator color="#C8FF3D" />
              <Text style={styles.loadingText}>Oyunlar yükleniyor</Text>
            </View>
          ) : visibleGames.length > 0 ? (
            <FlatList
              data={visibleGames}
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
                    <GameCover
                      source={game.imageSource}
                      label={game.title}
                      style={styles.gameImage}
                    />
                    {game.rating ? (
                      <View style={styles.ratingBadge}>
                        <SymbolView name={Icons.star} tintColor="#C8FF3D" size={10} />
                        <Text style={styles.ratingText}>{game.rating}</Text>
                      </View>
                    ) : null}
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
          ) : (
            <View style={styles.emptyRow}>
              <Text style={styles.emptyRowText}>Bu kategoride oyun yok.</Text>
            </View>
          )}

          <View style={styles.statsCard}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{games.length}</Text>
              <Text style={styles.statLabel}>Oyun</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{games.filter((game) => game.isLive).length}</Text>
              <Text style={styles.statLabel}>Steam&apos;de</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {averageRating(games.map((game) => game.rating)) ?? '—'}
              </Text>
              <Text style={styles.statLabel}>Ortalama</Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function averageRating(ratings: (string | null)[]): string | null {
  const values = ratings
    .filter((rating): rating is string => rating !== null)
    .map((rating) => Number(rating))
    .filter((value) => Number.isFinite(value));

  if (values.length === 0) {
    return null;
  }

  return (values.reduce((total, value) => total + value, 0) / values.length).toFixed(1);
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#090A10',
  },
  safeArea: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.three,
    paddingTop: WebTabBarInset,
    paddingBottom: BottomTabInset + Spacing.four,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    height: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: {
    color: '#A8AABD',
    fontSize: 13,
  },
  username: {
    color: '#F7F8FC',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 2,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#C8FF3D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    color: '#101308',
    fontSize: 17,
    fontWeight: '900',
  },
  loginButton: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    backgroundColor: '#C8FF3D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginButtonText: {
    color: '#101308',
    fontSize: 12,
    fontWeight: '900',
  },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#59D98E',
    borderWidth: 2,
    borderColor: '#090A10',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#3A2430',
    backgroundColor: '#1C1520',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: Spacing.three,
  },
  bannerText: {
    flex: 1,
    color: '#D9B8C2',
    fontSize: 11,
  },
  bannerAction: {
    color: '#C8FF3D',
    fontSize: 11,
    fontWeight: '800',
  },
  hero: {
    width: '100%',
    aspectRatio: 16 / 9,
    maxHeight: 340,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#171923',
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
    backgroundColor: 'rgba(5, 6, 12, 0.46)',
  },
  heroContent: {
    position: 'absolute',
    left: 18,
    right: 80,
    bottom: 18,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#C8FF3D',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginBottom: 9,
  },
  heroBadgeText: {
    color: '#101308',
    fontSize: 9,
    fontWeight: '900',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '900',
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
  },
  heroRating: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 5,
  },
  heroGenre: {
    color: '#D1D3DE',
    fontSize: 12,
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
    backgroundColor: '#C8FF3D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryRow: {
    gap: 8,
    paddingVertical: Spacing.three,
  },
  categoryChip: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    backgroundColor: '#171923',
    borderWidth: 1,
    borderColor: '#262836',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryChipSelected: {
    backgroundColor: '#C8FF3D',
    borderColor: '#C8FF3D',
  },
  categoryText: {
    color: '#A8AABD',
    fontSize: 13,
    fontWeight: '700',
  },
  categoryTextSelected: {
    color: '#101308',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 6,
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#F7F8FC',
    fontSize: 18,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: '#777C91',
    fontSize: 12,
    marginTop: 3,
  },
  seeAll: {
    color: '#C8FF3D',
    fontSize: 12,
    fontWeight: '800',
  },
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
    backgroundColor: '#171923',
  },
  ratingBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    height: 25,
    paddingHorizontal: 7,
    borderRadius: 13,
    backgroundColor: 'rgba(9, 10, 16, 0.82)',
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 4,
  },
  gameTitle: {
    color: '#F7F8FC',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 8,
  },
  gameGenre: {
    color: '#777C91',
    fontSize: 12,
    marginTop: 3,
  },
  loadingCard: {
    height: 210,
    borderRadius: 18,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#777C91',
    fontSize: 12,
    marginTop: 10,
  },
  emptyRow: {
    height: 120,
    borderRadius: 18,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyRowText: {
    color: '#777C91',
    fontSize: 12,
  },
  statsCard: {
    height: 86,
    borderRadius: 18,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    color: '#C8FF3D',
    fontSize: 19,
    fontWeight: '900',
  },
  statLabel: {
    color: '#A8AABD',
    fontSize: 11,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 38,
    backgroundColor: '#262836',
  },
  pressed: {
    opacity: 0.84,
  },
});
