import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { COLORS, FONT_SIZES } from '@/constants/theme';
import type { GameImageSource } from '@/types';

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
    backgroundColor: COLORS.surface,
  },
  initial: {
    color: COLORS.coverInitial,
    fontSize: FONT_SIZES.coverInitial,
    fontWeight: '900',
  },
});
