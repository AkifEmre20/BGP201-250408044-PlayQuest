import { router } from 'expo-router';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AccountCard } from '@/components/auth/AccountCard';
import { AuthForm } from '@/components/auth/AuthForm';
import { TopBar } from '@/components/TopBar';
import { HOME_HREF } from '@/constants/routes';
import { COLORS, FONT_SIZES, MAX_CONTENT_WIDTH, SPACING } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useAuthForm } from '@/hooks/useAuthForm';

function goBack() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace(HOME_HREF);
  }
}

export default function AuthScreen() {
  const { user, isReady } = useAuth();
  const form = useAuthForm(goBack);
  const title = user ? 'Hesabım' : form.mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol';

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
            <TopBar title={title} onBack={goBack} />

            {user ? (
              <AccountCard user={user} />
            ) : !isReady ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator color={COLORS.primary} />
                <Text style={styles.loadingText}>Oturum kontrol ediliyor...</Text>
              </View>
            ) : (
              <AuthForm form={form} />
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
    backgroundColor: COLORS.background,
  },
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: SPACING.three,
    paddingBottom: SPACING.six,
  },
  loadingBox: {
    height: 160,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 10,
  },
  loadingText: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
  },
});
