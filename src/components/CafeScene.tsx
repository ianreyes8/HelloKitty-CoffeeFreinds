import React from 'react';
import { CHARACTERS, RECIPES, THEME_PALETTES } from '../game/data';
import { CustomerOrder, EquippedDecor, RecipeDef, ThemePalette } from '../game/types';
import { CustomerSvg, KittyChefSvg } from './svg/Characters';
import { GoldenBowIcon, HeartIcon, RecipeIcon } from './svg/FoodAndItems';

export interface FloatingReward {
  id: string;
  slotIndex: number;
  coins: number;
  hearts: number;
  label?: string;
}

interface CafeSceneProps {
  decor: EquippedDecor;
  customers: CustomerOrder[];
  craftedRecipe: RecipeDef | null;
  kittyCelebrating: boolean;
  rewards: FloatingReward[];
  onServeCustomer: (instanceId: string) => void;
}

function getWallpaperStyle(
  wallpaper: EquippedDecor['wallpaper'],
  palette: ThemePalette,
): React.CSSProperties {
  switch (wallpaper) {
    case 'cielo':
      return {
        background:
          'repeating-linear-gradient(90deg, #D8EFFE 0px, #D8EFFE 28px, #EAF6FF 28px, #EAF6FF 56px)',
      };
    case 'menta':
      return {
        background:
          'repeating-linear-gradient(90deg, #D1F5E0 0px, #D1F5E0 28px, #E6FAEE 28px, #E6FAEE 56px)',
      };
    case 'durazno':
      return {
        background:
          'repeating-linear-gradient(90deg, #FFDAB9 0px, #FFDAB9 28px, #FFEFE0 28px, #FFEFE0 56px)',
      };
    case 'lavanda':
      return {
        background:
          'repeating-linear-gradient(90deg, #E8DAFF 0px, #E8DAFF 28px, #F3EBFF 28px, #F3EBFF 56px)',
      };
    case 'fresa_crema':
      return {
        backgroundColor: '#FFE5EC',
        backgroundImage:
          'radial-gradient(#FF7AA2 2.4px, transparent 2.4px), radial-gradient(#FF9EB5 2px, #FFE5EC 2px)',
        backgroundSize: '30px 30px',
        backgroundPosition: '0 0, 15px 15px',
      };
    case 'estrellas':
      return {
        backgroundColor: '#3A315E',
        backgroundImage:
          'radial-gradient(#FFD166 2px, transparent 2px), radial-gradient(#FFF3BF 1.5px, #3A315E 1.5px)',
        backgroundSize: '36px 36px',
        backgroundPosition: '0 0, 18px 18px',
      };
    case 'rosa':
    default:
      return {
        background: `repeating-linear-gradient(90deg, ${palette.cafeStripeA} 0px, ${palette.cafeStripeA} 28px, ${palette.cafeStripeB} 28px, ${palette.cafeStripeB} 56px)`,
      };
  }
}

function getCounterStyle(table: EquippedDecor['table']): React.CSSProperties {
  switch (table) {
    case 'vichy':
      return {
        background:
          'repeating-linear-gradient(45deg, #FFB5C8 0px, #FFB5C8 14px, #FFF9F2 14px, #FFF9F2 28px)',
      };
    case 'nube':
      return {
        backgroundColor: '#FFFFFF',
      };
    case 'marmol':
      return {
        background:
          'linear-gradient(125deg, #FCE7ED 0%, #FFF8FA 40%, #F7D6E0 70%, #FFFDF9 100%)',
      };
    case 'chocolate':
      return {
        background:
          'repeating-linear-gradient(90deg, #7F4F24 0px, #7F4F24 22px, #9C6644 22px, #9C6644 44px)',
      };
    case 'festivo':
      return {
        background:
          'repeating-linear-gradient(45deg, #C92A2A 0px, #C92A2A 14px, #2F9E44 14px, #2F9E44 28px)',
      };
    case 'madera':
    default:
      return {
        backgroundColor: '#E8B88A',
      };
  }
}

const GarlandDecoration: React.FC<{ garland: EquippedDecor['garland'] }> = ({
  garland,
}) => {
  if (garland === 'sin_guirnalda') return null;

  if (garland === 'banderines') {
    const colors = ['#FF9EB5', '#FFD166', '#A0E7E5', '#C8A2FF', '#FF9EB5', '#FFD166', '#A0E7E5', '#C8A2FF'];
    return (
      <svg viewBox="0 0 320 28" className="pointer-events-none absolute top-3.5 inset-x-0 z-10 h-6 w-full" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 2 Q160 12 320 2" stroke="#5C4033" strokeWidth="2" fill="none" />
        {colors.map((c, idx) => {
          const x = 16 + idx * 38;
          return (
            <polygon
              key={idx}
              points={`${x},6 ${x + 22},6 ${x + 11},24`}
              fill={c}
              stroke="#5C4033"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          );
        })}
      </svg>
    );
  }

  if (garland === 'corazones') {
    return (
      <svg viewBox="0 0 320 28" className="pointer-events-none absolute top-3.5 inset-x-0 z-10 h-6 w-full" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 3 Q160 13 320 3" stroke="#E0284F" strokeWidth="1.8" fill="none" />
        {[24, 72, 120, 200, 248, 296].map((cx, idx) => (
          <path
            key={idx}
            d={`M${cx} 20 C${cx - 7} 14, ${cx - 8} 8, ${cx - 3.5} 7 C${cx - 1} 6.5, ${cx} 9, ${cx} 9 C${cx} 9, ${cx + 1} 6.5, ${cx + 3.5} 7 C${cx + 8} 8, ${cx + 7} 14, ${cx} 20 Z`}
            fill={idx % 2 === 0 ? '#E0284F' : '#FF85A1'}
            stroke="#5C4033"
            strokeWidth="1.4"
          />
        ))}
      </svg>
    );
  }

  if (garland === 'luces') {
    return (
      <svg viewBox="0 0 320 28" className="pointer-events-none absolute top-3.5 inset-x-0 z-10 h-6 w-full" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 3 Q80 14 160 5 Q240 14 320 3" stroke="#2B463C" strokeWidth="2" fill="none" />
        {[24, 64, 108, 212, 256, 296].map((cx, idx) => (
          <g key={idx}>
            <circle cx={cx} cy={13} r="6.5" fill="#FFE066" opacity="0.35" />
            <circle cx={cx} cy={13} r="4" fill={idx % 2 === 0 ? '#FFE066' : '#FF8787'} stroke="#5C4033" strokeWidth="1.5" />
          </g>
        ))}
      </svg>
    );
  }

  // murcielagos
  return (
    <svg viewBox="0 0 320 30" className="pointer-events-none absolute top-3.5 inset-x-0 z-10 h-6 w-full" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 3 Q160 12 320 3" stroke="#3B2357" strokeWidth="2" fill="none" />
      {[30, 95, 225, 290].map((cx, idx) => (
        <g key={idx} transform={`translate(${cx}, 14)`}>
          <path
            d="M-11 -2 C-6 -8, -3 -2, 0 -3 C3 -2, 6 -8, 11 -2 C8 3, 4 1, 0 5 C-4 1, -8 3, -11 -2 Z"
            fill="#2E2532"
            stroke="#FF922B"
            strokeWidth="1.2"
          />
          <circle cx="-2" cy="-1" r="0.9" fill="#FFD166" />
          <circle cx="2" cy="-1" r="0.9" fill="#FFD166" />
        </g>
      ))}
    </svg>
  );
};

const PlantDecor: React.FC<{ plant: EquippedDecor['plant'] }> = ({ plant }) => {
  if (plant === 'ninguna') return null;

  if (plant === 'tulipan') {
    return (
      <svg viewBox="0 0 48 54" className="h-14 w-12 sm:h-16 sm:w-14" fill="none">
        <path d="M18 36 L30 36 L28 50 L20 50 Z" fill="#FFFDD0" stroke="#5C4033" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M24 36 L24 20 M24 30 L17 24 M24 28 L31 22" stroke="#74C69D" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M18 16 C18 9, 30 9, 30 16 C30 22, 18 22, 18 16 Z" fill="#FF5C8A" stroke="#5C4033" strokeWidth="2.2" />
        <circle cx="15" cy="22" r="4.5" fill="#FF9EB5" stroke="#5C4033" strokeWidth="2" />
        <circle cx="33" cy="20" r="4.5" fill="#FF9EB5" stroke="#5C4033" strokeWidth="2" />
      </svg>
    );
  }

  if (plant === 'girasol') {
    return (
      <svg viewBox="0 0 50 56" className="h-14 w-12 sm:h-16 sm:w-14" fill="none">
        <path d="M17 38 L33 38 L30 52 L20 52 Z" fill="#E8B88A" stroke="#5C4033" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M25 38 L25 22 M25 32 L18 27" stroke="#52B788" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="25" cy="16" r="10" fill="#FFD166" stroke="#5C4033" strokeWidth="2.2" strokeDasharray="4 2" />
        <circle cx="25" cy="16" r="5.5" fill="#7F4F24" stroke="#5C4033" strokeWidth="2" />
      </svg>
    );
  }

  if (plant === 'calabaza_plant') {
    return (
      <svg viewBox="0 0 54 54" className="h-14 w-14 sm:h-16 sm:w-16" fill="none">
        <rect x="24" y="12" width="6" height="8" rx="2" fill="#40916C" stroke="#3B2357" strokeWidth="2" />
        <ellipse cx="27" cy="34" rx="18" ry="14" fill="#FF922B" stroke="#3B2357" strokeWidth="2.5" />
        <ellipse cx="27" cy="34" rx="8" ry="14" fill="#FFA94D" stroke="#3B2357" strokeWidth="2" />
        <circle cx="21" cy="32" r="2.2" fill="#3B2357" />
        <circle cx="33" cy="32" r="2.2" fill="#3B2357" />
        <path d="M21 38 Q27 42 33 38" stroke="#3B2357" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (plant === 'pino_navidad') {
    return (
      <svg viewBox="0 0 56 60" className="h-16 w-14 sm:h-18 sm:w-16" fill="none">
        <rect x="23" y="45" width="10" height="9" rx="2" fill="#7F4F24" stroke="#244237" strokeWidth="2.2" />
        <polygon points="28,12 14,32 42,32" fill="#40916C" stroke="#244237" strokeWidth="2.3" strokeLinejoin="round" />
        <polygon points="28,22 10,46 46,46" fill="#2D6A4F" stroke="#244237" strokeWidth="2.3" strokeLinejoin="round" />
        <circle cx="28" cy="10" r="4" fill="#FFD166" stroke="#244237" strokeWidth="1.8" />
        <circle cx="23" cy="30" r="2.3" fill="#E0284F" />
        <circle cx="33" cy="36" r="2.3" fill="#FFD166" />
        <circle cx="20" cy="41" r="2.3" fill="#FF9EB5" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 56 58" className="h-16 w-14 sm:h-18 sm:w-16" fill="none">
      <rect x="16" y="42" width="24" height="10" rx="3" fill="#FFFDD0" stroke="#5C4033" strokeWidth="2.4" />
      <path d="M28 42 C28 32, 22 28, 25 20 M27 32 L36 25" stroke="#8B5A42" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="23" cy="18" r="8" fill="#FFB5C8" stroke="#5C4033" strokeWidth="2.2" />
      <circle cx="34" cy="22" r="7" fill="#FFD1DC" stroke="#5C4033" strokeWidth="2.2" />
      <circle cx="17" cy="24" r="6" fill="#FF9EB5" stroke="#5C4033" strokeWidth="2.2" />
    </svg>
  );
};

export const CafeScene: React.FC<CafeSceneProps> = ({
  decor,
  customers,
  craftedRecipe,
  kittyCelebrating,
  rewards,
  onServeCustomer,
}) => {
  const slots = [0, 1, 2];
  const palette = THEME_PALETTES[decor.theme] ?? THEME_PALETTES.clasico;

  return (
    <section
      aria-label="Salón de la cafetería"
      data-theme={palette.id}
      className="relative flex flex-1 min-h-0 w-full flex-col justify-between overflow-hidden border-b-[3px] border-[var(--theme-ink,#5C4033)]"
      style={getWallpaperStyle(decor.wallpaper, palette)}
    >
      {/* Top Scalloped Awning Trim */}
      <div
        className="pointer-events-none relative z-20 flex h-3.5 w-full shrink-0 border-b-2 border-[var(--theme-ink,#5C4033)]/50"
        aria-hidden="true"
      >
        {Array.from({ length: 16 }).map((_, idx) => (
          <div
            key={idx}
            className="h-full flex-1"
            style={{
              backgroundColor: idx % 2 === 0 ? palette.awningA : palette.awningB,
            }}
          />
        ))}
      </div>

      <GarlandDecoration garland={decor.garland} />

      {/* Seasonal ambient floating details */}
      {palette.ambientKind !== 'none' && (
        <div
          className="pointer-events-none absolute inset-x-0 top-10 z-0 flex justify-between px-12 opacity-65"
          aria-hidden="true"
        >
          <span className="text-base animate-kawaii-sway">
            {palette.ambientKind === 'spooky'
              ? '🎃'
              : palette.ambientKind === 'snow'
                ? '❄️'
                : palette.ambientKind === 'hearts'
                  ? '💕'
                  : '🌸'}
          </span>
          <span className="text-base animate-kawaii-bounce">
            {palette.ambientKind === 'spooky'
              ? '✨'
              : palette.ambientKind === 'snow'
                ? '❄️'
                : palette.ambientKind === 'hearts'
                  ? '💖'
                  : '🌸'}
          </span>
        </div>
      )}

      {/* Background Window + Cozy Café Sign + Plant */}
      <div className="pointer-events-none absolute inset-x-0 top-9 flex items-start justify-between px-4 sm:px-8" aria-hidden="true">
        {/* Cute Café Window */}
        <div className="relative h-14 w-18 rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[#FFFDD0]/90 p-1.5 shadow-sm sm:h-18 sm:w-22">
          <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-1">
            {[0, 1, 2, 3].map((pane) => (
              <div
                key={pane}
                className="relative overflow-hidden rounded-sm"
                style={{ backgroundColor: palette.windowSky }}
              >
                {palette.ambientKind === 'spooky' && pane === 0 && (
                  <span className="absolute top-0.5 left-1 text-[9px]">🌙</span>
                )}
                {palette.ambientKind === 'snow' && (
                  <span className="absolute top-0.5 right-1 text-[8px] text-white">❄</span>
                )}
                {palette.ambientKind === 'hearts' && pane === 1 && (
                  <span className="absolute top-0.5 right-0.5 text-[8px]">💗</span>
                )}
                {palette.ambientKind === 'petals' && pane === 1 && (
                  <span className="absolute top-0.5 right-0.5 text-[8px]">🌸</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Cozy Café Sign */}
        <div className="mt-1 flex flex-col items-center">
          <div
            className="rounded-2xl border-[2.5px] px-3 py-1 shadow-[0_2px_0_var(--theme-ink,#5C4033)]"
            style={{
              backgroundColor: palette.softBg,
              borderColor: palette.inkColor,
            }}
          >
            <span
              className="font-display text-xs font-bold tracking-wide sm:text-sm"
              style={{ color: palette.inkColor }}
            >
              {palette.id === 'clasico' ? 'Sweet Café' : palette.name}
            </span>
          </div>
        </div>

        {/* Optional Plant Decor */}
        <div className="flex w-16 justify-end sm:w-22">
          {decor.plant !== 'ninguna' && (
            <div className="flex flex-col items-center animate-kawaii-sway">
              <PlantDecor plant={decor.plant} />
            </div>
          )}
        </div>
      </div>

      {/* Customer Row + Thought Bubbles */}
      <div className="relative z-10 mt-auto grid w-full grid-cols-3 items-end gap-1.5 px-2 pb-10 sm:gap-4 sm:px-6 sm:pb-12">
        {slots.map((slotIndex) => {
          const order = customers.find((c) => c.slotIndex === slotIndex);
          const slotRewards = rewards.filter((r) => r.slotIndex === slotIndex);

          if (!order) {
            return (
              <div
                key={slotIndex}
                className="flex h-36 flex-col items-center justify-end sm:h-44"
              >
                <span className="mb-2 rounded-lg bg-white/75 px-2 py-0.5 text-[11px] font-bold text-[#5C4033]">
                  Esperando...
                </span>
              </div>
            );
          }

          const charDef = CHARACTERS[order.characterId];
          const recipeDef = RECIPES.find((r) => r.id === order.recipeId) ?? RECIPES[0];
          const secondaryDef = order.secondaryRecipeId
            ? RECIPES.find((r) => r.id === order.secondaryRecipeId)
            : undefined;
          const canReceiveCrafted =
            craftedRecipe !== null &&
            (craftedRecipe.id === order.recipeId ||
              craftedRecipe.id === order.secondaryRecipeId);
          const isFav =
            charDef.favoriteRecipe === order.recipeId ||
            charDef.favoriteRecipe === order.secondaryRecipeId;
          const patiencePct = Math.max(0, Math.min(100, (order.patience / order.maxPatience) * 100));
          const barColor =
            patiencePct > 55 ? '#74C69D' : patiencePct > 25 ? '#FFD166' : '#FF5C8A';

          return (
            <div
              key={order.instanceId}
              className="relative flex flex-col items-center justify-end"
            >
              {/* Floating reward feedback */}
              {slotRewards.map((rw) => (
                <div
                  key={rw.id}
                  className="pointer-events-none absolute -top-9 z-30 flex items-center gap-1 rounded-xl border-2 border-[#5C4033] bg-[#FFFDD0] px-2 py-0.5 text-xs font-extrabold text-[#5C4033] shadow-sm animate-kawaii-float"
                >
                  <span className="flex items-center gap-0.5 tabular-nums">
                    +{rw.coins}
                    <GoldenBowIcon className="h-3.5 w-3.5" />
                  </span>
                  {rw.hearts > 0 && (
                    <span className="flex items-center gap-0.5 tabular-nums text-[#E0284F]">
                      +{rw.hearts}
                      <HeartIcon className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              ))}

              {/* Thought Bubble */}
              {order.mood === 'served' && order.servedPhrase ? (
                <div
                  data-testid="friendship-phrase"
                  role="status"
                  className="relative mb-1 flex max-w-[114px] flex-col items-center rounded-2xl border-[2.5px] border-[#E0284F] bg-[#FFF0F5] px-2.5 py-1.5 text-center shadow-[0_3px_0_#E0284F] animate-kawaii-pop sm:max-w-[136px]"
                >
                  <div className="mb-0.5 flex items-center gap-1">
                    <HeartIcon className="h-3.5 w-3.5 shrink-0" />
                    <RecipeIcon id={recipeDef.id} className="h-5 w-5 shrink-0" />
                  </div>
                  <span className="text-[10.5px] font-extrabold leading-tight text-[#5C4033] sm:text-xs">
                    {order.servedPhrase}
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onServeCustomer(order.instanceId)}
                  aria-label={`Pedido${order.isVip ? ' VIP' : ''} de ${charDef.name}: ${recipeDef.name}${secondaryDef ? ` + ${secondaryDef.name}` : ''}${canReceiveCrafted ? ' (Tocar para entregar)' : ''}`}
                  className={`group relative mb-1 flex flex-col items-center rounded-2xl border-[2.5px] px-2 py-1.5 transition-transform animate-kawaii-pop ${
                    canReceiveCrafted
                      ? 'border-[#E0284F] bg-[#FFFDD0] ring-2 ring-[#FF9EB5] scale-105 cursor-pointer shadow-[0_3px_0_#E0284F]'
                      : order.isVip
                        ? 'border-[#B45309] bg-[#FFFBEB] shadow-[0_2px_0_#B45309]'
                        : 'border-[#5C4033] bg-white shadow-[0_2px_0_#5C4033]'
                  }`}
                >
                  {order.isVip && (
                    <span className="-mt-3 mb-0.5 rounded-md border border-[#5C4033] bg-[#FFD166] px-1.5 py-0.2 text-[9px] font-black tracking-wide text-[#5C4033]">
                      ★ VIP {secondaryDef ? 'COMBO' : ''}
                    </span>
                  )}
                  <div className="flex items-center gap-0.5">
                    <RecipeIcon
                      id={recipeDef.id}
                      className={secondaryDef ? 'h-7 w-7 sm:h-8 sm:w-8' : 'h-8 w-8 sm:h-10 sm:w-10'}
                    />
                    {secondaryDef && (
                      <>
                        <span className="text-[10px] font-black text-[#8B6554]">+</span>
                        <RecipeIcon
                          id={secondaryDef.id}
                          className="h-7 w-7 sm:h-8 sm:w-8"
                        />
                      </>
                    )}
                    {isFav && (
                      <HeartIcon className="h-3.5 w-3.5 shrink-0" />
                    )}
                  </div>
                  <span className="max-w-[96px] truncate text-[10px] font-extrabold text-[#5C4033] sm:text-xs">
                    {canReceiveCrafted
                      ? '¡Entregar!'
                      : secondaryDef
                        ? 'Combo x2'
                        : recipeDef.name}
                  </span>

                  {/* Patience Bar */}
                  <div className="mt-1 h-1.5 w-16 overflow-hidden rounded-full bg-[#EFE5DC] sm:w-20">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${patiencePct}%`,
                        backgroundColor: barColor,
                      }}
                    />
                  </div>
                </button>
              )}

              {/* Character Avatar */}
              <button
                type="button"
                onClick={() => onServeCustomer(order.instanceId)}
                aria-label={`${charDef.name} (${charDef.speciesLabel})`}
                className="relative flex flex-col items-center focus-visible:outline-none"
              >
                <CustomerSvg
                  characterId={order.characterId}
                  mood={order.mood}
                  className="h-16 w-16 animate-kawaii-bounce sm:h-20 sm:w-20"
                />
                <span className="-mt-1 rounded-lg border border-[#5C4033]/30 bg-[#FFF9F2]/95 px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-[#5C4033]">
                  {charDef.name}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Café Counter with Kitty Chef */}
      <div
        className="relative z-20 flex h-13 w-full shrink-0 items-center justify-center border-t-[3px] border-[var(--theme-ink,#5C4033)] px-4 sm:h-15"
        style={getCounterStyle(decor.table)}
      >
        <div className="relative -top-2 flex items-center gap-2 sm:-top-3">
          <KittyChefSvg
            className="h-16 w-16 sm:h-20 sm:w-20"
            celebrating={kittyCelebrating}
            outfit={decor.outfit}
          />
        </div>
      </div>
    </section>
  );
};
