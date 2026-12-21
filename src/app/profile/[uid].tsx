import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GameCover } from '@/components/game-cover';
import { Icons } from '@/constants/icons';
import { HOME_HREF } from '@/constants/routes';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useGames } from '@/hooks/use-games';
import { useProfileSocial, type SocialUser } from '@/hooks/use-profile-social';
import { useUserProfile } from '@/hooks/use-user-profile';
import { getUserDisplayName, signOutCurrentUser } from '@/services/auth';
import type { PlayQuestGame } from '@/services/games';
import { averageUserRating } from '@/services/reviews';

function openGame(appId: number, reviewId?: string) {
  router.push({
    pathname: '/game/[appId]',
    params: reviewId
      ? { appId: String(appId), focus: 'reviews', reviewId }
      : { appId: String(appId) },
  });
}

function openProfile(uid: string) {
  router.push({ pathname: '/profile/[uid]', params: { uid } });
}

function gameTitle(game: PlayQuestGame | undefined, appId: number): string {
  return game?.title ?? `Oyun #${appId}`;
}

function formatDate(iso: string | null): string {
  if (!iso) {
    return '';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}.${month}.${date.getFullYear()}`;
}

export default function ProfileScreen() {
  const params = useLocalSearchParams<{ uid: string }>();
  const uid = typeof params.uid === 'string' ? params.uid.trim() : '';
  const { user } = useAuth();
  const { games } = useGames();
  const { profile, reviews, ratings, favoriteIds, isLoaded, error, reload } = useUserProfile(
    uid.length > 0 ? uid : null,
  );
  const {
    following,
    followers,
    isFollowing,
    toggleFollow,
    error: socialError,
  } = useProfileSocial(uid.length > 0 ? uid : null, user?.uid ?? null);

  const isOwnProfile = user !== null && user.uid === uid;
  const displayName =
    profile?.displayName ??
    reviews[0]?.author ??
    (isOwnProfile ? getUserDisplayName(user) : 'Oyuncu');
  const joinedAt = formatDate(profile?.createdAt ?? null);

  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [isFollowBusy, setIsFollowBusy] = useState(false);
  const [followError, setFollowError] = useState<string | null>(null);

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await signOutCurrentUser();
      setSignOutError(null);
      router.dismissTo(HOME_HREF);
    } catch {
      setSignOutError('Çıkış yapılamadı. Lütfen tekrar dene.');
    } finally {
      setIsSigningOut(false);
    }
  }

  async function handleToggleFollow() {
    if (!user) {
      router.push('/auth');
      return;
    }
    setIsFollowBusy(true);
    try {
      await toggleFollow();
      setFollowError(null);
    } catch {
      setFollowError('Takip işlemi kaydedilemedi. Lütfen tekrar dene.');
    } finally {
      setIsFollowBusy(false);
    }
  }

  const favoriteGames = favoriteIds
    .map((id) => games.find((game) => game.appId === id))
    .filter((game): game is PlayQuestGame => game !== undefined);

  const averageRating = averageUserRating(ratings);

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <View style={styles.topBar}>
            <Pressable
              accessibilityLabel="Geri"
              onPress={() => router.back()}
              style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
              <Text style={styles.backIcon}>←</Text>
            </Pressable>
            <Pressable
              accessibilityLabel="Ana sayfaya dön"
              onPress={() => router.dismissTo(HOME_HREF)}
              style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
              <SymbolView name={Icons.home} tintColor="#F7F8FC" size={16} />
            </Pressable>
            <Text numberOfLines={1} style={styles.topBarTitle}>
              Profil
            </Text>
          </View>

          {uid.length === 0 ? (
            <StateCard
              icon={Icons.warning}
              title="Kullanıcı bulunamadı"
              text="Profil bağlantısı geçersiz görünüyor."
            />
          ) : error ? (
            <StateCard
              icon={Icons.warning}
              title="Profil yüklenemedi"
              text={error}
              actionLabel="Tekrar Dene"
              onAction={reload}
            />
          ) : !isLoaded ? (
            <StateCard loading text="Profil yükleniyor..." />
          ) : (
            <>
              <View style={styles.headerCard}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{displayName.charAt(0).toUpperCase()}</Text>
                </View>
                <Text style={styles.displayName}>{displayName}</Text>
                {isOwnProfile ? <Text style={styles.ownBadge}>Bu sensin</Text> : null}
                {isOwnProfile && user?.email ? (
                  <Text style={styles.email}>{user.email}</Text>
                ) : null}
                {joinedAt ? <Text style={styles.joined}>Katıldı: {joinedAt}</Text> : null}

                <View style={styles.statsRow}>
                  <StatItem label="Yorum" value={String(reviews.length)} />
                  <View style={styles.statsDivider} />
                  <StatItem
                    label="Ortalama Puan"
                    value={averageRating !== null ? averageRating.toFixed(1) : '—'}
                  />
                  <View style={styles.statsDivider} />
                  <StatItem label="Beğeni" value={String(favoriteIds.length)} />
                </View>

                <View style={styles.statsRow}>
                  <StatItem label="Takipçi" value={String(followers.length)} />
                  <View style={styles.statsDivider} />
                  <StatItem label="Takip" value={String(following.length)} />
                </View>

                {isOwnProfile ? null : (
                  <Pressable
                    accessibilityLabel={isFollowing ? 'Takipten çık' : 'Takip et'}
                    onPress={handleToggleFollow}
                    disabled={isFollowBusy}
                    style={({ pressed }) => [
                      styles.followButton,
                      isFollowing && styles.followButtonActive,
                      isFollowBusy && styles.followButtonDisabled,
                      pressed && styles.pressed,
                    ]}>
                    <Text
                      style={[styles.followButtonText, isFollowing && styles.followButtonTextActive]}>
                      {isFollowBusy ? 'Kaydediliyor...' : isFollowing ? 'Takiptesin' : 'Takip Et'}
                    </Text>
                  </Pressable>
                )}
                {followError || socialError ? (
                  <Text style={styles.followError}>{followError ?? socialError}</Text>
                ) : null}
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Takip Ettikleri</Text>
                  <Text style={styles.sectionCount}>{following.length} kişi</Text>
                </View>
                {following.length > 0 ? (
                  <FlatList
                    horizontal
                    data={following}
                    keyExtractor={(person) => person.uid}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.peopleRow}
                    renderItem={({ item }) => <UserChip person={item} />}
                  />
                ) : (
                  <Text style={styles.emptyText}>
                    {isOwnProfile
                      ? 'Henüz kimseyi takip etmiyorsun.'
                      : 'Bu kullanıcı henüz kimseyi takip etmiyor.'}
                  </Text>
                )}
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Takipçiler</Text>
                  <Text style={styles.sectionCount}>{followers.length} kişi</Text>
                </View>
                {followers.length > 0 ? (
                  <FlatList
                    horizontal
                    data={followers}
                    keyExtractor={(person) => person.uid}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.peopleRow}
                    renderItem={({ item }) => <UserChip person={item} />}
                  />
                ) : (
                  <Text style={styles.emptyText}>
                    {isOwnProfile
                      ? 'Henüz seni takip eden yok.'
                      : 'Bu kullanıcıyı henüz takip eden yok.'}
                  </Text>
                )}
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Favori Oyunlar</Text>
                  <Text style={styles.sectionCount}>{favoriteIds.length} oyun</Text>
                </View>
                {favoriteGames.length > 0 ? (
                  <FlatList
                    horizontal
                    data={favoriteGames}
                    keyExtractor={(game) => String(game.appId)}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.favoriteRow}
                    renderItem={({ item }) => (
                      <Pressable
                        onPress={() => openGame(item.appId)}
                        style={({ pressed }) => [styles.favoriteCard, pressed && styles.pressed]}>
                        <GameCover
                          source={item.imageSource}
                          label={item.title}
                          style={styles.favoriteCover}
                        />
                        <Text numberOfLines={1} style={styles.favoriteTitle}>
                          {item.title}
                        </Text>
                      </Pressable>
                    )}
                  />
                ) : (
                  <Text style={styles.emptyText}>
                    {favoriteIds.length > 0
                      ? 'Favori oyunlar yükleniyor...'
                      : isOwnProfile
                        ? 'Henüz beğendiğin oyun yok.'
                        : 'Bu kullanıcının henüz beğendiği oyun yok.'}
                  </Text>
                )}
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Verdiği Puanlar</Text>
                  <Text style={styles.sectionCount}>{ratings.length} puan</Text>
                </View>
                {ratings.length === 0 ? (
                  <Text style={styles.emptyText}>
                    {isOwnProfile
                      ? 'Henüz bir oyuna puan vermedin.'
                      : 'Bu kullanıcı henüz puan vermemiş.'}
                  </Text>
                ) : (
                  ratings.map((item) => {
                    const game = games.find((entry) => entry.appId === item.appId);
                    return (
                      <Pressable
                        key={item.appId}
                        onPress={() => openGame(item.appId)}
                        style={({ pressed }) => [styles.ratingRow, pressed && styles.pressed]}>
                        <View style={styles.smallCover}>
                          <GameCover
                            source={game?.imageSource ?? null}
                            label={gameTitle(game, item.appId)}
                            style={StyleSheet.absoluteFill}
                          />
                        </View>
                        <View style={styles.rowInfo}>
                          <Text numberOfLines={1} style={styles.rowTitle}>
                            {gameTitle(game, item.appId)}
                          </Text>
                          <Text numberOfLines={1} style={styles.rowSubtitle}>
                            {game?.genreLabel ?? ''}
                          </Text>
                        </View>
                        <View style={styles.scoreBadge}>
                          <SymbolView name={Icons.star} tintColor="#C8FF3D" size={10} />
                          <Text style={styles.scoreText}>{item.rating}/10</Text>
                        </View>
                      </Pressable>
                    );
                  })
                )}
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Yorumları</Text>
                  <Text style={styles.sectionCount}>{reviews.length} yorum</Text>
                </View>
                {reviews.length === 0 ? (
                  <Text style={styles.emptyText}>
                    {isOwnProfile
                      ? 'Henüz yorum yazmadın.'
                      : 'Bu kullanıcı henüz yorum yazmamış.'}
                  </Text>
                ) : (
                  reviews.map((review) => {
                    const game = games.find((entry) => entry.appId === review.appId);
                    return (
                      <Pressable
                        key={review.id}
                        onPress={() => openGame(review.appId, review.id)}
                        style={({ pressed }) => [styles.reviewCard, pressed && styles.pressed]}>
                        <View style={styles.reviewHeader}>
                          <Text numberOfLines={1} style={styles.reviewGame}>
                            {gameTitle(game, review.appId)}
                          </Text>
                          <View style={styles.reviewRating}>
                            <SymbolView name={Icons.star} tintColor="#C8FF3D" size={10} />
                            <Text style={styles.reviewRatingText}>{review.rating}/10</Text>
                          </View>
                        </View>
                        <Text style={styles.reviewComment}>{review.comment}</Text>
                        <Text style={styles.reviewDate}>
                          {formatDate(review.createdAt)}
                          {review.updatedAt ? ' · düzenlendi' : ''}
                        </Text>
                      </Pressable>
                    );
                  })
                )}
              </View>

              {isOwnProfile ? (
                <View style={styles.signOutSection}>
                  {signOutError ? <Text style={styles.signOutError}>{signOutError}</Text> : null}
                  <Pressable
                    onPress={handleSignOut}
                    disabled={isSigningOut}
                    style={({ pressed }) => [
                      styles.signOutButton,
                      isSigningOut && styles.signOutButtonDisabled,
                      pressed && styles.pressed,
                    ]}>
                    <Text style={styles.signOutText}>
                      {isSigningOut ? 'Çıkış yapılıyor...' : 'Oturumu Kapat'}
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function UserChip({ person }: { person: SocialUser }) {
  return (
    <Pressable
      accessibilityLabel={`${person.displayName} profilini aç`}
      onPress={() => openProfile(person.uid)}
      style={({ pressed }) => [styles.userChip, pressed && styles.pressed]}>
      <View style={styles.userChipAvatar}>
        <Text style={styles.userChipInitial}>{person.displayName.charAt(0).toUpperCase()}</Text>
      </View>
      <Text numberOfLines={1} style={styles.userChipName}>
        {person.displayName}
      </Text>
    </Pressable>
  );
}

function StateCard({
  icon,
  title,
  text,
  actionLabel,
  onAction,
  loading,
}: {
  icon?: (typeof Icons)[keyof typeof Icons];
  title?: string;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
  loading?: boolean;
}) {
  return (
    <View style={styles.stateCard}>
      {loading ? <ActivityIndicator color="#C8FF3D" /> : null}
      {icon ? <SymbolView name={icon} tintColor="#777C91" size={34} /> : null}
      {title ? <Text style={styles.stateTitle}>{title}</Text> : null}
      <Text style={styles.stateText}>{text}</Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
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
    paddingBottom: Spacing.six,
  },
  topBar: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#171923',
    borderWidth: 1,
    borderColor: '#262836',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    color: '#F7F8FC',
    fontSize: 18,
    fontWeight: '800',
    marginTop: -2,
  },
  topBarTitle: {
    flex: 1,
    color: '#A8AABD',
    fontSize: 13,
    fontWeight: '700',
  },
  headerCard: {
    borderRadius: 22,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    padding: 20,
    alignItems: 'center',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#C8FF3D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#101308',
    fontSize: 30,
    fontWeight: '900',
  },
  displayName: {
    color: '#F7F8FC',
    fontSize: 21,
    fontWeight: '900',
    marginTop: 12,
    textAlign: 'center',
  },
  ownBadge: {
    color: '#101308',
    backgroundColor: '#C8FF3D',
    fontSize: 10,
    fontWeight: '900',
    borderRadius: 8,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 8,
  },
  email: {
    color: '#A8AABD',
    fontSize: 12,
    marginTop: 8,
  },
  joined: {
    color: '#777C91',
    fontSize: 11,
    marginTop: 6,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    marginTop: 18,
    borderRadius: 16,
    backgroundColor: '#171923',
    borderWidth: 1,
    borderColor: '#262836',
    paddingVertical: 12,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    color: '#C8FF3D',
    fontSize: 17,
    fontWeight: '900',
  },
  statLabel: {
    color: '#A8AABD',
    fontSize: 10,
    marginTop: 3,
  },
  statsDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#262836',
  },
  followButton: {
    alignSelf: 'stretch',
    height: 42,
    borderRadius: 21,
    backgroundColor: '#C8FF3D',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  followButtonActive: {
    backgroundColor: '#171923',
    borderWidth: 1,
    borderColor: '#C8FF3D',
  },
  followButtonDisabled: {
    opacity: 0.6,
  },
  followButtonText: {
    color: '#101308',
    fontSize: 13,
    fontWeight: '900',
  },
  followButtonTextActive: {
    color: '#C8FF3D',
  },
  followError: {
    color: '#FF6B81',
    fontSize: 11,
    marginTop: 10,
    textAlign: 'center',
  },
  peopleRow: {
    gap: 10,
    paddingRight: 4,
  },
  userChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 40,
    paddingLeft: 5,
    paddingRight: 12,
    borderRadius: 20,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
  },
  userChipAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#C8FF3D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userChipInitial: {
    color: '#101308',
    fontSize: 12,
    fontWeight: '900',
  },
  userChipName: {
    color: '#F7F8FC',
    fontSize: 12,
    fontWeight: '700',
    maxWidth: 110,
  },
  section: {
    marginTop: 22,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#F7F8FC',
    fontSize: 17,
    fontWeight: '800',
  },
  sectionCount: {
    color: '#777C91',
    fontSize: 12,
  },
  favoriteRow: {
    gap: 12,
    paddingRight: 4,
  },
  favoriteCard: {
    width: 104,
  },
  favoriteCover: {
    width: 104,
    height: 156,
    borderRadius: 14,
    backgroundColor: '#171923',
  },
  favoriteTitle: {
    color: '#F7F8FC',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    padding: 10,
    marginBottom: 10,
  },
  smallCover: {
    width: 42,
    height: 63,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#171923',
  },
  rowInfo: {
    flex: 1,
  },
  rowTitle: {
    color: '#F7F8FC',
    fontSize: 14,
    fontWeight: '800',
  },
  rowSubtitle: {
    color: '#777C91',
    fontSize: 11,
    marginTop: 3,
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: '#171923',
    borderWidth: 1,
    borderColor: '#262836',
  },
  scoreText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  reviewCard: {
    borderRadius: 16,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    padding: 12,
    marginBottom: 10,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  reviewGame: {
    color: '#C8FF3D',
    fontSize: 12,
    fontWeight: '800',
    flexShrink: 1,
  },
  reviewRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reviewRatingText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  reviewComment: {
    color: '#C4C7D4',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  reviewDate: {
    color: '#5C6074',
    fontSize: 10,
    marginTop: 8,
  },
  emptyText: {
    color: '#777C91',
    fontSize: 12,
    lineHeight: 18,
  },
  signOutSection: {
    marginTop: 28,
    alignItems: 'center',
  },
  signOutError: {
    color: '#FF6B81',
    fontSize: 12,
    marginBottom: 10,
  },
  signOutButton: {
    height: 46,
    alignSelf: 'stretch',
    borderRadius: 23,
    backgroundColor: '#FF6B81',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutButtonDisabled: {
    opacity: 0.6,
  },
  signOutText: {
    color: '#1A0A0E',
    fontSize: 13,
    fontWeight: '900',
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
  },
  actionText: {
    color: '#101308',
    fontSize: 12,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.84,
  },
});
