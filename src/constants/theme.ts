/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#F7F8FC',
    background: '#090A10',
    backgroundElement: '#171923',
    backgroundSelected: '#292B38',
    textSecondary: '#A8AABD',
    primary: '#C8FF3D',
    primaryDark: '#0E1604',
    card: '#141620',
    border: '#262836',
    muted: '#777C91',
    danger: '#FF6B81',
  },
  dark: {
    text: '#F7F8FC',
    background: '#090A10',
    backgroundElement: '#171923',
    backgroundSelected: '#292B38',
    textSecondary: '#A8AABD',
    primary: '#C8FF3D',
    primaryDark: '#0E1604',
    card: '#141620',
    border: '#262836',
    muted: '#777C91',
    danger: '#FF6B81',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

/** Web'de sekmeler üstte yüzen bir çubuk olarak gösterilir; içerik bu kadar aşağıdan başlamalı. */
export const WebTabBarInset = Platform.OS === 'web' ? 72 : 0;
