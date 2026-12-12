import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTER_LIST, DECOR_ITEMS, FRIENDSHIP_PHRASES_BY_LEVEL, INGREDIENTS, INITIAL_SAVE_DATA, MILESTONES, RECIPES } from './data';
import {
  applyOrderDelivery,
  areAllMilestonesCompleted,
  areRecipeIngredientsUnlocked,
  claimDailyQuestReward,
  claimDailyStreakReward,
  claimMilestoneReward,
  clearActiveSession,
  computeFriendshipLevel,
  computeUnlockedRecipes,
  createCustomerOrder,
  deliverVipFirstStep,
  ensureDailyStreak,
  ensureTodayQuests,
  evaluateIngredientSequence,
  generateDailyQuests,
  getDayConfig,
  getEndlessWaveConfig,
  getMaxCustomerSlots,
  getMilestoneProgress,
  getMilestonesCompletionSummary,
  getModePatienceAndSpawn,
  getStarterSlotIndices,
  getUnlockedIngredients,
  isIngredientUnlocked,
  isModeUnlocked,
  isSecretNoteUnlocked,
  loadActiveSession,
  loadSaveData,
  markGrandFinaleRead,
  markSecretNoteRead,
  persistActiveSession,
  persistSaveData,
  pickFriendshipPhrase,
  purchaseOrEquipDecor,
  recordDiscoveredRecipe,
  resetAllGameData,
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
  const fail = purchaseOrEquipDecor(save, 'cielo'); // costs 165
  assert.equal(fail.action, 'insufficient_coins');
  assert.equal(fail.nextSave.coins, 15);

  save = { ...save, coins: 300 };
  const buy = purchaseOrEquipDecor(save, 'cielo');
  assert.equal(buy.action, 'purchased_and_equipped');
  assert.equal(buy.nextSave.coins, 135); // 300 - 165
  assert.equal(buy.nextSave.equippedDecor.wallpaper, 'cielo');
  assert.ok(buy.nextSave.ownedDecor.includes('cielo'));

  persistSaveData(mockStorage, buy.nextSave);
  const reloaded = loadSaveData(mockStorage);
  assert.equal(reloaded.coins, 135);
  assert.equal(reloaded.equippedDecor.wallpaper, 'cielo');
  assert.ok(reloaded.ownedDecor.includes('cielo'));

  const reequip = purchaseOrEquipDecor(reloaded, 'rosa');
  assert.equal(reequip.action, 'equipped');
  assert.equal(reequip.nextSave.coins, 135);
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
  assert.equal(buyTheme.nextSave.coins, 725); // 1000 - 275
  assert.equal(buyTheme.nextSave.equippedDecor.theme, 'halloween');
  assert.ok(buyTheme.nextSave.ownedDecor.includes('halloween'));

  // Calling purchaseOrEquipDecor again for already-owned item must equip without deducting coins or duplicating
  const rebuyTheme = purchaseOrEquipDecor(buyTheme.nextSave, 'halloween');
  assert.equal(rebuyTheme.action, 'equipped');
  assert.equal(rebuyTheme.nextSave.coins, 725);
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

test('expanded shop catalog has 74 unique designs priced around 160-320 lazos', () => {
  assert.equal(DECOR_ITEMS.length, 74);
  const ids = DECOR_ITEMS.map((item) => item.id);
  assert.equal(new Set(ids).size, 74);

  const paidItems = DECOR_ITEMS.filter((item) => item.price > 0);
  assert.equal(paidItems.length, 67);

  const totalCost = paidItems.reduce((sum, item) => sum + item.price, 0);
  assert.ok(totalCost >= 13500 && totalCost <= 16500, `Unexpected totalCost: ${totalCost}`);
  for (const item of paidItems) {
    assert.ok(item.price >= 160 && item.price <= 320, `Price out of range for ${item.id}: ${item.price}`);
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
  assert.ok(rush.spawnChance >= 0.6);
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


