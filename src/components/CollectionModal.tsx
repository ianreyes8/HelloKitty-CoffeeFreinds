import React, { useEffect, useState } from 'react';
import { BookOpen, CalendarDays, Check, Flame, HelpCircle, Lock, Mail, Sparkles, X } from 'lucide-react';
import { CHARACTER_LIST, INGREDIENTS, MILESTONES, RECIPES } from '../game/data';
import {
  areRecipeIngredientsUnlocked,
  getDailyStreakRewardCoins,
  getMilestoneProgress,
  getNextLevelProgress,
  getRecipeFriendsProgress,
  getRecipeRequiredDay,
  getUnlockedIngredients,
  isSecretNoteUnlocked,
} from '../game/logic';
import { CollectionTab, SaveData } from '../game/types';
import { CustomerSvg } from './svg/Characters';
import {
  GiftBadgeIcon,
  GoldenBowIcon,
  HeartIcon,
  IngredientIcon,
  RecipeIcon,
} from './svg/FoodAndItems';

interface CollectionModalProps {
  save: SaveData;
  initialTab?: CollectionTab;
  onClaimDailyQuest: (questId: string) => void;
  onClaimDailyStreak: () => void;
  onClaimMilestone: (milestoneId: string) => void;
  onOpenSecretNote: () => void;
  onClose: () => void;
}

export const CollectionModal: React.FC<CollectionModalProps> = ({
  save,
  initialTab = 'diarios',
  onClaimDailyQuest,
  onClaimDailyStreak,
  onClaimMilestone,
  onOpenSecretNote,
  onClose,
}) => {
  const streakReady = !save.dailyStreak.claimedToday ? 1 : 0;
  const readyDailyCount =
    save.dailyQuests.quests.filter((q) => q.progress >= q.target && !q.claimed).length +
    streakReady;
  const readyMilestonesCount = MILESTONES.filter(
    (m) => getMilestoneProgress(save, m) >= m.target && !save.claimedMilestones.includes(m.id),
  ).length;
  const claimedMilestonesCount = MILESTONES.filter((m) =>
    save.claimedMilestones.includes(m.id),
  ).length;
  const sortedMilestones = [...MILESTONES].sort((a, b) => {
    const aClaimed = save.claimedMilestones.includes(a.id);
    const bClaimed = save.claimedMilestones.includes(b.id);
    const aReady = !aClaimed && getMilestoneProgress(save, a) >= a.target;
    const bReady = !bClaimed && getMilestoneProgress(save, b) >= b.target;
    const rankA = aReady ? 0 : aClaimed ? 2 : 1;
    const rankB = bReady ? 0 : bClaimed ? 2 : 1;
    return rankA - rankB;
  });
  const secretInfo = isSecretNoteUnlocked(save);

  const [tab, setTab] = useState<CollectionTab>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#5C4033]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="collection-modal-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-[28px] border-[3px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-surface,#FFF9F2)] shadow-[0_8px_0_var(--theme-ink,#5C4033)] animate-kawaii-pop">
        {/* Header */}
        <div className="flex items-center justify-between border-b-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-header,#FFD1DC)] px-4 py-3">
          <div>
            <h2
              id="collection-modal-title"
              className="font-display text-lg font-bold text-[var(--theme-ink,#5C4033)]"
            >
              Logros y Amigos
            </h2>
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] tabular-nums">
              <HeartIcon className="h-4 w-4" />
              <span>{save.totalHearts} corazones · {save.totalServed} pedidos</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar colección"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border-2 border-[var(--theme-ink,#5C4033)] bg-white text-[var(--theme-ink,#5C4033)] shadow-[0_2px_0_var(--theme-ink,#5C4033)] active:translate-y-0.5 active:shadow-none"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 4 Tabs */}
        <div className="grid grid-cols-4 gap-1 border-b-2 border-[var(--theme-ink,#5C4033)]/20 bg-[var(--theme-soft,#FFFDD0)] p-2">
          <button
            type="button"
            onClick={() => setTab('diarios')}
            className={`min-h-[40px] whitespace-nowrap rounded-xl border-2 px-1 text-[11px] font-extrabold transition-colors ${
              tab === 'diarios'
                ? 'border-[var(--theme-ink,#5C4033)] bg-[var(--theme-accent,#E0284F)] text-white'
                : 'border-transparent bg-white/75 text-[var(--theme-ink,#5C4033)]'
            }`}
          >
            {readyDailyCount > 0 ? `Diarios (${readyDailyCount})` : 'Diarios'}
          </button>
          <button
            type="button"
            onClick={() => setTab('amigos')}
            className={`min-h-[40px] whitespace-nowrap rounded-xl border-2 px-1 text-[11px] font-extrabold transition-colors ${
              tab === 'amigos'
                ? 'border-[var(--theme-ink,#5C4033)] bg-[var(--theme-accent,#E0284F)] text-white'
                : 'border-transparent bg-white/75 text-[var(--theme-ink,#5C4033)]'
            }`}
          >
            Amigos
          </button>
          <button
            type="button"
            onClick={() => setTab('metas')}
            className={`min-h-[40px] whitespace-nowrap rounded-xl border-2 px-1 text-[11px] font-extrabold transition-colors ${
              tab === 'metas'
                ? 'border-[var(--theme-ink,#5C4033)] bg-[var(--theme-accent,#E0284F)] text-white'
                : 'border-transparent bg-white/75 text-[var(--theme-ink,#5C4033)]'
            }`}
          >
            {readyMilestonesCount > 0 ? `Metas (${readyMilestonesCount})` : 'Metas'}
          </button>
          <button
            type="button"
            onClick={() => setTab('recetas')}
            aria-label="Diario de Recetas"
            className={`min-h-[40px] whitespace-nowrap rounded-xl border-2 px-1 text-[11px] font-extrabold transition-colors ${
              tab === 'recetas'
                ? 'border-[var(--theme-ink,#5C4033)] bg-[var(--theme-accent,#E0284F)] text-white'
                : 'border-transparent bg-white/75 text-[var(--theme-ink,#5C4033)]'
            }`}
          >
            Recetas
          </button>
        </div>

        {/* Content */}
        {tab === 'diarios' ? (
          <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
            {/* Daily Login Streak Card */}
            <div
              data-testid="daily-streak-card"
              className="flex items-center justify-between gap-3 rounded-2xl border-[2.5px] border-[#5C4033] bg-[#FFFDD0] p-3 shadow-[0_3px_0_#5C4033]/20"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <Flame className="h-4 w-4 shrink-0 text-[#E0284F]" />
                  <h3 className="text-xs font-extrabold text-[#5C4033] sm:text-sm">
                    Racha Diaria · {save.dailyStreak.count} {save.dailyStreak.count === 1 ? 'día' : 'días'}
                  </h3>
                </div>
                <p className="mt-0.5 text-[11px] font-bold text-[#8B6554]">
                  Entra cada día para aumentar tu premio
                </p>
              </div>

              {save.dailyStreak.claimedToday ? (
                <span className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border-2 border-[#5C4033] bg-[#CCF2DC] px-2.5 text-xs font-extrabold text-[#5C4033]">
                  <Check className="h-4 w-4" />
                  Hoy lista
                </span>
              ) : (
                <button
                  type="button"
                  data-testid="claim-streak-btn"
                  onClick={onClaimDailyStreak}
                  className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border-2 border-[#5C4033] bg-[#FFD166] px-3 text-xs font-extrabold text-[#5C4033] shadow-[0_2px_0_#5C4033] active:translate-y-0.5 active:shadow-none tabular-nums"
                >
                  <GoldenBowIcon className="h-4 w-4" />
                  <span>+{getDailyStreakRewardCoins(save.dailyStreak.count)}</span>
                </button>
              )}
            </div>

            <div className="flex items-center justify-between pt-1 text-xs font-bold text-[#8B6554]">
              <span className="flex items-center gap-1">
                <CalendarDays className="h-4 w-4 text-[#E0284F]" />
                <span>Logros Diarios</span>
              </span>
              <span className="tabular-nums">{save.dailyQuests.dateKey}</span>
            </div>

            {save.dailyQuests.quests.map((q) => {
              const isDone = q.progress >= q.target;
              const pct = Math.min(100, Math.round((q.progress / q.target) * 100));

              return (
                <div
                  key={q.id}
                  data-testid="daily-quest-card"
                  className="flex items-center justify-between gap-3 rounded-2xl border-[2.5px] border-[#5C4033] bg-white p-3"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs font-extrabold text-[#5C4033] sm:text-sm">
                      {q.title}
                    </h3>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full border border-[#5C4033]/30 bg-[#FFF0F5]">
                        <div
                          className="h-full rounded-full bg-[#FF5C8A] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-extrabold text-[#8B6554] tabular-nums">
                        {q.progress}/{q.target}
                      </span>
                    </div>
                  </div>

                  {q.claimed ? (
                    <span className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border-2 border-[#5C4033] bg-[#CCF2DC] px-2.5 text-xs font-extrabold text-[#5C4033]">
                      <Check className="h-4 w-4" />
                      Lista
                    </span>
                  ) : isDone ? (
                    <button
                      type="button"
                      onClick={() => onClaimDailyQuest(q.id)}
                      className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border-2 border-[#5C4033] bg-[#FFD166] px-3 text-xs font-extrabold text-[#5C4033] shadow-[0_2px_0_#5C4033] active:translate-y-0.5 active:shadow-none tabular-nums"
                    >
                      <GoldenBowIcon className="h-4 w-4" />
                      <span>+{q.rewardCoins}</span>
                    </button>
                  ) : (
                    <span className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border-2 border-[#5C4033]/25 bg-[#FFF9F2] px-2.5 text-xs font-bold text-[#8B6554] tabular-nums">
                      <GoldenBowIcon className="h-4 w-4" />
                      {q.rewardCoins}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ) : tab === 'amigos' ? (
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {/* Secret Romantic Surprise Note Banner */}
            <button
              type="button"
              data-testid="secret-note-banner"
              onClick={onOpenSecretNote}
              className={`flex w-full items-center justify-between gap-3 rounded-2xl border-[2.5px] p-3 text-left transition-transform active:translate-y-0.5 ${
                secretInfo.unlocked
                  ? 'border-[#E0284F] bg-[#FFF0F5] shadow-[0_3px_0_#E0284F]'
                  : 'border-dashed border-[#5C4033]/40 bg-[#FFFDD0]/80'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#5C4033] bg-white">
                  {secretInfo.unlocked ? (
                    <Mail className="h-5 w-5 text-[#E0284F]" />
                  ) : (
                    <Lock className="h-5 w-5 text-[#8B6554]" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="flex items-center gap-1 text-xs font-extrabold text-[#5C4033] sm:text-sm">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#E0284F]" />
                    <span>Carta Secreta Especial</span>
                  </p>
                  <p className="text-[11px] font-bold text-[#8B6554]">
                    {secretInfo.unlocked
                      ? '¡Sorpresa lista! Toca para leer tu dedicatoria'
                      : `Día ${secretInfo.targetDay} o ${secretInfo.level3FriendsCount}/${secretInfo.targetFriends} amigos en Nv. 3`}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-xl border-2 border-[#5C4033] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#5C4033]">
                {secretInfo.unlocked ? 'Abrir' : 'Ver'}
              </span>
            </button>

            {CHARACTER_LIST.map((char) => {
              const progress = save.friendships[char.id] ?? { points: 0, level: 1 };
              const lvlInfo = getNextLevelProgress(progress.points);
              const favRecipe = RECIPES.find((r) => r.id === char.favoriteRecipe) ?? RECIPES[0];
              const giftUnlocked = progress.level >= char.giftUnlockLevel;
              const barPct = lvlInfo.isMax
                ? 100
                : Math.round((lvlInfo.currentIntoLevel / lvlInfo.requiredForNext) * 100);

              return (
                <div
                  key={char.id}
                  className="flex items-center gap-3 rounded-2xl border-[2.5px] border-[#5C4033] bg-white p-3 shadow-[0_3px_0_#5C4033]/20"
                >
                  <div
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-[#5C4033]"
                    style={{ backgroundColor: `${char.accentHex}38` }}
                  >
                    <CustomerSvg
                      characterId={char.id}
                      mood="happy"
                      className="h-14 w-14"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate font-display text-base font-bold text-[#5C4033]">
                        {char.name}
                      </h3>
                      <span className="shrink-0 text-xs font-extrabold text-[#E0284F] tabular-nums">
                        Nv. {progress.level}
                      </span>
                    </div>
                    <p className="text-[11px] font-bold text-[#8B6554]">
                      {char.speciesLabel}
                    </p>

                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full border border-[#5C4033]/30 bg-[#FFF0F5]">
                      <div
                        className="h-full rounded-full bg-[#FF5C8A] transition-all"
                        style={{ width: `${barPct}%` }}
                      />
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-bold text-[#5C4033]">
                      <div className="flex min-w-0 items-center gap-1">
                        <RecipeIcon id={favRecipe.id} className="h-5 w-5 shrink-0" />
                        <span className="truncate">Fav: {favRecipe.name}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <GiftBadgeIcon
                          characterId={char.id}
                          unlocked={giftUnlocked}
                          className="h-5 w-5"
                        />
                        <span className={giftUnlocked ? 'text-[#5C4033]' : 'text-[#8B6554]'}>
                          {giftUnlocked ? char.giftName : `Regalo Nv.${char.giftUnlockLevel}`}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : tab === 'metas' ? (
          <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
            <div className="flex items-center justify-between text-xs font-bold text-[#8B6554]">
              <span>Metas del Café</span>
              <span className="tabular-nums">
                {claimedMilestonesCount}/{MILESTONES.length} completadas
              </span>
            </div>
            {sortedMilestones.map((m) => {
              const current = Math.min(m.target, getMilestoneProgress(save, m));
              const isDone = current >= m.target;
              const isClaimed = save.claimedMilestones.includes(m.id);
              const pct = Math.round((current / m.target) * 100);

              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border-[2.5px] border-[#5C4033] bg-white p-3"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs font-extrabold text-[#5C4033] sm:text-sm">
                      {m.title}
                    </h3>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full border border-[#5C4033]/30 bg-[#FFF0F5]">
                        <div
                          className="h-full rounded-full bg-[#74C69D] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-extrabold text-[#8B6554] tabular-nums">
                        {current}/{m.target}
                      </span>
                    </div>
                  </div>

                  {isClaimed ? (
                    <span className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border-2 border-[#5C4033] bg-[#CCF2DC] px-2.5 text-xs font-extrabold text-[#5C4033]">
                      <Check className="h-4 w-4" />
                      Lista
                    </span>
                  ) : isDone ? (
                    <button
                      type="button"
                      onClick={() => onClaimMilestone(m.id)}
                      className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border-2 border-[#5C4033] bg-[#FFD166] px-3 text-xs font-extrabold text-[#5C4033] shadow-[0_2px_0_#5C4033] active:translate-y-0.5 active:shadow-none tabular-nums"
                    >
                      <GoldenBowIcon className="h-4 w-4" />
                      <span>+{m.rewardCoins}</span>
                    </button>
                  ) : (
                    <span className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border-2 border-[#5C4033]/25 bg-[#FFF9F2] px-2.5 text-xs font-bold text-[#8B6554] tabular-nums">
                      <GoldenBowIcon className="h-4 w-4" />
                      {m.rewardCoins}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
            <div className="flex items-center justify-between text-xs font-bold text-[#8B6554]">
              <span className="flex items-center gap-1">
                <BookOpen className="h-4 w-4 text-[#E0284F]" />
                <span>Diario de Recetas</span>
              </span>
              <span className="tabular-nums">
                {save.discoveredRecipes.length}/{RECIPES.length} descubiertas · {getUnlockedIngredients(save.highestDay).length}/{INGREDIENTS.length} ingred.
              </span>
            </div>

            {RECIPES.map((recipe) => {
              const isDiscovered = save.discoveredRecipes.includes(recipe.id);
              const isUnlocked = save.unlockedRecipes.includes(recipe.id);
              const fan = CHARACTER_LIST.find((c) => c.favoriteRecipe === recipe.id);
              const ingredientsReady = areRecipeIngredientsUnlocked(recipe, save.highestDay);
              const reqDay = getRecipeRequiredDay(recipe);
              const friendsProgress = getRecipeFriendsProgress(recipe, save.friendships);

              if (!isDiscovered) {
                return (
                  <div
                    key={recipe.id}
                    data-testid={`recipe-journal-${recipe.id}`}
                    className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-[#5C4033]/35 bg-[#FFF9F2] p-3 opacity-85"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#5C4033]/30 bg-white text-[#8B6554]">
                      {isUnlocked ? (
                        <HelpCircle className="h-6 w-6 text-[#FF5C8A]" />
                      ) : (
                        <Lock className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs font-extrabold text-[#5C4033] sm:text-sm">
                        {isUnlocked ? `${recipe.name} (Sin descubrir)` : 'Receta Bloqueada'}
                      </h3>
                      <p className="mt-0.5 text-[11px] font-bold text-[#8B6554]">
                        {isUnlocked
                          ? 'Prepara este postre en la cocina para registrar sus ingredientes.'
                          : recipe.unlockRequirementText}
                      </p>
                      {!isUnlocked && (
                        <p className="mt-0.5 text-[10px] font-bold text-[#8B6554]/85 tabular-nums">
                          {!ingredientsReady
                            ? `Ingrediente bloqueado (Día ${save.highestDay}/${reqDay}) · `
                            : ''}
                          Amistad: {friendsProgress.currentCount}/{friendsProgress.targetCount} en Nv.{friendsProgress.requiredLevel}
                        </p>
                      )}
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={recipe.id}
                  data-testid={`recipe-journal-${recipe.id}`}
                  className="flex items-center gap-3 rounded-2xl border-[2.5px] border-[#5C4033] bg-white p-3 shadow-[0_3px_0_#5C4033]/15"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#5C4033] bg-[#FFFDD0]">
                    <RecipeIcon id={recipe.id} className="h-10 w-10" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate font-display text-sm font-bold text-[#5C4033] sm:text-base">
                        {recipe.name}
                      </h3>
                      <span className="flex shrink-0 items-center gap-0.5 text-xs font-extrabold text-[#5C4033] tabular-nums">
                        +{recipe.rewardCoins}
                        <GoldenBowIcon className="h-3.5 w-3.5" />
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-1">
                      {recipe.ingredients.map((ingId, idx) => {
                        const ingDef = INGREDIENTS.find((i) => i.id === ingId);
                        return (
                          <React.Fragment key={`${recipe.id}_${ingId}_${idx}`}>
                            <span className="flex items-center gap-1 rounded-lg border border-[#5C4033]/25 bg-[#FFF9F2] px-1.5 py-0.5 text-[10.5px] font-extrabold text-[#5C4033]">
                              <IngredientIcon id={ingId} className="h-4 w-4" />
                              <span>{ingDef?.shortName ?? ingId}</span>
                            </span>
                            {idx < recipe.ingredients.length - 1 && (
                              <span className="text-[10px] font-extrabold text-[#8B6554]">
                                +
                              </span>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {fan && (
                      <p className="mt-1 text-[10px] font-bold text-[#E0284F]">
                        Postre favorito de {fan.name}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
