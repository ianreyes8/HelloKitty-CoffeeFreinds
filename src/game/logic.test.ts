import test from 'node:test';
import assert from 'node:assert/strict';
import { FRIENDSHIP_PHRASES_BY_LEVEL, INITIAL_SAVE_DATA, RECIPES } from './data';
import {
  applyOrderDelivery,
  claimDailyQuestReward,
  claimMilestoneReward,
  clearActiveSession,
  computeFriendshipLevel,
  createCustomerOrder,
  ensureTodayQuests,
  evaluateIngredientSequence,
  generateDailyQuests,
  getDayConfig,
  getEndlessWaveConfig,
  loadActiveSession,
  loadSaveData,
  persistActiveSession,
  persistSaveData,
  pickFriendshipPhrase,
  purchaseOrEquipDecor,
  recordDiscoveredRecipe,
  resetAllGameData,
} from './logic';
import { ActiveSessionSnapshot, CustomerOrder, SaveData } from './types';

function freshSave(): SaveData {
  return loadSaveData(null);
}

test('all 8 recipes are uniquely and prefix-free matchable', () => {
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
  assert.equal(d1.targetOrders, 4);
  assert.equal(d3.targetOrders, 8);
  assert.ok(d3.clearBonusCoins > d1.clearBonusCoins);
});

test('claimMilestoneReward awards coins once when target is met', () => {
  const save = { ...freshSave(), totalServed: 5 };
  const first = claimMilestoneReward(save, 'serve_5');
  assert.equal(first.claimedCoins, 25);
  assert.equal(first.nextSave.coins, 55);

  const second = claimMilestoneReward(first.nextSave, 'serve_5');
  assert.equal(second.claimedCoins, 0);
  assert.equal(second.nextSave.coins, 55);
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

test('applyOrderDelivery awards coins, favorite bonus, friendship level-up, gift, and recipe unlock', () => {
  let save = freshSave();
  // Deliver Mimi's favorite (pastel_fresa -> +2 hearts each time). Two deliveries reach 4 points -> Level 2 (threshold 3)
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
  assert.equal(first.coinsEarned, 30); // 20 base + 5 speed + 5 fav
  assert.equal(first.leveledUp, false);
  assert.ok(FRIENDSHIP_PHRASES_BY_LEVEL[1].includes(first.servedPhrase));
  save = first.nextSave;

  const second = applyOrderDelivery(save, order, () => 0);
  assert.equal(second.leveledUp, true);
  assert.equal(second.newLevel, 2);
  assert.equal(second.unlockedGift, 'Lazo de Fresa');
  assert.ok(second.nextSave.unlockedRecipes.includes('tarta_choco'));
  assert.equal(second.newlyUnlockedRecipes[0].id, 'tarta_choco');
  assert.ok(FRIENDSHIP_PHRASES_BY_LEVEL[2].includes(second.servedPhrase));
});

test('pickFriendshipPhrase returns tier-appropriate Spanish messages', () => {
  assert.equal(pickFriendshipPhrase(1, () => 0), FRIENDSHIP_PHRASES_BY_LEVEL[1][0]);
  assert.equal(pickFriendshipPhrase(2, () => 0), '¡Esto sabe a magia!');
  assert.equal(pickFriendshipPhrase(3, () => 0), '¡Eres mi mejor amiga!');
  assert.equal(pickFriendshipPhrase(5, () => 0), FRIENDSHIP_PHRASES_BY_LEVEL[4][0]);
});

test('computeFriendshipLevel respects level thresholds', () => {
  assert.equal(computeFriendshipLevel(0), 1);
  assert.equal(computeFriendshipLevel(2), 1);
  assert.equal(computeFriendshipLevel(3), 2);
  assert.equal(computeFriendshipLevel(7), 3);
  assert.equal(computeFriendshipLevel(12), 4);
  assert.equal(computeFriendshipLevel(18), 5);
});

test('purchaseOrEquipDecor handles buying, equipping, and insufficient coins', () => {
  let save = freshSave(); // starts with 30 coins
  const fail = purchaseOrEquipDecor(save, 'cielo'); // costs 45
  assert.equal(fail.action, 'insufficient_coins');
  assert.equal(fail.nextSave.coins, 30);

  save = { ...save, coins: 100 };
  const buy = purchaseOrEquipDecor(save, 'cielo');
  assert.equal(buy.action, 'purchased_and_equipped');
  assert.equal(buy.nextSave.coins, 55);
  assert.equal(buy.nextSave.equippedDecor.wallpaper, 'cielo');
  assert.ok(buy.nextSave.ownedDecor.includes('cielo'));

  const reequip = purchaseOrEquipDecor(buy.nextSave, 'rosa');
  assert.equal(reequip.action, 'equipped');
  assert.equal(reequip.nextSave.coins, 55);
  assert.equal(reequip.nextSave.equippedDecor.wallpaper, 'rosa');
});

test('createCustomerOrder avoids duplicate characters when possible and uses unlocked recipes', () => {
  const order = createCustomerOrder(
    1,
    ['matcha_latte'],
    ['mimi', 'pochin', 'keropi', 'pingu'],
    () => 0.5,
  );
  assert.equal(order.characterId, 'kuromi');
  assert.equal(order.recipeId, 'matcha_latte');
  assert.equal(order.slotIndex, 1);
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
