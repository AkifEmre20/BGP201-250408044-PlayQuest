import { SymbolView } from 'expo-symbols';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { ICONS } from '@/constants/icons';
import { COLORS, FONT_SIZES } from '@/constants/theme';

type StateCardProps = {
  icon?: (typeof ICONS)[keyof typeof ICONS];
  title?: string;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
  loading?: boolean;
};

/** Profil yüklenirken veya hata olduğunda gösterilen bilgi kartı. */
export function StateCard({ icon, title, text, actionLabel, onAction, loading }: StateCardProps) {
  return (
    <View style={styles.stateCard}>
      {loading ? <ActivityIndicator color={COLORS.primary} /> : null}
      {icon ? <SymbolView name={icon} tintColor={COLORS.muted} size={34} /> : null}
      {title ? <Text style={styles.stateTitle}>{title}</Text> : null}
      <Text style={styles.stateText}>{text}</Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stateCard: {
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 22,
    alignItems: 'center',
    gap: 10,
    marginTop: 24,
  },
  stateTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.subheading,
    fontWeight: '800',
  },
  stateText: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
    lineHeight: 18,
    textAlign: 'center',
  },
  actionButton: {
    height: 38,
    paddingHorizontal: 18,
    borderRadius: 19,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    color: COLORS.onPrimary,
    fontSize: FONT_SIZES.small,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.84,
  },
});
