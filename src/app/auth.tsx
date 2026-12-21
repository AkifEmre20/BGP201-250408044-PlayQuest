import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HOME_HREF } from '@/constants/routes';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import {
  getAuthErrorMessage,
  getUserDisplayName,
  registerWithEmail,
  signInWithEmail,
  signOutCurrentUser,
} from '@/services/auth';

type AuthMode = 'login' | 'register';

export default function AuthScreen() {
  const { user, isReady } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(HOME_HREF);
    }
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setErrorMessage(null);
  }

  async function handleSubmit() {
    const trimmedEmail = email.trim();

    if (trimmedEmail.length === 0) {
      setErrorMessage('E-posta adresi gerekli.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Şifre en az 6 karakter olmalı.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'register') {
        await registerWithEmail({ email: trimmedEmail, password, displayName });
      } else {
        await signInWithEmail(trimmedEmail, password);
      }
      setErrorMessage(null);
      setPassword('');
      goBack();
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSignOut() {
    setIsSubmitting(true);
    try {
      await signOutCurrentUser();
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.content}>
            <View style={styles.topBar}>
              <Pressable
                onPress={goBack}
                style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
                <Text style={styles.backIcon}>←</Text>
              </Pressable>
              <Text numberOfLines={1} style={styles.topBarTitle}>
                {user ? 'Hesabım' : mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}
              </Text>
            </View>

            {user ? (
              <View style={styles.accountCard}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {getUserDisplayName(user).charAt(0).toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.accountName}>{getUserDisplayName(user)}</Text>
                <Text style={styles.accountEmail}>{user.email ?? 'E-posta yok'}</Text>
                <Text style={styles.accountHint}>
                  Yorumların, puanların ve beğenilerin bu hesapla Firestore&apos;a kaydediliyor.
                </Text>

                {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

                <Pressable
                  onPress={() =>
                    router.push({ pathname: '/profile/[uid]', params: { uid: user.uid } })
                  }
                  style={({ pressed }) => [styles.profileButton, pressed && styles.pressed]}>
                  <Text style={styles.profileButtonText}>Profilimi Gör</Text>
                </Pressable>

                <Pressable
                  onPress={handleSignOut}
                  disabled={isSubmitting}
                  style={({ pressed }) => [
                    styles.signOutButton,
                    isSubmitting && styles.buttonDisabled,
                    pressed && styles.pressed,
                  ]}>
                  <Text style={styles.signOutText}>
                    {isSubmitting ? 'Çıkış yapılıyor...' : 'Çıkış Yap'}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => router.dismissTo(HOME_HREF)}
                  style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}>
                  <Text style={styles.linkButtonText}>Ana Sayfaya Dön</Text>
                </Pressable>
              </View>
            ) : !isReady ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator color="#C8FF3D" />
                <Text style={styles.loadingText}>Oturum kontrol ediliyor...</Text>
              </View>
            ) : (
              <View style={styles.formCard}>
                <View style={styles.modeRow}>
                  <Pressable
                    onPress={() => switchMode('login')}
                    style={[styles.modeButton, mode === 'login' && styles.modeButtonActive]}>
                    <Text
                      style={[styles.modeText, mode === 'login' && styles.modeTextActive]}>
                      Giriş Yap
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => switchMode('register')}
                    style={[styles.modeButton, mode === 'register' && styles.modeButtonActive]}>
                    <Text
                      style={[styles.modeText, mode === 'register' && styles.modeTextActive]}>
                      Kayıt Ol
                    </Text>
                  </Pressable>
                </View>

                <Text style={styles.formTitle}>
                  {mode === 'login' ? 'PlayQuest hesabına giriş yap' : 'Yeni bir PlayQuest hesabı oluştur'}
                </Text>
                <Text style={styles.formSubtitle}>
                  {mode === 'login'
                    ? 'Yorum yazmak, puan vermek ve beğenmek için giriş yap.'
                    : 'E-posta ve şifre Firebase Authentication ile doğrulanır.'}
                </Text>

                {mode === 'register' ? (
                  <>
                    <Text style={styles.label}>Adın (isteğe bağlı)</Text>
                    <TextInput
                      value={displayName}
                      onChangeText={setDisplayName}
                      placeholder="Örn. Akif Emre"
                      placeholderTextColor="#777C91"
                      autoCapitalize="words"
                      style={styles.input}
                    />
                  </>
                ) : null}

                <Text style={styles.label}>E-posta</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="ornek@eposta.com"
                  placeholderTextColor="#777C91"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  textContentType="emailAddress"
                  style={styles.input}
                />

                <Text style={styles.label}>Şifre</Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="En az 6 karakter"
                  placeholderTextColor="#777C91"
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="password"
                  style={styles.input}
                />

                {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

                <Pressable
                  onPress={handleSubmit}
                  disabled={isSubmitting}
                  style={({ pressed }) => [
                    styles.submitButton,
                    isSubmitting && styles.buttonDisabled,
                    pressed && styles.pressed,
                  ]}>
                  {isSubmitting ? (
                    <ActivityIndicator color="#101308" size="small" />
                  ) : (
                    <Text style={styles.submitText}>
                      {mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}
                    </Text>
                  )}
                </Pressable>

                <Pressable
                  onPress={() => switchMode(mode === 'login' ? 'register' : 'login')}
                  style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}>
                  <Text style={styles.linkButtonText}>
                    {mode === 'login'
                      ? 'Hesabın yok mu? Kayıt ol'
                      : 'Zaten hesabın var mı? Giriş yap'}
                  </Text>
                </Pressable>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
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
  flex: {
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
  formCard: {
    borderRadius: 22,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    padding: 18,
    marginTop: 10,
  },
  modeRow: {
    flexDirection: 'row',
    backgroundColor: '#171923',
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
    backgroundColor: '#C8FF3D',
  },
  modeText: {
    color: '#A8AABD',
    fontSize: 13,
    fontWeight: '800',
  },
  modeTextActive: {
    color: '#101308',
  },
  formTitle: {
    color: '#F7F8FC',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 18,
  },
  formSubtitle: {
    color: '#777C91',
    fontSize: 12,
    marginTop: 6,
    lineHeight: 18,
  },
  label: {
    color: '#A8AABD',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 6,
  },
  input: {
    height: 48,
    borderRadius: 14,
    backgroundColor: '#171923',
    borderWidth: 1,
    borderColor: '#262836',
    paddingHorizontal: 14,
    color: '#F7F8FC',
    fontSize: 14,
  },
  errorText: {
    color: '#FF6B81',
    fontSize: 12,
    marginTop: 12,
    lineHeight: 17,
  },
  submitButton: {
    height: 48,
    borderRadius: 24,
    backgroundColor: '#C8FF3D',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  submitText: {
    color: '#101308',
    fontSize: 14,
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
    color: '#C8FF3D',
    fontSize: 12,
    fontWeight: '700',
  },
  accountCard: {
    borderRadius: 22,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    padding: 22,
    marginTop: 10,
    alignItems: 'center',
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#C8FF3D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#101308',
    fontSize: 28,
    fontWeight: '900',
  },
  accountName: {
    color: '#F7F8FC',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 14,
  },
  accountEmail: {
    color: '#A8AABD',
    fontSize: 13,
    marginTop: 4,
  },
  accountHint: {
    color: '#777C91',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 12,
  },
  signOutButton: {
    height: 44,
    paddingHorizontal: 28,
    borderRadius: 22,
    backgroundColor: '#FF6B81',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  profileButton: {
    height: 44,
    paddingHorizontal: 28,
    borderRadius: 22,
    backgroundColor: '#C8FF3D',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    alignSelf: 'stretch',
  },
  profileButtonText: {
    color: '#101308',
    fontSize: 13,
    fontWeight: '900',
  },
  signOutText: {
    color: '#1A0A0E',
    fontSize: 13,
    fontWeight: '900',
  },
  loadingBox: {
    height: 160,
    borderRadius: 20,
    backgroundColor: '#141620',
    borderWidth: 1,
    borderColor: '#262836',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 10,
  },
  loadingText: {
    color: '#777C91',
    fontSize: 12,
  },
  pressed: {
    opacity: 0.84,
  },
});
