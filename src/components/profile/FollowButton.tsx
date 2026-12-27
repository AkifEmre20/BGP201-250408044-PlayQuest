import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { COLORS, FONT_SIZES } from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import { useAuth } from '@/hooks/useAuth';
import type { UseProfileSocialResult } from '@/hooks/useProfileSocial';

type FollowButtonProps = {
  isOwnProfile: boolean;
  social: UseProfileSocialResult;
};

/** Takip et/takipten çık düğmesi ve takip hataları; kendi profilinde düğme gizlenir. */
export function FollowButton({ isOwnProfile, social }: FollowButtonProps) {
  const { openAuth } = useAppNavigation();
  const { user } = useAuth();
  const { isFollowing, toggleFollow, error: socialError } = social;
  const [isBusy, setIsBusy] = useState(false);
  const [followError, setFollowError] = useState<string | null>(null);

  async function handleToggleFollow() {
    if (!user) {
      openAuth();
      return;
    }
    setIsBusy(true);
    try {
      await toggleFollow();
      setFollowError(null);
    } catch {
      setFollowError('Takip işlemi kaydedilemedi. Lütfen tekrar dene.');
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <>
      {isOwnProfile ? null : (
        <Pressable
          accessibilityLabel={isFollowing ? 'Takipten çık' : 'Takip et'}
          onPress={handleToggleFollow}
          disabled={isBusy}
          style={({ pressed }) => [
            styles.followButton,
            isFollowing && styles.followButtonActive,
            isBusy && styles.followButtonDisabled,
            pressed && styles.pressed,
          ]}>
          <Text style={[styles.followButtonText, isFollowing && styles.followButtonTextActive]}>
            {isBusy ? 'Kaydediliyor...' : isFollowing ? 'Takiptesin' : 'Takip Et'}
          </Text>
        </Pressable>
      )}
      {followError || socialError ? (
        <Text style={styles.followError}>{followError ?? socialError}</Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  followButton: {
    alignSelf: 'stretch',
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  followButtonActive: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  followButtonDisabled: {
    opacity: 0.6,
  },
  followButtonText: {
    color: COLORS.onPrimary,
    fontSize: FONT_SIZES.body,
    fontWeight: '900',
  },
  followButtonTextActive: {
    color: COLORS.primary,
  },
  followError: {
    color: COLORS.danger,
    fontSize: FONT_SIZES.caption,
    marginTop: 10,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.84,
  },
});
