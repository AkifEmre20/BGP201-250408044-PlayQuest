import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FavoriteCard } from '@/components/favorites/FavoriteCard';
import { ICONS } from '@/constants/icons';
import {
  BOTTOM_TAB_INSET,
  COLORS,
  FONT_SIZES,
  MAX_CONTENT_WIDTH,
  SPACING,
  WEB_TAB_BAR_INSET,
} from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useFavorites } from '@/hooks/useFavorites';
import { useGames } from '@/hooks/useGames';
import { openAuth } from '@/navigation/actions';
import type { PlayQuestGame } from '@/types';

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
                <SymbolView name={ICONS.heart} tintColor={COLORS.muted} size={38} />
                <Text style={styles.stateTitle}>Giriş yapmalısın</Text>
                <Text style={styles.stateText}>
                  Beğendiğin oyunları görmek için PlayQuest hesabına giriş yap.
                </Text>
                <Pressable
                  onPress={openAuth}
                  style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
                  <Text style={styles.actionText}>Giriş Yap / Kayıt Ol</Text>
                </Pressable>
              </View>
            ) : error ? (
              <View style={styles.stateCard}>
                <SymbolView name={ICONS.warning} tintColor={COLORS.danger} size={30} />
                <Text style={styles.stateText}>{error}</Text>
                <Pressable
                  onPress={reload}
                  style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
                  <Text style={styles.actionText}>Tekrar Dene</Text>
                </Pressable>
              </View>
            ) : !isLoaded ? (
              <View style={styles.stateCard}>
                <ActivityIndicator color={COLORS.primary} />
                <Text style={styles.stateText}>Beğeniler yükleniyor...</Text>
              </View>
            ) : (
              <View style={styles.stateCard}>
                <SymbolView name={ICONS.heart} tintColor={COLORS.muted} size={38} />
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
    marginTop: 22,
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
  stateCard: {
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 22,
    alignItems: 'center',
    gap: 10,
    marginTop: 24,
  },
  stateTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.subheading,
    fontWeight: '800',
  },
  stateText: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
    lineHeight: 18,
    textAlign: 'center',
  },
  actionButton: {
    height: 38,
    paddingHorizontal: 18,
    borderRadius: 19,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  actionText: {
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
});
