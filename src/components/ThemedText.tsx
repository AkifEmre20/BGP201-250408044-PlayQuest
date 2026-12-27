import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { COLORS, FONT_SIZES, FONTS, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'small' | 'smallBold' | 'subtitle' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return <Text style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]} {...rest} />;
}

const styles = StyleSheet.create({
  small: {
    fontSize: FONT_SIZES.medium,
    lineHeight: 20,
    fontWeight: 500,
  },
  smallBold: {
    fontSize: FONT_SIZES.medium,
    lineHeight: 20,
    fontWeight: 700,
  },
  default: {
    fontSize: FONT_SIZES.subheading,
    lineHeight: 24,
    fontWeight: 500,
  },
  title: {
    fontSize: FONT_SIZES.jumbo,
    fontWeight: 600,
    lineHeight: 52,
  },
  subtitle: {
    fontSize: FONT_SIZES.display,
    lineHeight: 44,
    fontWeight: 600,
  },
  link: {
    lineHeight: 30,
    fontSize: FONT_SIZES.medium,
  },
  linkPrimary: {
    lineHeight: 30,
    fontSize: FONT_SIZES.medium,
    color: COLORS.link,
  },
  code: {
    fontFamily: FONTS.mono,
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: FONT_SIZES.small,
  },
});
