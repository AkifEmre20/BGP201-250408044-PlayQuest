import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GameCover } from '@/components/game-cover';
import { Icons } from '@/constants/icons';
import { HOME_HREF } from '@/constants/routes';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useGameActivity } from '@/hooks/use-game-activity';
import { useGames } from '@/hooks/use-games';
import { getUserDisplayName } from '@/services/auth';
import { findSimilarGames } from '@/services/games';
import {
  MAX_COMMENT_LENGTH,
  MAX_RATING,
  MIN_RATING,
  type GameReview,
} from '@/services/reviews';

const RATING_VALUES = Array.from(
  { length: MAX_RATING - MIN_RATING + 1 },
  (_, index) => MIN_RATING + index,
);

export default function GameDetailScreen() {
  const params = useLocalSearchParams<{ appId: string }>();
  const appId = Number(params.appId);
  const { games, status } = useGames();
  const game = games.find((item) => item.appId === appId);
  const { user } = useAuth();

  const {
    reviews,
    userRating,
    isLiked,
    isLoading,
    error: loadError,
    averageRating,
    rateGame,
    likeGame,
    submitReview,
    editReview,
    removeReview,
    reload,
  } = useGameActivity(Number.isFinite(appId) ? appId : -1);

  const [commentText, setCommentText] = useState('');
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const similarGames = game ? findSimilarGames(games, game, 2) : [];

  function goToAuth() {
    router.push('/auth');
  }

  async function handleLike() {
    if (!user) {
      goToAuth();
      return;
    }
    try {
      await likeGame();
    } catch {
      setFormError('Beğeni kaydedilemedi. İnternetini kontrol et.');
    }
  }

  async function handleRate(value: number) {
    if (!user) {
      goToAuth();
      return;
    }
    try {
      await rateGame(value);
    } catch {
      setFormError('Puan kaydedilemedi. İnternetini kontrol et.');
    }
  }

  function startEditing(review: GameReview) {
    setEditingReviewId(review.id);
    setCommentText(review.comment);
    setFormError(null);
    void rateGame(review.rating).catch(() => {
      // Puan ayrıca kaydedilemezse yorum güncellemesi yine de yapılabilir.
    });
  }

  function cancelEditing() {
    setEditingReviewId(null);
    setCommentText('');
    setFormError(null);
  }

  async function handleSubmit() {
    if (!game || !user) {
      return;
    }
    if (userRating === null) {
      setFormError('Yorum yapmadan önce 1-10 arası bir puan ver.');
      return;
    }
    if (commentText.trim().length === 0) {
      setFormError('Yorum alanı boş olamaz.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingReviewId) {
        await editReview(editingReviewId, { rating: userRating, comment: commentText });
      } else {
        await submitReview({ rating: userRating, comment: commentText });
      }
      setCommentText('');
      setEditingReviewId(null);
      setFormError(null);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Yorum kaydedilemedi.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteReview(reviewId: string) {
    setIsSubmitting(true);
    try {
      await removeReview(reviewId);
      if (editingReviewId === reviewId) {
        cancelEditing();
      }
      setFormError(null);
    } catch {
      setFormError('Yorum silinemedi. İnternetini kontrol et.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}>
          <View style={styles.topBar}>
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
              <Text style={styles.backIcon}>←</Text>
            </Pressable>
            <Pressable
              accessibilityLabel="Ana sayfaya dön"
              onPress={() => router.dismissTo(HOME_HREF)}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
              <SymbolView name={Icons.home} tintColor="#F7F8FC" size={16} />
            </Pressable>
            <Text numberOfLines={1} style={styles.topBarTitle}>
              Oyun Detayı
            </Text>
            <Pressable
              onPress={handleLike}
              style={({ pressed }) => [
                styles.likeButton,
                isLiked && styles.likeButtonActive,
                pressed && styles.pressed,
              ]}>
              <SymbolView
                name={isLiked ? Icons.heartFilled : Icons.heart}
                tintColor={isLiked ? '#101308' : '#F7F8FC'}
                size={14}
              />
              <Text style={[styles.likeText, isLiked && styles.likeTextActive]}>
                {isLiked ? 'Beğendin' : 'Beğen'}
              </Text>
            </Pressable>
          </View>

          {!game ? (
            <View style={styles.notFound}>
              <SymbolView name={Icons.controller} tintColor="#777C91" size={38} />
              <Text style={styles.notFoundTitle}>
                {status === 'loading' ? 'Oyun bilgisi yükleniyor...' : 'Oyun bulunamadı'}
              </Text>
              {status === 'loading' ? <ActivityIndicator color="#C8FF3D" /> : null}
            </View>
          ) : (
            <>
              <View style={styles.hero}>
                <GameCover
                  source={game.wideImageSource}
                  label={game.title}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.heroOverlay} />
                <View style={styles.heroContent}>
                  <Text style={styles.heroTitle}>{game.title}</Text>
                  <Text numberOfLines={2} style={styles.heroGenres}>
                    {game.genreLabel}
                  </Text>
                </View>
              </View>

              <View style={styles.infoCard}>
                <InfoItem label="Steam Puanı" value={game.rating ? `${game.rating}/10` : '—'} />
                <View style={styles.infoDivider} />
                <InfoItem label="Çıkış" value={game.releaseDate ?? '—'} />
                <View style={styles.infoDivider} />
                <InfoItem label="Yorum" value={String(reviews.length)} />
              </View>

              {game.developer ? (
                <Text style={styles.developer}>Yapımcı: {game.developer}</Text>
              ) : null}

              {game.description ? (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Oyun Hakkında</Text>
                  <Text style={styles.description}>{game.description}</Text>
                </View>
              ) : null}

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Puanın</Text>
                <Text style={styles.sectionSubtitle}>10 üzerinden değerlendir</Text>
                <View style={styles.ratingRow}>
                  {RATING_VALUES.map((value) => {
                    const isActive = userRating === value;
                    return (
                      <Pressable
                        key={value}
                        onPress={() => handleRate(value)}
                        style={({ pressed }) => [
                          styles.ratingChip,
                          isActive && styles.ratingChipActive,
                          pressed && styles.pressed,
                        ]}>
                        <Text style={[styles.ratingChipText, isActive && styles.ratingChipTextActive]}>
                          {value}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                <Text style={styles.ratingSummary}>
                  {!user
                    ? 'Puan vermek için giriş yap.'
                    : userRating === null
                      ? 'Henüz puan vermedin.'
                      : `Senin puanın: ${userRating}/10`}
                </Text>
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitle}>Yorumlar</Text>
                  {averageRating !== null ? (
                    <Text style={styles.averageBadge}>Ortalama {averageRating}/10</Text>
                  ) : null}
                </View>

                {user ? (
                  <View style={styles.commentBox}>
                    {editingReviewId ? (
                      <Text style={styles.editingText}>Yorumunu düzenliyorsun.</Text>
                    ) : null}
                    <TextInput
                      value={commentText}
                      onChangeText={setCommentText}
                      placeholder={`${getUserDisplayName(user)} olarak yorum yaz...`}
                      placeholderTextColor="#777C91"
                      multiline
                      maxLength={MAX_COMMENT_LENGTH}
                      style={styles.commentInput}
                    />
                    {formError ? <Text style={styles.errorText}>{formError}</Text> : null}
                    <View style={styles.formActions}>
                      <Pressable
                        onPress={handleSubmit}
                        disabled={isSubmitting}
                        style={({ pressed }) => [
                          styles.submitButton,
                          isSubmitting && styles.submitButtonDisabled,
                          pressed && styles.pressed,
                        ]}>
                        <Text style={styles.submitText}>
                          {isSubmitting
                            ? 'Kaydediliyor...'
                            : editingReviewId
                              ? 'Yorumu Güncelle'
                              : 'Yorumu Gönder'}
                        </Text>
                      </Pressable>
                      {editingReviewId ? (
                        <Pressable
                          onPress={cancelEditing}
                          disabled={isSubmitting}
                          style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}>
                          <Text style={styles.cancelText}>Vazgeç</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  </View>
                ) : (
                  <View style={styles.loginPrompt}>
                    <Text style={styles.loginPromptText}>
                      Yorum yapmak ve puan vermek için giriş yapmalısın.
                    </Text>
                    <Pressable
                      onPress={goToAuth}
                      style={({ pressed }) => [
                        styles.loginPromptButton,
                        pressed && styles.pressed,
                      ]}>
                      <Text style={styles.loginPromptButtonText}>Giriş Yap / Kayıt Ol</Text>
                    </Pressable>
                  </View>
                )}

                {isLoading && reviews.length === 0 ? (
                  <View style={styles.emptyCard}>
                    <ActivityIndicator color="#C8FF3D" />
                    <Text style={styles.emptyText}>Yorumlar yükleniyor...</Text>
                  </View>
                ) : loadError ? (
                  <View style={styles.emptyCard}>
                    <Text style={styles.errorText}>{loadError}</Text>
                    <Pressable
                      onPress={reload}
                      style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
                      <Text style={styles.retryText}>Tekrar Dene</Text>
                    </Pressable>
                  </View>
                ) : reviews.length === 0 ? (
                  <View style={styles.emptyCard}>
                    <Text style={styles.emptyText}>Henüz yorum yok. İlk yorumu sen yaz!</Text>
                  </View>
                ) : (
                  reviews.map((review) => {
                    const isOwnReview = user !== null && review.uid === user.uid;
                    return (
                      <View key={review.id} style={styles.reviewCard}>
                        <View style={styles.reviewHeader}>
                          <Text style={styles.reviewAuthor}>
                            {review.author}
                            {isOwnReview ? ' (sen)' : ''}
                          </Text>
                          <View style={styles.reviewRating}>
                            <SymbolView name={Icons.star} tintColor="#C8FF3D" size={10} />
                            <Text style={styles.reviewRatingText}>{review.rating}/10</Text>
                          </View>
                        </View>
                        <Text style={styles.reviewComment}>{review.comment}</Text>
                        <View style={styles.reviewFooter}>
                          <Text style={styles.reviewDate}>
                            {formatDate(review.createdAt)}
                            {review.updatedAt ? ' · düzenlendi' : ''}
                          </Text>
                          {isOwnReview ? (
                            <View style={styles.reviewActions}>
                              <Pressable
                                onPress={() => startEditing(review)}
                                disabled={isSubmitting}
                                style={({ pressed }) => [
                                  styles.reviewActionButton,
                                  pressed && styles.pressed,
                                ]}>
                                <Text style={styles.reviewActionText}>Düzenle</Text>
                              </Pressable>
                              <Pressable
                                onPress={() => handleDeleteReview(review.id)}
                                disabled={isSubmitting}
                                style={({ pressed }) => [
                                  styles.reviewActionButton,
                                  pressed && styles.pressed,
                                ]}>
                                <Text style={[styles.reviewActionText, styles.reviewActionDanger]}>
                                  Sil
                                </Text>
                              </Pressable>
                            </View>
                          ) : null}
                        </View>
                      </View>
                    );
                  })
                )}
              </View>

              {similarGames.length > 0 ? (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Bu oyunu da sevebilirsiniz</Text>
                  <Text style={styles.sectionSubtitle}>
                    {game.title} hoşuna gittiyse bunlara da göz at
                  </Text>
                  {similarGames.map((item) => (
                    <Pressable
                      key={item.appId}
                      onPress={() =>
                        router.push({
                          pathname: '/game/[appId]',
                          params: { appId: String(item.appId) },
                        })
                      }
                      style={({ pressed }) => [styles.similarCard, pressed && styles.pressed]}>
                      <GameCover
                        source={item.imageSource}
                        label={item.title}
                        style={styles.similarImage}
                      />
                      <View style={styles.similarInfo}>
                        <Text numberOfLines={1} style={styles.similarTitle}>
                          {item.title}
                        </Text>
                        <Text numberOfLines={1} style={styles.similarGenre}>
                          {item.genreLabel}
                        </Text>
                        {item.rating ? (
                          <Text style={styles.similarRating}>Steam {item.rating}/10</Text>
                        ) : null}
                      </View>
                      <Text style={styles.similarArrow}>→</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoItem}>
      <Text style={styles.infoValue}>{value}</Text>
      <Text style={styles.infoLabel}>{label}</Text>
    </View>
  );
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${day}.${month}.${date.getFullYear()} ${hour}:${minute}`;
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
  backButton: {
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
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 19,
    backgroundColor: '#171923',
    borderWidth: 1,
    borderColor: '#262836',
  },
  likeButtonActive: {
    backgroundColor: '#C8FF3D',
    borderColor: '#C8FF3D',
  },
  likeText: {
    color: '#F7F8FC',
    fontSize: 12,
    fontWeight: '800',
  },
  likeTextActive: {
    color: '#101308',
  },
  hero: {
    height: 200,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#171923',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(5, 6, 12, 0.5)',
  },
  heroContent: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
  },
  heroGenres: {
    color: '#D1D3DE',
    fontSize: 12,
    marginTop: 6,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    paddingVertical: 14,
    marginTop: 14,
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  infoValue: {
    color: '#C8FF3D',
    fontSize: 15,
    fontWeight: '900',
  },
  infoLabel: {
    color: '#777C91',
    fontSize: 10,
    marginTop: 4,
  },
  infoDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#262836',
  },
  developer: {
    color: '#777C91',
    fontSize: 12,
    marginTop: 10,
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
    color: '#F7F8FC',
    fontSize: 17,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: '#777C91',
    fontSize: 12,
    marginTop: 4,
  },
  averageBadge: {
    color: '#C8FF3D',
    fontSize: 11,
    fontWeight: '800',
  },
  description: {
    color: '#C4C7D4',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  ratingChip: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#171923',
    borderWidth: 1,
    borderColor: '#262836',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingChipActive: {
    backgroundColor: '#C8FF3D',
    borderColor: '#C8FF3D',
  },
  ratingChipText: {
    color: '#A8AABD',
    fontSize: 14,
    fontWeight: '800',
  },
  ratingChipTextActive: {
    color: '#101308',
  },
  ratingSummary: {
    color: '#777C91',
    fontSize: 12,
    marginTop: 10,
  },
  commentBox: {
    borderRadius: 16,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    padding: 12,
    marginTop: 12,
  },
  editingText: {
    color: '#C8FF3D',
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 8,
  },
  commentInput: {
    minHeight: 74,
    color: '#F7F8FC',
    fontSize: 13,
    textAlignVertical: 'top',
  },
  errorText: {
    color: '#FF6B81',
    fontSize: 11,
    marginTop: 8,
    lineHeight: 16,
  },
  formActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  submitButton: {
    alignSelf: 'flex-start',
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    backgroundColor: '#C8FF3D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: '#101308',
    fontSize: 12,
    fontWeight: '900',
  },
  cancelButton: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    backgroundColor: '#171923',
    borderWidth: 1,
    borderColor: '#262836',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: '#A8AABD',
    fontSize: 12,
    fontWeight: '800',
  },
  loginPrompt: {
    borderRadius: 16,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    padding: 16,
    marginTop: 12,
    alignItems: 'center',
    gap: 12,
  },
  loginPromptText: {
    color: '#A8AABD',
    fontSize: 12,
    textAlign: 'center',
  },
  loginPromptButton: {
    height: 38,
    paddingHorizontal: 18,
    borderRadius: 19,
    backgroundColor: '#C8FF3D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginPromptButtonText: {
    color: '#101308',
    fontSize: 12,
    fontWeight: '900',
  },
  emptyCard: {
    borderRadius: 16,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    padding: 18,
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  emptyText: {
    color: '#777C91',
    fontSize: 12,
  },
  retryButton: {
    height: 34,
    paddingHorizontal: 16,
    borderRadius: 17,
    backgroundColor: '#C8FF3D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryText: {
    color: '#101308',
    fontSize: 11,
    fontWeight: '900',
  },
  reviewCard: {
    borderRadius: 16,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    padding: 12,
    marginTop: 10,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reviewAuthor: {
    color: '#F7F8FC',
    fontSize: 13,
    fontWeight: '800',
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
  reviewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 8,
  },
  reviewDate: {
    color: '#5C6074',
    fontSize: 10,
    flexShrink: 1,
  },
  reviewActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reviewActionButton: {
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 13,
    backgroundColor: '#171923',
    borderWidth: 1,
    borderColor: '#262836',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewActionText: {
    color: '#C8FF3D',
    fontSize: 10,
    fontWeight: '800',
  },
  reviewActionDanger: {
    color: '#FF6B81',
  },
  similarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    padding: 10,
    marginTop: 10,
  },
  similarImage: {
    width: 64,
    height: 86,
    borderRadius: 10,
    backgroundColor: '#171923',
  },
  similarInfo: {
    flex: 1,
  },
  similarTitle: {
    color: '#F7F8FC',
    fontSize: 14,
    fontWeight: '800',
  },
  similarGenre: {
    color: '#777C91',
    fontSize: 11,
    marginTop: 3,
  },
  similarRating: {
    color: '#C8FF3D',
    fontSize: 11,
    fontWeight: '800',
    marginTop: 6,
  },
  similarArrow: {
    color: '#777C91',
    fontSize: 16,
    fontWeight: '800',
  },
  notFound: {
    height: 220,
    borderRadius: 18,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  notFoundTitle: {
    color: '#F7F8FC',
    fontSize: 15,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.84,
  },
});
