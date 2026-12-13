export type GameScreenState =
  | 'title'
  | 'playing'
  | 'paused'
  | 'level_clear'
  | 'rush_over'
  | 'endless_over';

export type GameMode = 'relajado' | 'niveles' | 'hora_pico' | 'infinito';

export type CollectionTab = 'diarios' | 'amigos' | 'metas' | 'recetas';

export type IngredientId =
  | 'masa'
  | 'fresas'
  | 'chocolate'
  | 'leche'
  | 'matcha'
  | 'crema'
  | 'miel'
  | 'arandanos';

export type RecipeId =
  | 'pastel_fresa'
  | 'matcha_latte'
  | 'choco_cupcake'
  | 'leche_fresa'
  | 'tarta_choco'
  | 'parfait_magico'
  | 'mousse_choco'
  | 'helado_fresa'
  | 'waffle_miel'
  | 'te_miel_matcha'
  | 'crepa_miel'
  | 'mocha_miel'
  | 'batido_arandanos'
  | 'muffin_arandanos'
  | 'tartaleta_frutos'
  | 'copa_real';

export type CharacterId =
  | 'mimi'
  | 'pochin'
  | 'kuromi'
  | 'keropi'
  | 'pingu'
  | 'pompom'
  | 'pochacco';

export type DecorCategory =
  | 'theme'
  | 'wallpaper'
  | 'plant'
  | 'table'
  | 'garland'
  | 'outfit'
  | 'music';

export type ThemeId =
  | 'clasico'
  | 'san_valentin'
  | 'primavera'
  | 'verano'
  | 'otono'
  | 'halloween'
  | 'navidad'
  | 'galaxia'
  | 'cafe_matcha'
  | 'dulce_caramelo'
  | 'invierno_polar'
  | 'corazon_dorado';

export type WallpaperId =
  | 'rosa'
  | 'cielo'
  | 'menta'
  | 'lavanda'
  | 'durazno'
  | 'estrellas'
  | 'fresa_crema'
  | 'vichy_pared'
  | 'arcoiris'
  | 'cerezos_oro'
  | 'cuadros_caramelo'
  | 'corazones_pared'
  | 'nubes_algodon';

export type PlantId =
  | 'ninguna'
  | 'tulipan'
  | 'sakura'
  | 'girasol'
  | 'cactus'
  | 'monstera'
  | 'palmera'
  | 'calabaza_plant'
  | 'pino_navidad'
  | 'lavanda_maceta'
  | 'fresas_maceta'
  | 'rosa_encantada';

export type TableId =
  | 'madera'
  | 'vichy'
  | 'nube'
  | 'marmol'
  | 'chocolate'
  | 'azulejo'
  | 'terciopelo'
  | 'festivo'
  | 'fresa_barra'
  | 'bambu'
  | 'arcoiris_barra';

export type GarlandId =
  | 'sin_guirnalda'
  | 'banderines'
  | 'corazones'
  | 'flores'
  | 'hojas_otono'
  | 'luces'
  | 'estrellitas'
  | 'murcielagos'
  | 'campanitas'
  | 'dulces_colgantes'
  | 'farolillos';

export type OutfitId =
  | 'lazo_rojo'
  | 'lazo_dorado'
  | 'diadema_fresa'
  | 'boina_pastel'
  | 'gorro_chef'
  | 'corona_princesa'
  | 'gorro_brujita'
  | 'gorro_santa'
  | 'diadema_conejo'
  | 'boina_matcha'
  | 'lentes_estrella';

export type MusicTrackId =
  | 'clasica'
  | 'alegre'
  | 'nocturna'
  | 'lofi_lluvia'
  | 'jazz_cafe';

export type DecorId =
  | ThemeId
  | WallpaperId
  | PlantId
  | TableId
  | GarlandId
  | OutfitId
  | MusicTrackId;

export interface ThemePalette {
  id: ThemeId;
  name: string;
  outerBg: string;
  surfaceBg: string;
  headerBg: string;
  softBg: string;
  accentBg: string;
  inkColor: string;
  inkSoftColor: string;
  awningA: string;
  awningB: string;
  cafeStripeA: string;
  cafeStripeB: string;
  windowSky: string;
  ambientKind: 'none' | 'hearts' | 'petals' | 'tropical' | 'autumn' | 'spooky' | 'snow' | 'galaxy' | 'tea' | 'candy' | 'golden_hearts';
}

export interface IngredientDef {
  id: IngredientId;
  name: string;
  shortName: string;
  bgHex: string;
  unlockDay: number;
}

export interface RecipeDef {
  id: RecipeId;
  name: string;
  ingredients: IngredientId[];
  rewardCoins: number;
  unlockRequirementText?: string;
  starter: boolean;
  requiredFriendshipLevel?: number;
  requiredFriendsCount?: number;
  requiredDay?: number;
}

export interface CharacterDef {
  id: CharacterId;
  name: string;
  speciesLabel: string;
  favoriteRecipe: RecipeId;
  giftName: string;
  giftUnlockLevel: number;
  accentHex: string;
  vipEligible?: boolean;
  friendshipNote: string;
  bestFriendTitle: string;
}

export type FriendshipTierLevel = 2 | 3 | 4 | 5;

export interface FriendshipTierDef {
  level: FriendshipTierLevel;
  title: string;
  rewardCoins: number;
  perkLabel: string;
}

export interface DecorItemDef {
  id: DecorId;
  category: DecorCategory;
  name: string;
  description: string;
  price: number;
  swatchHex: string;
  accentHex?: string;
  seasonTag?: string;
  exclusiveUnlock?: 'friendship_28';
}

export interface EquippedDecor {
  theme: ThemeId;
  wallpaper: WallpaperId;
  plant: PlantId;
  table: TableId;
  garland: GarlandId;
  outfit: OutfitId;
  music: MusicTrackId;
}

export interface FriendshipProgress {
  points: number;
  level: number;
}

export interface CustomerOrder {
  instanceId: string;
  slotIndex: number;
  characterId: CharacterId;
  recipeId: RecipeId;
  secondaryRecipeId?: RecipeId;
  isVip?: boolean;
  patience: number; // 0..100
  maxPatience: number;
  mood: 'happy' | 'waiting' | 'served';
  servedPhrase?: string;
}

export type MilestoneMetric =
  | 'totalServed'
  | 'totalHearts'
  | 'highestDay'
  | 'bestRushServed'
  | 'bestEndlessServed'
  | 'ownedDecorCount'
  | 'discoveredRecipesCount'
  | 'friendsAtLevel2'
  | 'friendsAtLevel3'
  | 'friendsAtLevel5'
  | 'streakCount'
  | 'vipServed'
  | 'dailySpecialsServed'
  | 'fortunesOpened'
  | 'favoriteOrdersServed'
  | 'bestRushCombo'
  | 'dailyQuestsClaimed'
  | 'ownedThemesCount'
  | 'ownedOutfitsCount'
  | 'ownedMusicCount';

export interface MilestoneDef {
  id: string;
  title: string;
  description?: string;
  category?: 'progreso' | 'especial';
  target: number;
  metric: MilestoneMetric;
  rewardCoins: number;
}

export type DailyQuestKind =
  | 'serve_recipe'
  | 'serve_character'
  | 'serve_total'
  | 'earn_hearts';

export interface DailyQuestItem {
  id: string;
  title: string;
  kind: DailyQuestKind;
  targetId?: RecipeId | CharacterId;
  target: number;
  progress: number;
  rewardCoins: number;
  claimed: boolean;
}

export interface DailyQuestState {
  dateKey: string;
  quests: DailyQuestItem[];
}

export type DailyConnectionStatus = 'connected' | 'missed' | 'none';

export interface DailyConnectionEntry {
  dateKey: string;
  dayNumber: string;
  weekdayShort: string;
  isToday: boolean;
  status: DailyConnectionStatus;
}

export interface DailyStreakState {
  count: number;
  lastDateKey: string;
  claimedToday: boolean;
  connectedDates?: string[];
}

export interface ActiveSessionSnapshot {
  mode: GameMode;
  currentDay: number;
  dayOrdersServed: number;
  rushTimeLeft: number;
  rushServed: number;
  rushCoins: number;
  rushCombo: number;
  rushBestCombo: number;
  endlessServed: number;
  endlessLives: number;
  endlessCoins: number;
  customers: CustomerOrder[];
  savedAt: number;
}

export interface SaveData {
  coins: number;
  totalServed: number;
  totalHearts: number;
  highestDay: number;
  bestRushServed: number;
  bestEndlessServed: number;
  claimedMilestones: string[];
  dailyQuests: DailyQuestState;
  dailyStreak: DailyStreakState;
  secretNoteRead: boolean;
  grandFinaleRead?: boolean;
  unlockedRecipes: RecipeId[];
  discoveredRecipes: RecipeId[];
  friendships: Record<CharacterId, FriendshipProgress>;
  ownedDecor: DecorId[];
  equippedDecor: EquippedDecor;
  muted: boolean;
  musicVolume?: number;
  sfxVolume?: number;
  hapticsEnabled?: boolean;
  kitchenAssistEnabled?: boolean;
  autoDeliverEnabled?: boolean;
  lastFortuneDateKey?: string;
  lastFortuneText?: string;
  vipServed?: number;
  dailySpecialsServed?: number;
  fortunesOpened?: number;
  favoriteOrdersServed?: number;
  bestRushCombo?: number;
  dailyQuestsClaimed?: number;
  claimedFriendshipRewards?: string[];
  friendshipMasterRewardClaimed?: boolean;
}

export type SequenceEvaluation =
  | { status: 'empty' }
  | { status: 'partial'; matchingRecipeIds: RecipeId[] }
  | { status: 'matched'; recipe: RecipeDef }
  | { status: 'invalid' };
