import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { getUserProfile } from '@/services/profiles';
import { followUser, listFollowerIds, listFollowingIds, unfollowUser } from '@/services/social';

export type SocialUser = {
  uid: string;
  displayName: string;
};

type SocialData = {
  uid: string;
  following: SocialUser[];
  followers: SocialUser[];
};

export type UseProfileSocialResult = {
  /** Profil sahibinin takip ettiği kişiler. */
  following: SocialUser[];
  /** Profil sahibini takip eden kişiler. */
  followers: SocialUser[];
  /** Giriş yapan kullanıcı, profil sahibini takip ediyor mu? */
  isFollowing: boolean;
  isLoaded: boolean;
  error: string | null;
  toggleFollow: () => Promise<void>;
  reload: () => void;
};

async function resolveUsers(uids: string[]): Promise<SocialUser[]> {
  const profiles = await Promise.all(uids.map((uid) => getUserProfile(uid).catch(() => null)));
  return uids.map((uid, index) => ({
    uid,
    displayName: profiles[index]?.displayName ?? 'Oyuncu',
  }));
}

/** Bir profilin takipçi/takip listelerini ve takip durumunu yönetir. */
export function useProfileSocial(
  profileUid: string | null,
  viewerUid: string | null,
): UseProfileSocialResult {
  const [state, setState] = useState<SocialData>({ uid: '', following: [], followers: [] });
  const [error, setError] = useState<string | null>(null);

  const loadSocial = useCallback(async () => {
    if (!profileUid) {
      return;
    }

    try {
      const [followingIds, followerIds] = await Promise.all([
        listFollowingIds(profileUid),
        listFollowerIds(profileUid),
      ]);
      const [following, followers] = await Promise.all([
        resolveUsers(followingIds),
        resolveUsers(followerIds),
      ]);
      setState({ uid: profileUid, following, followers });
      setError(null);
    } catch {
      setError('Takip bilgileri yüklenemedi. İnternetini kontrol et.');
    }
  }, [profileUid]);

  useFocusEffect(
    useCallback(() => {
      void loadSocial();
    }, [loadSocial]),
  );

  const current = profileUid !== null && state.uid === profileUid;
  const following = current ? state.following : [];
  const followers = current ? state.followers : [];
  const isFollowing = viewerUid !== null && followers.some((person) => person.uid === viewerUid);

  const toggleFollow = useCallback(async () => {
    if (!profileUid || !viewerUid || profileUid === viewerUid) {
      return;
    }

    if (isFollowing) {
      await unfollowUser(viewerUid, profileUid);
      setState((previous) =>
        previous.uid === profileUid
          ? { ...previous, followers: previous.followers.filter((person) => person.uid !== viewerUid) }
          : previous,
      );
      return;
    }

    await followUser(viewerUid, profileUid);
    const viewerProfile = await getUserProfile(viewerUid).catch(() => null);
    const viewer: SocialUser = {
      uid: viewerUid,
      displayName: viewerProfile?.displayName ?? 'Oyuncu',
    };
    setState((previous) => {
      if (previous.uid !== profileUid || previous.followers.some((person) => person.uid === viewerUid)) {
        return previous;
      }
      return { ...previous, followers: [viewer, ...previous.followers] };
    });
  }, [isFollowing, profileUid, viewerUid]);

  const reload = useCallback(() => {
    void loadSocial();
  }, [loadSocial]);

  return {
    following,
    followers,
    isFollowing,
    isLoaded: current,
    error,
    toggleFollow,
    reload,
  };
}
