import type { SymbolViewProps } from 'expo-symbols';

type SymbolName = Exclude<SymbolViewProps['name'], string>;

/**
 * Düz metin verilen sembol adları yalnızca iOS'ta çizilir.
 * Bu eşleme iOS (SF Symbols) ve Android/web (Material Symbols) karşılıklarını verir.
 */
export const ICONS = {
  star: { ios: 'star.fill', android: 'star', web: 'star' },
  play: { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  controller: { ios: 'gamecontroller', android: 'sports_esports', web: 'sports_esports' },
  warning: { ios: 'exclamationmark.triangle.fill', android: 'warning', web: 'warning' },
  heart: { ios: 'heart', android: 'favorite_border', web: 'favorite_border' },
  heartFilled: { ios: 'heart.fill', android: 'favorite', web: 'favorite' },
  home: { ios: 'house.fill', android: 'home', web: 'home' },
  close: { ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' },
  like: { ios: 'hand.thumbsup', android: 'thumb_up_off_alt', web: 'thumb_up_off_alt' },
  likeFilled: { ios: 'hand.thumbsup.fill', android: 'thumb_up', web: 'thumb_up' },
  dislike: { ios: 'hand.thumbsdown', android: 'thumb_down_off_alt', web: 'thumb_down_off_alt' },
  dislikeFilled: { ios: 'hand.thumbsdown.fill', android: 'thumb_down', web: 'thumb_down' },
} satisfies Record<string, SymbolName>;
