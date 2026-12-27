import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GameInfo } from '@/components/game/GameInfo';
import { LikeButton } from '@/components/game/LikeButton';
import { RatingPicker } from '@/components/game/RatingPicker';
import { ReviewCard } from '@/components/game/ReviewCard';
import { ReviewForm } from '@/components/game/ReviewForm';
import { ReviewListState } from '@/components/game/ReviewListState';
import { SimilarGames } from '@/components/game/SimilarGames';
import { TopBar } from '@/components/TopBar';
import { ICONS } from '@/constants/icons';
import { COLORS, FONT_SIZES, MAX_CONTENT_WIDTH, SPACING } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useGameActivity } from '@/hooks/useGameActivity';
import { useGames } from '@/hooks/useGames';
import { useReviewForm } from '@/hooks/useReviewForm';
import { openAuth } from '@/navigation/actions';
import type { RootStackParamList } from '@/navigation/types';
import { findSimilarGames } from '@/services/games';
import type { ReviewVote } from '@/types';

export default function GameDetailScreen() {
  const params = useLocalSearchParams<RootStackParamList['GameDetail']>();
  const appId = Number(params.appId);
  const { games, status } = useGames();
  const game = games.find((item) => item.appId === appId);
  const { user } = useAuth();

  const activity = useGameActivity(Number.isFinite(appId) ? appId : -1);
  const { reviews, votes, userRating, isLiked, isLoading, error, averageRating, reload } = activity;
  const form = useReviewForm(activity, game !== undefined && user !== null);

  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const reviewOffsets = useRef<Record<string, number>>({});
  const appliedScrollKey = useRef<string | null>(null);
  const [reviewsSectionY, setReviewsSectionY] = useState<number | null>(null);

  const similarGames = game ? findSimilarGames(games, game, 2) : [];

  /**
   * Profilden bir yoruma tıklanınca oyun sayfası `focus=reviews` parametresiyle açılır;
   * sayfa yorumlar bölümüne (varsa ilgili yoruma) kaydırılır.
   */
  const scrollKey = params.focus === 'reviews' ? `${appId}:${params.reviewId ?? ''}` : null;

  useEffect(() => {
    if (!scrollKey || isLoading || reviewsSectionY === null) {
      return;
    }
    if (appliedScrollKey.current === scrollKey) {
      return;
    }
    appliedScrollKey.current = scrollKey;

    const timer = setTimeout(() => {
      const reviewOffset = params.reviewId ? reviewOffsets.current[params.reviewId] : undefined;
      const targetY = reviewsSectionY + (reviewOffset ?? 0);
      scrollViewRef.current?.scrollTo({ y: Math.max(targetY - 12, 0), animated: true });
    }, 300);

    return () => clearTimeout(timer);
  }, [scrollKey, isLoading, reviewsSectionY, params.reviewId]);

  /** Giriş yapılmadıysa giriş ekranını açar; işlem başarısız olursa mesajı gösterir. */
  async function runAsUser(action: () => Promise<void>, failureMessage: string) {
    if (!user) {
      openAuth();
      return;
    }
    try {
      await action();
    } catch {
      form.setFormError(failureMessage);
    }
  }

  function handleLike() {
    void runAsUser(activity.likeGame, 'Beğeni kaydedilemedi. İnternetini kontrol et.');
  }

  function handleRate(value: number) {
    void runAsUser(() => activity.rateGame(value), 'Puan kaydedilemedi. İnternetini kontrol et.');
  }

  function handleVote(reviewId: string, value: ReviewVote) {
    void runAsUser(
      () => activity.voteReview(reviewId, value),
      'Oy kaydedilemedi. İnternetini kontrol et.',
    );
  }

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <ScrollView
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}>
          <TopBar title="Oyun Detayı" onBack={() => router.back()} showHome>
            <LikeButton isLiked={isLiked} onPress={handleLike} />
          </TopBar>

          {!game ? (
            <View style={styles.notFound}>
              <SymbolView name={ICONS.controller} tintColor={COLORS.muted} size={38} />
              <Text style={styles.notFoundTitle}>
                {status === 'loading' ? 'Oyun bilgisi yükleniyor...' : 'Oyun bulunamadı'}
              </Text>
              {status === 'loading' ? <ActivityIndicator color={COLORS.primary} /> : null}
            </View>
          ) : (
            <>
              <GameInfo game={game} reviewCount={reviews.length} />

              <RatingPicker
                userRating={userRating}
                isSignedIn={user !== null}
                onRate={handleRate}
              />

              <View
                style={styles.section}
                onLayout={(event) => setReviewsSectionY(event.nativeEvent.layout.y)}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitle}>Yorumlar</Text>
                  {averageRating !== null ? (
                    <Text style={styles.averageBadge}>Ortalama {averageRating}/10</Text>
                  ) : null}
                </View>

                <ReviewForm user={user} form={form} />

                {reviews.length === 0 || error ? (
                  <ReviewListState
                    isLoading={isLoading && reviews.length === 0}
                    error={error}
                    onRetry={reload}
                  />
                ) : (
                  reviews.map((review) => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      isOwnReview={user !== null && review.uid === user.uid}
                      isFocused={params.reviewId === review.id}
                      vote={votes[review.id]}
                      isBusy={form.isSubmitting}
                      onVote={(value) => handleVote(review.id, value)}
                      onEdit={() => form.startEditing(review)}
                      onDelete={() => form.deleteReview(review.id)}
                      onLayout={(event) => {
                        reviewOffsets.current[review.id] = event.nativeEvent.layout.y;
                      }}
                    />
                  ))
                )}
              </View>

              <SimilarGames title={game.title} games={similarGames} />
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
  section: {
    marginTop: 22,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.heading,
    fontWeight: '800',
  },
  averageBadge: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.caption,
    fontWeight: '800',
  },
  notFound: {
    height: 220,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  notFoundTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.large,
    fontWeight: '800',
  },
});
