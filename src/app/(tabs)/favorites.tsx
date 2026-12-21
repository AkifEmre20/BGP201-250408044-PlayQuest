import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GameCover } from '@/components/game-cover';
import { Icons } from '@/constants/icons';
import { BottomTabInset, MaxContentWidth, Spacing, WebTabBarInset } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useFavorites } from '@/hooks/use-favorites';
import { useGames } from '@/hooks/use-games';
import type { PlayQuestGame } from '@/services/games';

function openGame(appId: number) {
  router.push({ pathname: '/game/[appId]', params: { appId: String(appId) } });
}

function FavoriteCard({
  game,
  onRemove,
}: {
  game: PlayQuestGame;
  onRemove: (appId: number) => void;
}) {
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
              <SymbolView name={Icons.star} tintColor="#C8FF3D" size={10} />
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
        <SymbolView name={Icons.heartFilled} tintColor="#C8FF3D" size={16} />
      </Pressable>
    </View>
  );
}

export default function FavoritesScreen() {
  const { user } = useAuth();
  const { games } = useGames();
  const { favoriteIds, isLoaded, error, reload, removeFavorite } = useFavorites();

  const favoriteGames = favoriteIds
    .map((id) => games.find((game) => game.appId === id))
    .filter((game): game is PlayQuestGame => game !== undefined);

  async function handleRemove(appId: number) {
    try {
      await removeFavorite(appId);
    } catch {
      // Kaldırma başarısız olursa liste olduğu gibi kalır.
    }
  }

  const showEmptyState = !user || isLoaded === false || favoriteGames.length === 0;

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <FlatList
          data={favoriteGames}
          keyExtractor={(game) => String(game.appId)}
          renderItem={({ item }) => <FavoriteCard game={item} onRemove={handleRemove} />}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View>
              <Text style={styles.title}>Favorilerim</Text>
              <Text style={styles.subtitle}>
                {user ? 'Beğendiğin oyunlar burada' : 'Beğendiğin oyunlar burada listelenir'}
              </Text>
              {user && !showEmptyState ? (
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Beğendiklerin</Text>
                  <Text style={styles.resultCount}>{favoriteGames.length} oyun</Text>
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            !user ? (
              <View style={styles.stateCard}>
                <SymbolView name={Icons.heart} tintColor="#777C91" size={38} />
                <Text style={styles.stateTitle}>Giriş yapmalısın</Text>
                <Text style={styles.stateText}>
                  Beğendiğin oyunları görmek için PlayQuest hesabına giriş yap.
                </Text>
                <Pressable
                  onPress={() => router.push('/auth')}
                  style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
                  <Text style={styles.actionText}>Giriş Yap / Kayıt Ol</Text>
                </Pressable>
              </View>
            ) : error ? (
              <View style={styles.stateCard}>
                <SymbolView name={Icons.warning} tintColor="#FF6B81" size={30} />
                <Text style={styles.stateText}>{error}</Text>
                <Pressable
                  onPress={reload}
                  style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
                  <Text style={styles.actionText}>Tekrar Dene</Text>
                </Pressable>
              </View>
            ) : !isLoaded ? (
              <View style={styles.stateCard}>
                <ActivityIndicator color="#C8FF3D" />
                <Text style={styles.stateText}>Beğeniler yükleniyor...</Text>
              </View>
            ) : (
              <View style={styles.stateCard}>
                <SymbolView name={Icons.heart} tintColor="#777C91" size={38} />
                <Text style={styles.stateTitle}>Henüz beğendiğin oyun yok</Text>
                <Text style={styles.stateText}>
                  Bir oyunu beğenmek için oyun sayfasındaki kalbe dokun; burada listelenecek.
                </Text>
                <Pressable
                  onPress={() => router.push('/explore')}
                  style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
                  <Text style={styles.actionText}>Oyunları Keşfet</Text>
                </Pressable>
              </View>
            )
          }
          ListFooterComponent={<View style={styles.listFooter} />}
        />
      </SafeAreaView>
    </View>
  );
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
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: WebTabBarInset,
  },
  title: {
    color: '#F7F8FC',
    fontSize: 28,
    fontWeight: '900',
    marginTop: 18,
  },
  subtitle: {
    color: '#A8AABD',
    fontSize: 13,
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#F7F8FC',
    fontSize: 18,
    fontWeight: '800',
  },
  resultCount: {
    color: '#777C91',
    fontSize: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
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
    backgroundColor: '#171923',
  },
  info: {
    flex: 1,
  },
  gameTitle: {
    color: '#F7F8FC',
    fontSize: 14,
    fontWeight: '800',
  },
  gameGenre: {
    color: '#777C91',
    fontSize: 12,
    marginTop: 3,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  ratingText: {
    color: '#C8FF3D',
    fontSize: 11,
    fontWeight: '800',
  },
  heartButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#171923',
    borderWidth: 1,
    borderColor: '#262836',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  stateCard: {
    borderRadius: 18,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    padding: 22,
    alignItems: 'center',
    gap: 10,
    marginTop: 24,
  },
  stateTitle: {
    color: '#F7F8FC',
    fontSize: 16,
    fontWeight: '800',
  },
  stateText: {
    color: '#777C91',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  actionButton: {
    height: 38,
    paddingHorizontal: 18,
    borderRadius: 19,
    backgroundColor: '#C8FF3D',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  actionText: {
    color: '#101308',
    fontSize: 12,
    fontWeight: '900',
  },
  listFooter: {
    height: BottomTabInset + Spacing.four,
  },
  pressed: {
    opacity: 0.84,
  },
});
