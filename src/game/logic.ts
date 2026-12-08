import {
  CHARACTERS,
  CHARACTER_LIST,
  DECOR_ITEMS,
  FRIENDSHIP_PHRASES_BY_LEVEL,
  INITIAL_SAVE_DATA,
  MILESTONES,
  RECIPES,
} from './data';
import {
  ActiveSessionSnapshot,
  CharacterId,
  CustomerOrder,
  DailyQuestItem,
  DailyQuestState,
  DecorId,
  GameMode,
  IngredientId,
  RecipeDef,
  RecipeId,
  SaveData,
  SequenceEvaluation,
} from './types';

export const SAVE_STORAGE_KEY = 'kittys_sweet_cafe_save_v1';
export const SESSION_STORAGE_KEY = 'kittys_sweet_cafe_session_v1';

// Thresholds for friendship levels 1..5
export const LEVEL_THRESHOLDS = [0, 3, 7, 12, 18];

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
    targetOrders: 4 + (safeDay - 1) * 2,
    patienceDecayPerTick: Math.min(1.15, 0.55 + (safeDay - 1) * 0.1),
    spawnChance: Math.min(0.45, 0.24 + (safeDay - 1) * 0.04),
    clearBonusCoins: 20 + safeDay * 10,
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
    patienceDecayPerTick: Math.min(1.25, 0.5 + (wave - 1) * 0.08),
    spawnChance: Math.min(0.55, 0.25 + (wave - 1) * 0.04),
  };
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
    return { patienceDecayPerTick: 0.45, spawnChance: 0.22 };
  }
  if (mode === 'hora_pico') {
    return { patienceDecayPerTick: 0.95, spawnChance: 0.52 };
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

export function computeUnlockedRecipes(
  friendships: SaveData['friendships'],
  currentUnlocked: RecipeId[],
  highestDay = 1,
): { unlockedRecipes: RecipeId[]; newlyUnlocked: RecipeDef[] } {
  const maxFriendLevel = Math.max(
    ...Object.values(friendships).map((f) => f.level),
  );
  const nextSet = new Set<RecipeId>(currentUnlocked);
  const newlyUnlocked: RecipeDef[] = [];

  for (const recipe of RECIPES) {
    if (recipe.starter && !nextSet.has(recipe.id)) {
      nextSet.add(recipe.id);
    }
    if (
      recipe.id === 'tarta_choco' &&
      (maxFriendLevel >= 2 || highestDay >= 2) &&
      !nextSet.has(recipe.id)
    ) {
      nextSet.add(recipe.id);
      newlyUnlocked.push(recipe);
    }
    if (
      recipe.id === 'mousse_choco' &&
      (maxFriendLevel >= 2 || highestDay >= 2) &&
      !nextSet.has(recipe.id)
    ) {
      nextSet.add(recipe.id);
      newlyUnlocked.push(recipe);
    }
    if (
      recipe.id === 'parfait_magico' &&
      (maxFriendLevel >= 3 || highestDay >= 3) &&
      !nextSet.has(recipe.id)
    ) {
      nextSet.add(recipe.id);
      newlyUnlocked.push(recipe);
    }
    if (
      recipe.id === 'helado_fresa' &&
      (maxFriendLevel >= 3 || highestDay >= 4) &&
      !nextSet.has(recipe.id)
    ) {
      nextSet.add(recipe.id);
      newlyUnlocked.push(recipe);
    }
  }

  return {
    unlockedRecipes: Array.from(nextSet),
    newlyUnlocked,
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

export function applyOrderDelivery(
  save: SaveData,
  order: CustomerOrder,
  rng: () => number = Math.random,
): ServeResult {
  const recipe = RECIPES.find((r) => r.id === order.recipeId) ?? RECIPES[0];
  const charDef = CHARACTERS[order.characterId];
  const isFavorite = charDef.favoriteRecipe === order.recipeId;

  const speedBonus = order.patience >= 60 ? 5 : 0;
  const favBonus = isFavorite ? 5 : 0;
  const coinsEarned = recipe.rewardCoins + speedBonus + favBonus;
  const heartsEarned = isFavorite ? 2 : 1;

  const prevProgress = save.friendships[order.characterId];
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

  const servedPhrase = pickFriendshipPhrase(newLevel, rng);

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
      rewardCoins: 25 + recipeTarget * 5,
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
      rewardCoins: 30,
      claimed: false,
    },
    {
      id: `dq_${dateKey}_total`,
      title: `Completa ${totalTarget} pedidos hoy`,
      kind: 'serve_total',
      target: totalTarget,
      progress: 0,
      rewardCoins: 40,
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
  const currentValue = save[def.metric];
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

export function purchaseOrEquipDecor(
  save: SaveData,
  decorId: DecorId,
): { nextSave: SaveData; action: 'equipped' | 'purchased_and_equipped' | 'insufficient_coins' } {
  const item = DECOR_ITEMS.find((d) => d.id === decorId);
  if (!item) {
    return { nextSave: save, action: 'insufficient_coins' };
  }

  const isOwned = save.ownedDecor.includes(decorId);
  if (isOwned) {
    return {
      nextSave: {
        ...save,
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

  return {
    nextSave: {
      ...save,
      coins: save.coins - item.price,
      ownedDecor: [...save.ownedDecor, decorId],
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
): CustomerOrder {
  const candidates = CHARACTER_LIST.filter(
    (c) => !existingCharacterIds.includes(c.id),
  );
  const pool = candidates.length > 0 ? candidates : CHARACTER_LIST;
  const chosenChar = pool[Math.floor(rng() * pool.length)];

  const validRecipes = unlockedRecipes.length > 0 ? unlockedRecipes : INITIAL_SAVE_DATA.unlockedRecipes;
  // 40% chance they crave their favorite if unlocked
  const canCraveFav = validRecipes.includes(chosenChar.favoriteRecipe);
  const recipeId =
    canCraveFav && rng() < 0.4
      ? chosenChar.favoriteRecipe
      : validRecipes[Math.floor(rng() * validRecipes.length)];

  const maxPatience = 100;
  return {
    instanceId: `cust_${Date.now()}_${slotIndex}_${Math.floor(rng() * 10000)}`,
    slotIndex,
    characterId: chosenChar.id,
    recipeId,
    patience: maxPatience,
    maxPatience,
    mood: 'waiting',
  };
}

export function loadSaveData(storage: Pick<Storage, 'getItem'> | null): SaveData {
  if (!storage) return cloneInitialSave();
  try {
    const raw = storage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return cloneInitialSave();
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
      unlockedRecipes: Array.isArray(parsed.unlockedRecipes) && parsed.unlockedRecipes.length > 0
        ? parsed.unlockedRecipes
        : [...INITIAL_SAVE_DATA.unlockedRecipes],
      discoveredRecipes: Array.isArray(parsed.discoveredRecipes)
        ? parsed.discoveredRecipes
        : [],
      friendships: {
        mimi: parsed.friendships?.mimi ?? { points: 0, level: 1 },
        pochin: parsed.friendships?.pochin ?? { points: 0, level: 1 },
        kuromi: parsed.friendships?.kuromi ?? { points: 0, level: 1 },
        keropi: parsed.friendships?.keropi ?? { points: 0, level: 1 },
        pingu: parsed.friendships?.pingu ?? { points: 0, level: 1 },
      },
      ownedDecor: Array.isArray(parsed.ownedDecor) && parsed.ownedDecor.length > 0
        ? parsed.ownedDecor
        : [...INITIAL_SAVE_DATA.ownedDecor],
      equippedDecor: {
        wallpaper: parsed.equippedDecor?.wallpaper ?? 'rosa',
        plant: parsed.equippedDecor?.plant ?? 'ninguna',
        table: parsed.equippedDecor?.table ?? 'madera',
        music: parsed.equippedDecor?.music ?? 'clasica',
      },
      muted: Boolean(parsed.muted),
    };
    return ensureTodayQuests(baseSave);
  } catch {
    return cloneInitialSave();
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

function cloneInitialSave(): SaveData {
  return ensureTodayQuests({
    ...INITIAL_SAVE_DATA,
    unlockedRecipes: [...INITIAL_SAVE_DATA.unlockedRecipes],
    discoveredRecipes: [...INITIAL_SAVE_DATA.discoveredRecipes],
    friendships: {
      mimi: { ...INITIAL_SAVE_DATA.friendships.mimi },
      pochin: { ...INITIAL_SAVE_DATA.friendships.pochin },
      kuromi: { ...INITIAL_SAVE_DATA.friendships.kuromi },
      keropi: { ...INITIAL_SAVE_DATA.friendships.keropi },
      pingu: { ...INITIAL_SAVE_DATA.friendships.pingu },
    },
    ownedDecor: [...INITIAL_SAVE_DATA.ownedDecor],
    equippedDecor: { ...INITIAL_SAVE_DATA.equippedDecor },
  });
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
  const fresh = ensureTodayQuests(cloneInitialSave(), dateKey);
  persistSaveData(storage, fresh);
  return fresh;
}
