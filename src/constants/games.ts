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

export const GAME_CATALOG: GameCatalogEntry[] = [
  {
    appId: 730,
    fallbackTitle: 'Counter-Strike 2',
    extraGenres: ['FPS'],
    localImage: require('@/assets/images/counter-strike-2-logo.jpg'),
  },
  {
    appId: 1091500,
    fallbackTitle: 'Cyberpunk 2077',
    localImage: require('@/assets/images/cyberpunk-2077-logo.jpg'),
  },
  { appId: 271590, fallbackTitle: 'Grand Theft Auto V' },
  { appId: 1174180, fallbackTitle: 'Red Dead Redemption 2' },
  {
    appId: 33230,
    fallbackTitle: "Assassin's Creed II",
    localImage: require('@/assets/images/assassins-creed-logo.jpg'),
  },
  { appId: 1030840, fallbackTitle: 'Mafia: Definitive Edition' },
  { appId: 1245620, fallbackTitle: 'ELDEN RING' },
  { appId: 292030, fallbackTitle: 'The Witcher 3: Wild Hunt' },
  { appId: 1086940, fallbackTitle: "Baldur's Gate 3" },
  { appId: 1551360, fallbackTitle: 'Forza Horizon 5' },
  { appId: 1593500, fallbackTitle: 'God of War' },
  { appId: 2050650, fallbackTitle: 'Resident Evil 4' },
  { appId: 489830, fallbackTitle: 'The Elder Scrolls V: Skyrim' },
  { appId: 620, fallbackTitle: 'Portal 2' },
  { appId: 413150, fallbackTitle: 'Stardew Valley' },
  { appId: 367520, fallbackTitle: 'Hollow Knight' },
  { appId: 814380, fallbackTitle: 'Sekiro: Shadows Die Twice' },
  { appId: 782330, fallbackTitle: 'DOOM Eternal', extraGenres: ['FPS'] },
  { appId: 1151640, fallbackTitle: 'Horizon Zero Dawn' },
  { appId: 1426210, fallbackTitle: 'It Takes Two' },
  { appId: 582010, fallbackTitle: 'Monster Hunter: World' },
  { appId: 1222140, fallbackTitle: 'Detroit: Become Human' },
  { appId: 578080, fallbackTitle: 'PUBG: BATTLEGROUNDS', extraGenres: ['FPS'] },
  { appId: 1172470, fallbackTitle: 'Apex Legends', extraGenres: ['FPS'] },
  { appId: 252490, fallbackTitle: 'Rust', extraGenres: ['FPS'] },
  { appId: 105600, fallbackTitle: 'Terraria' },
  { appId: 1145360, fallbackTitle: 'Hades' },
  { appId: 588650, fallbackTitle: 'Dead Cells' },
  { appId: 391540, fallbackTitle: 'Undertale' },
  { appId: 289070, fallbackTitle: "Sid Meier's Civilization VI" },
  { appId: 255710, fallbackTitle: 'Cities: Skylines' },
  { appId: 281990, fallbackTitle: 'Stellaris' },
  { appId: 394360, fallbackTitle: 'Hearts of Iron IV' },
  { appId: 1466860, fallbackTitle: 'Age of Empires IV' },
  { appId: 813780, fallbackTitle: 'Age of Empires II: Definitive Edition' },
  { appId: 427520, fallbackTitle: 'Factorio' },
  { appId: 1057090, fallbackTitle: 'Ori and the Will of the Wisps' },
  { appId: 387290, fallbackTitle: 'Ori and the Blind Forest' },
  { appId: 374320, fallbackTitle: 'DARK SOULS III' },
  { appId: 1237970, fallbackTitle: 'Titanfall 2', extraGenres: ['FPS'] },
  { appId: 377160, fallbackTitle: 'Fallout 4' },
  { appId: 214490, fallbackTitle: 'Alien: Isolation' },
  { appId: 287700, fallbackTitle: 'Metal Gear Solid V: The Phantom Pain' },
  { appId: 359550, fallbackTitle: "Tom Clancy's Rainbow Six Siege", extraGenres: ['FPS'] },
  { appId: 552520, fallbackTitle: 'Far Cry 5', extraGenres: ['FPS'] },
  { appId: 1446780, fallbackTitle: 'Monster Hunter Rise' },
  { appId: 1364780, fallbackTitle: 'Street Fighter 6' },
  { appId: 1778820, fallbackTitle: 'TEKKEN 8' },
  { appId: 990080, fallbackTitle: 'Hogwarts Legacy' },
  { appId: 1222670, fallbackTitle: 'The Sims 4' },
];

/** Ana sayfa ve Keşfet ekranlarındaki filtre çipleri. */
export const GENRE_FILTERS = [
  'Hepsi',
  'Aksiyon',
  'RPG',
  'Macera',
  'FPS',
  'Strateji',
  'Simülasyon',
  'Yarış',
] as const;

/** Steam Türkçe tür adlarını uygulamadaki ortak etiketlere indirger. */
const GENRE_ALIASES: Record<string, string> = {
  aksiyon: 'Aksiyon',
  action: 'Aksiyon',
  macera: 'Macera',
  adventure: 'Macera',
  ryo: 'RPG',
  rpg: 'RPG',
  yarış: 'Yarış',
  racing: 'Yarış',
  strateji: 'Strateji',
  strategy: 'Strateji',
  simülasyon: 'Simülasyon',
  simulation: 'Simülasyon',
  spor: 'Spor',
  sports: 'Spor',
  fps: 'FPS',
  'oynaması ücretsiz': 'Ücretsiz',
  'free to play': 'Ücretsiz',
  'bağımsız yapımcı': 'Bağımsız',
  indie: 'Bağımsız',
};

export function normalizeGenre(genre: string): string {
  const trimmed = genre.trim();
  return GENRE_ALIASES[trimmed.toLowerCase()] ?? trimmed;
}
