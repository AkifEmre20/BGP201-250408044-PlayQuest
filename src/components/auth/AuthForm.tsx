import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { COLORS, FONT_SIZES } from '@/constants/theme';
import type { AuthFormState, AuthMode } from '@/hooks/useAuthForm';

/** E-posta ve şifreyle giriş/kayıt formu. */
export function AuthForm({ form }: { form: AuthFormState }) {
  const isLogin = form.mode === 'login';

  return (
    <View style={styles.formCard}>
      <View style={styles.modeRow}>
        <ModeButton label="Giriş Yap" mode="login" form={form} />
        <ModeButton label="Kayıt Ol" mode="register" form={form} />
      </View>

      <Text style={styles.formTitle}>
        {isLogin ? 'PlayQuest hesabına giriş yap' : 'Yeni bir PlayQuest hesabı oluştur'}
      </Text>
      <Text style={styles.formSubtitle}>
        {isLogin
          ? 'Yorum yazmak, puan vermek ve beğenmek için giriş yap.'
          : 'E-posta ve şifre Firebase Authentication ile doğrulanır.'}
      </Text>

      {isLogin ? null : (
        <>
          <Text style={styles.label}>Adın (isteğe bağlı)</Text>
          <TextInput
            value={form.displayName}
            onChangeText={form.setDisplayName}
            placeholder="Örn. Akif Emre"
            placeholderTextColor={COLORS.muted}
            autoCapitalize="words"
            style={styles.input}
          />
        </>
      )}

      <Text style={styles.label}>E-posta</Text>
      <TextInput
        value={form.email}
        onChangeText={form.setEmail}
        placeholder="ornek@eposta.com"
        placeholderTextColor={COLORS.muted}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="emailAddress"
        style={styles.input}
      />

      <Text style={styles.label}>Şifre</Text>
      <TextInput
        value={form.password}
        onChangeText={form.setPassword}
        placeholder="En az 6 karakter"
        placeholderTextColor={COLORS.muted}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        textContentType="password"
        style={styles.input}
      />

      {form.errorMessage ? <Text style={styles.errorText}>{form.errorMessage}</Text> : null}

      <Pressable
        onPress={form.submit}
        disabled={form.isSubmitting}
        style={({ pressed }) => [
          styles.submitButton,
          form.isSubmitting && styles.buttonDisabled,
          pressed && styles.pressed,
        ]}>
        {form.isSubmitting ? (
          <ActivityIndicator color={COLORS.onPrimary} size="small" />
        ) : (
          <Text style={styles.submitText}>{isLogin ? 'Giriş Yap' : 'Kayıt Ol'}</Text>
        )}
      </Pressable>

      <Pressable
        onPress={() => form.switchMode(isLogin ? 'register' : 'login')}
        style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}>
        <Text style={styles.linkButtonText}>
          {isLogin ? 'Hesabın yok mu? Kayıt ol' : 'Zaten hesabın var mı? Giriş yap'}
        </Text>
      </Pressable>
    </View>
  );
}

type ModeButtonProps = {
  label: string;
  mode: AuthMode;
  form: AuthFormState;
};

function ModeButton({ label, mode, form }: ModeButtonProps) {
  const isActive = form.mode === mode;

  return (
    <Pressable
      onPress={() => form.switchMode(mode)}
      style={[styles.modeButton, isActive && styles.modeButtonActive]}>
      <Text style={[styles.modeText, isActive && styles.modeTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  formCard: {
    borderRadius: 22,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    marginTop: 10,
  },
  modeRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  modeButton: {
    flex: 1,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeButtonActive: {
    backgroundColor: COLORS.primary,
  },
  modeText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.body,
    fontWeight: '800',
  },
  modeTextActive: {
    color: COLORS.onPrimary,
  },
  formTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.title,
    fontWeight: '900',
    marginTop: 18,
  },
  formSubtitle: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
    marginTop: 6,
    lineHeight: 18,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.small,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 6,
  },
  input: {
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    color: COLORS.text,
    fontSize: FONT_SIZES.medium,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: FONT_SIZES.small,
    marginTop: 12,
    lineHeight: 17,
  },
  submitButton: {
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  submitText: {
    color: COLORS.onPrimary,
    fontSize: FONT_SIZES.medium,
    fontWeight: '900',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  linkButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    paddingVertical: 6,
  },
  linkButtonText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.small,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.84,
  },
});
