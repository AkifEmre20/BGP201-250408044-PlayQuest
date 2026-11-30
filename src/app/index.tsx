import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

const featuredGames = [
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
    title: 'Cyberpunk 2077',
    genre: 'RPG',
    rating: '4.9',
    image: require('@/assets/images/cyberpunk-2077-logo.jpg'),
  },
];

const categories = ['Hepsi', 'Aksiyon', 'RPG', 'FPS', 'Macera', 'Yarış'];

export default function HomeScreen() {
  const [selectedCategory, setSelectedCategory] = useState('Hepsi');

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Merhaba,</Text>
              <Text style={styles.username}>Oyuncu</Text>
            </View>
            <Pressable style={({ pressed }) => [styles.profileButton, pressed && styles.pressed]}>
              <Text style={styles.profileText}>O</Text>
              <View style={styles.onlineDot} />
            </Pressable>
          </View>

          <Pressable
            style={({ pressed }) => [styles.hero, pressed && styles.pressed]}>
            <Image
              source={require('@/assets/images/cyberpunk-2077-logo.jpg')}
              style={styles.heroImage}
              contentFit="cover"
            />
            <View style={styles.heroOverlay} />
            <View style={styles.heroContent}>
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>HAFTANIN OYUNU</Text>
              </View>
              <Text style={styles.heroTitle}>Cyberpunk 2077</Text>
              <View style={styles.heroMeta}>
                <SymbolView name="star.fill" tintColor="#C8FF3D" size={14} />
                <Text style={styles.heroRating}>4.9</Text>
                <Text style={styles.heroGenre}>Aksiyon / RPG</Text>
              </View>
            </View>
            <View style={styles.playButton}>
              <SymbolView name="play.fill" tintColor="#101308" size={18} />
            </View>
          </Pressable>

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
            <View>
              <Text style={styles.sectionTitle}>Senin için seçtik</Text>
              <Text style={styles.sectionSubtitle}>Beğenilerine göre önerildi</Text>
            </View>
            <Pressable>
              <Text style={styles.seeAll}>Tümünü gör</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.gameRow}>
            {featuredGames.map((game) => (
              <Pressable
                key={game.title}
                style={({ pressed }) => [styles.gameCard, pressed && styles.pressed]}>
                <View>
                  <Image source={game.image} style={styles.gameImage} contentFit="cover" />
                  <View style={styles.ratingBadge}>
                    <SymbolView name="star.fill" tintColor="#C8FF3D" size={10} />
                    <Text style={styles.ratingText}>{game.rating}</Text>
                  </View>
                </View>
                <Text style={styles.gameTitle}>{game.title}</Text>
                <Text style={styles.gameGenre}>{game.genre}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.statsCard}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>12</Text>
              <Text style={styles.statLabel}>Oynanan</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>8</Text>
              <Text style={styles.statLabel}>Favoriler</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>4.8</Text>
              <Text style={styles.statLabel}>Ortalama</Text>
            </View>
          </View>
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
    paddingHorizontal: Spacing.three,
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
  hero: {
    height: 210,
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
  gameCard: {
    width: 145,
  },
  gameImage: {
    width: 145,
    height: 176,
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
