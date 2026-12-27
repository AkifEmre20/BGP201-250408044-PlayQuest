import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, FONT_SIZES } from '@/constants/theme';
import { useAppNavigation } from '@/hooks/useAppNavigation';
import type { SocialUser } from '@/types';

/** Takip edilenler veya takipçiler için yatay kişi listesi. */
export function PeopleRow({ people }: { people: SocialUser[] }) {
  return (
    <FlatList
      horizontal
      data={people}
      keyExtractor={(person) => person.uid}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.peopleRow}
      renderItem={({ item }) => <UserChip person={item} />}
    />
  );
}

function UserChip({ person }: { person: SocialUser }) {
  const { openProfile } = useAppNavigation();
  return (
    <Pressable
      accessibilityLabel={`${person.displayName} profilini aç`}
      onPress={() => openProfile(person.uid)}
      style={({ pressed }) => [styles.userChip, pressed && styles.pressed]}>
      <View style={styles.userChipAvatar}>
        <Text style={styles.userChipInitial}>{person.displayName.charAt(0).toUpperCase()}</Text>
      </View>
      <Text numberOfLines={1} style={styles.userChipName}>
        {person.displayName}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  peopleRow: {
    gap: 10,
    paddingRight: 4,
  },
  userChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 40,
    paddingLeft: 5,
    paddingRight: 12,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  userChipAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userChipInitial: {
    color: COLORS.onPrimary,
    fontSize: FONT_SIZES.small,
    fontWeight: '900',
  },
  userChipName: {
    color: COLORS.text,
    fontSize: FONT_SIZES.small,
    fontWeight: '700',
    maxWidth: 110,
  },
  pressed: {
    opacity: 0.84,
  },
});
