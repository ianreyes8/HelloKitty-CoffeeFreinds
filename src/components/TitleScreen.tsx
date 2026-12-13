import React from 'react';
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Flame,
  Lock,
  Mail,
  Play,
  RotateCcw,
  ShoppingBag,
  Sliders,
  Sparkles,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { isModeUnlocked, MODE_UNLOCK_DAYS } from '../game/logic';
import {
  ActiveSessionSnapshot,
  CollectionTab,
  GameMode,
  OutfitId,
  ThemePalette,
} from '../game/types';
import { GrandFinaleBanner } from './GrandFinaleBanner';
import { KittyChefSvg } from './svg/Characters';
import { GoldenBowIcon, HeartIcon, RecipeIcon } from './svg/FoodAndItems';

interface TitleScreenProps {
  muted: boolean;
  totalCoins: number;
  totalServed: number;
  highestDay: number;
  streakCount: number;
  secretUnlocked: boolean;
  secretUnread: boolean;
  bestRushServed: number;
  bestEndlessServed: number;
  readyDailyCount: number;
  readyFriendsCount: number;
  readyMilestonesCount: number;
  discoveredRecipesCount: number;
  totalRecipesCount: number;
  ownedDecorCount: number;
  totalDecorCount: number;
  extrasUnread: boolean;
  theme: ThemePalette;
  outfit: OutfitId;
  savedSession: ActiveSessionSnapshot | null;
  selectedMode: GameMode;
  selectedLevelDay: number;
  onChangeLevelDay: (day: number) => void;
  onSelectMode: (mode: GameMode) => void;
  onOpenCollection: (tab: CollectionTab) => void;
  onOpenShop: () => void;
  onOpenExtras: () => void;
  onOpenSecretNote: () => void;
  allMilestonesCompleted: boolean;
  grandFinaleUnread: boolean;
  onOpenGrandFinale: () => void;
  onResumeSession: () => void;
  onRequestReset: () => void;
  onOpenSettings: () => void;
  onStart: () => void;
  onToggleMute: () => void;
}

const MODE_OPTIONS: { id: GameMode; label: string; tag: string; desc: string }[] = [
  {
    id: 'niveles',
    label: 'Por Niveles',
    tag: 'Días',
    desc: 'Cumple metas por día y gana bonos de lazos dorados.',
  },
  {
    id: 'hora_pico',
    label: 'Hora Pico',
    tag: '60s',
    desc: 'Contrarreloj de 60s con 4 clientes a la vez, combos y récord.',
  },
  {
    id: 'infinito',
    label: 'Infinito',
    tag: 'Rondas',
    desc: 'Oleadas sin fin cada 5 pedidos con 3 estrellitas de vida.',
  },
  {
    id: 'relajado',
    label: 'Relajado',
    tag: 'Libre',
    desc: 'Cocina sin prisas y colecciona regalos a tu ritmo.',
  },
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  muted,
  totalCoins,
  totalServed,
  highestDay,
  streakCount,
  secretUnlocked,
  secretUnread,
  bestRushServed,
  bestEndlessServed,
  readyDailyCount,
  readyFriendsCount,
  readyMilestonesCount,
  discoveredRecipesCount,
  totalRecipesCount,
  ownedDecorCount,
  totalDecorCount,
  extrasUnread,
  theme,
  outfit,
  savedSession,
  selectedMode,
  selectedLevelDay,
  onChangeLevelDay,
  onSelectMode,
  onOpenCollection,
  onOpenShop,
  onOpenExtras,
  onOpenSecretNote,
  allMilestonesCompleted,
  grandFinaleUnread,
  onOpenGrandFinale,
  onResumeSession,
  onRequestReset,
  onOpenSettings,
  onStart,
  onToggleMute,
}) => {
  const activeOption = MODE_OPTIONS.find((m) => m.id === selectedMode) ?? MODE_OPTIONS[0];
  const savedLabel = savedSession
    ? savedSession.mode === 'niveles'
      ? `Día ${savedSession.currentDay}`
      : savedSession.mode === 'infinito'
        ? `Infinito (${savedSession.endlessServed})`
        : savedSession.mode === 'hora_pico'
          ? `Hora Pico (${savedSession.rushTimeLeft}s)`
          : 'Relajado'
    : null;

  return (
    <main
      data-theme={theme.id}
      className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-3 sm:px-5 ${
        allMilestonesCompleted ? 'gap-1 py-2 sm:py-3.5' : 'gap-1 py-2.5 sm:py-4'
      }`}
      style={{
        background: `repeating-linear-gradient(90deg, ${theme.cafeStripeA} 0px, ${theme.cafeStripeA} 28px, ${theme.cafeStripeB} 28px, ${theme.cafeStripeB} 56px)`,
      }}
    >
      {/* Cute top café awning */}
      <div
        className="pointer-events-none absolute top-0 left-0 right-0 flex h-7 overflow-hidden border-b-[3px] border-[var(--theme-ink,#5C4033)] sm:h-8"
        aria-hidden="true"
      >
        {Array.from({ length: 18 }).map((_, idx) => (
          <div
            key={idx}
            className="h-full flex-1 border-r-2 border-black/10"
            style={{
              backgroundColor: idx % 2 === 0 ? theme.awningA : theme.awningB,
            }}
          />
        ))}
      </div>

      {/* Top stats, surprise letter & mute */}
      <div className="relative z-10 mt-4 flex w-full max-w-md items-center justify-between gap-1.5 sm:mt-5">
        <div className="flex min-w-0 flex-wrap items-center gap-1 rounded-xl bg-white/85 px-2 py-1 text-[10.5px] font-extrabold text-[var(--theme-ink,#5C4033)] sm:gap-1.5 sm:px-2.5 sm:text-sm">
          <span className="flex items-center gap-0.5 tabular-nums sm:gap-1">
            <GoldenBowIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            {totalCoins}
          </span>
          <span aria-hidden="true" className="text-[var(--theme-ink-soft,#8B6554)]">·</span>
          <span className="whitespace-nowrap tabular-nums">Día {highestDay}</span>
          <span aria-hidden="true" className="text-[var(--theme-ink-soft,#8B6554)]">·</span>
          <span
            className="flex items-center gap-0.5 tabular-nums text-[var(--theme-accent,#E0284F)]"
            title={`Racha diaria: ${streakCount} días`}
          >
            <Flame className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
            {streakCount}d
          </span>
          {(bestRushServed > 0 || bestEndlessServed > 0) && (
            <>
              <span aria-hidden="true" className="text-[var(--theme-ink-soft,#8B6554)]">·</span>
              <span className="flex items-center gap-0.5 tabular-nums">
                <HeartIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                {Math.max(bestRushServed, bestEndlessServed)}
              </span>
            </>
          )}
          {bestRushServed === 0 && bestEndlessServed === 0 && totalServed > 0 && (
            <>
              <span aria-hidden="true" className="text-[var(--theme-ink-soft,#8B6554)]">·</span>
              <span className="whitespace-nowrap tabular-nums">{totalServed}p</span>
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenSecretNote}
            aria-label="Abrir carta sorpresa"
            className={`relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] px-2.5 shadow-[0_3px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none ${
              secretUnlocked
                ? 'bg-[#FFD166] text-[var(--theme-ink,#5C4033)]'
                : 'bg-[var(--theme-surface,#FFF9F2)] text-[var(--theme-ink-soft,#8B6554)]'
            }`}
          >
            <Mail className="h-4 w-4" />
            {secretUnread && (
              <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-[var(--theme-ink,#5C4033)] bg-[var(--theme-accent,#E0284F)]" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Abrir ajustes"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-surface,#FFF9F2)] text-[var(--theme-ink,#5C4033)] shadow-[0_3px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none"
          >
            <Sliders className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-soft,#FFFDD0)] px-3 py-2 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_3px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span className="hidden sm:inline">{muted ? 'Silencio' : 'Sonido'}</span>
          </button>
        </div>
      </div>

      {/* Center Hero Showcase Card */}
      <div
        className={`relative z-10 flex w-full max-w-sm flex-col items-center rounded-[28px] border-[3.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-surface,#FFF9F2)] px-3.5 text-center shadow-[0_7px_0_var(--theme-ink,#5C4033)] sm:px-6 ${
          allMilestonesCompleted ? 'py-2 sm:py-3.5' : 'py-3 sm:py-4'
        }`}
      >
        <div className="mb-0.5 flex items-center justify-center gap-2">
          <RecipeIcon id="pastel_fresa" className="h-5 w-5 animate-kawaii-sway sm:h-6 sm:w-6" />
          <RecipeIcon id="matcha_latte" className="h-5 w-5 animate-kawaii-sway sm:h-6 sm:w-6" />
        </div>

        <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-[var(--theme-ink,#5C4033)] sm:text-4xl">
          Kitty&apos;s Sweet Café
        </h1>
        <p className="mt-0.5 text-xs font-bold text-[var(--theme-ink-soft,#8B6554)] sm:text-sm">
          {theme.id === 'clasico'
            ? 'Pastelería mágica y amigos adorables'
            : `Temporada: ${theme.name}`}
        </p>

        {/* Kitty Protagonist */}
        <div
          className={`relative flex items-center justify-center ${
            allMilestonesCompleted ? 'my-0.5 sm:my-1' : 'my-1 sm:my-1.5'
          }`}
        >
          <div
            className={`absolute rounded-full bg-[var(--theme-header,#FFD1DC)]/70 ${
              allMilestonesCompleted ? 'h-16 w-16 sm:h-20 sm:w-20' : 'h-[72px] w-[72px] sm:h-20 sm:w-20'
            }`}
            aria-hidden="true"
          />
          <KittyChefSvg
            className={`relative z-10 animate-kawaii-bounce ${
              allMilestonesCompleted ? 'h-16 w-16 sm:h-20 sm:w-20' : 'h-[72px] w-[72px] sm:h-24 sm:w-24'
            }`}
            celebrating
            outfit={outfit}
          />
        </div>

        {/* 2x2 Mode Selector */}
        <div
          className="mb-1.5 grid w-full grid-cols-2 gap-1.5 rounded-2xl border-2 border-[var(--theme-ink,#5C4033)]/25 bg-[var(--theme-soft,#FFFDD0)] p-1.5"
          role="radiogroup"
          aria-label="Modo de juego"
        >
          {MODE_OPTIONS.map((opt) => {
            const unlocked = isModeUnlocked(opt.id, highestDay);
            const unlockDay = MODE_UNLOCK_DAYS[opt.id];
            const active = unlocked && selectedMode === opt.id;
            const subTag = !unlocked
              ? `Día ${unlockDay}`
              : opt.id === 'niveles'
                ? `Día ${highestDay}`
                : opt.id === 'infinito' && bestEndlessServed > 0
                  ? `Récord ${bestEndlessServed}`
                  : opt.tag;

            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={!unlocked}
                aria-label={
                  unlocked
                    ? `${opt.label} ${subTag}`
                    : `${opt.label} bloqueado hasta el Día ${unlockDay}`
                }
                onClick={() => {
                  if (unlocked) onSelectMode(opt.id);
                }}
                className={`flex min-h-[44px] items-center justify-between gap-1 rounded-xl px-2.5 py-1 text-left transition-colors ${
                  !unlocked
                    ? 'cursor-not-allowed border-2 border-dashed border-[var(--theme-ink,#5C4033)]/25 bg-white/45 text-[var(--theme-ink-soft,#8B6554)] opacity-75'
                    : active
                      ? 'border-2 border-[var(--theme-ink,#5C4033)] bg-[var(--theme-header,#FFD1DC)] text-[var(--theme-ink,#5C4033)] shadow-[0_2px_0_var(--theme-ink,#5C4033)]'
                      : 'border-2 border-transparent text-[var(--theme-ink-soft,#8B6554)] hover:bg-white/60'
                }`}
              >
                <span className="flex min-w-0 items-center gap-1 text-[11.5px] font-extrabold leading-tight">
                  {!unlocked && <Lock className="h-3.5 w-3.5 shrink-0" />}
                  <span className="truncate">{opt.label}</span>
                </span>
                <span className="shrink-0 text-[10px] font-bold opacity-85 tabular-nums">
                  {subTag}
                </span>
              </button>
            );
          })}
        </div>

        {selectedMode === 'niveles' && highestDay > 1 ? (
          <div className="mb-2 flex w-full items-center justify-between gap-2 rounded-xl border-2 border-[var(--theme-ink,#5C4033)]/25 bg-white/80 px-2 py-1">
            <button
              type="button"
              disabled={selectedLevelDay <= 1}
              onClick={() => onChangeLevelDay(Math.max(1, selectedLevelDay - 1))}
              aria-label="Día anterior"
              className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[var(--theme-ink,#5C4033)] bg-[var(--theme-soft,#FFFDD0)] text-[var(--theme-ink,#5C4033)] disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-[11.5px] font-extrabold text-[var(--theme-ink,#5C4033)] tabular-nums">
              Elegir día: Día {selectedLevelDay} / {highestDay}
            </span>
            <button
              type="button"
              disabled={selectedLevelDay >= highestDay}
              onClick={() => onChangeLevelDay(Math.min(highestDay, selectedLevelDay + 1))}
              aria-label="Siguiente día"
              className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[var(--theme-ink,#5C4033)] bg-[var(--theme-soft,#FFFDD0)] text-[var(--theme-ink,#5C4033)] disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <p className="mb-2.5 min-h-[26px] text-[11px] font-bold leading-snug text-[var(--theme-ink-soft,#8B6554)]">
            {activeOption.desc}
          </p>
        )}

        {/* Primary Play / Resume Actions */}
        {savedSession ? (
          <div className="flex w-full gap-2">
            <button
              type="button"
              onClick={onResumeSession}
              aria-label={`Continuar partida guardada (${savedLabel})`}
              className="flex min-h-[48px] flex-1 flex-col items-center justify-center rounded-2xl border-[3px] border-[var(--theme-ink,#5C4033)] bg-[#FFD166] px-3 py-1 text-[#5C4033] shadow-[0_5px_0_var(--theme-ink,#5C4033)] transition-transform hover:bg-[#FFE082] active:translate-y-1 active:shadow-none"
            >
              <span className="font-display flex items-center gap-1 text-base font-bold leading-none">
                <Play className="h-4 w-4 fill-current" />
                Continuar
              </span>
              <span className="mt-0.5 text-[10px] font-extrabold opacity-85">
                {savedLabel}
              </span>
            </button>
            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="font-display flex min-h-[48px] flex-1 items-center justify-center rounded-2xl border-[3px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-accent,#E0284F)] px-4 py-1.5 text-xl font-bold tracking-wide text-white shadow-[0_5px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-1 active:shadow-none focus-visible:outline-4 focus-visible:outline-[#FFD166]"
            >
              Jugar
            </button>
          </div>
        ) : (
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="font-display flex min-h-[48px] w-full items-center justify-center rounded-2xl border-[3px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-accent,#E0284F)] px-8 py-1.5 text-2xl font-bold tracking-wide text-white shadow-[0_5px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-1 active:shadow-none focus-visible:outline-4 focus-visible:outline-[#FFD166]"
          >
            Jugar
          </button>
        )}
      </div>

      {/* Quick Collection Navigation Strip */}
      <nav
        aria-label="Colección y diario"
        className="relative z-10 grid w-full max-w-sm grid-cols-2 gap-1.5 sm:gap-2"
      >
        <button
          type="button"
          onClick={() => onOpenCollection('diarios')}
          className="flex min-h-[42px] min-w-0 items-center justify-between gap-1.5 overflow-hidden rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-soft,#FFFDD0)] px-2.5 py-1 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_3px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none sm:min-h-[44px] sm:px-3"
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <CalendarDays className="h-4 w-4 shrink-0 text-[var(--theme-accent,#E0284F)]" />
            <span className="truncate">Diarios</span>
          </span>
          {readyDailyCount > 0 && (
            <span className="shrink-0 text-[11px] font-extrabold text-[var(--theme-accent,#E0284F)] tabular-nums">
              {readyDailyCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onOpenCollection('amigos')}
          className="flex min-h-[42px] min-w-0 items-center justify-between gap-1.5 overflow-hidden rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-soft,#FFFDD0)] px-2.5 py-1 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_3px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none sm:min-h-[44px] sm:px-3"
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <Users className="h-4 w-4 shrink-0 text-[var(--theme-accent,#E0284F)]" />
            <span className="truncate">Amigos</span>
          </span>
          {readyFriendsCount > 0 && (
            <span className="shrink-0 text-[11px] font-extrabold text-[var(--theme-accent,#E0284F)] tabular-nums">
              {readyFriendsCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onOpenCollection('metas')}
          className="flex min-h-[42px] min-w-0 items-center justify-between gap-1.5 overflow-hidden rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-soft,#FFFDD0)] px-2.5 py-1 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_3px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none sm:min-h-[44px] sm:px-3"
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <Trophy className="h-4 w-4 shrink-0 text-[var(--theme-accent,#E0284F)]" />
            <span className="truncate">Metas</span>
          </span>
          {readyMilestonesCount > 0 && (
            <span className="shrink-0 text-[11px] font-extrabold text-[var(--theme-accent,#E0284F)] tabular-nums">
              {readyMilestonesCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onOpenCollection('recetas')}
          className="flex min-h-[42px] min-w-0 items-center justify-between gap-1 overflow-hidden rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-soft,#FFFDD0)] px-2 py-1 text-[10.5px] font-extrabold tracking-tight text-[var(--theme-ink,#5C4033)] shadow-[0_3px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none sm:min-h-[44px] sm:px-3 sm:text-xs sm:tracking-normal"
        >
          <span className="flex min-w-0 items-center gap-1">
            <BookOpen className="h-3.5 w-3.5 shrink-0 text-[var(--theme-accent,#E0284F)] sm:h-4 sm:w-4" />
            <span className="truncate">Diario de Recetas</span>
          </span>
          <span className="shrink-0 text-[10px] font-bold text-[var(--theme-ink-soft,#8B6554)] tabular-nums">
            {discoveredRecipesCount}/{totalRecipesCount}
          </span>
        </button>
      </nav>

      {/* Shop, Extras & Reset from zero */}
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center gap-1">
        <div className="grid w-full grid-cols-[1.24fr_0.92fr_0.94fr] gap-1.5">
          <button
            type="button"
            onClick={onOpenShop}
            className="flex min-h-[42px] items-center justify-center gap-1 rounded-xl border-2 border-[var(--theme-ink,#5C4033)] bg-[var(--theme-header,#FFD1DC)] px-1.5 py-1 text-[10.5px] font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_2px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none tabular-nums sm:px-2 sm:text-xs"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0 text-[var(--theme-accent,#E0284F)]" />
            <span className="whitespace-nowrap">Tienda ({ownedDecorCount}/{totalDecorCount})</span>
          </button>

          <button
            type="button"
            onClick={onOpenExtras}
            aria-label="Abrir extras del café"
            className="relative flex min-h-[42px] items-center justify-center gap-1 rounded-xl border-2 border-[var(--theme-ink,#5C4033)] bg-[#FFF8DC] px-1.5 py-1 text-[10.5px] font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_2px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none sm:px-2 sm:text-xs"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C9962B]" />
            <span>Extras</span>
            {extrasUnread && (
              <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-[var(--theme-ink,#5C4033)] bg-[var(--theme-accent,#E0284F)]" />
            )}
          </button>

          <button
            type="button"
            onClick={onRequestReset}
            aria-label="Reiniciar desde 0"
            className="flex min-h-[42px] items-center justify-center gap-1 rounded-xl border-2 border-[var(--theme-ink,#5C4033)]/45 bg-[var(--theme-surface,#FFF9F2)]/95 px-1.5 py-1 text-[10.5px] font-extrabold text-[var(--theme-ink,#5C4033)] transition-colors hover:bg-[#FFD6E0] active:translate-y-0.5 sm:px-2 sm:text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0 text-[var(--theme-accent,#E0284F)]" />
            <span>Reiniciar</span>
          </button>
        </div>
        {!allMilestonesCompleted && (
          <p className="rounded-lg bg-white/80 px-2.5 py-0.5 text-center text-[10.5px] font-bold text-[var(--theme-ink,#5C4033)]">
            Guardado automático activo · Temas de estación y diseños
          </p>
        )}
      </div>

      {/* Separate Golden Completion Banner with Pastel-Gold Envelope */}
      {allMilestonesCompleted && (
        <div className="relative z-10 flex w-full justify-center">
          <GrandFinaleBanner
            unread={grandFinaleUnread}
            onOpenLetter={onOpenGrandFinale}
          />
        </div>
      )}
    </main>
  );
};

