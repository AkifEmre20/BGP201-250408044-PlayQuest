import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

type Game = {
  title: string;
  genre: string;
  rating: string;
  image: string | number;
};

const categories = ['Hepsi', 'Aksiyon', 'RPG', 'FPS', 'Macera', 'Yarış'];

const games: Game[] = [
  {
    title: 'Counter-Strike 2',
    genre: 'FPS',
    rating: '4.8',
    image: require('@/assets/images/counter-strike-2-logo.jpg'),
  },
  {
    title: "Assassin's Creed",
    genre: 'Aksiyon / Macera',
    rating: '4.7',
    image: require('@/assets/images/assassins-creed-logo.jpg'),
  },
  {
    title: 'Mafia',
    genre: 'Aksiyon / Macera',
    rating: '4.6',
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85',
  },
  {
    title: 'Grand Theft Auto V',
    genre: 'Aksiyon',
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=900&q=85',
  },
  {
    title: 'Cyberpunk 2077',
    genre: 'RPG',
    rating: '4.9',
    image: require('@/assets/images/cyberpunk-2077-logo.jpg'),
  },
  {
    title: 'Red Dead Redemption 2',
    genre: 'Macera / RPG',
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=900&q=85',
  },
];

export default function ExploreScreen() {
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Hepsi');

  const filteredGames = games.filter((game) => {
    const matchesSearch = game.title.toLowerCase().includes(searchText.toLowerCase());
    const matchesCategory =
      selectedCategory === 'Hepsi' || game.genre.includes(selectedCategory);
    return matchesSearch && matchesCategory;
  });

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}>
          <Text style={styles.title}>Oyun Keşfet</Text>
          <Text style={styles.subtitle}>Yeni dünyalar, yeni maceralar</Text>

          <View style={styles.searchBox}>
            <SymbolView name="magnifyingglass" tintColor="#777C91" size={18} />
            <TextInput
              value={searchText}
              onChangeText={setSearchText}
              placeholder="Oyun ara..."
              placeholderTextColor="#777C91"
              style={styles.searchInput}
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}>
            {categories.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <Pressable
                  key={category}
                  onPress={() => setSelectedCategory(category)}
                  style={[
                    styles.categoryChip,
                    isSelected && styles.categoryChipSelected,
                  ]}>
                  <Text style={[styles.categoryText, isSelected && styles.categoryTextSelected]}>
                    {category}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Popüler Oyunlar</Text>
            <Text style={styles.resultCount}>{filteredGames.length} oyun</Text>
          </View>

          {filteredGames.length > 0 ? (
            <View style={styles.gameGrid}>
              {filteredGames.map((game) => (
                <Pressable
                  key={game.title}
                  style={({ pressed }) => [styles.gameCard, pressed && styles.pressed]}>
                  <Image source={typeof game.image === 'string' ? { uri: game.image } : game.image} style={styles.gameImage} contentFit="cover" />
                  <View style={styles.ratingBadge}>
                    <SymbolView name="star.fill" tintColor="#C8FF3D" size={10} />
                    <Text style={styles.ratingText}>{game.rating}</Text>
                  </View>
                  <View style={styles.gameInfo}>
                    <Text numberOfLines={1} style={styles.gameTitle}>{game.title}</Text>
                    <Text numberOfLines={1} style={styles.gameGenre}>{game.genre}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <SymbolView name="gamecontroller" tintColor="#777C91" size={38} />
              <Text style={styles.emptyTitle}>Oyun bulunamadı</Text>
              <Text style={styles.emptyText}>Farkli bir arama veya kategori deneyin.</Text>
            </View>
          )}
        </ScrollView>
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
    paddingBottom: BottomTabInset + Spacing.four,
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
  gameGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 18,
  },
  gameCard: {
    width: '48%',
  },
  gameImage: {
    width: '100%',
    height: 210,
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
  emptyState: {
    height: 220,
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
  pressed: {
    opacity: 0.84,
  },
});
