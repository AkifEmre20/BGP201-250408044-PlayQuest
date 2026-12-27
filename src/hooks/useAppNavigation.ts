import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '@/navigation/types';

/** Ekranlar arası geçişleri tek yerde toplar; ekranlar ve bileşenler bunu kullanır. */
export function useAppNavigation() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  /** Oyun detayını açar; yorum verilirse sayfa o yoruma kaydırılır. */
  function openGame(appId: number, reviewId?: string) {
    navigation.push('GameDetail', { appId, reviewId });
  }

  function openProfile(uid: string) {
    navigation.push('Profile', { uid });
  }

  function openAuth() {
    navigation.navigate('Auth');
  }

  function openExplore() {
    navigation.navigate('Tabs', { screen: 'Explore' });
  }

  /** Açık sayfaları kapatıp ana sayfaya döner. */
  function goHome() {
    navigation.popTo('Tabs', { screen: 'Home' });
  }

  /** Önceki ekrana, önceki ekran yoksa ana sayfaya döner. */
  function goBack() {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      goHome();
    }
  }

  return { openGame, openProfile, openAuth, openExplore, goHome, goBack };
}
