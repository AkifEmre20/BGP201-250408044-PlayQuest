import { Image } from 'expo-image';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import type { GameImageSource } from '@/constants/games';

type GameCoverProps = {
  source: GameImageSource | null;
  /** Görsel yoksa gösterilecek baş harf için oyun adı. */
  label: string;
  style?: StyleProp<ViewStyle>;
};

export function GameCover({ source, label, style }: GameCoverProps) {
  return (
    <View style={[styles.container, style]}>
      {source ? (
        <Image source={source} style={StyleSheet.absoluteFill} contentFit="cover" transition={180} />
      ) : (
        <Text style={styles.initial}>{label.trim().charAt(0).toUpperCase() || '?'}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#171923',
  },
  initial: {
    color: '#4A4E62',
    fontSize: 34,
    fontWeight: '900',
  },
});
