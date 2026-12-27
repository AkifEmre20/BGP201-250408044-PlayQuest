import { StyleSheet, Text, View } from 'react-native';

import { FollowButton } from '@/components/profile/FollowButton';
import { COLORS, FONT_SIZES } from '@/constants/theme';
import type { UseProfileSocialResult } from '@/hooks/useProfileSocial';
import type { AuthUser } from '@/types';

type ProfileHeaderProps = {
  displayName: string;
  /** Profil giriş yapan kullanıcıya aitse kullanıcı bilgisi, değilse null. */
  ownUser: AuthUser | null;
  joinedAt: string;
  reviewCount: number;
  averageRating: number | null;
  favoriteCount: number;
  social: UseProfileSocialResult;
};

/** Profilin üst kartı: ad, katılma tarihi, sayılar ve takip düğmesi. */
export function ProfileHeader({
  displayName,
  ownUser,
  joinedAt,
  reviewCount,
  averageRating,
  favoriteCount,
  social,
}: ProfileHeaderProps) {
  return (
    <View style={styles.headerCard}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{displayName.charAt(0).toUpperCase()}</Text>
      </View>
      <Text style={styles.displayName}>{displayName}</Text>
      {ownUser ? <Text style={styles.ownBadge}>Bu sensin</Text> : null}
      {ownUser?.email ? <Text style={styles.email}>{ownUser.email}</Text> : null}
      {joinedAt ? <Text style={styles.joined}>Katıldı: {joinedAt}</Text> : null}

      <View style={styles.statsRow}>
        <StatItem label="Yorum" value={String(reviewCount)} />
        <View style={styles.statsDivider} />
        <StatItem
          label="Ortalama Puan"
          value={averageRating !== null ? averageRating.toFixed(1) : '—'}
        />
        <View style={styles.statsDivider} />
        <StatItem label="Beğeni" value={String(favoriteCount)} />
      </View>

      <View style={styles.statsRow}>
        <StatItem label="Takipçi" value={String(social.followers.length)} />
        <View style={styles.statsDivider} />
        <StatItem label="Takip" value={String(social.following.length)} />
      </View>

      <FollowButton isOwnProfile={ownUser !== null} social={social} />
    </View>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  headerCard: {
    borderRadius: 22,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    alignItems: 'center',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.onPrimary,
    fontSize: FONT_SIZES.avatar,
    fontWeight: '900',
  },
  displayName: {
    color: COLORS.text,
    fontSize: FONT_SIZES.profileName,
    fontWeight: '900',
    marginTop: 12,
    textAlign: 'center',
  },
  ownBadge: {
    color: COLORS.onPrimary,
    backgroundColor: COLORS.primary,
    fontSize: FONT_SIZES.micro,
    fontWeight: '900',
    borderRadius: 8,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 8,
  },
  email: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.small,
    marginTop: 8,
  },
  joined: {
    color: COLORS.muted,
    fontSize: FONT_SIZES.caption,
    marginTop: 6,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    marginTop: 18,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.heading,
    fontWeight: '900',
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.micro,
    marginTop: 3,
  },
  statsDivider: {
    width: 1,
    height: 30,
    backgroundColor: COLORS.border,
  },
});
