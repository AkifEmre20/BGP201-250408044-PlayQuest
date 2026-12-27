import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryChips } from '@/components/CategoryChips';
import { GameGridItem } from '@/components/explore/GameGridItem';
import { SearchBox } from '@/components/explore/SearchBox';
import { SteamWarning } from '@/components/SteamWarning';
import { ICONS } from '@/constants/icons';
import {
  BOTTOM_TAB_INSET,
  COLORS,
  FONT_SIZES,
  MAX_CONTENT_WIDTH,
  SPACING,
  WEB_TAB_BAR_INSET,
} from '@/constants/theme';
import { useGames } from '@/hooks/useGames';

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

  function resetFilters() {
    setSearchText('');
    setSelectedCategory('Hepsi');
  }

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <FlatList
          data={filteredGames}
          numColumns={2}
          keyExtractor={(game) => String(game.appId)}
          renderItem={({ item }) => <GameGridItem game={item} />}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={status === 'loading'}
              onRefresh={refresh}
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
              progressBackgroundColor={COLORS.surface}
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

              <SearchBox value={searchText} onChange={setSearchText} />

              <SteamWarning
                status={status}
                failedCount={failedCount}
                onRefresh={refresh}
                style={styles.warning}
              />

              <CategoryChips selected={selectedCategory} onSelect={setSelectedCategory} />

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
              <SymbolView name={ICONS.controller} tintColor={COLORS.muted} size={38} />
              <Text style={styles.emptyTitle}>Oyun bulunamadı</Text>
              <Text style={styles.emptyText}>
                {games.length === 0
                  ? 'Oyunlar yükleniyor, lütfen bekle.'
                  : 'Farklı bir arama veya kategori deneyin.'}
              </Text>
              {games.length > 0 ? (
                <Pressable
                  onPress={resetFilters}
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
    backgroundColor: COLORS.background,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: SPACING.three,
    paddingTop: WEB_TAB_BAR_INSET,
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZES.screenTitle,
    fontWeight: '900',
    marginTop: 18,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.body,
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 12,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.section,
    fontWeight: '800',
  },
  resultCount: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
  },
  gridRow: {
    justifyContent: 'space-between',
  },
  emptyState: {
    height: 240,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.subheading,
    fontWeight: '800',
    marginTop: 10,
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
    marginTop: 5,
  },
  resetButton: {
    height: 34,
    paddingHorizontal: 16,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  resetText: {
    color: COLORS.onPrimary,
    fontSize: FONT_SIZES.small,
    fontWeight: '900',
  },
  listFooter: {
    height: BOTTOM_TAB_INSET + SPACING.four,
  },
  pressed: {
    opacity: 0.84,
  },
  warning: {
    marginTop: 12,
  },
});
