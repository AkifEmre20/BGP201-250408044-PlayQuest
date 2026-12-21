import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GameCover } from '@/components/game-cover';
import { GENRE_FILTERS } from '@/constants/games';
import { Icons } from '@/constants/icons';
import { BottomTabInset, MaxContentWidth, Spacing, WebTabBarInset } from '@/constants/theme';
import { useGames } from '@/hooks/use-games';
import type { PlayQuestGame } from '@/services/games';

function openGame(appId: number) {
  router.push({ pathname: '/game/[appId]', params: { appId: String(appId) } });
}

function GameListItem({ game }: { game: PlayQuestGame }) {
  return (
    <Pressable
      onPress={() => openGame(game.appId)}
      style={({ pressed }) => [styles.gameCard, pressed && styles.pressed]}>
      <View>
        <GameCover source={game.imageSource} label={game.title} style={styles.gameImage} />
        {game.rating ? (
          <View style={styles.ratingBadge}>
            <SymbolView name={Icons.star} tintColor="#C8FF3D" size={10} />
            <Text style={styles.ratingText}>{game.rating}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.gameInfo}>
        <Text numberOfLines={1} style={styles.gameTitle}>
          {game.title}
        </Text>
        <Text numberOfLines={1} style={styles.gameGenre}>
          {game.genreLabel}
        </Text>
        {game.releaseDate ? (
          <Text numberOfLines={1} style={styles.gameMeta}>
            {game.releaseDate}
            {game.developer ? ` · ${game.developer}` : ''}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

export default function ExploreScreen() {
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Hepsi');
  const { games, status, failedCount, refresh } = useGames();

  const filteredGames = useMemo(() => {
    const searchTerm = searchText.trim().toLowerCase();
    return games.filter((game) => {
      const matchesSearch =
        searchTerm.length === 0 ||
        game.title.toLowerCase().includes(searchTerm) ||
        game.genres.some((genre) => genre.toLowerCase().includes(searchTerm));
      const matchesCategory =
        selectedCategory === 'Hepsi' || game.genres.includes(selectedCategory);
      return matchesSearch && matchesCategory;
    });
  }, [games, searchText, selectedCategory]);

  const hasWarning = status === 'error' || failedCount > 0;

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <FlatList
          data={filteredGames}
          numColumns={2}
          keyExtractor={(game) => String(game.appId)}
          renderItem={({ item }) => <GameListItem game={item} />}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={status === 'loading'}
              onRefresh={refresh}
              tintColor="#C8FF3D"
              colors={['#C8FF3D']}
              progressBackgroundColor="#171923"
            />
          }
          ListHeaderComponent={
            <View>
              <Text style={styles.title}>Oyun Keşfet</Text>
              <Text style={styles.subtitle}>
                {status === 'loading'
                  ? "Steam'den güncelleniyor..."
                  : 'Steam kataloğundan seçilmiş oyunlar'}
              </Text>

              <View style={styles.searchBox}>
                <SymbolView name={Icons.search} tintColor="#777C91" size={18} />
                <TextInput
                  value={searchText}
                  onChangeText={setSearchText}
                  placeholder="Oyun veya tür ara..."
                  placeholderTextColor="#777C91"
                  autoCorrect={false}
                  returnKeyType="search"
                  style={styles.searchInput}
                />
                {searchText.length > 0 ? (
                  <Pressable
                    accessibilityLabel="Aramayı temizle"
                    onPress={() => setSearchText('')}
                    hitSlop={8}>
                    <SymbolView name={Icons.close} tintColor="#777C91" size={16} />
                  </Pressable>
                ) : null}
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
                      <Text
                        style={[styles.categoryText, isSelected && styles.categoryTextSelected]}>
                        {category}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  {selectedCategory === 'Hepsi' ? 'Popüler Oyunlar' : selectedCategory}
                </Text>
                <Text style={styles.resultCount}>{filteredGames.length} oyun</Text>
              </View>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <SymbolView name={Icons.controller} tintColor="#777C91" size={38} />
              <Text style={styles.emptyTitle}>Oyun bulunamadı</Text>
              <Text style={styles.emptyText}>
                {games.length === 0
                  ? 'Oyunlar yükleniyor, lütfen bekle.'
                  : 'Farklı bir arama veya kategori deneyin.'}
              </Text>
              {games.length > 0 ? (
                <Pressable
                  onPress={() => {
                    setSearchText('');
                    setSelectedCategory('Hepsi');
                  }}
                  style={({ pressed }) => [styles.resetButton, pressed && styles.pressed]}>
                  <Text style={styles.resetText}>Filtreleri sıfırla</Text>
                </Pressable>
              ) : null}
            </View>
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
  searchBox: {
    height: 50,
    marginTop: 20,
    borderRadius: 16,
    backgroundColor: '#171923',
    borderWidth: 1,
    borderColor: '#262836',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    color: '#F7F8FC',
    fontSize: 14,
    marginLeft: 9,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#3A2430',
    backgroundColor: '#1C1520',
    paddingHorizontal: 12,
    paddingVertical: 10,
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
    alignItems: 'center',
    marginTop: 6,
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
  gridRow: {
    justifyContent: 'space-between',
  },
  gameCard: {
    width: '48%',
    marginBottom: 18,
  },
  gameImage: {
    width: '100%',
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
  gameInfo: {
    marginTop: 8,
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
  gameMeta: {
    color: '#5C6074',
    fontSize: 11,
    marginTop: 2,
  },
  emptyState: {
    height: 240,
    borderRadius: 18,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    color: '#F7F8FC',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 10,
  },
  emptyText: {
    color: '#777C91',
    fontSize: 12,
    marginTop: 5,
  },
  resetButton: {
    height: 34,
    paddingHorizontal: 16,
    borderRadius: 17,
    backgroundColor: '#C8FF3D',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  resetText: {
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
