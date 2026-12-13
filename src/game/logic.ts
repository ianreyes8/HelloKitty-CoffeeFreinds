import {
  CHARACTERS,
  CHARACTER_LIST,
  DECOR_ITEMS,
  DEFAULT_OWNED_DECOR,
  FORTUNE_MESSAGES,
  FRIENDSHIP_PHRASES_BY_LEVEL,
  FRIENDSHIP_TIER_REWARDS,
  INGREDIENTS,
  INITIAL_SAVE_DATA,
  MILESTONES,
  RECIPES,
  VIP_SURPRISE_PHRASES,
} from './data';
import {
  ActiveSessionSnapshot,
  CharacterId,
  CustomerOrder,
  DailyConnectionEntry,
  DailyQuestItem,
  DailyQuestState,
  DailyStreakState,
  DecorId,
  FriendshipTierLevel,
  GameMode,
  IngredientDef,
  IngredientId,
  MilestoneDef,
  RecipeDef,
  RecipeId,
  SaveData,
  SequenceEvaluation,
} from './types';

export const MODE_UNLOCK_DAYS: Record<GameMode, number> = {
  niveles: 1,
  hora_pico: 5,
  infinito: 10,
  relajado: 20,
};

export function isModeUnlocked(mode: GameMode, highestDay: number): boolean {
  return highestDay >= MODE_UNLOCK_DAYS[mode];
}

export const SAVE_STORAGE_KEY = 'kittys_sweet_cafe_save_v1';
export const SESSION_STORAGE_KEY = 'kittys_sweet_cafe_session_v1';

// Harder thresholds for friendship levels 1..5
export const LEVEL_THRESHOLDS = [0, 5, 12, 22, 35];

export function computeFriendshipLevel(points: number): number {
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (points >= LEVEL_THRESHOLDS[i]) {
      level = i + 1;
    }
  }
  return level;
}

export function getNextLevelProgress(points: number): {
  level: number;
  currentIntoLevel: number;
  requiredForNext: number;
  isMax: boolean;
} {
  const level = computeFriendshipLevel(points);
  if (level >= LEVEL_THRESHOLDS.length) {
    return { level, currentIntoLevel: 1, requiredForNext: 1, isMax: true };
  }
  const currentFloor = LEVEL_THRESHOLDS[level - 1];
  const nextFloor = LEVEL_THRESHOLDS[level];
  return {
    level,
    currentIntoLevel: points - currentFloor,
    requiredForNext: nextFloor - currentFloor,
    isMax: false,
  };
}

export function evaluateIngredientSequence(
  sequence: IngredientId[],
  unlockedRecipes: RecipeId[],
): SequenceEvaluation {
  if (sequence.length === 0) {
    return { status: 'empty' };
  }

  const unlockedSet = new Set(unlockedRecipes);
  const available = RECIPES.filter((r) => unlockedSet.has(r.id));

  // Check exact match first
  const exact = available.find(
    (r) =>
      r.ingredients.length === sequence.length &&
      r.ingredients.every((ing, idx) => ing === sequence[idx]),
  );

  if (exact) {
    return { status: 'matched', recipe: exact };
  }

  // Check if sequence is a valid prefix of any unlocked recipe
  const partialMatches = available
    .filter(
      (r) =>
        r.ingredients.length > sequence.length &&
        sequence.every((ing, idx) => r.ingredients[idx] === ing),
    )
    .map((r) => r.id);

  if (partialMatches.length > 0) {
    return { status: 'partial', matchingRecipeIds: partialMatches };
  }

  return { status: 'invalid' };
}

export function getNextValidIngredients(
  sequence: IngredientId[],
  unlockedRecipes: RecipeId[],
): IngredientId[] {
  const unlockedSet = new Set(unlockedRecipes);
  const available = RECIPES.filter((r) => unlockedSet.has(r.id));
  const validNext = new Set<IngredientId>();

  for (const recipe of available) {
    if (recipe.ingredients.length <= sequence.length) continue;
    const prefixMatches = sequence.every(
      (ing, idx) => recipe.ingredients[idx] === ing,
    );
    if (prefixMatches) {
      validNext.add(recipe.ingredients[sequence.length]);
    }
  }

  return Array.from(validNext);
}

export function getRequestedRecipeIds(customers: CustomerOrder[]): RecipeId[] {
  const requested = new Set<RecipeId>();
  for (const c of customers) {
    if (c.mood === 'served') continue;
    requested.add(c.recipeId);
    if (c.secondaryRecipeId) {
      requested.add(c.secondaryRecipeId);
    }
  }
  return Array.from(requested);
}

export interface DayConfig {
  day: number;
  title: string;
  targetOrders: number;
  patienceDecayPerTick: number;
  spawnChance: number;
  clearBonusCoins: number;
}

const DAY_TITLES = [
  'Mañana Suave',
  'Tarde de Fresas',
  'Merendola Matcha',
  'Festival Dulce',
  'Gran Pastelería',
];

export function getDayConfig(day: number): DayConfig {
  const safeDay = Math.max(1, Math.floor(day));
  const title = DAY_TITLES[(safeDay - 1) % DAY_TITLES.length];
  return {
    day: safeDay,
    title,
    targetOrders: 5 + (safeDay - 1) * 2,
    patienceDecayPerTick: Math.min(1.4, 0.68 + (safeDay - 1) * 0.12),
    spawnChance: Math.min(0.5, 0.26 + (safeDay - 1) * 0.04),
    clearBonusCoins: 12 + safeDay * 6,
  };
}

export function getEndlessWaveConfig(servedCount: number): {
  wave: number;
  patienceDecayPerTick: number;
  spawnChance: number;
} {
  const wave = 1 + Math.floor(Math.max(0, servedCount) / 5);
  return {
    wave,
    patienceDecayPerTick: Math.min(1.45, 0.62 + (wave - 1) * 0.1),
    spawnChance: Math.min(0.6, 0.28 + (wave - 1) * 0.04),
  };
}

export function getMaxCustomerSlots(mode: GameMode): number {
  return mode === 'hora_pico' ? 4 : 3;
}

export function getStarterSlotIndices(mode: GameMode): number[] {
  return mode === 'hora_pico' ? [0, 1, 2, 3] : [0, 2];
}

export function getModePatienceAndSpawn(
  mode: GameMode,
  day: number,
  endlessServed = 0,
): {
  patienceDecayPerTick: number;
  spawnChance: number;
} {
  if (mode === 'relajado') {
    return { patienceDecayPerTick: 0.52, spawnChance: 0.24 };
  }
  if (mode === 'hora_pico') {
    return { patienceDecayPerTick: 1.05, spawnChance: 1 };
  }
  if (mode === 'infinito') {
    const endless = getEndlessWaveConfig(endlessServed);
    return {
      patienceDecayPerTick: endless.patienceDecayPerTick,
      spawnChance: endless.spawnChance,
    };
  }
  const cfg = getDayConfig(day);
  return {
    patienceDecayPerTick: cfg.patienceDecayPerTick,
    spawnChance: cfg.spawnChance,
  };
}

export function getIngredientUnlockDay(ingredientId: IngredientId): number {
  return INGREDIENTS.find((i) => i.id === ingredientId)?.unlockDay ?? 1;
}

export function isIngredientUnlocked(
  ingredientId: IngredientId,
  highestDay: number,
): boolean {
  return highestDay >= getIngredientUnlockDay(ingredientId);
}

export function getUnlockedIngredients(highestDay: number): IngredientId[] {
  return INGREDIENTS.filter((i) => highestDay >= i.unlockDay).map((i) => i.id);
}

export function getRecipeRequiredDay(recipe: RecipeDef): number {
  const ingredientMaxDay = recipe.ingredients.reduce(
    (max, ingId) => Math.max(max, getIngredientUnlockDay(ingId)),
    1,
  );
  return Math.max(recipe.requiredDay ?? 1, ingredientMaxDay);
}

export function areRecipeIngredientsUnlocked(
  recipe: RecipeDef,
  highestDay: number,
): boolean {
  return recipe.ingredients.every((ingId) =>
    isIngredientUnlocked(ingId, highestDay),
  );
}

export function getRecipeFriendsProgress(
  recipe: RecipeDef,
  friendships: SaveData['friendships'],
): {
  currentCount: number;
  targetCount: number;
  requiredLevel: number;
  met: boolean;
} {
  if (recipe.starter) {
    return { currentCount: 1, targetCount: 1, requiredLevel: 1, met: true };
  }
  const requiredLevel = recipe.requiredFriendshipLevel ?? 1;
  const targetCount = Math.max(1, recipe.requiredFriendsCount ?? 1);
  const currentCount = Object.values(friendships).filter(
    (f) => f.level >= requiredLevel,
  ).length;
  return {
    currentCount,
    targetCount,
    requiredLevel,
    met: currentCount >= targetCount,
  };
}

export function canUnlockRecipe(
  recipe: RecipeDef,
  friendships: SaveData['friendships'],
  highestDay: number,
): boolean {
  if (recipe.starter) return true;
  if (highestDay < getRecipeRequiredDay(recipe)) return false;
  if (!areRecipeIngredientsUnlocked(recipe, highestDay)) return false;
  return getRecipeFriendsProgress(recipe, friendships).met;
}

export function computeUnlockedRecipes(
  friendships: SaveData['friendships'],
  currentUnlocked: RecipeId[],
  highestDay = 1,
): { unlockedRecipes: RecipeId[]; newlyUnlocked: RecipeDef[] } {
  const prevSet = new Set<RecipeId>(currentUnlocked);
  const nextSet = new Set<RecipeId>();
  const newlyUnlocked: RecipeDef[] = [];

  for (const recipe of RECIPES) {
    const ingredientsReady = areRecipeIngredientsUnlocked(recipe, highestDay);
    if (recipe.starter) {
      nextSet.add(recipe.id);
      continue;
    }

    // Never keep or unlock a recipe whose ingredients are still locked
    if (!ingredientsReady || highestDay < getRecipeRequiredDay(recipe)) {
      continue;
    }

    if (prevSet.has(recipe.id)) {
      nextSet.add(recipe.id);
      continue;
    }

    if (getRecipeFriendsProgress(recipe, friendships).met) {
      nextSet.add(recipe.id);
      newlyUnlocked.push(recipe);
    }
  }

  return {
    unlockedRecipes: Array.from(nextSet),
    newlyUnlocked,
  };
}

export function unlockRecipesForDay(
  save: SaveData,
  targetDay: number,
): {
  nextSave: SaveData;
  newlyUnlockedIngredients: IngredientDef[];
  newlyUnlockedRecipes: RecipeDef[];
} {
  const nextHighest = Math.max(save.highestDay, targetDay);
  const newlyUnlockedIngredients = INGREDIENTS.filter(
    (ing) => ing.unlockDay > save.highestDay && ing.unlockDay <= nextHighest,
  );
  const { unlockedRecipes, newlyUnlocked } = computeUnlockedRecipes(
    save.friendships,
    save.unlockedRecipes,
    nextHighest,
  );
  return {
    nextSave: {
      ...save,
      highestDay: nextHighest,
      unlockedRecipes,
    },
    newlyUnlockedIngredients,
    newlyUnlockedRecipes: newlyUnlocked,
  };
}

export function pickFriendshipPhrase(
  friendshipLevel: number,
  rng: () => number = Math.random,
): string {
  const tier = Math.max(1, Math.min(4, Math.floor(friendshipLevel)));
  const pool = FRIENDSHIP_PHRASES_BY_LEVEL[tier] ?? FRIENDSHIP_PHRASES_BY_LEVEL[1];
  const idx = Math.floor(rng() * pool.length) % pool.length;
  return pool[idx];
}

export function recordDiscoveredRecipe(
  save: SaveData,
  recipeId: RecipeId,
): SaveData {
  if (save.discoveredRecipes.includes(recipeId)) {
    return save;
  }
  return {
    ...save,
    discoveredRecipes: [...save.discoveredRecipes, recipeId],
  };
}

export interface ServeResult {
  nextSave: SaveData;
  coinsEarned: number;
  friendshipBonus: number;
  isDailySpecial: boolean;
  heartsEarned: number;
  isFavorite: boolean;
  leveledUp: boolean;
  newLevel: number;
  unlockedGift: string | null;
  newlyUnlockedRecipes: RecipeDef[];
  servedPhrase: string;
  newlyCompletedDailyQuests: string[];
}

export function deliverVipFirstStep(
  save: SaveData,
  order: CustomerOrder,
  servedRecipeId: RecipeId,
): {
  nextSave: SaveData;
  updatedOrder: CustomerOrder;
  partialCoins: number;
} {
  const remainingRecipeId =
    order.recipeId === servedRecipeId && order.secondaryRecipeId
      ? order.secondaryRecipeId
      : order.recipeId;

  const partialCoins = 4;
  const nextSave = recordDiscoveredRecipe(
    {
      ...save,
      coins: save.coins + partialCoins,
    },
    servedRecipeId,
  );

  const updatedOrder: CustomerOrder = {
    ...order,
    recipeId: remainingRecipeId,
    secondaryRecipeId: undefined,
    patience: Math.min(order.maxPatience, order.patience + 25),
    mood: 'happy',
  };

  return { nextSave, updatedOrder, partialCoins };
}

export function getFriendshipBonusCoins(
  friendshipLevel: number,
  isFavorite: boolean,
): number {
  let bonus = 0;
  if (friendshipLevel >= 3 && isFavorite) {
    bonus += 3;
  }
  if (friendshipLevel >= 5) {
    bonus += 2;
  }
  return bonus;
}

export function applyOrderDelivery(
  save: SaveData,
  order: CustomerOrder,
  rng: () => number = Math.random,
  dailySpecialId?: RecipeId | null,
): ServeResult {
  const recipe = RECIPES.find((r) => r.id === order.recipeId) ?? RECIPES[0];
  const charDef = CHARACTERS[order.characterId];
  const isFavorite = charDef.favoriteRecipe === order.recipeId;
  const prevProgress = save.friendships[order.characterId] ?? { points: 0, level: 1 };

  const speedBonus = order.patience >= 75 ? 3 : 0;
  const favBonus = isFavorite ? 3 : 0;
  const vipBonus = order.isVip ? 8 : 0;
  const friendshipBonus = getFriendshipBonusCoins(prevProgress.level, isFavorite);
  const isDailySpecial = Boolean(dailySpecialId && dailySpecialId === order.recipeId);
  const preSpecialCoins =
    recipe.rewardCoins + speedBonus + favBonus + vipBonus + friendshipBonus;
  const specialBonus = isDailySpecial ? Math.max(3, Math.round(preSpecialCoins * 0.5)) : 0;
  const coinsEarned = preSpecialCoins + specialBonus;
  const baseHeart = isFavorite && order.patience >= 50 ? 2 : 1;
  const heartsEarned = baseHeart + (order.isVip ? 1 : 0);

  const nextPoints = prevProgress.points + heartsEarned;
  const newLevel = computeFriendshipLevel(nextPoints);
  const leveledUp = newLevel > prevProgress.level;

  const nextFriendships: SaveData['friendships'] = {
    ...save.friendships,
    [order.characterId]: {
      points: nextPoints,
      level: newLevel,
    },
  };

  const { unlockedRecipes, newlyUnlocked } = computeUnlockedRecipes(
    nextFriendships,
    save.unlockedRecipes,
    save.highestDay,
  );

  const unlockedGift =
    leveledUp &&
    prevProgress.level < charDef.giftUnlockLevel &&
    newLevel >= charDef.giftUnlockLevel
      ? charDef.giftName
      : null;

  const { nextDailyQuests, newlyCompletedTitles } = updateDailyQuestsOnDelivery(
    save.dailyQuests,
    order,
    heartsEarned,
  );

  const nextSave: SaveData = recordDiscoveredRecipe(
    {
      ...save,
      coins: save.coins + coinsEarned,
      totalServed: save.totalServed + 1,
      totalHearts: save.totalHearts + heartsEarned,
      vipServed: (save.vipServed ?? 0) + (order.isVip ? 1 : 0),
      dailySpecialsServed: (save.dailySpecialsServed ?? 0) + (isDailySpecial ? 1 : 0),
      favoriteOrdersServed: (save.favoriteOrdersServed ?? 0) + (isFavorite ? 1 : 0),
      dailyQuests: nextDailyQuests,
      friendships: nextFriendships,
      unlockedRecipes,
    },
    recipe.id,
  );

  const servedPhrase =
    order.isVip && rng() < 0.6
      ? VIP_SURPRISE_PHRASES[Math.floor(rng() * VIP_SURPRISE_PHRASES.length) % VIP_SURPRISE_PHRASES.length]
      : pickFriendshipPhrase(newLevel, rng);

  return {
    nextSave,
    coinsEarned,
    friendshipBonus,
    isDailySpecial,
    heartsEarned,
    isFavorite,
    leveledUp,
    newLevel,
    unlockedGift,
    newlyUnlockedRecipes: newlyUnlocked,
    servedPhrase,
    newlyCompletedDailyQuests: newlyCompletedTitles,
  };
}

export function getTodayDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function hashDateKey(dateKey: string): number {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getDailySpecialRecipeId(
  dateKey: string = getTodayDateKey(),
  unlockedRecipes: RecipeId[] = INITIAL_SAVE_DATA.unlockedRecipes,
): RecipeId {
  const pool =
    unlockedRecipes.length > 0 ? unlockedRecipes : INITIAL_SAVE_DATA.unlockedRecipes;
  const seed = hashDateKey(dateKey || '2026-12-13');
  return pool[seed % pool.length];
}

export function canOpenDailyFortune(
  save: SaveData,
  dateKey: string = getTodayDateKey(),
): boolean {
  return (save.lastFortuneDateKey ?? '') !== dateKey;
}

export function openDailyFortuneCookie(
  save: SaveData,
  dateKey: string = getTodayDateKey(),
): { nextSave: SaveData; opened: boolean; coinsEarned: number; message: string } {
  if (!canOpenDailyFortune(save, dateKey)) {
    return {
      nextSave: save,
      opened: false,
      coinsEarned: 0,
      message: save.lastFortuneText || FORTUNE_MESSAGES[0],
    };
  }
  const seed = hashDateKey(`${dateKey}_${save.highestDay}_${save.totalServed}`);
  const coinsEarned = 10 + (seed % 3) * 5;
  const message = FORTUNE_MESSAGES[seed % FORTUNE_MESSAGES.length];
  return {
    nextSave: {
      ...save,
      coins: save.coins + coinsEarned,
      fortunesOpened: (save.fortunesOpened ?? 0) + 1,
      lastFortuneDateKey: dateKey,
      lastFortuneText: message,
    },
    opened: true,
    coinsEarned,
    message,
  };
}

export function generateDailyQuests(
  dateKey: string,
  unlockedRecipes: RecipeId[],
): DailyQuestItem[] {
  const seed = hashDateKey(dateKey);
  const validRecipes = unlockedRecipes.length > 0 ? unlockedRecipes : INITIAL_SAVE_DATA.unlockedRecipes;
  const chosenRecipeId = validRecipes[seed % validRecipes.length];
  const recipeDef = RECIPES.find((r) => r.id === chosenRecipeId) ?? RECIPES[0];

  const chosenChar = CHARACTER_LIST[(seed >> 3) % CHARACTER_LIST.length];
  const recipeTarget = 2 + (seed % 2); // 2 or 3
  const heartTarget = 3 + ((seed >> 2) % 3); // 3, 4, or 5
  const totalTarget = 5 + ((seed >> 4) % 3); // 5, 6, or 7

  return [
    {
      id: `dq_${dateKey}_recipe`,
      title: `Sirve ${recipeTarget} ${recipeDef.name} hoy`,
      kind: 'serve_recipe',
      targetId: recipeDef.id,
      target: recipeTarget,
      progress: 0,
      rewardCoins: 14 + recipeTarget * 3,
      claimed: false,
    },
    {
      id: `dq_${dateKey}_friend`,
      title:
        seed % 2 === 0
          ? `Atiende a ${chosenChar.name} 2 veces hoy`
          : `Consigue ${heartTarget} corazones hoy`,
      kind: seed % 2 === 0 ? 'serve_character' : 'earn_hearts',
      targetId: seed % 2 === 0 ? chosenChar.id : undefined,
      target: seed % 2 === 0 ? 2 : heartTarget,
      progress: 0,
      rewardCoins: 18,
      claimed: false,
    },
    {
      id: `dq_${dateKey}_total`,
      title: `Completa ${totalTarget} pedidos hoy`,
      kind: 'serve_total',
      target: totalTarget,
      progress: 0,
      rewardCoins: 24,
      claimed: false,
    },
  ];
}

export function ensureTodayQuests(
  save: SaveData,
  dateKey: string = getTodayDateKey(),
): SaveData {
  if (
    save.dailyQuests &&
    save.dailyQuests.dateKey === dateKey &&
    save.dailyQuests.quests.length > 0
  ) {
    return save;
  }
  return {
    ...save,
    dailyQuests: {
      dateKey,
      quests: generateDailyQuests(dateKey, save.unlockedRecipes),
    },
  };
}

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MAX_CONNECTED_HISTORY_DAYS = 60;
const SPANISH_WEEKDAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export function isValidDateKey(dateKey: string): boolean {
  return DATE_KEY_PATTERN.test(dateKey);
}

export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const parts = dateKey.split('-').map((n) => Number.parseInt(n, 10));
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return '';
  }
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + deltaDays));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getPreviousDateKey(dateKey: string): string {
  return addDaysToDateKey(dateKey, -1);
}

export function getTimeUntilDayDeadline(now: Date = new Date()): {
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
  isUrgent: boolean;
  label: string;
} {
  // Each calendar day runs until 23:59:59 (11:59 p. m.) local time.
  const endOfDay = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999,
  );
  const diffMs = Math.max(0, endOfDay.getTime() - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const isUrgent = totalSeconds < 3600;
  const label =
    hours > 0
      ? `${hours}h ${String(minutes).padStart(2, '0')}m`
      : minutes > 0
        ? `${minutes}m`
        : '<1m';

  return {
    hours,
    minutes,
    seconds,
    totalSeconds,
    isUrgent,
    label,
  };
}

function mergeConnectedDate(
  connectedDates: string[] | undefined,
  dateKey: string,
): string[] {
  const valid = (connectedDates ?? []).filter(isValidDateKey);
  if (isValidDateKey(dateKey)) {
    valid.push(dateKey);
  }
  return Array.from(new Set(valid)).sort().slice(-MAX_CONNECTED_HISTORY_DAYS);
}

export function getDailyStreakRewardCoins(streakCount: number): number {
  return Math.min(35, 8 + Math.max(1, Math.floor(streakCount)) * 4);
}

export function ensureDailyStreak(
  save: SaveData,
  dateKey: string = getTodayDateKey(),
): SaveData {
  const current = save.dailyStreak;
  const baseConnected = mergeConnectedDate(
    current?.connectedDates && current.connectedDates.length > 0
      ? current.connectedDates
      : current?.lastDateKey
        ? [current.lastDateKey]
        : [],
    dateKey,
  );

  if (!current || !current.lastDateKey) {
    return {
      ...save,
      dailyStreak: {
        count: 1,
        lastDateKey: dateKey,
        claimedToday: false,
        connectedDates: baseConnected,
      },
    };
  }
  if (current.lastDateKey === dateKey) {
    const alreadyLogged = (current.connectedDates ?? []).includes(dateKey);
    if (alreadyLogged) {
      return save;
    }
    return {
      ...save,
      dailyStreak: {
        ...current,
        connectedDates: baseConnected,
      },
    };
  }
  const prevKey = getPreviousDateKey(dateKey);
  const nextCount = current.lastDateKey === prevKey ? current.count + 1 : 1;
  return {
    ...save,
    dailyStreak: {
      count: nextCount,
      lastDateKey: dateKey,
      claimedToday: false,
      connectedDates: baseConnected,
    },
  };
}

export function refreshDailyProgress(
  save: SaveData,
  dateKey: string = getTodayDateKey(),
): SaveData {
  return ensureDailyStreak(ensureTodayQuests(save, dateKey), dateKey);
}

export function getDailyConnectionHistory(
  streak: DailyStreakState | undefined,
  todayKey: string = getTodayDateKey(),
  daysCount: number = 7,
): DailyConnectionEntry[] {
  const rawDates =
    streak?.connectedDates && streak.connectedDates.length > 0
      ? streak.connectedDates
      : streak?.lastDateKey
        ? [streak.lastDateKey]
        : [];
  const connectedSet = new Set(rawDates.filter(isValidDateKey));
  const sortedDates = [...connectedSet].sort();
  const firstConnectedKey = sortedDates[0] ?? todayKey;

  const entries: DailyConnectionEntry[] = [];
  for (let offset = -(daysCount - 1); offset <= 0; offset++) {
    const key = addDaysToDateKey(todayKey, offset);
    if (!key) continue;
    const parts = key.split('-').map((n) => Number.parseInt(n, 10));
    const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    const weekdayShort = SPANISH_WEEKDAYS_SHORT[dt.getUTCDay()] ?? '';
    const dayNumber = String(parts[2]);
    const isToday = key === todayKey;

    let status: DailyConnectionEntry['status'] = 'none';
    if (connectedSet.has(key)) {
      status = 'connected';
    } else if (key >= firstConnectedKey && key < todayKey) {
      status = 'missed';
    }

    entries.push({
      dateKey: key,
      dayNumber,
      weekdayShort,
      isToday,
      status,
    });
  }
  return entries;
}

export function claimDailyStreakReward(
  save: SaveData,
): { nextSave: SaveData; claimedCoins: number } {
  if (!save.dailyStreak || save.dailyStreak.claimedToday) {
    return { nextSave: save, claimedCoins: 0 };
  }
  const claimedCoins = getDailyStreakRewardCoins(save.dailyStreak.count);
  const currentDates = mergeConnectedDate(
    save.dailyStreak.connectedDates,
    save.dailyStreak.lastDateKey,
  );
  return {
    nextSave: {
      ...save,
      coins: save.coins + claimedCoins,
      dailyStreak: {
        ...save.dailyStreak,
        claimedToday: true,
        connectedDates: currentDates,
      },
    },
    claimedCoins,
  };
}

export function isSecretNoteUnlocked(save: SaveData): {
  unlocked: boolean;
  level3FriendsCount: number;
  targetFriends: number;
  targetDay: number;
} {
  const targetFriends = 4;
  const targetDay = 5;
  const level3FriendsCount = CHARACTER_LIST.filter(
    (c) => (save.friendships[c.id]?.level ?? 1) >= 3,
  ).length;
  return {
    unlocked: save.highestDay >= targetDay || level3FriendsCount >= targetFriends,
    level3FriendsCount,
    targetFriends,
    targetDay,
  };
}

export function markSecretNoteRead(save: SaveData): SaveData {
  if (save.secretNoteRead) return save;
  return { ...save, secretNoteRead: true };
}

export function updateDailyQuestsOnDelivery(
  dailyQuests: DailyQuestState,
  order: CustomerOrder,
  heartsEarned: number,
): { nextDailyQuests: DailyQuestState; newlyCompletedTitles: string[] } {
  const newlyCompletedTitles: string[] = [];
  const nextQuests = dailyQuests.quests.map((q) => {
    let delta = 0;
    if (q.kind === 'serve_total') {
      delta = 1;
    } else if (q.kind === 'serve_recipe' && q.targetId === order.recipeId) {
      delta = 1;
    } else if (q.kind === 'serve_character' && q.targetId === order.characterId) {
      delta = 1;
    } else if (q.kind === 'earn_hearts') {
      delta = heartsEarned;
    }
    if (delta === 0) return q;
    const nextProgress = Math.min(q.target, q.progress + delta);
    if (q.progress < q.target && nextProgress >= q.target) {
      newlyCompletedTitles.push(q.title);
    }
    return { ...q, progress: nextProgress };
  });

  return {
    nextDailyQuests: {
      ...dailyQuests,
      quests: nextQuests,
    },
    newlyCompletedTitles,
  };
}

export function claimDailyQuestReward(
  save: SaveData,
  questId: string,
): { nextSave: SaveData; claimedCoins: number } {
  const quest = save.dailyQuests.quests.find((q) => q.id === questId);
  if (!quest || quest.claimed || quest.progress < quest.target) {
    return { nextSave: save, claimedCoins: 0 };
  }
  return {
    nextSave: {
      ...save,
      coins: save.coins + quest.rewardCoins,
      dailyQuestsClaimed: (save.dailyQuestsClaimed ?? 0) + 1,
      dailyQuests: {
        ...save.dailyQuests,
        quests: save.dailyQuests.quests.map((q) =>
          q.id === questId ? { ...q, claimed: true } : q,
        ),
      },
    },
    claimedCoins: quest.rewardCoins,
  };
}

export function getFriendshipRewardId(
  characterId: CharacterId,
  level: FriendshipTierLevel,
): string {
  return `${characterId}_lv${level}`;
}

export interface FriendshipTierStatusItem {
  id: string;
  level: FriendshipTierLevel;
  title: string;
  perkLabel: string;
  rewardCoins: number;
  unlocked: boolean;
  claimed: boolean;
}

export function getFriendshipTierStatuses(
  save: SaveData,
  characterId: CharacterId,
): FriendshipTierStatusItem[] {
  const charLevel = save.friendships[characterId]?.level ?? 1;
  const claimedSet = new Set(save.claimedFriendshipRewards ?? []);
  return FRIENDSHIP_TIER_REWARDS.map((tier) => {
    const id = getFriendshipRewardId(characterId, tier.level);
    return {
      id,
      level: tier.level,
      title: tier.title,
      perkLabel: tier.perkLabel,
      rewardCoins: tier.rewardCoins,
      unlocked: charLevel >= tier.level,
      claimed: claimedSet.has(id),
    };
  });
}

export const FRIENDSHIP_MASTER_REWARD_COINS = 200;
export const FRIENDSHIP_MASTER_DECOR_ID: DecorId = 'corazon_dorado';

export function getReadyFriendshipRewardsCount(save: SaveData): number {
  const summary = getUnlockedFriendshipTiersSummary(save);
  return summary.readyCount + (summary.masterUnlocked && !summary.masterClaimed ? 1 : 0);
}

export function getUnlockedFriendshipTiersSummary(save: SaveData): {
  unlockedCount: number;
  claimedCount: number;
  readyCount: number;
  readyCoinsTotal: number;
  totalCount: number;
  masterUnlocked: boolean;
  masterClaimed: boolean;
} {
  let unlockedCount = 0;
  let claimedCount = 0;
  let readyCount = 0;
  let readyCoinsTotal = 0;
  const totalCount = CHARACTER_LIST.length * FRIENDSHIP_TIER_REWARDS.length;

  for (const char of CHARACTER_LIST) {
    for (const item of getFriendshipTierStatuses(save, char.id)) {
      if (item.unlocked) unlockedCount++;
      if (item.claimed) claimedCount++;
      if (item.unlocked && !item.claimed) {
        readyCount++;
        readyCoinsTotal += item.rewardCoins;
      }
    }
  }

  return {
    unlockedCount,
    claimedCount,
    readyCount,
    readyCoinsTotal,
    totalCount,
    masterUnlocked: totalCount > 0 && unlockedCount >= totalCount,
    masterClaimed: Boolean(save.friendshipMasterRewardClaimed),
  };
}

export function claimFriendshipMasterReward(save: SaveData): {
  nextSave: SaveData;
  claimedCoins: number;
  unlockedDecorId: DecorId | null;
} {
  if (save.friendshipMasterRewardClaimed) {
    return { nextSave: save, claimedCoins: 0, unlockedDecorId: null };
  }
  const summary = getUnlockedFriendshipTiersSummary(save);
  if (!summary.masterUnlocked) {
    return { nextSave: save, claimedCoins: 0, unlockedDecorId: null };
  }
  const ownedSet = new Set<DecorId>([
    ...DEFAULT_OWNED_DECOR,
    ...save.ownedDecor,
    FRIENDSHIP_MASTER_DECOR_ID,
  ]);
  return {
    nextSave: {
      ...save,
      coins: save.coins + FRIENDSHIP_MASTER_REWARD_COINS,
      ownedDecor: Array.from(ownedSet),
      friendshipMasterRewardClaimed: true,
    },
    claimedCoins: FRIENDSHIP_MASTER_REWARD_COINS,
    unlockedDecorId: FRIENDSHIP_MASTER_DECOR_ID,
  };
}

export function claimFriendshipTierReward(
  save: SaveData,
  characterId: CharacterId,
  level: FriendshipTierLevel,
): { nextSave: SaveData; claimedCoins: number; rewardTitle: string } {
  const tier = FRIENDSHIP_TIER_REWARDS.find((t) => t.level === level);
  if (!tier) {
    return { nextSave: save, claimedCoins: 0, rewardTitle: '' };
  }
  const rewardId = getFriendshipRewardId(characterId, level);
  const currentClaimed = save.claimedFriendshipRewards ?? [];
  if (currentClaimed.includes(rewardId)) {
    return { nextSave: save, claimedCoins: 0, rewardTitle: '' };
  }
  const charLevel = save.friendships[characterId]?.level ?? 1;
  if (charLevel < level) {
    return { nextSave: save, claimedCoins: 0, rewardTitle: '' };
  }

  return {
    nextSave: {
      ...save,
      coins: save.coins + tier.rewardCoins,
      claimedFriendshipRewards: [...currentClaimed, rewardId],
    },
    claimedCoins: tier.rewardCoins,
    rewardTitle: tier.title,
  };
}

export function claimAllFriendshipTierRewards(save: SaveData): {
  nextSave: SaveData;
  claimedCoins: number;
  claimedCount: number;
} {
  let cur = save;
  let claimedCoins = 0;
  let claimedCount = 0;
  for (const char of CHARACTER_LIST) {
    for (const item of getFriendshipTierStatuses(cur, char.id)) {
      if (item.unlocked && !item.claimed) {
        const res = claimFriendshipTierReward(cur, char.id, item.level);
        if (res.claimedCoins > 0) {
          cur = res.nextSave;
          claimedCoins += res.claimedCoins;
          claimedCount++;
        }
      }
    }
  }
  return { nextSave: cur, claimedCoins, claimedCount };
}

function countOwnedDecorInCategory(
  ownedDecor: DecorId[],
  category: (typeof DECOR_ITEMS)[number]['category'],
): number {
  const ownedSet = new Set(ownedDecor);
  return DECOR_ITEMS.filter((d) => d.category === category && ownedSet.has(d.id)).length;
}

export function getMilestoneProgress(save: SaveData, def: MilestoneDef): number {
  switch (def.metric) {
    case 'totalServed':
      return save.totalServed;
    case 'totalHearts':
      return save.totalHearts;
    case 'highestDay':
      return save.highestDay;
    case 'bestRushServed':
      return save.bestRushServed;
    case 'bestEndlessServed':
      return save.bestEndlessServed;
    case 'ownedDecorCount':
      return new Set(save.ownedDecor).size;
    case 'discoveredRecipesCount':
      return save.discoveredRecipes.length;
    case 'friendsAtLevel2':
      return CHARACTER_LIST.filter((c) => (save.friendships[c.id]?.level ?? 1) >= 2).length;
    case 'friendsAtLevel3':
      return CHARACTER_LIST.filter((c) => (save.friendships[c.id]?.level ?? 1) >= 3).length;
    case 'friendsAtLevel5':
      return CHARACTER_LIST.filter((c) => (save.friendships[c.id]?.level ?? 1) >= 5).length;
    case 'streakCount':
      return save.dailyStreak?.count ?? 1;
    case 'vipServed':
      return save.vipServed ?? 0;
    case 'dailySpecialsServed':
      return save.dailySpecialsServed ?? 0;
    case 'fortunesOpened':
      return save.fortunesOpened ?? 0;
    case 'favoriteOrdersServed':
      return save.favoriteOrdersServed ?? 0;
    case 'bestRushCombo':
      return save.bestRushCombo ?? 0;
    case 'dailyQuestsClaimed':
      return save.dailyQuestsClaimed ?? 0;
    case 'ownedThemesCount':
      return countOwnedDecorInCategory(save.ownedDecor, 'theme');
    case 'ownedOutfitsCount':
      return countOwnedDecorInCategory(save.ownedDecor, 'outfit');
    case 'ownedMusicCount':
      return countOwnedDecorInCategory(save.ownedDecor, 'music');
    default:
      return 0;
  }
}

export function claimMilestoneReward(
  save: SaveData,
  milestoneId: string,
): { nextSave: SaveData; claimedCoins: number } {
  if (save.claimedMilestones.includes(milestoneId)) {
    return { nextSave: save, claimedCoins: 0 };
  }
  const def = MILESTONES.find((m) => m.id === milestoneId);
  if (!def) {
    return { nextSave: save, claimedCoins: 0 };
  }
  const currentValue = getMilestoneProgress(save, def);
  if (currentValue < def.target) {
    return { nextSave: save, claimedCoins: 0 };
  }

  return {
    nextSave: {
      ...save,
      coins: save.coins + def.rewardCoins,
      claimedMilestones: [...save.claimedMilestones, def.id],
    },
    claimedCoins: def.rewardCoins,
  };
}

export function getMilestonesCompletionSummary(save: SaveData): {
  completedCount: number;
  totalCount: number;
  allCompleted: boolean;
} {
  const totalCount = MILESTONES.length;
  const completedCount = MILESTONES.filter(
    (m) => save.claimedMilestones.includes(m.id) || getMilestoneProgress(save, m) >= m.target,
  ).length;
  return {
    completedCount,
    totalCount,
    allCompleted: totalCount > 0 && completedCount >= totalCount,
  };
}

export function areAllMilestonesCompleted(save: SaveData): boolean {
  return getMilestonesCompletionSummary(save).allCompleted;
}

export function markGrandFinaleRead(save: SaveData): SaveData {
  if (save.grandFinaleRead) return save;
  return { ...save, grandFinaleRead: true };
}

export function purchaseOrEquipDecor(
  save: SaveData,
  decorId: DecorId,
): { nextSave: SaveData; action: 'equipped' | 'purchased_and_equipped' | 'insufficient_coins' } {
  const item = DECOR_ITEMS.find((d) => d.id === decorId);
  if (!item) {
    return { nextSave: save, action: 'insufficient_coins' };
  }

  const ownedSet = new Set<DecorId>([...DEFAULT_OWNED_DECOR, ...save.ownedDecor]);
  if (ownedSet.has(decorId)) {
    return {
      nextSave: {
        ...save,
        ownedDecor: Array.from(ownedSet),
        equippedDecor: {
          ...save.equippedDecor,
          [item.category]: item.id,
        },
      },
      action: 'equipped',
    };
  }

  if (item.exclusiveUnlock) {
    return { nextSave: save, action: 'insufficient_coins' };
  }

  if (save.coins < item.price) {
    return { nextSave: save, action: 'insufficient_coins' };
  }

  ownedSet.add(decorId);
  return {
    nextSave: {
      ...save,
      coins: save.coins - item.price,
      ownedDecor: Array.from(ownedSet),
      equippedDecor: {
        ...save.equippedDecor,
        [item.category]: item.id,
      },
    },
    action: 'purchased_and_equipped',
  };
}

export function createCustomerOrder(
  slotIndex: number,
  unlockedRecipes: RecipeId[],
  existingCharacterIds: CharacterId[],
  rng: () => number = Math.random,
  allowVip = false,
): CustomerOrder {
  const validRecipes =
    unlockedRecipes.length > 0 ? unlockedRecipes : INITIAL_SAVE_DATA.unlockedRecipes;

  const candidates = CHARACTER_LIST.filter(
    (c) => !existingCharacterIds.includes(c.id),
  );
  const pool = candidates.length > 0 ? candidates : CHARACTER_LIST;

  const isVip = allowVip && validRecipes.length >= 2 && rng() < 0.28;
  const vipPool = pool.filter((c) => c.vipEligible);
  const chosenChar =
    isVip && vipPool.length > 0
      ? vipPool[Math.floor(rng() * vipPool.length) % vipPool.length]
      : pool[Math.floor(rng() * pool.length) % pool.length];

  // 40% chance they crave their favorite if unlocked
  const canCraveFav = validRecipes.includes(chosenChar.favoriteRecipe);
  const recipeId =
    canCraveFav && rng() < 0.4
      ? chosenChar.favoriteRecipe
      : validRecipes[Math.floor(rng() * validRecipes.length) % validRecipes.length];

  let secondaryRecipeId: RecipeId | undefined;
  if (isVip) {
    const otherRecipes = validRecipes.filter((id) => id !== recipeId);
    if (otherRecipes.length > 0) {
      secondaryRecipeId =
        otherRecipes[Math.floor(rng() * otherRecipes.length) % otherRecipes.length];
    }
  }

  const maxPatience = 100;
  return {
    instanceId: `cust_${Date.now()}_${slotIndex}_${Math.floor(rng() * 10000)}`,
    slotIndex,
    characterId: chosenChar.id,
    recipeId,
    secondaryRecipeId,
    isVip: Boolean(isVip && secondaryRecipeId),
    patience: maxPatience,
    maxPatience,
    mood: 'waiting',
  };
}

export function fillMissingCustomerSlots(
  existingCustomers: CustomerOrder[],
  mode: GameMode,
  unlockedRecipes: RecipeId[],
  allowVip = true,
  rng: () => number = Math.random,
): CustomerOrder[] {
  const maxSlots = getMaxCustomerSlots(mode);
  const occupied = new Set(existingCustomers.map((c) => c.slotIndex));
  const result = [...existingCustomers];

  for (let slot = 0; slot < maxSlots; slot++) {
    if (!occupied.has(slot)) {
      const order = createCustomerOrder(
        slot,
        unlockedRecipes,
        result.map((c) => c.characterId),
        rng,
        allowVip,
      );
      result.push(order);
      occupied.add(slot);
    }
  }
  return result;
}

export function loadSaveData(
  storage: Pick<Storage, 'getItem'> | null,
  dateKey: string = getTodayDateKey(),
): SaveData {
  if (!storage) return cloneInitialSave(dateKey);
  try {
    const raw = storage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return cloneInitialSave(dateKey);
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const baseSave: SaveData = {
      coins: typeof parsed.coins === 'number' ? Math.max(0, parsed.coins) : INITIAL_SAVE_DATA.coins,
      totalServed: typeof parsed.totalServed === 'number' ? parsed.totalServed : 0,
      totalHearts: typeof parsed.totalHearts === 'number' ? parsed.totalHearts : 0,
      highestDay: typeof parsed.highestDay === 'number' ? Math.max(1, parsed.highestDay) : 1,
      bestRushServed: typeof parsed.bestRushServed === 'number' ? Math.max(0, parsed.bestRushServed) : 0,
      bestEndlessServed: typeof parsed.bestEndlessServed === 'number' ? Math.max(0, parsed.bestEndlessServed) : 0,
      claimedMilestones: Array.isArray(parsed.claimedMilestones) ? parsed.claimedMilestones : [],
      dailyQuests: parsed.dailyQuests && Array.isArray(parsed.dailyQuests.quests)
        ? parsed.dailyQuests
        : { dateKey: '', quests: [] },
      dailyStreak:
        parsed.dailyStreak && typeof parsed.dailyStreak.count === 'number'
          ? (() => {
              const count = Math.max(1, parsed.dailyStreak.count);
              const lastDateKey =
                typeof parsed.dailyStreak.lastDateKey === 'string'
                  ? parsed.dailyStreak.lastDateKey
                  : '';
              const rawConnected = Array.isArray(parsed.dailyStreak.connectedDates)
                ? parsed.dailyStreak.connectedDates.filter(
                    (d): d is string => typeof d === 'string' && isValidDateKey(d),
                  )
                : [];
              let connectedDates = rawConnected;
              if (connectedDates.length === 0 && isValidDateKey(lastDateKey)) {
                const backfillDays = Math.min(count, MAX_CONNECTED_HISTORY_DAYS);
                connectedDates = [];
                for (let i = backfillDays - 1; i >= 0; i--) {
                  const backDate = addDaysToDateKey(lastDateKey, -i);
                  if (backDate) connectedDates.push(backDate);
                }
              }
              return {
                count,
                lastDateKey,
                claimedToday: Boolean(parsed.dailyStreak.claimedToday),
                connectedDates: mergeConnectedDate(connectedDates, lastDateKey),
              };
            })()
          : { ...INITIAL_SAVE_DATA.dailyStreak, connectedDates: [] },
      secretNoteRead: Boolean(parsed.secretNoteRead),
      grandFinaleRead: Boolean(parsed.grandFinaleRead),
      unlockedRecipes: (() => {
        const validRecipeIds = new Set<RecipeId>(RECIPES.map((r) => r.id));
        const rawUnlocked = Array.isArray(parsed.unlockedRecipes)
          ? parsed.unlockedRecipes.filter((id): id is RecipeId =>
              validRecipeIds.has(id as RecipeId),
            )
          : [...INITIAL_SAVE_DATA.unlockedRecipes];
        const loadedHighestDay =
          typeof parsed.highestDay === 'number' ? Math.max(1, parsed.highestDay) : 1;
        const loadedFriendships: SaveData['friendships'] = {
          mimi: parsed.friendships?.mimi ?? { points: 0, level: 1 },
          pochin: parsed.friendships?.pochin ?? { points: 0, level: 1 },
          kuromi: parsed.friendships?.kuromi ?? { points: 0, level: 1 },
          keropi: parsed.friendships?.keropi ?? { points: 0, level: 1 },
          pingu: parsed.friendships?.pingu ?? { points: 0, level: 1 },
          pompom: parsed.friendships?.pompom ?? { points: 0, level: 1 },
          pochacco: parsed.friendships?.pochacco ?? { points: 0, level: 1 },
        };
        return computeUnlockedRecipes(
          loadedFriendships,
          rawUnlocked,
          loadedHighestDay,
        ).unlockedRecipes;
      })(),
      discoveredRecipes: Array.isArray(parsed.discoveredRecipes)
        ? parsed.discoveredRecipes
        : [],
      friendships: {
        mimi: parsed.friendships?.mimi ?? { points: 0, level: 1 },
        pochin: parsed.friendships?.pochin ?? { points: 0, level: 1 },
        kuromi: parsed.friendships?.kuromi ?? { points: 0, level: 1 },
        keropi: parsed.friendships?.keropi ?? { points: 0, level: 1 },
        pingu: parsed.friendships?.pingu ?? { points: 0, level: 1 },
        pompom: parsed.friendships?.pompom ?? { points: 0, level: 1 },
        pochacco: parsed.friendships?.pochacco ?? { points: 0, level: 1 },
      },
      ownedDecor: (() => {
        const validIds = new Set<DecorId>(DECOR_ITEMS.map((d) => d.id));
        const rawOwned = Array.isArray(parsed.ownedDecor)
          ? parsed.ownedDecor
              .map((id) => ((id as string) === 'arcade_dulce' ? 'jazz_cafe' : id))
              .filter((id): id is DecorId => validIds.has(id as DecorId))
          : [];
        const baseOwned = Array.from(new Set<DecorId>([...DEFAULT_OWNED_DECOR, ...rawOwned]));
        if (parsed.friendshipMasterRewardClaimed && !baseOwned.includes(FRIENDSHIP_MASTER_DECOR_ID)) {
          baseOwned.push(FRIENDSHIP_MASTER_DECOR_ID);
        }
        return baseOwned;
      })(),
      equippedDecor: (() => {
        const isCat = (id: DecorId | undefined, cat: (typeof DECOR_ITEMS)[number]['category']) =>
          Boolean(id && DECOR_ITEMS.some((d) => d.id === id && d.category === cat));
        const rawMusic =
          (parsed.equippedDecor?.music as string | undefined) === 'arcade_dulce'
            ? ('jazz_cafe' as DecorId)
            : parsed.equippedDecor?.music;
        return {
          theme: (isCat(parsed.equippedDecor?.theme, 'theme')
            ? parsed.equippedDecor?.theme
            : 'clasico') as SaveData['equippedDecor']['theme'],
          wallpaper: (isCat(parsed.equippedDecor?.wallpaper, 'wallpaper')
            ? parsed.equippedDecor?.wallpaper
            : 'rosa') as SaveData['equippedDecor']['wallpaper'],
          plant: (isCat(parsed.equippedDecor?.plant, 'plant')
            ? parsed.equippedDecor?.plant
            : 'ninguna') as SaveData['equippedDecor']['plant'],
          table: (isCat(parsed.equippedDecor?.table, 'table')
            ? parsed.equippedDecor?.table
            : 'madera') as SaveData['equippedDecor']['table'],
          garland: (isCat(parsed.equippedDecor?.garland, 'garland')
            ? parsed.equippedDecor?.garland
            : 'sin_guirnalda') as SaveData['equippedDecor']['garland'],
          outfit: (isCat(parsed.equippedDecor?.outfit, 'outfit')
            ? parsed.equippedDecor?.outfit
            : 'lazo_rojo') as SaveData['equippedDecor']['outfit'],
          music: (isCat(rawMusic, 'music')
            ? rawMusic
            : 'clasica') as SaveData['equippedDecor']['music'],
        };
      })(),
      muted: Boolean(parsed.muted),
      musicVolume:
        typeof parsed.musicVolume === 'number' && Number.isFinite(parsed.musicVolume)
          ? Math.max(0, Math.min(1, parsed.musicVolume))
          : 0.85,
      sfxVolume:
        typeof parsed.sfxVolume === 'number' && Number.isFinite(parsed.sfxVolume)
          ? Math.max(0, Math.min(1, parsed.sfxVolume))
          : 0.9,
      hapticsEnabled:
        typeof parsed.hapticsEnabled === 'boolean' ? parsed.hapticsEnabled : true,
      kitchenAssistEnabled:
        typeof parsed.kitchenAssistEnabled === 'boolean'
          ? parsed.kitchenAssistEnabled
          : true,
      autoDeliverEnabled:
        typeof parsed.autoDeliverEnabled === 'boolean'
          ? parsed.autoDeliverEnabled
          : true,
      lastFortuneDateKey:
        typeof parsed.lastFortuneDateKey === 'string' ? parsed.lastFortuneDateKey : '',
      lastFortuneText:
        typeof parsed.lastFortuneText === 'string' ? parsed.lastFortuneText : '',
      vipServed:
        typeof parsed.vipServed === 'number' ? Math.max(0, parsed.vipServed) : 0,
      dailySpecialsServed:
        typeof parsed.dailySpecialsServed === 'number'
          ? Math.max(0, parsed.dailySpecialsServed)
          : 0,
      fortunesOpened:
        typeof parsed.fortunesOpened === 'number' ? Math.max(0, parsed.fortunesOpened) : 0,
      favoriteOrdersServed:
        typeof parsed.favoriteOrdersServed === 'number'
          ? Math.max(0, parsed.favoriteOrdersServed)
          : 0,
      bestRushCombo:
        typeof parsed.bestRushCombo === 'number' ? Math.max(0, parsed.bestRushCombo) : 0,
      dailyQuestsClaimed:
        typeof parsed.dailyQuestsClaimed === 'number'
          ? Math.max(0, parsed.dailyQuestsClaimed)
          : 0,
      claimedFriendshipRewards: Array.isArray(parsed.claimedFriendshipRewards)
        ? parsed.claimedFriendshipRewards.filter((id): id is string => typeof id === 'string')
        : [],
      friendshipMasterRewardClaimed: Boolean(parsed.friendshipMasterRewardClaimed),
    };
    return ensureDailyStreak(ensureTodayQuests(baseSave, dateKey), dateKey);
  } catch {
    return cloneInitialSave(dateKey);
  }
}

export function persistSaveData(
  storage: Pick<Storage, 'setItem'> | null,
  save: SaveData,
): void {
  if (!storage) return;
  try {
    storage.setItem(SAVE_STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota errors in restricted modes
  }
}

function cloneInitialSave(dateKey: string = getTodayDateKey()): SaveData {
  return ensureDailyStreak(
    ensureTodayQuests(
      {
        ...INITIAL_SAVE_DATA,
        dailyStreak: {
          ...INITIAL_SAVE_DATA.dailyStreak,
          connectedDates: [...(INITIAL_SAVE_DATA.dailyStreak.connectedDates ?? [])],
        },
        unlockedRecipes: [...INITIAL_SAVE_DATA.unlockedRecipes],
        discoveredRecipes: [...INITIAL_SAVE_DATA.discoveredRecipes],
        claimedFriendshipRewards: [...(INITIAL_SAVE_DATA.claimedFriendshipRewards ?? [])],
        friendships: {
          mimi: { ...INITIAL_SAVE_DATA.friendships.mimi },
          pochin: { ...INITIAL_SAVE_DATA.friendships.pochin },
          kuromi: { ...INITIAL_SAVE_DATA.friendships.kuromi },
          keropi: { ...INITIAL_SAVE_DATA.friendships.keropi },
          pingu: { ...INITIAL_SAVE_DATA.friendships.pingu },
          pompom: { ...INITIAL_SAVE_DATA.friendships.pompom },
          pochacco: { ...INITIAL_SAVE_DATA.friendships.pochacco },
        },
        ownedDecor: [...INITIAL_SAVE_DATA.ownedDecor],
        equippedDecor: { ...INITIAL_SAVE_DATA.equippedDecor },
      },
      dateKey,
    ),
    dateKey,
  );
}

export function persistActiveSession(
  storage: Pick<Storage, 'setItem'> | null,
  session: ActiveSessionSnapshot,
): void {
  if (!storage) return;
  try {
    storage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadActiveSession(
  storage: Pick<Storage, 'getItem'> | null,
): ActiveSessionSnapshot | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveSessionSnapshot>;
    if (
      parsed.mode !== 'niveles' &&
      parsed.mode !== 'hora_pico' &&
      parsed.mode !== 'infinito' &&
      parsed.mode !== 'relajado'
    ) {
      return null;
    }
    return {
      mode: parsed.mode,
      currentDay: typeof parsed.currentDay === 'number' ? Math.max(1, parsed.currentDay) : 1,
      dayOrdersServed: typeof parsed.dayOrdersServed === 'number' ? Math.max(0, parsed.dayOrdersServed) : 0,
      rushTimeLeft: typeof parsed.rushTimeLeft === 'number' ? Math.max(1, parsed.rushTimeLeft) : 60,
      rushServed: typeof parsed.rushServed === 'number' ? Math.max(0, parsed.rushServed) : 0,
      rushCoins: typeof parsed.rushCoins === 'number' ? Math.max(0, parsed.rushCoins) : 0,
      rushCombo: typeof parsed.rushCombo === 'number' ? Math.max(0, parsed.rushCombo) : 0,
      rushBestCombo: typeof parsed.rushBestCombo === 'number' ? Math.max(0, parsed.rushBestCombo) : 0,
      endlessServed: typeof parsed.endlessServed === 'number' ? Math.max(0, parsed.endlessServed) : 0,
      endlessLives: typeof parsed.endlessLives === 'number' ? Math.max(1, parsed.endlessLives) : 3,
      endlessCoins: typeof parsed.endlessCoins === 'number' ? Math.max(0, parsed.endlessCoins) : 0,
      customers: Array.isArray(parsed.customers) ? parsed.customers : [],
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function clearActiveSession(
  storage: Pick<Storage, 'removeItem'> | null,
): void {
  if (!storage) return;
  try {
    storage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function resetAllGameData(
  storage: Pick<Storage, 'removeItem' | 'setItem'> | null,
  dateKey: string = getTodayDateKey(),
): SaveData {
  clearActiveSession(storage);
  if (storage) {
    try {
      storage.removeItem(SAVE_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  const fresh = cloneInitialSave(dateKey);
  persistSaveData(storage, fresh);
  return fresh;
}

const BACKUP_CODE_PREFIX = 'KSC1:';

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUtf8(base64: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function serializeSaveBackupJson(save: SaveData): string {
  return JSON.stringify(
    {
      app: 'kittys-sweet-cafe',
      version: 1,
      exportedAt: new Date().toISOString(),
      save,
    },
    null,
    2,
  );
}

export function encodeSaveBackupCode(save: SaveData): string {
  const compact = JSON.stringify({
    app: 'kittys-sweet-cafe',
    version: 1,
    save,
  });
  return `${BACKUP_CODE_PREFIX}${utf8ToBase64(compact)}`;
}

export function importSaveBackup(
  rawInput: string,
  dateKey: string = getTodayDateKey(),
): { ok: true; save: SaveData } | { ok: false; error: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: 'Pega un código o selecciona un archivo de respaldo válido.' };
  }

  try {
    const jsonText = trimmed.startsWith(BACKUP_CODE_PREFIX)
      ? base64ToUtf8(trimmed.slice(BACKUP_CODE_PREFIX.length))
      : trimmed;
    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    const candidate =
      parsed &&
      typeof parsed === 'object' &&
      parsed.app === 'kittys-sweet-cafe' &&
      parsed.save &&
      typeof parsed.save === 'object'
        ? (parsed.save as Record<string, unknown>)
        : parsed;

    const looksValid =
      candidate &&
      typeof candidate === 'object' &&
      (typeof candidate.coins === 'number' ||
        typeof candidate.totalServed === 'number' ||
        (typeof candidate.friendships === 'object' && candidate.friendships !== null));

    if (!looksValid) {
      return {
        ok: false,
        error: 'El archivo o código no corresponde a una partida de Kitty’s Sweet Café.',
      };
    }

    const sanitized = loadSaveData(
      { getItem: () => JSON.stringify(candidate) },
      dateKey,
    );
    return { ok: true, save: sanitized };
  } catch {
    return {
      ok: false,
      error: 'No se pudo leer el respaldo. Verifica que el código o archivo esté completo.',
    };
  }
}
