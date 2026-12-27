import type { LinkingOptions } from '@react-navigation/native';

import type { RootStackParamList } from '@/navigation/types';

/** Ekranların bağlantı adresleri, ör. `playquest://game/730`. Web'de adres çubuğu da bunu kullanır. */
export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['playquest://'],
  config: {
    // Bağlantıyla açılan sayfadan geri dönünce sekmeler görünsün.
    initialRouteName: 'Tabs',
    screens: {
      Tabs: {
        screens: {
          Home: '',
          Explore: 'explore',
          Favorites: 'favorites',
        },
      },
      GameDetail: { path: 'game/:appId', parse: { appId: Number } },
      Profile: 'profile/:uid',
      Auth: 'auth',
    },
  },
};
