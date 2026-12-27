/** Uygulamadaki ortak veri modelleri. */

// --- Oyunlar ---

/** Yerel `require()` sonucu veya uzak kapak adresi. */
export type GameImageSource = number | { uri: string };

/**
 * PlayQuest'te gösterilen oyunların Steam AppID kataloğu.
 * Başlık, tür, kapak ve puan bilgileri çalışma anında Steam'den çekilir;
 * buradaki alanlar yalnızca çevrimdışı/yedek durumlar içindir.
 */
export type GameCatalogEntry = {
  appId: number;
  /** Steam'e ulaşılamadığında gösterilecek ad. */
  fallbackTitle: string;
  /** Steam tür listesinde olmayan ek etiketler (ör. CS2 için FPS). */
  extraGenres?: string[];
  /** Yerel kapak görseli; Steam görseline ulaşılamazsa kullanılır. */
  localImage?: GameImageSource;
};

/** Steam API yanıtından alınan oyun bilgisi. */
export type SteamGame = {
  appId: number;
  name: string;
  genres: string[];
  releaseDate: string | null;
  developers: string[];
  metacriticScore: number | null;
  /** Yatay kapak görseli. */
  headerImage: string | null;
  shortDescription: string | null;
};

/** Ekranlarda gösterilen oyun (katalog + Steam bilgisi). */
export type PlayQuestGame = {
  appId: number;
  title: string;
  /** Filtreleme için normalize edilmiş türler. */
  genres: string[];
  /** Kart üzerinde gösterilecek tür metni. */
  genreLabel: string;
  /** 10 üzerinden puan; Steam puanı yoksa null. */
  rating: string | null;
  /** Dikey kart görseli (poster). */
  imageSource: GameImageSource | null;
  /** Geniş yatay görsel (ana sayfa ve detay sayfası kahraman kartı). */
  wideImageSource: GameImageSource | null;
  description: string | null;
  releaseDate: string | null;
  developer: string | null;
  /** Bilgiler Steam'den mi geldi, yoksa yerel yedeğe mi düşüldü. */
  isLive: boolean;
};

export type GamesResult = {
  games: PlayQuestGame[];
  failedCount: number;
};

export type GamesStatus = 'loading' | 'ready' | 'error';

// --- Kullanıcılar ---

export type AuthUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
};

export type AuthState = {
  user: AuthUser | null;
  /** Firebase oturumu okundu mu? */
  isReady: boolean;
};

export type UserProfile = {
  uid: string;
  displayName: string;
  createdAt: string | null;
};

/** Takip listelerinde gösterilen kişi. */
export type SocialUser = {
  uid: string;
  displayName: string;
};

// --- Yorum ve puanlar ---

export type GameReview = {
  id: string;
  appId: number;
  /** Yorumu yazan kullanıcının Firebase kimliği. */
  uid: string;
  author: string;
  /** 10 üzerinden puan. */
  rating: number;
  comment: string;
  /** ISO tarih metni. */
  createdAt: string;
  /** Düzenlendiyse ISO tarih metni. */
  updatedAt: string | null;
  likeCount: number;
  dislikeCount: number;
};

/** Yorum oyu: beğeni (like) veya beğenmeme (dislike). */
export type ReviewVote = 'like' | 'dislike';

export type UserRating = {
  appId: number;
  rating: number;
};
