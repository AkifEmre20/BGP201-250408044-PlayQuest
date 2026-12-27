import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FavoriteRow } from '@/components/profile/FavoriteRow';
import { PeopleRow } from '@/components/profile/PeopleRow';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { ProfileSection } from '@/components/profile/ProfileSection';
import { SignOutSection } from '@/components/profile/SignOutSection';
import { StateCard } from '@/components/profile/StateCard';
import { UserRatingRow } from '@/components/profile/UserRatingRow';
import { UserReviewCard } from '@/components/profile/UserReviewCard';
import { TopBar } from '@/components/TopBar';
import { ICONS } from '@/constants/icons';
import { COLORS, MAX_CONTENT_WIDTH, SPACING } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useGames } from '@/hooks/useGames';
import { useProfileSocial } from '@/hooks/useProfileSocial';
import { useUserProfile } from '@/hooks/useUserProfile';
import type { RootStackParamList } from '@/navigation/types';
import { getUserDisplayName } from '@/services/auth';
import type { PlayQuestGame } from '@/types';
import { formatDate } from '@/utils/date';
import { averageUserRating } from '@/utils/rating';

export default function ProfileScreen() {
  const params = useLocalSearchParams<RootStackParamList['Profile']>();
  const uid = typeof params.uid === 'string' ? params.uid.trim() : '';
  const profileUid = uid.length > 0 ? uid : null;
  const { user } = useAuth();
  const { games } = useGames();
  const { profile, reviews, ratings, favoriteIds, isLoaded, error, reload } =
    useUserProfile(profileUid);
  const social = useProfileSocial(profileUid, user?.uid ?? null);

  const isOwnProfile = user !== null && user.uid === uid;
  const displayName =
    profile?.displayName ??
    reviews[0]?.author ??
    (isOwnProfile ? getUserDisplayName(user) : 'Oyuncu');

  function findGame(appId: number): PlayQuestGame | undefined {
    return games.find((game) => game.appId === appId);
  }

  const favoriteGames = favoriteIds
    .map(findGame)
    .filter((game): game is PlayQuestGame => game !== undefined);

  /** Boş liste mesajı kendi profilinde ve başkasının profilinde farklıdır. */
  function emptyMessage(own: string, other: string): string {
    return isOwnProfile ? own : other;
  }

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <TopBar title="Profil" onBack={() => router.back()} showHome />

          {profileUid === null ? (
            <StateCard
              icon={ICONS.warning}
              title="Kullanıcı bulunamadı"
              text="Profil bağlantısı geçersiz görünüyor."
            />
          ) : error ? (
            <StateCard
              icon={ICONS.warning}
              title="Profil yüklenemedi"
              text={error}
              actionLabel="Tekrar Dene"
              onAction={reload}
            />
          ) : !isLoaded ? (
            <StateCard loading text="Profil yükleniyor..." />
          ) : (
            <>
              <ProfileHeader
                displayName={displayName}
                ownUser={isOwnProfile ? user : null}
                joinedAt={formatDate(profile?.createdAt ?? null)}
                reviewCount={reviews.length}
                averageRating={averageUserRating(ratings)}
                favoriteCount={favoriteIds.length}
                social={social}
              />

              <ProfileSection
                title="Takip Ettikleri"
                countLabel={`${social.following.length} kişi`}
                isEmpty={social.following.length === 0}
                emptyText={emptyMessage(
                  'Henüz kimseyi takip etmiyorsun.',
                  'Bu kullanıcı henüz kimseyi takip etmiyor.',
                )}>
                <PeopleRow people={social.following} />
              </ProfileSection>

              <ProfileSection
                title="Takipçiler"
                countLabel={`${social.followers.length} kişi`}
                isEmpty={social.followers.length === 0}
                emptyText={emptyMessage(
                  'Henüz seni takip eden yok.',
                  'Bu kullanıcıyı henüz takip eden yok.',
                )}>
                <PeopleRow people={social.followers} />
              </ProfileSection>

              <ProfileSection
                title="Favori Oyunlar"
                countLabel={`${favoriteIds.length} oyun`}
                isEmpty={favoriteGames.length === 0}
                emptyText={
                  favoriteIds.length > 0
                    ? 'Favori oyunlar yükleniyor...'
                    : emptyMessage(
                        'Henüz beğendiğin oyun yok.',
                        'Bu kullanıcının henüz beğendiği oyun yok.',
                      )
                }>
                <FavoriteRow games={favoriteGames} />
              </ProfileSection>

              <ProfileSection
                title="Verdiği Puanlar"
                countLabel={`${ratings.length} puan`}
                isEmpty={ratings.length === 0}
                emptyText={emptyMessage(
                  'Henüz bir oyuna puan vermedin.',
                  'Bu kullanıcı henüz puan vermemiş.',
                )}>
                {ratings.map((item) => (
                  <UserRatingRow key={item.appId} item={item} game={findGame(item.appId)} />
                ))}
              </ProfileSection>

              <ProfileSection
                title="Yorumları"
                countLabel={`${reviews.length} yorum`}
                isEmpty={reviews.length === 0}
                emptyText={emptyMessage(
                  'Henüz yorum yazmadın.',
                  'Bu kullanıcı henüz yorum yazmamış.',
                )}>
                {reviews.map((review) => (
                  <UserReviewCard key={review.id} review={review} game={findGame(review.appId)} />
                ))}
              </ProfileSection>

              {isOwnProfile ? <SignOutSection /> : null}
            </>
          )}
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
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: SPACING.three,
    paddingBottom: SPACING.six,
  },
});
