import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, FONT_SIZES } from '@/constants/theme';

type ReviewListStateProps = {
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
};

/** Gösterilecek yorum yokken yükleniyor, hata veya boş liste mesajını gösterir. */
export function ReviewListState({ isLoading, error, onRetry }: ReviewListStateProps) {
  if (isLoading) {
    return (
      <View style={styles.emptyCard}>
        <ActivityIndicator color={COLORS.primary} />
        <Text style={styles.emptyText}>Yorumlar yükleniyor...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.emptyCard}>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable
          onPress={onRetry}
          style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
          <Text style={styles.retryText}>Tekrar Dene</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyText}>Henüz yorum yok. İlk yorumu sen yaz!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  errorText: {
    color: COLORS.danger,
    fontSize: FONT_SIZES.caption,
    marginTop: 8,
    lineHeight: 16,
  },
  emptyCard: {
    borderRadius: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
  },
  retryButton: {
    height: 34,
    paddingHorizontal: 16,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryText: {
    color: COLORS.onPrimary,
    fontSize: FONT_SIZES.caption,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.84,
  },
});
