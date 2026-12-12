import {
  CHARACTERS,
  CHARACTER_LIST,
  DECOR_ITEMS,
  DEFAULT_OWNED_DECOR,
  FRIENDSHIP_PHRASES_BY_LEVEL,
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
  DailyQuestItem,
  DailyQuestState,
  DecorId,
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
    return { patienceDecayPerTick: 1.05, spawnChance: 0.64 };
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

export function applyOrderDelivery(
  save: SaveData,
  order: CustomerOrder,
  rng: () => number = Math.random,
): ServeResult {
  const recipe = RECIPES.find((r) => r.id === order.recipeId) ?? RECIPES[0];
  const charDef = CHARACTERS[order.characterId];
  const isFavorite = charDef.favoriteRecipe === order.recipeId;

  const speedBonus = order.patience >= 75 ? 3 : 0;
  const favBonus = isFavorite ? 3 : 0;
  const vipBonus = order.isVip ? 8 : 0;
  const coinsEarned = recipe.rewardCoins + speedBonus + favBonus + vipBonus;
  const baseHeart = isFavorite && order.patience >= 50 ? 2 : 1;
  const heartsEarned = baseHeart + (order.isVip ? 1 : 0);

  const prevProgress = save.friendships[order.characterId] ?? { points: 0, level: 1 };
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

export function getPreviousDateKey(dateKey: string): string {
  const parts = dateKey.split('-').map((n) => Number.parseInt(n, 10));
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return '';
  }
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] - 1));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyStreakRewardCoins(streakCount: number): number {
  return Math.min(35, 8 + Math.max(1, Math.floor(streakCount)) * 4);
}

export function ensureDailyStreak(
  save: SaveData,
  dateKey: string = getTodayDateKey(),
): SaveData {
  const current = save.dailyStreak;
  if (!current || !current.lastDateKey) {
    return {
      ...save,
      dailyStreak: {
        count: 1,
        lastDateKey: dateKey,
        claimedToday: false,
      },
    };
  }
  if (current.lastDateKey === dateKey) {
    return save;
  }
  const prevKey = getPreviousDateKey(dateKey);
  const nextCount = current.lastDateKey === prevKey ? current.count + 1 : 1;
  return {
    ...save,
    dailyStreak: {
      count: nextCount,
      lastDateKey: dateKey,
      claimedToday: false,
    },
  };
}

export function claimDailyStreakReward(
  save: SaveData,
): { nextSave: SaveData; claimedCoins: number } {
  if (!save.dailyStreak || save.dailyStreak.claimedToday) {
    return { nextSave: save, claimedCoins: 0 };
  }
  const claimedCoins = getDailyStreakRewardCoins(save.dailyStreak.count);
  return {
    nextSave: {
      ...save,
      coins: save.coins + claimedCoins,
      dailyStreak: {
        ...save.dailyStreak,
        claimedToday: true,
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
          ? {
              count: Math.max(1, parsed.dailyStreak.count),
              lastDateKey: typeof parsed.dailyStreak.lastDateKey === 'string' ? parsed.dailyStreak.lastDateKey : '',
              claimedToday: Boolean(parsed.dailyStreak.claimedToday),
            }
          : { ...INITIAL_SAVE_DATA.dailyStreak },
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
        return Array.from(new Set<DecorId>([...DEFAULT_OWNED_DECOR, ...rawOwned]));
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
        dailyStreak: { ...INITIAL_SAVE_DATA.dailyStreak },
        unlockedRecipes: [...INITIAL_SAVE_DATA.unlockedRecipes],
        discoveredRecipes: [...INITIAL_SAVE_DATA.discoveredRecipes],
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
