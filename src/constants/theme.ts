/**
 * Uygulamanın ortak tema dosyası.
 * Renkler, yazı boyutları ve boşluklar yalnızca burada tanımlanır;
 * ekranlar ve bileşenler bu sabitleri kullanır.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const COLORS = {
  // Zeminler
  background: '#090A10',
  card: '#141620',
  surface: '#171923',
  surfaceSelected: '#292B38',
  border: '#262836',

  // Yazılar
  text: '#F7F8FC',
  textBright: '#FFFFFF',
  textHero: '#D1D3DE',
  textBody: '#C4C7D4',
  textSecondary: '#A8AABD',
  textInactive: '#8A8FA3',
  muted: '#777C91',
  textFaint: '#5C6074',
  coverInitial: '#4A4E62',

  // Ana renk (yeşil) ve üzerindeki yazı
  primary: '#C8FF3D',
  primaryDark: '#0E1604',
  onPrimary: '#101308',
  primarySurface: '#1F2410',

  // Hata, silme ve uyarı
  danger: '#FF6B81',
  onDanger: '#1A0A0E',
  dangerSurface: '#251318',
  warningSurface: '#1C1520',
  warningBorder: '#3A2430',
  warningText: '#D9B8C2',

  // Diğer
  online: '#59D98E',
  link: '#3c87f7',
  splash: '#208AEF',
  homeHeroOverlay: 'rgba(5, 6, 12, 0.46)',
  gameHeroOverlay: 'rgba(5, 6, 12, 0.5)',
  badgeOverlay: 'rgba(9, 10, 16, 0.82)',
} as const;

/** Yazı boyutları, küçükten büyüğe. */
export const FONT_SIZES = {
  badge: 9,
  micro: 10,
  caption: 11,
  small: 12,
  body: 13,
  medium: 14,
  large: 15,
  subheading: 16,
  heading: 17,
  section: 18,
  stat: 19,
  title: 20,
  profileName: 21,
  gameTitle: 24,
  heroTitle: 25,
  screenTitle: 28,
  avatar: 30,
  display: 32,
  coverInitial: 34,
  jumbo: 48,
} as const;

/** PlayQuest her zaman koyu görünür; açık ve koyu cihaz temasında aynı renkler kullanılır. */
const APP_THEME = {
  text: COLORS.text,
  background: COLORS.background,
  backgroundElement: COLORS.surface,
  backgroundSelected: COLORS.surfaceSelected,
  textSecondary: COLORS.textSecondary,
  primary: COLORS.primary,
  primaryDark: COLORS.primaryDark,
  card: COLORS.card,
  border: COLORS.border,
  muted: COLORS.muted,
  danger: COLORS.danger,
} as const;

export const THEMES = {
  light: APP_THEME,
  dark: APP_THEME,
} as const;

export type ThemeColor = keyof typeof APP_THEME;

export const FONTS = Platform.select({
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

export const SPACING = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BOTTOM_TAB_INSET = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MAX_CONTENT_WIDTH = 800;

/** Web'de sekmeler üstte yüzen bir çubuk olarak gösterilir; içerik bu kadar aşağıdan başlamalı. */
export const WEB_TAB_BAR_INSET = Platform.OS === 'web' ? 72 : 0;
