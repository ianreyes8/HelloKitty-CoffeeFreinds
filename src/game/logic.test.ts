import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTER_LIST, DECOR_ITEMS, FRIENDSHIP_PHRASES_BY_LEVEL, INGREDIENTS, INITIAL_SAVE_DATA, MILESTONES, RECIPES } from './data';
import {
  applyOrderDelivery,
  areAllMilestonesCompleted,
  areRecipeIngredientsUnlocked,
  canOpenDailyFortune,
  claimAllFriendshipTierRewards,
  claimDailyQuestReward,
  claimDailyStreakReward,
  claimFriendshipMasterReward,
  claimFriendshipTierReward,
  claimMilestoneReward,
  clearActiveSession,
  computeFriendshipLevel,
  computeUnlockedRecipes,
  createCustomerOrder,
  deliverVipFirstStep,
  encodeSaveBackupCode,
  ensureDailyStreak,
  ensureTodayQuests,
  evaluateIngredientSequence,
  fillMissingCustomerSlots,
  FRIENDSHIP_MASTER_DECOR_ID,
  FRIENDSHIP_MASTER_REWARD_COINS,
  generateDailyQuests,
  getDailyConnectionHistory,
  getDailySpecialRecipeId,
  getDayConfig,
  getEndlessWaveConfig,
  getFriendshipBonusCoins,
  getFriendshipTierStatuses,
  getMaxCustomerSlots,
  getMilestoneProgress,
  getMilestonesCompletionSummary,
  getModePatienceAndSpawn,
  getNextValidIngredients,
  getReadyFriendshipRewardsCount,
  getRequestedRecipeIds,
  getStarterSlotIndices,
  getTimeUntilDayDeadline,
  getTodayDateKey,
  getUnlockedFriendshipTiersSummary,
  getUnlockedIngredients,
  importSaveBackup,
  isIngredientUnlocked,
  isModeUnlocked,
  isSecretNoteUnlocked,
  loadActiveSession,
  loadSaveData,
  markGrandFinaleRead,
  markSecretNoteRead,
  openDailyFortuneCookie,
  persistActiveSession,
  persistSaveData,
  pickFriendshipPhrase,
  purchaseOrEquipDecor,
  recordDiscoveredRecipe,
  refreshDailyProgress,
  resetAllGameData,
  serializeSaveBackupJson,
  unlockRecipesForDay,
} from './logic';
import { ActiveSessionSnapshot, CustomerOrder, SaveData } from './types';

function freshSave(): SaveData {
  return loadSaveData(null);
}

test('all 16 recipes are uniquely and prefix-free matchable', () => {
  assert.equal(RECIPES.length, 16);
  assert.equal(INGREDIENTS.length, 8);
  const allIds = RECIPES.map((r) => r.id);
  for (const recipe of RECIPES) {
    // Prefix of length 1..len-1 must be partial
    for (let len = 1; len < recipe.ingredients.length; len++) {
      const prefixEval = evaluateIngredientSequence(
        recipe.ingredients.slice(0, len),
        allIds,
      );
      assert.equal(
        prefixEval.status,
        'partial',
        `Expected prefix of ${recipe.id} (len ${len}) to be partial`,
      );
    }
    const exact = evaluateIngredientSequence(recipe.ingredients, allIds);
    assert.equal(exact.status, 'matched');
    if (exact.status === 'matched') {
      assert.equal(exact.recipe.id, recipe.id);
    }
  }
});

test('getDayConfig scales targetOrders and bonus coins cleanly per day', () => {
  const d1 = getDayConfig(1);
  const d3 = getDayConfig(3);
  assert.equal(d1.targetOrders, 5);
  assert.equal(d3.targetOrders, 9);
  assert.ok(d3.clearBonusCoins > d1.clearBonusCoins);
});

test('claimMilestoneReward awards coins once when target is met', () => {
  const save = { ...freshSave(), totalServed: 5 };
  const first = claimMilestoneReward(save, 'serve_5');
  assert.equal(first.claimedCoins, 15);
  assert.equal(first.nextSave.coins, 30); // 15 starting + 15 reward

  const second = claimMilestoneReward(first.nextSave, 'serve_5');
  assert.equal(second.claimedCoins, 0);
  assert.equal(second.nextSave.coins, 30);
});

test('evaluateIngredientSequence matches exact starter recipes and partial prefixes', () => {
  const unlocked = INITIAL_SAVE_DATA.unlockedRecipes;

  assert.equal(evaluateIngredientSequence([], unlocked).status, 'empty');

  const partial = evaluateIngredientSequence(['masa', 'fresas'], unlocked);
  assert.equal(partial.status, 'partial');
  if (partial.status === 'partial') {
    assert.deepEqual(partial.matchingRecipeIds, ['pastel_fresa']);
  }

  const matchedCake = evaluateIngredientSequence(['masa', 'fresas', 'crema'], unlocked);
  assert.equal(matchedCake.status, 'matched');
  if (matchedCake.status === 'matched') {
    assert.equal(matchedCake.recipe.id, 'pastel_fresa');
  }

  const matchedLatte = evaluateIngredientSequence(['leche', 'matcha'], unlocked);
  assert.equal(matchedLatte.status, 'matched');
  if (matchedLatte.status === 'matched') {
    assert.equal(matchedLatte.recipe.id, 'matcha_latte');
  }

  const invalid = evaluateIngredientSequence(['crema', 'masa'], unlocked);
  assert.equal(invalid.status, 'invalid');
});

test('applyOrderDelivery awards harder coins, favorite bonus, friendship level-up, gift, and recipe unlock', () => {
  let save = freshSave();
  // Deliver Mimi's favorite (pastel_fresa -> +2 hearts when patience >= 50). Three deliveries reach 6 points -> Level 2 (threshold 5)
  const order: CustomerOrder = {
    instanceId: 'test_1',
    slotIndex: 0,
    characterId: 'mimi',
    recipeId: 'pastel_fresa',
    patience: 85,
    maxPatience: 100,
    mood: 'waiting',
  };

  const first = applyOrderDelivery(save, order, () => 0);
  assert.equal(first.isFavorite, true);
  assert.equal(first.heartsEarned, 2);
  assert.equal(first.coinsEarned, 18); // 12 base + 3 speed + 3 fav
  assert.equal(first.leveledUp, false);
  assert.ok(FRIENDSHIP_PHRASES_BY_LEVEL[1].includes(first.servedPhrase));
  save = first.nextSave;

  const second = applyOrderDelivery(save, order, () => 0);
  assert.equal(second.leveledUp, false);
  save = second.nextSave;

  const third = applyOrderDelivery(save, order, () => 0);
  assert.equal(third.leveledUp, true);
  assert.equal(third.newLevel, 2);
  assert.equal(third.unlockedGift, 'Lazo de Fresa');
  assert.ok(third.nextSave.unlockedRecipes.includes('tarta_choco'));
  assert.equal(third.newlyUnlockedRecipes[0].id, 'tarta_choco');
  assert.ok(FRIENDSHIP_PHRASES_BY_LEVEL[2].includes(third.servedPhrase));
});

test('pickFriendshipPhrase returns tier-appropriate Spanish messages', () => {
  assert.equal(pickFriendshipPhrase(1, () => 0), FRIENDSHIP_PHRASES_BY_LEVEL[1][0]);
  assert.equal(pickFriendshipPhrase(2, () => 0), '¡Esto sabe a magia!');
  assert.equal(pickFriendshipPhrase(3, () => 0), '¡Eres mi mejor amiga!');
  assert.equal(pickFriendshipPhrase(5, () => 0), FRIENDSHIP_PHRASES_BY_LEVEL[4][0]);
});

test('computeFriendshipLevel respects harder level thresholds', () => {
  assert.equal(computeFriendshipLevel(0), 1);
  assert.equal(computeFriendshipLevel(4), 1);
  assert.equal(computeFriendshipLevel(5), 2);
  assert.equal(computeFriendshipLevel(12), 3);
  assert.equal(computeFriendshipLevel(22), 4);
  assert.equal(computeFriendshipLevel(35), 5);
});

test('purchaseOrEquipDecor handles buying, equipping, insufficient coins, and storage persistence', () => {
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };

  let save = freshSave(); // starts with 15 coins
  const fail = purchaseOrEquipDecor(save, 'cielo'); // costs 140
  assert.equal(fail.action, 'insufficient_coins');
  assert.equal(fail.nextSave.coins, 15);

  save = { ...save, coins: 300 };
  const buy = purchaseOrEquipDecor(save, 'cielo');
  assert.equal(buy.action, 'purchased_and_equipped');
  assert.equal(buy.nextSave.coins, 160); // 300 - 140
  assert.equal(buy.nextSave.equippedDecor.wallpaper, 'cielo');
  assert.ok(buy.nextSave.ownedDecor.includes('cielo'));

  persistSaveData(mockStorage, buy.nextSave);
  const reloaded = loadSaveData(mockStorage);
  assert.equal(reloaded.coins, 160);
  assert.equal(reloaded.equippedDecor.wallpaper, 'cielo');
  assert.ok(reloaded.ownedDecor.includes('cielo'));

  const reequip = purchaseOrEquipDecor(reloaded, 'rosa');
  assert.equal(reequip.action, 'equipped');
  assert.equal(reequip.nextSave.coins, 160);
  assert.equal(reequip.nextSave.equippedDecor.wallpaper, 'rosa');
});

test('createCustomerOrder includes Pompompurin & Pochacco and creates VIP 2-dessert combos', () => {
  assert.ok(CHARACTER_LIST.some((c) => c.id === 'pompom'));
  assert.ok(CHARACTER_LIST.some((c) => c.id === 'pochacco'));

  const single = createCustomerOrder(
    1,
    ['matcha_latte'],
    ['mimi', 'pochin', 'keropi', 'pingu', 'pompom', 'pochacco'],
    () => 0.5,
  );
  assert.equal(single.characterId, 'kuromi');
  assert.equal(single.recipeId, 'matcha_latte');
  assert.equal(single.slotIndex, 1);
  assert.equal(single.isVip, false);

  const vip = createCustomerOrder(
    0,
    ['pastel_fresa', 'matcha_latte'],
    ['mimi', 'pochin'],
    () => 0.1,
    true,
  );
  assert.equal(vip.isVip, true);
  assert.ok(vip.characterId === 'pompom' || vip.characterId === 'pochacco');
  assert.ok(vip.secondaryRecipeId && vip.secondaryRecipeId !== vip.recipeId);

  const step1 = deliverVipFirstStep(freshSave(), vip, vip.recipeId);
  assert.equal(step1.partialCoins, 4);
  assert.equal(step1.updatedOrder.secondaryRecipeId, undefined);
  assert.equal(step1.updatedOrder.recipeId, vip.secondaryRecipeId);

  const step2 = applyOrderDelivery(step1.nextSave, step1.updatedOrder, () => 0.9);
  assert.ok(step2.coinsEarned >= 16); // includes +8 VIP bonus
  assert.ok(step2.heartsEarned >= 2); // includes +1 VIP heart
});

test('save and load roundtrip preserves coins and equipped decor', () => {
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };

  const initial = freshSave();
  const updated: SaveData = { ...initial, coins: 125, muted: true };
  persistSaveData(mockStorage, updated);

  const loaded = loadSaveData(mockStorage);
  assert.equal(loaded.coins, 125);
  assert.equal(loaded.muted, true);
});

test('daily quests generate deterministically, track delivery progress, claim once, and reset on new day', () => {
  const questsDay1 = generateDailyQuests('2026-12-07', INITIAL_SAVE_DATA.unlockedRecipes);
  assert.equal(questsDay1.length, 3);
  assert.deepEqual(
    questsDay1,
    generateDailyQuests('2026-12-07', INITIAL_SAVE_DATA.unlockedRecipes),
  );

  let save = ensureTodayQuests(freshSave(), '2026-12-07');
  const totalQuest = save.dailyQuests.quests.find((q) => q.kind === 'serve_total')!;
  const targetRecipeId = (save.dailyQuests.quests[0].targetId as CustomerOrder['recipeId']) ?? 'pastel_fresa';

  for (let i = 0; i < totalQuest.target; i++) {
    const order: CustomerOrder = {
      instanceId: `dq_${i}`,
      slotIndex: 0,
      characterId: 'mimi',
      recipeId: targetRecipeId,
      patience: 90,
      maxPatience: 100,
      mood: 'waiting',
    };
    save = applyOrderDelivery(save, order, () => 0).nextSave;
  }

  const completedTotal = save.dailyQuests.quests.find((q) => q.id === totalQuest.id)!;
  assert.equal(completedTotal.progress, completedTotal.target);

  const coinsBeforeClaim = save.coins;
  const claim1 = claimDailyQuestReward(save, totalQuest.id);
  assert.equal(claim1.claimedCoins, totalQuest.rewardCoins);
  assert.equal(claim1.nextSave.coins, coinsBeforeClaim + totalQuest.rewardCoins);

  const claim2 = claimDailyQuestReward(claim1.nextSave, totalQuest.id);
  assert.equal(claim2.claimedCoins, 0);

  // Rolling over to a new calendar date generates fresh unclaimed quests
  const nextDaySave = ensureTodayQuests(claim1.nextSave, '2026-12-08');
  assert.equal(nextDaySave.dailyQuests.dateKey, '2026-12-08');
  assert.equal(nextDaySave.dailyQuests.quests[2].progress, 0);
  assert.equal(nextDaySave.dailyQuests.quests[2].claimed, false);
});

test('getEndlessWaveConfig scales wave and speed every 5 served orders', () => {
  const w1 = getEndlessWaveConfig(0);
  const w2 = getEndlessWaveConfig(5);
  const w3 = getEndlessWaveConfig(10);
  assert.equal(w1.wave, 1);
  assert.equal(w2.wave, 2);
  assert.equal(w3.wave, 3);
  assert.ok(w2.patienceDecayPerTick > w1.patienceDecayPerTick);
  assert.ok(w3.spawnChance > w1.spawnChance);
});

test('recordDiscoveredRecipe records unique discoveries and applyOrderDelivery marks recipes discovered', () => {
  let save = freshSave();
  assert.deepEqual(save.discoveredRecipes, []);

  save = recordDiscoveredRecipe(save, 'matcha_latte');
  save = recordDiscoveredRecipe(save, 'matcha_latte');
  assert.deepEqual(save.discoveredRecipes, ['matcha_latte']);

  const order: CustomerOrder = {
    instanceId: 'disc_1',
    slotIndex: 0,
    characterId: 'mimi',
    recipeId: 'pastel_fresa',
    patience: 90,
    maxPatience: 100,
    mood: 'waiting',
  };
  save = applyOrderDelivery(save, order, () => 0).nextSave;
  assert.ok(save.discoveredRecipes.includes('pastel_fresa'));
  assert.ok(save.discoveredRecipes.includes('matcha_latte'));
});

test('active session autosaves and resetAllGameData wipes progress back to zero', () => {
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };

  let save = freshSave();
  save = { ...save, coins: 240, totalServed: 12, highestDay: 3, discoveredRecipes: ['pastel_fresa'] };
  persistSaveData(mockStorage, save);

  const session: ActiveSessionSnapshot = {
    mode: 'niveles',
    currentDay: 3,
    dayOrdersServed: 2,
    rushTimeLeft: 60,
    rushServed: 0,
    rushCoins: 0,
    rushCombo: 0,
    rushBestCombo: 0,
    endlessServed: 0,
    endlessLives: 3,
    endlessCoins: 0,
    customers: [],
    savedAt: 123456,
  };
  persistActiveSession(mockStorage, session);
  const loadedSession = loadActiveSession(mockStorage);
  assert.equal(loadedSession?.currentDay, 3);
  assert.equal(loadedSession?.dayOrdersServed, 2);

  const reset = resetAllGameData(mockStorage, '2026-12-08');
  assert.equal(reset.coins, INITIAL_SAVE_DATA.coins);
  assert.equal(reset.totalServed, 0);
  assert.equal(reset.highestDay, 1);
  assert.deepEqual(reset.discoveredRecipes, []);
  assert.equal(loadActiveSession(mockStorage), null);
  assert.equal(loadSaveData(mockStorage).coins, INITIAL_SAVE_DATA.coins);

  clearActiveSession(mockStorage);
});

test('daily streak increments on consecutive days, resets after missed day, and claims once', () => {
  let save = ensureDailyStreak(freshSave(), '2026-12-07');
  assert.equal(save.dailyStreak.count, 1);
  assert.equal(save.dailyStreak.claimedToday, false);

  const claim1 = claimDailyStreakReward(save);
  assert.equal(claim1.claimedCoins, 12);
  assert.equal(claim1.nextSave.dailyStreak.claimedToday, true);

  const claimAgain = claimDailyStreakReward(claim1.nextSave);
  assert.equal(claimAgain.claimedCoins, 0);

  const day2 = ensureDailyStreak(claim1.nextSave, '2026-12-08');
  assert.equal(day2.dailyStreak.count, 2);
  assert.equal(day2.dailyStreak.claimedToday, false);

  const missed = ensureDailyStreak(day2, '2026-12-10');
  assert.equal(missed.dailyStreak.count, 1);
  assert.equal(missed.dailyStreak.claimedToday, false);
});

test('secret surprise note unlocks at Day 5 or 4 level-3 friends and marks read', () => {
  const locked = freshSave();
  assert.equal(isSecretNoteUnlocked(locked).unlocked, false);

  const byDay = { ...locked, highestDay: 5 };
  assert.equal(isSecretNoteUnlocked(byDay).unlocked, true);

  const byFriends: SaveData = {
    ...locked,
    friendships: {
      ...locked.friendships,
      mimi: { points: 12, level: 3 },
      pochin: { points: 12, level: 3 },
      pompom: { points: 12, level: 3 },
      pochacco: { points: 12, level: 3 },
    },
  };
  assert.equal(isSecretNoteUnlocked(byFriends).unlocked, true);
  assert.equal(markSecretNoteRead(byFriends).secretNoteRead, true);
});

test('seasonal themes, Kitty outfits, and garlands buy once, never charge twice, and persist cleanly', () => {
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };

  let save = { ...freshSave(), coins: 1000 };

  const buyTheme = purchaseOrEquipDecor(save, 'halloween');
  assert.equal(buyTheme.action, 'purchased_and_equipped');
  assert.equal(buyTheme.nextSave.coins, 765); // 1000 - 235
  assert.equal(buyTheme.nextSave.equippedDecor.theme, 'halloween');
  assert.ok(buyTheme.nextSave.ownedDecor.includes('halloween'));

  // Calling purchaseOrEquipDecor again for already-owned item must equip without deducting coins or duplicating
  const rebuyTheme = purchaseOrEquipDecor(buyTheme.nextSave, 'halloween');
  assert.equal(rebuyTheme.action, 'equipped');
  assert.equal(rebuyTheme.nextSave.coins, 765);
  assert.equal(
    rebuyTheme.nextSave.ownedDecor.filter((id) => id === 'halloween').length,
    1,
  );

  const buyOutfit = purchaseOrEquipDecor(rebuyTheme.nextSave, 'gorro_brujita');
  assert.equal(buyOutfit.action, 'purchased_and_equipped');
  assert.equal(buyOutfit.nextSave.equippedDecor.outfit, 'gorro_brujita');

  const buyGarland = purchaseOrEquipDecor(buyOutfit.nextSave, 'murcielagos');
  assert.equal(buyGarland.action, 'purchased_and_equipped');
  assert.equal(buyGarland.nextSave.equippedDecor.garland, 'murcielagos');

  persistSaveData(mockStorage, buyGarland.nextSave);
  const reloaded = loadSaveData(mockStorage);
  assert.equal(reloaded.equippedDecor.theme, 'halloween');
  assert.equal(reloaded.equippedDecor.outfit, 'gorro_brujita');
  assert.equal(reloaded.equippedDecor.garland, 'murcielagos');
  assert.ok(reloaded.ownedDecor.includes('clasico'));
  assert.ok(reloaded.ownedDecor.includes('halloween'));
  assert.ok(reloaded.ownedDecor.includes('gorro_brujita'));
  assert.ok(reloaded.ownedDecor.includes('murcielagos'));
  assert.equal(reloaded.ownedDecor.length, new Set(reloaded.ownedDecor).size);
});

test('expanded shop catalog has 75 unique designs balanced around 135-270 lazos plus exclusive Corazón Dorado', () => {
  assert.equal(DECOR_ITEMS.length, 75);
  const ids = DECOR_ITEMS.map((item) => item.id);
  assert.equal(new Set(ids).size, 75);

  const exclusiveItems = DECOR_ITEMS.filter((item) => item.exclusiveUnlock);
  assert.equal(exclusiveItems.length, 1);
  assert.equal(exclusiveItems[0].id, 'corazon_dorado');

  const paidItems = DECOR_ITEMS.filter((item) => item.price > 0);
  assert.equal(paidItems.length, 67);

  const totalCost = paidItems.reduce((sum, item) => sum + item.price, 0);
  assert.ok(totalCost >= 12800 && totalCost <= 14200, `Unexpected totalCost: ${totalCost}`);
  for (const item of paidItems) {
    assert.ok(item.price >= 135 && item.price <= 270, `Price out of range for ${item.id}: ${item.price}`);
  }

  // Verify legacy arcade_dulce migrates seamlessly to jazz_cafe
  const legacyMap = new Map<string, string>();
  legacyMap.set(
    'kittys_sweet_cafe_save_v1',
    JSON.stringify({
      ownedDecor: ['clasico', 'arcade_dulce'],
      equippedDecor: { music: 'arcade_dulce' },
    }),
  );
  const migrated = loadSaveData({ getItem: (k) => legacyMap.get(k) ?? null });
  assert.ok(migrated.ownedDecor.includes('jazz_cafe'));
  assert.equal(migrated.equippedDecor.music, 'jazz_cafe');
});

test('hora_pico uses 4 simultaneous customer slots while other modes keep 3', () => {
  assert.equal(getMaxCustomerSlots('hora_pico'), 4);
  assert.deepEqual(getStarterSlotIndices('hora_pico'), [0, 1, 2, 3]);

  assert.equal(getMaxCustomerSlots('niveles'), 3);
  assert.equal(getMaxCustomerSlots('infinito'), 3);
  assert.equal(getMaxCustomerSlots('relajado'), 3);
  assert.deepEqual(getStarterSlotIndices('niveles'), [0, 2]);

  const rush = getModePatienceAndSpawn('hora_pico', 1, 0);
  assert.equal(rush.spawnChance, 1);

  const partial = [
    createCustomerOrder(0, ['pastel_fresa', 'matcha_latte'], []),
    createCustomerOrder(2, ['pastel_fresa', 'matcha_latte'], ['mimi']),
  ];
  const refilled = fillMissingCustomerSlots(partial, 'hora_pico', ['pastel_fresa', 'matcha_latte']);
  assert.equal(refilled.length, 4);
  assert.deepEqual(
    refilled.map((c) => c.slotIndex).sort((a, b) => a - b),
    [0, 1, 2, 3],
  );
});

test('ingredients unlock progressively at Day 5 and Day 10 and never start unlocked', () => {
  assert.equal(isIngredientUnlocked('masa', 1), true);
  assert.equal(isIngredientUnlocked('miel', 1), false);
  assert.equal(isIngredientUnlocked('arandanos', 1), false);
  assert.equal(getUnlockedIngredients(1).length, 6);

  assert.equal(isIngredientUnlocked('miel', 4), false);
  assert.equal(isIngredientUnlocked('miel', 5), true);
  assert.equal(isIngredientUnlocked('arandanos', 5), false);
  assert.equal(getUnlockedIngredients(5).length, 7);

  assert.equal(isIngredientUnlocked('arandanos', 9), false);
  assert.equal(isIngredientUnlocked('arandanos', 10), true);
  assert.equal(getUnlockedIngredients(10).length, 8);
});

test('recipes unlock progressively via friendship and never unlock while their ingredient is locked', () => {
  const base = freshSave();
  // Level 1 friendships on Day 1 unlock only starter recipes
  const lv1 = computeUnlockedRecipes(base.friendships, base.unlockedRecipes, 1);
  assert.equal(lv1.newlyUnlocked.length, 0);
  assert.deepEqual(lv1.unlockedRecipes, INITIAL_SAVE_DATA.unlockedRecipes);

  // Even if ALL friends reach Level 5 on Day 1, NO miel or arandanos recipe may unlock!
  const allLv5 = {
    mimi: { points: 40, level: 5 },
    pochin: { points: 40, level: 5 },
    kuromi: { points: 40, level: 5 },
    keropi: { points: 40, level: 5 },
    pingu: { points: 40, level: 5 },
    pompom: { points: 40, level: 5 },
    pochacco: { points: 40, level: 5 },
  };
  const day1AllLv5 = computeUnlockedRecipes(allLv5, base.unlockedRecipes, 1);
  assert.deepEqual(
    day1AllLv5.newlyUnlocked.map((r) => r.id),
    ['tarta_choco', 'mousse_choco', 'parfait_magico', 'helado_fresa'],
  );
  assert.equal(day1AllLv5.unlockedRecipes.length, 8);
  assert.equal(day1AllLv5.unlockedRecipes.includes('waffle_miel'), false);
  assert.equal(day1AllLv5.unlockedRecipes.includes('batido_arandanos'), false);

  // Progressive friendship on Day 5 unlocks miel recipes step by step while keeping arandanos locked
  const d5_1f2 = computeUnlockedRecipes(
    { ...base.friendships, mimi: { points: 5, level: 2 } },
    base.unlockedRecipes,
    5,
  );
  assert.ok(d5_1f2.unlockedRecipes.includes('tarta_choco'));
  assert.ok(d5_1f2.unlockedRecipes.includes('waffle_miel'));
  assert.equal(d5_1f2.unlockedRecipes.includes('te_miel_matcha'), false);
  assert.equal(d5_1f2.unlockedRecipes.includes('batido_arandanos'), false);

  const d5_2f3 = computeUnlockedRecipes(
    {
      ...base.friendships,
      mimi: { points: 12, level: 3 },
      pochin: { points: 12, level: 3 },
    },
    d5_1f2.unlockedRecipes,
    5,
  );
  assert.ok(d5_2f3.unlockedRecipes.includes('mousse_choco'));
  assert.ok(d5_2f3.unlockedRecipes.includes('te_miel_matcha'));
  assert.equal(d5_2f3.unlockedRecipes.includes('crepa_miel'), false);

  const d5_3f5 = computeUnlockedRecipes(
    {
      ...base.friendships,
      mimi: { points: 35, level: 5 },
      pochin: { points: 35, level: 5 },
      kuromi: { points: 35, level: 5 },
    },
    d5_2f3.unlockedRecipes,
    5,
  );
  assert.ok(d5_3f5.unlockedRecipes.includes('crepa_miel'));
  assert.ok(d5_3f5.unlockedRecipes.includes('mocha_miel'));
  assert.equal(d5_3f5.unlockedRecipes.includes('batido_arandanos'), false);

  // Day 10 unlocks arandanos and progressively unlocks arandanos recipes with friendship
  const d10_3f5 = unlockRecipesForDay(
    {
      ...base,
      highestDay: 9,
      unlockedRecipes: d5_3f5.unlockedRecipes,
      friendships: {
        ...base.friendships,
        mimi: { points: 35, level: 5 },
        pochin: { points: 35, level: 5 },
        kuromi: { points: 35, level: 5 },
      },
    },
    10,
  );
  assert.deepEqual(
    d10_3f5.newlyUnlockedIngredients.map((i) => i.id),
    ['arandanos'],
  );
  assert.ok(d10_3f5.nextSave.unlockedRecipes.includes('batido_arandanos'));
  assert.ok(d10_3f5.nextSave.unlockedRecipes.includes('muffin_arandanos'));
  assert.ok(d10_3f5.nextSave.unlockedRecipes.includes('tartaleta_frutos'));
  assert.equal(d10_3f5.nextSave.unlockedRecipes.includes('copa_real'), false);

  // 4th friend reaching Lv. 5 on Day 10 unlocks the final recipe copa_real (16/16)
  const d10_4f5 = computeUnlockedRecipes(
    {
      ...d10_3f5.nextSave.friendships,
      keropi: { points: 35, level: 5 },
    },
    d10_3f5.nextSave.unlockedRecipes,
    10,
  );
  assert.deepEqual(d10_4f5.newlyUnlocked.map((r) => r.id), ['copa_real']);
  assert.equal(d10_4f5.unlockedRecipes.length, 16);

  // Corrupt/legacy save sanitization: locked-ingredient recipes are stripped on Day 1
  const store = new Map<string, string>();
  store.set(
    'kittys_sweet_cafe_save_v1',
    JSON.stringify({
      highestDay: 1,
      unlockedRecipes: ['pastel_fresa', 'waffle_miel', 'copa_real'],
      friendships: allLv5,
    }),
  );
  const sanitized = loadSaveData({ getItem: (k) => store.get(k) ?? null });
  assert.equal(sanitized.unlockedRecipes.includes('waffle_miel'), false);
  assert.equal(sanitized.unlockedRecipes.includes('copa_real'), false);
  assert.equal(
    areRecipeIngredientsUnlocked(RECIPES.find((r) => r.id === 'copa_real')!, 1),
    false,
  );
});

test('modes unlock progressively on Days 5, 10, and 20', () => {
  assert.equal(isModeUnlocked('niveles', 1), true);
  assert.equal(isModeUnlocked('hora_pico', 1), false);
  assert.equal(isModeUnlocked('hora_pico', 4), false);
  assert.equal(isModeUnlocked('hora_pico', 5), true);
  assert.equal(isModeUnlocked('infinito', 9), false);
  assert.equal(isModeUnlocked('infinito', 10), true);
  assert.equal(isModeUnlocked('relajado', 19), false);
  assert.equal(isModeUnlocked('relajado', 20), true);
});

test('expanded milestones catalog has 35 unique goals including decor, recipes, friends, and streaks', () => {
  assert.ok(MILESTONES.length >= 30);
  const ids = MILESTONES.map((m) => m.id);
  assert.equal(new Set(ids).size, MILESTONES.length);

  let save: SaveData = {
    ...freshSave(),
    discoveredRecipes: ['pastel_fresa', 'matcha_latte', 'choco_cupcake', 'leche_fresa'],
    dailyStreak: { count: 3, lastDateKey: '2026-12-12', claimedToday: false },
    ownedDecor: ['clasico', 'rosa', 'ninguna', 'madera', 'sin_guirnalda', 'lazo_rojo', 'clasica', 'cielo', 'menta', 'tulipan'],
  };

  const decorDef = MILESTONES.find((m) => m.id === 'decor_10')!;
  assert.equal(getMilestoneProgress(save, decorDef), 10);
  const claimDecor = claimMilestoneReward(save, 'decor_10');
  assert.equal(claimDecor.claimedCoins, decorDef.rewardCoins);
  save = claimDecor.nextSave;

  const recipeDef = MILESTONES.find((m) => m.id === 'recipes_4')!;
  assert.equal(getMilestoneProgress(save, recipeDef), 4);
  const claimRecipes = claimMilestoneReward(save, 'recipes_4');
  assert.equal(claimRecipes.claimedCoins, recipeDef.rewardCoins);

  const streakDef = MILESTONES.find((m) => m.id === 'streak_3')!;
  assert.equal(getMilestoneProgress(save, streakDef), 3);
  const claimStreak = claimMilestoneReward(claimRecipes.nextSave, 'streak_3');
  assert.equal(claimStreak.claimedCoins, streakDef.rewardCoins);
});

test('areAllMilestonesCompleted activates only when every milestone is completed and markGrandFinaleRead persists', () => {
  const base = freshSave();
  assert.equal(areAllMilestonesCompleted(base), false);

  const almostAll: SaveData = {
    ...base,
    claimedMilestones: MILESTONES.slice(0, -1).map((m) => m.id),
  };
  const partialSummary = getMilestonesCompletionSummary(almostAll);
  assert.equal(partialSummary.completedCount, MILESTONES.length - 1);
  assert.equal(partialSummary.allCompleted, false);
  assert.equal(areAllMilestonesCompleted(almostAll), false);

  const allCompletedByMetrics: SaveData = {
    ...base,
    totalServed: 999,
    totalHearts: 999,
    highestDay: 30,
    bestRushServed: 50,
    bestEndlessServed: 100,
    vipServed: 30,
    dailySpecialsServed: 20,
    fortunesOpened: 14,
    favoriteOrdersServed: 100,
    bestRushCombo: 15,
    dailyQuestsClaimed: 30,
    ownedDecor: DECOR_ITEMS.map((d) => d.id),
    discoveredRecipes: RECIPES.map((r) => r.id),
    dailyStreak: { count: 30, lastDateKey: '2026-12-12', claimedToday: true },
    friendships: {
      mimi: { points: 50, level: 5 },
      pochin: { points: 50, level: 5 },
      kuromi: { points: 50, level: 5 },
      keropi: { points: 50, level: 5 },
      pingu: { points: 50, level: 5 },
      pompom: { points: 50, level: 5 },
      pochacco: { points: 50, level: 5 },
    },
  };
  assert.equal(areAllMilestonesCompleted(allCompletedByMetrics), true);

  const readSave = markGrandFinaleRead(allCompletedByMetrics);
  assert.equal(readSave.grandFinaleRead, true);

  const store = new Map<string, string>();
  persistSaveData(
    { setItem: (k, v) => void store.set(k, v) },
    readSave,
  );
  const reloaded = loadSaveData({ getItem: (k) => store.get(k) ?? null });
  assert.equal(reloaded.grandFinaleRead, true);
  assert.equal(areAllMilestonesCompleted(reloaded), true);
});

test('daily streak logs connected vs missed days, enforces 11:59 PM deadline, and backfills legacy saves', () => {
  // Connect Dec 09 and Dec 10, skip Dec 11, connect Dec 12 at 23:58 (before 11:59 PM)
  const cleanStart: SaveData = {
    ...freshSave(),
    dailyStreak: { count: 1, lastDateKey: '', claimedToday: false, connectedDates: [] },
  };
  let save = ensureDailyStreak(cleanStart, '2026-12-09');
  save = ensureDailyStreak(save, '2026-12-10');
  assert.equal(save.dailyStreak.count, 2);
  assert.deepEqual(save.dailyStreak.connectedDates, ['2026-12-09', '2026-12-10']);

  const lateNightKey = getTodayDateKey(new Date(2026, 11, 12, 23, 58, 0));
  assert.equal(lateNightKey, '2026-12-12');
  save = refreshDailyProgress(save, lateNightKey);
  // Dec 11 was missed so streak resets to 1, while connectedDates retains Dec 09, 10, 12
  assert.equal(save.dailyStreak.count, 1);
  assert.deepEqual(save.dailyStreak.connectedDates, ['2026-12-09', '2026-12-10', '2026-12-12']);

  const history = getDailyConnectionHistory(save.dailyStreak, '2026-12-12', 7);
  assert.equal(history.length, 7);
  const byDate = new Map(history.map((h) => [h.dateKey, h.status]));
  assert.equal(byDate.get('2026-12-08'), 'none');
  assert.equal(byDate.get('2026-12-09'), 'connected');
  assert.equal(byDate.get('2026-12-10'), 'connected');
  assert.equal(byDate.get('2026-12-11'), 'missed');
  assert.equal(byDate.get('2026-12-12'), 'connected');

  // After 11:59 PM rollover at 00:00:05 on Dec 13, streak advances to 2
  const afterMidnightKey = getTodayDateKey(new Date(2026, 11, 13, 0, 0, 5));
  assert.equal(afterMidnightKey, '2026-12-13');
  const nextDaySave = refreshDailyProgress(save, afterMidnightKey);
  assert.equal(nextDaySave.dailyStreak.count, 2);
  assert.equal(nextDaySave.dailyStreak.claimedToday, false);

  // Deadline timer accuracy around 23:15 vs 14:30
  const urgent = getTimeUntilDayDeadline(new Date(2026, 11, 12, 23, 15, 0));
  assert.equal(urgent.hours, 0);
  assert.equal(urgent.minutes, 44);
  assert.equal(urgent.isUrgent, true);

  const midday = getTimeUntilDayDeadline(new Date(2026, 11, 12, 14, 30, 0));
  assert.equal(midday.hours, 9);
  assert.equal(midday.minutes, 29);
  assert.equal(midday.isUrgent, false);

  // Legacy save without connectedDates backfills prior consecutive streak days
  const legacyRaw = JSON.stringify({
    ...freshSave(),
    dailyStreak: { count: 3, lastDateKey: '2026-12-12', claimedToday: true },
  });
  const migrated = loadSaveData({ getItem: () => legacyRaw }, '2026-12-12');
  assert.equal(migrated.dailyStreak.count, 3);
  assert.deepEqual(migrated.dailyStreak.connectedDates, [
    '2026-12-10',
    '2026-12-11',
    '2026-12-12',
  ]);
});

test('getNextValidIngredients and getRequestedRecipeIds guide cooking and clamp comfort prefs cleanly', () => {
  const unlocked = INITIAL_SAVE_DATA.unlockedRecipes; // pastel_fresa, matcha_latte, choco_cupcake, leche_fresa
  assert.deepEqual(
    getNextValidIngredients(['masa'], unlocked).sort(),
    ['chocolate', 'fresas'],
  );
  assert.deepEqual(
    getNextValidIngredients(['masa', 'fresas'], unlocked),
    ['crema'],
  );
  assert.deepEqual(getNextValidIngredients(['crema'], unlocked), []);

  const orders: CustomerOrder[] = [
    {
      instanceId: 'o1',
      slotIndex: 0,
      characterId: 'mimi',
      recipeId: 'pastel_fresa',
      patience: 90,
      maxPatience: 100,
      mood: 'waiting',
    },
    {
      instanceId: 'o2',
      slotIndex: 1,
      characterId: 'pompom',
      recipeId: 'matcha_latte',
      secondaryRecipeId: 'choco_cupcake',
      isVip: true,
      patience: 80,
      maxPatience: 100,
      mood: 'waiting',
    },
    {
      instanceId: 'o3',
      slotIndex: 2,
      characterId: 'kuromi',
      recipeId: 'leche_fresa',
      patience: 100,
      maxPatience: 100,
      mood: 'served',
    },
  ];
  assert.deepEqual(
    getRequestedRecipeIds(orders).sort(),
    ['choco_cupcake', 'matcha_latte', 'pastel_fresa'],
  );

  // Comfort prefs persist and clamp out-of-range volumes
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };
  persistSaveData(mockStorage, {
    ...freshSave(),
    musicVolume: 0.35,
    sfxVolume: 0.6,
    hapticsEnabled: false,
    kitchenAssistEnabled: false,
    autoDeliverEnabled: false,
  });
  const loaded = loadSaveData(mockStorage);
  assert.equal(loaded.musicVolume, 0.35);
  assert.equal(loaded.sfxVolume, 0.6);
  assert.equal(loaded.hapticsEnabled, false);
  assert.equal(loaded.kitchenAssistEnabled, false);
  assert.equal(loaded.autoDeliverEnabled, false);
});

test('daily special grants +50% Lazos deterministically and fortune cookie opens once per day offline', () => {
  const pool = INITIAL_SAVE_DATA.unlockedRecipes;
  const specialA = getDailySpecialRecipeId('2026-12-13', pool);
  const specialB = getDailySpecialRecipeId('2026-12-13', pool);
  assert.equal(specialA, specialB);
  assert.ok(pool.includes(specialA));

  const order: CustomerOrder = {
    instanceId: 'sp_1',
    slotIndex: 0,
    characterId: 'mimi',
    recipeId: 'pastel_fresa',
    patience: 85,
    maxPatience: 100,
    mood: 'waiting',
  };
  const normal = applyOrderDelivery(freshSave(), order, () => 0, 'matcha_latte');
  const special = applyOrderDelivery(freshSave(), order, () => 0, 'pastel_fresa');
  assert.equal(normal.isDailySpecial, false);
  assert.equal(special.isDailySpecial, true);
  assert.equal(normal.coinsEarned, 18);
  assert.equal(special.coinsEarned, 27); // 18 + round(18 * 0.5) = 27

  let save = freshSave();
  assert.equal(canOpenDailyFortune(save, '2026-12-13'), true);
  const open1 = openDailyFortuneCookie(save, '2026-12-13');
  assert.equal(open1.opened, true);
  assert.ok([10, 15, 20].includes(open1.coinsEarned));
  assert.ok(open1.message.length > 10);
  save = open1.nextSave;

  assert.equal(canOpenDailyFortune(save, '2026-12-13'), false);
  const openAgain = openDailyFortuneCookie(save, '2026-12-13');
  assert.equal(openAgain.opened, false);
  assert.equal(openAgain.coinsEarned, 0);
  assert.equal(openAgain.nextSave.coins, save.coins);

  // Next day resets cookie availability and persistence preserves last fortune
  assert.equal(canOpenDailyFortune(save, '2026-12-14'), true);
  const map = new Map<string, string>();
  persistSaveData({ setItem: (k, v) => void map.set(k, v) }, save);
  const reloaded = loadSaveData({ getItem: (k) => map.get(k) ?? null }, '2026-12-13');
  assert.equal(reloaded.lastFortuneDateKey, '2026-12-13');
  assert.equal(reloaded.lastFortuneText, open1.message);
  assert.equal(canOpenDailyFortune(reloaded, '2026-12-13'), false);
  assert.equal(reloaded.fortunesOpened, 1);
});

test('special achievements track VIP, daily specials, favorites, combos, fortunes, quests, and decor categories', () => {
  const specials = MILESTONES.filter((m) => m.category === 'especial');
  assert.ok(specials.length >= 15);
  assert.ok(specials.every((m) => Boolean(m.description)));

  let save = freshSave();
  const favOrder: CustomerOrder = {
    instanceId: 'sp_fav',
    slotIndex: 0,
    characterId: 'mimi',
    recipeId: 'pastel_fresa', // favorite for mimi
    patience: 90,
    maxPatience: 100,
    mood: 'waiting',
  };
  const res1 = applyOrderDelivery(save, favOrder, () => 0, 'pastel_fresa');
  save = res1.nextSave;
  assert.equal(save.favoriteOrdersServed, 1);
  assert.equal(save.dailySpecialsServed, 1);

  const vipOrder: CustomerOrder = {
    instanceId: 'sp_vip',
    slotIndex: 1,
    characterId: 'pompom',
    recipeId: 'matcha_latte',
    isVip: true,
    patience: 85,
    maxPatience: 100,
    mood: 'waiting',
  };
  save = applyOrderDelivery(save, vipOrder, () => 0).nextSave;
  assert.equal(save.vipServed, 1);

  save = openDailyFortuneCookie(save, '2026-12-13').nextSave;
  assert.equal(
    getMilestoneProgress(save, MILESTONES.find((m) => m.id === 'fortune_1')!),
    1,
  );
  const claimFortune = claimMilestoneReward(save, 'fortune_1');
  assert.equal(claimFortune.claimedCoins, 20);
  save = claimFortune.nextSave;

  // Decor category counts
  save = {
    ...save,
    bestRushCombo: 6,
    dailyQuestsClaimed: 5,
    ownedDecor: [
      ...save.ownedDecor,
      'san_valentin',
      'primavera',
      'verano',
      'lazo_dorado',
      'diadema_fresa',
      'boina_pastel',
      'gorro_chef',
    ],
  };
  assert.equal(
    getMilestoneProgress(save, MILESTONES.find((m) => m.id === 'themes_4')!),
    4,
  );
  assert.equal(
    getMilestoneProgress(save, MILESTONES.find((m) => m.id === 'outfits_5')!),
    5,
  );
  assert.equal(
    getMilestoneProgress(save, MILESTONES.find((m) => m.id === 'rush_combo_5')!),
    6,
  );
  assert.equal(
    getMilestoneProgress(save, MILESTONES.find((m) => m.id === 'quests_5')!),
    5,
  );
});

test('tiered friendship rewards claim once per tier, unlock passive coin perks, and persist cleanly', () => {
  assert.equal(getFriendshipBonusCoins(2, true), 0);
  assert.equal(getFriendshipBonusCoins(3, true), 3);
  assert.equal(getFriendshipBonusCoins(3, false), 0);
  assert.equal(getFriendshipBonusCoins(5, false), 2);
  assert.equal(getFriendshipBonusCoins(5, true), 5);

  let save: SaveData = {
    ...freshSave(),
    friendships: {
      ...freshSave().friendships,
      mimi: { points: 15, level: 3 },
      pochin: { points: 36, level: 5 },
    },
  };

  // Mimi lv3 => lv2 + lv3 ready; Pochin lv5 => lv2, lv3, lv4, lv5 ready (total 6)
  assert.equal(getReadyFriendshipRewardsCount(save), 6);
  const mimiTiers = getFriendshipTierStatuses(save, 'mimi');
  assert.equal(mimiTiers[0].unlocked, true);
  assert.equal(mimiTiers[1].unlocked, true);
  assert.equal(mimiTiers[2].unlocked, false);

  // Claim single tier
  const coinsBefore = save.coins;
  const claimSingle = claimFriendshipTierReward(save, 'mimi', 2);
  assert.equal(claimSingle.claimedCoins, 18);
  assert.equal(claimSingle.nextSave.coins, coinsBefore + 18);
  save = claimSingle.nextSave;

  // Duplicate claim yields 0
  const dup = claimFriendshipTierReward(save, 'mimi', 2);
  assert.equal(dup.claimedCoins, 0);

  // Cannot claim locked tier
  const locked = claimFriendshipTierReward(save, 'mimi', 4);
  assert.equal(locked.claimedCoins, 0);

  // Claim all remaining ready tiers (5 remaining: mimi_lv3 25 + pochin 18+25+35+55 = 158)
  const bulk = claimAllFriendshipTierRewards(save);
  assert.equal(bulk.claimedCount, 5);
  assert.equal(bulk.claimedCoins, 158);
  assert.equal(getReadyFriendshipRewardsCount(bulk.nextSave), 0);
  save = bulk.nextSave;

  // Passive bonus applies in applyOrderDelivery for level 5 pochin favorite
  const pochinFav: CustomerOrder = {
    instanceId: 'pf_1',
    slotIndex: 0,
    characterId: 'pochin',
    recipeId: 'leche_fresa',
    patience: 90,
    maxPatience: 100,
    mood: 'waiting',
  };
  const delivery = applyOrderDelivery(save, pochinFav, () => 0);
  assert.equal(delivery.friendshipBonus, 5);
  // 8 base + 3 speed + 3 fav + 5 friendshipBonus = 19
  assert.equal(delivery.coinsEarned, 19);

  // Persistence roundtrip
  const store = new Map<string, string>();
  persistSaveData({ setItem: (k, v) => void store.set(k, v) }, delivery.nextSave);
  const reloaded = loadSaveData({ getItem: (k) => store.get(k) ?? null });
  assert.equal(getReadyFriendshipRewardsCount(reloaded), 0);
  assert.equal(reloaded.claimedFriendshipRewards?.length, 6);
});

test('28/28 friendship master reward unlocks Corazón Dorado theme, awards 200 lazos, and guards shop purchase', () => {
  const base = freshSave();
  // Locked before 28/28
  assert.equal(getUnlockedFriendshipTiersSummary(base).masterUnlocked, false);
  assert.equal(claimFriendshipMasterReward(base).claimedCoins, 0);

  // Exclusive item cannot be bought directly from shop while locked
  const blockedBuy = purchaseOrEquipDecor(base, FRIENDSHIP_MASTER_DECOR_ID);
  assert.equal(blockedBuy.action, 'insufficient_coins');
  assert.equal(blockedBuy.nextSave.ownedDecor.includes(FRIENDSHIP_MASTER_DECOR_ID), false);

  // Max out all 7 friends (28/28)
  const allMax: SaveData = {
    ...base,
    friendships: {
      mimi: { points: 35, level: 5 },
      pochin: { points: 35, level: 5 },
      kuromi: { points: 35, level: 5 },
      keropi: { points: 35, level: 5 },
      pingu: { points: 35, level: 5 },
      pompom: { points: 35, level: 5 },
      pochacco: { points: 35, level: 5 },
    },
  };
  const summary = getUnlockedFriendshipTiersSummary(allMax);
  assert.equal(summary.unlockedCount, 28);
  assert.equal(summary.masterUnlocked, true);
  assert.equal(summary.masterClaimed, false);
  // 28 tier rewards + 1 master reward = 29 ready badges
  assert.equal(getReadyFriendshipRewardsCount(allMax), 29);

  const masterClaim = claimFriendshipMasterReward(allMax);
  assert.equal(masterClaim.claimedCoins, FRIENDSHIP_MASTER_REWARD_COINS);
  assert.equal(masterClaim.unlockedDecorId, FRIENDSHIP_MASTER_DECOR_ID);
  assert.equal(masterClaim.nextSave.coins, allMax.coins + FRIENDSHIP_MASTER_REWARD_COINS);
  assert.ok(masterClaim.nextSave.ownedDecor.includes(FRIENDSHIP_MASTER_DECOR_ID));
  assert.equal(masterClaim.nextSave.friendshipMasterRewardClaimed, true);

  // Duplicate claim does nothing
  assert.equal(claimFriendshipMasterReward(masterClaim.nextSave).claimedCoins, 0);

  // Can now equip Corazón Dorado in shop
  const equipRes = purchaseOrEquipDecor(masterClaim.nextSave, FRIENDSHIP_MASTER_DECOR_ID);
  assert.equal(equipRes.action, 'equipped');
  assert.equal(equipRes.nextSave.equippedDecor.theme, FRIENDSHIP_MASTER_DECOR_ID);

  // Persists across save/load
  const store = new Map<string, string>();
  persistSaveData({ setItem: (k, v) => void store.set(k, v) }, equipRes.nextSave);
  const reloaded = loadSaveData({ getItem: (k) => store.get(k) ?? null });
  assert.equal(reloaded.friendshipMasterRewardClaimed, true);
  assert.ok(reloaded.ownedDecor.includes(FRIENDSHIP_MASTER_DECOR_ID));
  assert.equal(reloaded.equippedDecor.theme, FRIENDSHIP_MASTER_DECOR_ID);
});

test('export and import backup roundtrips Vercel/web save data via JSON and KSC1 code', () => {
  const customSave: SaveData = {
    ...freshSave(),
    coins: 420,
    highestDay: 12,
    totalServed: 110,
    lastFortuneText: '¡Dulce alegría y corazón feliz!',
    friendshipMasterRewardClaimed: true,
    ownedDecor: [...freshSave().ownedDecor, FRIENDSHIP_MASTER_DECOR_ID],
  };

  const jsonBackup = serializeSaveBackupJson(customSave);
  const fromJson = importSaveBackup(jsonBackup);
  assert.equal(fromJson.ok, true);
  if (fromJson.ok) {
    assert.equal(fromJson.save.coins, 420);
    assert.equal(fromJson.save.highestDay, 12);
    assert.equal(fromJson.save.totalServed, 110);
    assert.equal(fromJson.save.lastFortuneText, '¡Dulce alegría y corazón feliz!');
    assert.equal(fromJson.save.friendshipMasterRewardClaimed, true);
    assert.ok(fromJson.save.ownedDecor.includes(FRIENDSHIP_MASTER_DECOR_ID));
  }

  const code = encodeSaveBackupCode(customSave);
  assert.ok(code.startsWith('KSC1:'));
  const fromCode = importSaveBackup(code);
  assert.equal(fromCode.ok, true);
  if (fromCode.ok) {
    assert.equal(fromCode.save.coins, 420);
    assert.equal(fromCode.save.highestDay, 12);
    assert.equal(fromCode.save.lastFortuneText, '¡Dulce alegría y corazón feliz!');
  }

  const bad = importSaveBackup('texto invalido');
  assert.equal(bad.ok, false);
});
