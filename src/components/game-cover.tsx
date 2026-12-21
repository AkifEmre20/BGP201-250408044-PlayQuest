import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import type { GameImageSource } from '@/constants/games';

type GameCoverProps = {
  source: GameImageSource | null;
  /** Görsel yoksa gösterilecek baş harf için oyun adı. */
  label: string;
  style?: StyleProp<ViewStyle>;
};

export function GameCover({ source, label, style }: GameCoverProps) {
  // Yüklenemeyen görselin adresini tutar; adres değişince görsel yeniden denenir.
  const [failedSource, setFailedSource] = useState<GameImageSource | null>(null);
  const showImage = source !== null && source !== failedSource;

  return (
    <View style={[styles.container, style]}>
      {showImage ? (
        <Image
          source={source}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={180}
          onError={() => setFailedSource(source)}
        />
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
