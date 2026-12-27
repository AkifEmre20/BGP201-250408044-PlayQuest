import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/** Sekmelerdeki ekranlar. */
export type TabParamList = {
  Home: undefined;
  Explore: undefined;
  Favorites: undefined;
};

/** Stack'teki ekranlar ve aldıkları parametreler. */
export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Auth: undefined;
  GameDetail: {
    appId: number;
    /** Verilirse sayfa bu yoruma kaydırılır ve yorum vurgulanır. */
    reviewId?: string;
  };
  Profile: { uid: string };
};

export type GameDetailScreenProps = NativeStackScreenProps<RootStackParamList, 'GameDetail'>;
export type ProfileScreenProps = NativeStackScreenProps<RootStackParamList, 'Profile'>;
