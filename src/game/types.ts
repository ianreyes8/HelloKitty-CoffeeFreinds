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
  | 'crema';

export type RecipeId =
  | 'pastel_fresa'
  | 'matcha_latte'
  | 'choco_cupcake'
  | 'leche_fresa'
  | 'tarta_choco'
  | 'parfait_magico'
  | 'mousse_choco'
  | 'helado_fresa';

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
  | 'halloween'
  | 'navidad';

export type WallpaperId =
  | 'rosa'
  | 'cielo'
  | 'menta'
  | 'lavanda'
  | 'durazno'
  | 'estrellas'
  | 'fresa_crema';

export type PlantId =
  | 'ninguna'
  | 'tulipan'
  | 'sakura'
  | 'girasol'
  | 'calabaza_plant'
  | 'pino_navidad';

export type TableId =
  | 'madera'
  | 'vichy'
  | 'nube'
  | 'marmol'
  | 'chocolate'
  | 'festivo';

export type GarlandId =
  | 'sin_guirnalda'
  | 'banderines'
  | 'corazones'
  | 'luces'
  | 'murcielagos';

export type OutfitId =
  | 'lazo_rojo'
  | 'lazo_dorado'
  | 'diadema_fresa'
  | 'gorro_brujita'
  | 'gorro_santa';

export type MusicTrackId = 'clasica' | 'alegre';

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
  ambientKind: 'none' | 'hearts' | 'petals' | 'spooky' | 'snow';
}

export interface IngredientDef {
  id: IngredientId;
  name: string;
  shortName: string;
  bgHex: string;
}

export interface RecipeDef {
  id: RecipeId;
  name: string;
  ingredients: IngredientId[];
  rewardCoins: number;
  unlockRequirementText?: string;
  starter: boolean;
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

export interface MilestoneDef {
  id: string;
  title: string;
  target: number;
  metric: 'totalServed' | 'totalHearts' | 'highestDay' | 'bestRushServed' | 'bestEndlessServed';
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

export interface DailyStreakState {
  count: number;
  lastDateKey: string;
  claimedToday: boolean;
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
  unlockedRecipes: RecipeId[];
  discoveredRecipes: RecipeId[];
  friendships: Record<CharacterId, FriendshipProgress>;
  ownedDecor: DecorId[];
  equippedDecor: EquippedDecor;
  muted: boolean;
}

export type SequenceEvaluation =
  | { status: 'empty' }
  | { status: 'partial'; matchingRecipeIds: RecipeId[] }
  | { status: 'matched'; recipe: RecipeDef }
  | { status: 'invalid' };
