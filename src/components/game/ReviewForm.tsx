import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { MAX_COMMENT_LENGTH } from '@/constants/review';
import { COLORS, FONT_SIZES } from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import type { ReviewFormState } from '@/hooks/useReviewForm';
import { getUserDisplayName } from '@/services/auth';
import type { AuthUser } from '@/types';

type ReviewFormProps = {
  user: AuthUser | null;
  form: ReviewFormState;
};

/** Yorum yazma ve düzenleme formu; giriş yapılmadıysa giriş çağrısı gösterir. */
export function ReviewForm({ user, form }: ReviewFormProps) {
  const { openAuth } = useAppNavigation();
  if (!user) {
    return (
      <View style={styles.loginPrompt}>
        <Text style={styles.loginPromptText}>
          Yorum yapmak ve puan vermek için giriş yapmalısın.
        </Text>
        <Pressable
          onPress={openAuth}
          style={({ pressed }) => [styles.loginPromptButton, pressed && styles.pressed]}>
          <Text style={styles.loginPromptButtonText}>Giriş Yap / Kayıt Ol</Text>
        </Pressable>
      </View>
    );
  }

  const isEditing = form.editingReviewId !== null;

  return (
    <View style={styles.commentBox}>
      {isEditing ? <Text style={styles.editingText}>Yorumunu düzenliyorsun.</Text> : null}
      <TextInput
        value={form.commentText}
        onChangeText={form.setCommentText}
        placeholder={`${getUserDisplayName(user)} olarak yorum yaz...`}
        placeholderTextColor={COLORS.muted}
        multiline
        maxLength={MAX_COMMENT_LENGTH}
        style={styles.commentInput}
      />
      {form.formError ? <Text style={styles.errorText}>{form.formError}</Text> : null}
      <View style={styles.formActions}>
        <Pressable
          onPress={form.submit}
          disabled={form.isSubmitting}
          style={({ pressed }) => [
            styles.submitButton,
            form.isSubmitting && styles.submitButtonDisabled,
            pressed && styles.pressed,
          ]}>
          <Text style={styles.submitText}>
            {form.isSubmitting
              ? 'Kaydediliyor...'
              : isEditing
                ? 'Yorumu Güncelle'
                : 'Yorumu Gönder'}
          </Text>
        </Pressable>
        {isEditing ? (
          <Pressable
            onPress={form.cancelEditing}
            disabled={form.isSubmitting}
            style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}>
            <Text style={styles.cancelText}>Vazgeç</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  commentBox: {
    borderRadius: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginTop: 12,
  },
  editingText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.caption,
    fontWeight: '800',
    marginBottom: 8,
  },
  commentInput: {
    minHeight: 74,
    color: COLORS.text,
    fontSize: FONT_SIZES.body,
    textAlignVertical: 'top',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: FONT_SIZES.caption,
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
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: COLORS.onPrimary,
    fontSize: FONT_SIZES.small,
    fontWeight: '900',
  },
  cancelButton: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.small,
    fontWeight: '800',
  },
  loginPrompt: {
    borderRadius: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginTop: 12,
    alignItems: 'center',
    gap: 12,
  },
  loginPromptText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.small,
    textAlign: 'center',
  },
  loginPromptButton: {
    height: 38,
    paddingHorizontal: 18,
    borderRadius: 19,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginPromptButtonText: {
    color: COLORS.onPrimary,
    fontSize: FONT_SIZES.small,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.84,
  },
});
