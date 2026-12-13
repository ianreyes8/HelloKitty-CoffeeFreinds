import React from 'react';
import { Lock, RotateCcw, Sparkles, Undo2 } from 'lucide-react';
import { INGREDIENTS, RECIPES } from '../game/data';
import { getNextValidIngredients, isIngredientUnlocked } from '../game/logic';
import { IngredientId, RecipeDef, RecipeId } from '../game/types';
import { IngredientIcon, RecipeIcon } from './svg/FoodAndItems';

interface KitchenStationProps {
  tray: IngredientId[];
  craftedRecipe: RecipeDef | null;
  trayError: boolean;
  unlockedRecipes: RecipeId[];
  requestedRecipeIds: RecipeId[];
  dailySpecialRecipeId?: RecipeId;
  kitchenAssistEnabled: boolean;
  autoDeliverEnabled: boolean;
  highestDay: number;
  onAddIngredient: (id: IngredientId) => void;
  onUndoIngredient: () => void;
  onClearTray: () => void;
  onDeliverCrafted: () => void;
  canDeliverCrafted: boolean;
}

export const KitchenStation: React.FC<KitchenStationProps> = ({
  tray,
  craftedRecipe,
  trayError,
  unlockedRecipes,
  requestedRecipeIds,
  dailySpecialRecipeId,
  kitchenAssistEnabled,
  autoDeliverEnabled,
  highestDay,
  onAddIngredient,
  onUndoIngredient,
  onClearTray,
  onDeliverCrafted,
  canDeliverCrafted,
}) => {
  const unlockedSet = new Set(unlockedRecipes);
  const requestedSet = new Set(requestedRecipeIds);
  const validNextSet =
    kitchenAssistEnabled && !craftedRecipe && tray.length > 0 && tray.length < 3
      ? new Set(getNextValidIngredients(tray, unlockedRecipes))
      : null;

  const sortedRecipes = [...RECIPES].sort((a, b) => {
    const aUnlocked = unlockedSet.has(a.id);
    const bUnlocked = unlockedSet.has(b.id);
    if (aUnlocked !== bUnlocked) return Number(bUnlocked) - Number(aUnlocked);
    if (kitchenAssistEnabled && aUnlocked && bUnlocked) {
      const aReq = requestedSet.has(a.id);
      const bReq = requestedSet.has(b.id);
      if (aReq !== bReq) return Number(bReq) - Number(aReq);
    }
    return 0;
  });

  return (
    <section
      aria-label="Estación de cocina y libro de recetas"
      className="flex shrink-0 flex-col gap-2 bg-[var(--theme-surface,#FFF9F2)] px-3 pt-2.5 pb-3 sm:px-5 sm:pb-4"
    >
      {/* Mixing Tray Bar */}
      <div
        className={`flex items-center justify-between gap-2 rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-soft,#FFFDD0)] px-3 py-1.5 shadow-[0_3px_0_var(--theme-ink,#5C4033)] ${
          trayError ? 'animate-kawaii-wobble bg-[#FFD6E0]' : ''
        }`}
      >
        {craftedRecipe ? (
          <div className="flex flex-1 items-center gap-2 animate-kawaii-pop">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[var(--theme-ink,#5C4033)] bg-white">
              <RecipeIcon id={craftedRecipe.id} className="h-9 w-9" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 truncate text-sm font-extrabold text-[var(--theme-ink,#5C4033)]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--theme-accent,#E0284F)]" />
                <span>¡{craftedRecipe.name} listo!</span>
              </p>
              <p className="truncate text-[11px] font-bold text-[var(--theme-ink-soft,#8B6554)]">
                {canDeliverCrafted
                  ? autoDeliverEnabled
                    ? 'Entregando pedido...'
                    : 'Toca al cliente o pulsa Servir'
                  : 'Ningún cliente pide esto aún'}
              </p>
            </div>
            {canDeliverCrafted && (
              <button
                type="button"
                onClick={onDeliverCrafted}
                className="min-h-[44px] shrink-0 rounded-xl border-2 border-[var(--theme-ink,#5C4033)] bg-[var(--theme-accent,#E0284F)] px-3 py-1.5 text-xs font-extrabold text-white shadow-[0_2px_0_var(--theme-ink,#5C4033)] active:translate-y-0.5 active:shadow-none"
              >
                Servir
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-1 items-center gap-2">
            <span className="text-[11px] font-extrabold text-[var(--theme-ink-soft,#8B6554)] sm:text-xs">
              Mezcla:
            </span>
            <div className="flex items-center gap-1.5">
              {[0, 1, 2].map((slotIdx) => {
                const ingId = tray[slotIdx];
                return (
                  <div
                    key={slotIdx}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-dashed border-[var(--theme-ink,#5C4033)]/40 bg-white"
                  >
                    {ingId && (
                      <IngredientIcon
                        id={ingId}
                        className="h-8 w-8 animate-kawaii-pop"
                      />
                    )}
                  </div>
                );
              })}
            </div>
            {trayError && (
              <span className="text-xs font-extrabold text-[var(--theme-accent,#E0284F)]">
                ¡Mezcla inválida!
              </span>
            )}
          </div>
        )}

        <div className="flex shrink-0 items-center gap-1.5">
          {!craftedRecipe && tray.length > 0 && (
            <button
              type="button"
              onClick={onUndoIngredient}
              aria-label="Deshacer último ingrediente"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-xl border-2 border-[var(--theme-ink,#5C4033)] bg-white px-2 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_2px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none"
            >
              <Undo2 className="h-4 w-4" />
              <span className="hidden sm:inline">Atrás</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClearTray}
            disabled={tray.length === 0 && !craftedRecipe}
            aria-label="Limpiar bandeja"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-xl border-2 border-[var(--theme-ink,#5C4033)] bg-white px-2.5 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_2px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none disabled:opacity-40"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="hidden sm:inline">Limpiar</span>
          </button>
        </div>
      </div>

      {/* 8 Ingredients Grid (6 starters on left + 2 progressive unlockables on right) */}
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
        {[
          {
            key: 'starters',
            items: INGREDIENTS.filter((ing) => ing.unlockDay <= 1),
            wrapperClass:
              'col-span-3 grid grid-cols-3 gap-1.5 sm:col-span-6 sm:grid-cols-6',
          },
          {
            key: 'extras',
            items: INGREDIENTS.filter((ing) => ing.unlockDay > 1),
            wrapperClass:
              'col-span-1 grid grid-cols-1 gap-1.5 sm:col-span-2 sm:grid-cols-2',
          },
        ].map((group) => (
          <div key={group.key} className={group.wrapperClass}>
            {group.items.map((ing) => {
              const unlocked = isIngredientUnlocked(ing.id, highestDay);
              if (!unlocked) {
                return (
                  <button
                    key={ing.id}
                    type="button"
                    disabled
                    aria-label={`${ing.name} bloqueado hasta el Día ${ing.unlockDay}`}
                    className="relative flex min-h-[54px] cursor-not-allowed flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--theme-ink,#5C4033)]/35 bg-[#F5EDE6]/85 px-1 py-1.5 opacity-80"
                  >
                    <Lock className="absolute top-1 right-1 h-3 w-3 text-[var(--theme-ink-soft,#8B6554)]" />
                    <div className="opacity-40">
                      <IngredientIcon id={ing.id} className="h-7 w-7" />
                    </div>
                    <span className="mt-0.5 max-w-full truncate text-[9.5px] font-extrabold leading-none text-[var(--theme-ink-soft,#8B6554)]">
                      Día {ing.unlockDay}
                    </span>
                  </button>
                );
              }

              const isSuggested = validNextSet ? validNextSet.has(ing.id) : false;
              const isDimmed = validNextSet ? !validNextSet.has(ing.id) : false;

              return (
                <button
                  key={ing.id}
                  type="button"
                  onClick={() => onAddIngredient(ing.id)}
                  aria-label={ing.name}
                  data-suggested={isSuggested ? 'true' : undefined}
                  className={`flex min-h-[54px] flex-col items-center justify-center rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] px-1 py-1.5 shadow-[0_3px_0_var(--theme-ink,#5C4033)] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-[var(--theme-accent,#E0284F)] ${
                    isSuggested
                      ? 'ring-2 ring-[var(--theme-accent,#E0284F)] scale-[1.03]'
                      : isDimmed
                        ? 'opacity-45'
                        : ''
                  }`}
                  style={{ backgroundColor: ing.bgHex }}
                >
                  <IngredientIcon id={ing.id} className="h-7 w-7 sm:h-8 sm:w-8" />
                  <span className="mt-0.5 max-w-full truncate text-[10px] font-extrabold leading-none text-[#5C4033]">
                    {ing.name}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Visible Recipe Book */}
      <div className="rounded-2xl border-2 border-[var(--theme-ink,#5C4033)]/35 bg-white/85 px-2.5 py-2">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="font-display text-xs font-bold text-[var(--theme-ink,#5C4033)]">
            Libro de Recetas ({unlockedRecipes.length}/{RECIPES.length})
          </h2>
          <span className="text-[10px] font-bold text-[var(--theme-ink-soft,#8B6554)]">
            {kitchenAssistEnabled && requestedSet.size > 0
              ? 'Pedidos activos arriba'
              : 'Sigue el orden de los iconos'}
          </span>
        </div>
        <div className="grid max-h-[114px] grid-cols-2 gap-1.5 overflow-y-auto pr-0.5 sm:max-h-[160px] sm:grid-cols-3">
          {sortedRecipes.map((recipe) => {
            const isUnlocked = unlockedSet.has(recipe.id);
            const isRequested =
              kitchenAssistEnabled && isUnlocked && requestedSet.has(recipe.id);

            if (!isUnlocked) {
              return (
                <div
                  key={recipe.id}
                  className="flex items-center gap-1.5 rounded-xl border border-dashed border-[var(--theme-ink,#5C4033)]/30 bg-[var(--theme-surface,#FFF9F2)] px-2 py-1 opacity-75"
                >
                  <Lock className="h-4 w-4 shrink-0 text-[var(--theme-ink-soft,#8B6554)]" />
                  <div className="min-w-0">
                    <p className="truncate text-[10px] font-extrabold text-[var(--theme-ink,#5C4033)]">
                      {recipe.name}
                    </p>
                    <p className="truncate text-[9px] font-bold text-[var(--theme-ink-soft,#8B6554)]">
                      {recipe.unlockRequirementText}
                    </p>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={recipe.id}
                data-requested={isRequested ? 'true' : undefined}
                className={`flex flex-col gap-1 rounded-xl px-2 py-1.5 sm:flex-row sm:items-center sm:justify-between ${
                  isRequested
                    ? 'border-[1.5px] border-[#E0284F] bg-[#FFF0F5]'
                    : recipe.id === dailySpecialRecipeId
                      ? 'border-[1.5px] border-[#C9962B] bg-[#FFFBEB]'
                      : 'border border-[var(--theme-ink,#5C4033)]/25 bg-[#FFFDF9]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-1">
                  <RecipeIcon id={recipe.id} className="h-5 w-5 shrink-0" />
                  <span className="truncate text-[10.5px] font-extrabold text-[var(--theme-ink,#5C4033)]">
                    {recipe.name}
                  </span>
                  {recipe.id === dailySpecialRecipeId && (
                    <span className="shrink-0 rounded bg-[#FFE066] px-1 text-[8.5px] font-black text-[#5C4033]">
                      +50%
                    </span>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-0.5 pl-6 sm:pl-0">
                  {recipe.ingredients.map((ingId, idx) => (
                    <React.Fragment key={`${recipe.id}_${idx}`}>
                      <IngredientIcon id={ingId} className="h-4 w-4" />
                      {idx < recipe.ingredients.length - 1 && (
                        <span className="text-[9px] font-extrabold text-[var(--theme-ink-soft,#8B6554)]">
                          +
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
