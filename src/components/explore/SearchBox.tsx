import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ICONS } from '@/constants/icons';
import { COLORS, FONT_SIZES } from '@/constants/theme';

type SearchBoxProps = {
  value: string;
  onChange: (text: string) => void;
};

/** Oyun adı veya türüne göre arama kutusu. */
export function SearchBox({ value, onChange }: SearchBoxProps) {
  return (
    <View style={styles.searchBox}>
      <SymbolView name={ICONS.search} tintColor={COLORS.muted} size={18} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="Oyun veya tür ara..."
        placeholderTextColor={COLORS.muted}
        autoCorrect={false}
        returnKeyType="search"
        style={styles.searchInput}
      />
      {value.length > 0 ? (
        <Pressable accessibilityLabel="Aramayı temizle" onPress={() => onChange('')} hitSlop={8}>
          <SymbolView name={ICONS.close} tintColor={COLORS.muted} size={16} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    height: 50,
    marginTop: 20,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    color: COLORS.text,
    fontSize: FONT_SIZES.medium,
    marginLeft: 9,
  },
});
