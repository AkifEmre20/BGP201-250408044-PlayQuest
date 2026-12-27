import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { COLORS, FONT_SIZES } from '@/constants/theme';

type ProfileSectionProps = {
  title: string;
  /** Başlığın sağındaki sayı, ör. "4 yorum". */
  countLabel: string;
  isEmpty: boolean;
  /** Bölüm boşsa gösterilecek mesaj. */
  emptyText: string;
  children: ReactNode;
};

/** Profildeki listelerin ortak düzeni: başlık, sayı ve boş liste mesajı. */
export function ProfileSection({
  title,
  countLabel,
  isEmpty,
  emptyText,
  children,
}: ProfileSectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionCount}>{countLabel}</Text>
      </View>
      {isEmpty ? <Text style={styles.emptyText}>{emptyText}</Text> : children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 22,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.heading,
    fontWeight: '800',
  },
  sectionCount: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.small,
    lineHeight: 18,
  },
});
