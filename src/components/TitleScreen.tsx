import React from 'react';
import {
  BookOpen,
  CalendarDays,
  Flame,
  Lock,
  Mail,
  Play,
  RotateCcw,
  ShoppingBag,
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
  readyMilestonesCount: number;
  discoveredRecipesCount: number;
  totalRecipesCount: number;
  ownedDecorCount: number;
  totalDecorCount: number;
  theme: ThemePalette;
  outfit: OutfitId;
  savedSession: ActiveSessionSnapshot | null;
  selectedMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  onOpenCollection: (tab: CollectionTab) => void;
  onOpenShop: () => void;
  onOpenSecretNote: () => void;
  allMilestonesCompleted: boolean;
  grandFinaleUnread: boolean;
  onOpenGrandFinale: () => void;
  onResumeSession: () => void;
  onRequestReset: () => void;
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
  readyMilestonesCount,
  discoveredRecipesCount,
  totalRecipesCount,
  ownedDecorCount,
  totalDecorCount,
  theme,
  outfit,
  savedSession,
  selectedMode,
  onSelectMode,
  onOpenCollection,
  onOpenShop,
  onOpenSecretNote,
  allMilestonesCompleted,
  grandFinaleUnread,
  onOpenGrandFinale,
  onResumeSession,
  onRequestReset,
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
      className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden px-4 sm:px-5 ${
        allMilestonesCompleted ? 'gap-1 py-2.5 sm:py-3.5' : 'gap-1.5 py-3.5 sm:py-5'
      }`}
      style={{
        background: `repeating-linear-gradient(90deg, ${theme.cafeStripeA} 0px, ${theme.cafeStripeA} 28px, ${theme.cafeStripeB} 28px, ${theme.cafeStripeB} 56px)`,
      }}
    >
      {/* Cute top café awning */}
      <div
        className="pointer-events-none absolute top-0 left-0 right-0 flex h-8 overflow-hidden border-b-[3px] border-[var(--theme-ink,#5C4033)]"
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
      <div className="relative z-10 mt-5 flex w-full max-w-md items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-white/80 px-2.5 py-1 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] sm:text-sm">
          <span className="flex items-center gap-1 tabular-nums">
            <GoldenBowIcon className="h-5 w-5" />
            {totalCoins}
          </span>
          <span aria-hidden="true" className="text-[var(--theme-ink-soft,#8B6554)]">·</span>
          <span className="tabular-nums">Día {highestDay}</span>
          <span aria-hidden="true" className="text-[var(--theme-ink-soft,#8B6554)]">·</span>
          <span
            className="flex items-center gap-0.5 tabular-nums text-[var(--theme-accent,#E0284F)]"
            title={`Racha diaria: ${streakCount} días`}
          >
            <Flame className="h-3.5 w-3.5 shrink-0" />
            {streakCount}d
          </span>
          {(bestRushServed > 0 || bestEndlessServed > 0) && (
            <>
              <span aria-hidden="true" className="text-[var(--theme-ink-soft,#8B6554)]">·</span>
              <span className="flex items-center gap-1 tabular-nums">
                <HeartIcon className="h-3.5 w-3.5" />
                {Math.max(bestRushServed, bestEndlessServed)}
              </span>
            </>
          )}
          {bestRushServed === 0 && bestEndlessServed === 0 && totalServed > 0 && (
            <>
              <span aria-hidden="true" className="text-[var(--theme-ink-soft,#8B6554)]">·</span>
              <span className="tabular-nums">{totalServed} ped.</span>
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
            onClick={onToggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-soft,#FFFDD0)] px-3 py-2 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_3px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span>{muted ? 'Silencio' : 'Sonido'}</span>
          </button>
        </div>
      </div>

      {/* Center Hero Showcase Card */}
      <div
        className={`relative z-10 flex w-full max-w-sm flex-col items-center rounded-[28px] border-[3.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-surface,#FFF9F2)] px-4 text-center shadow-[0_8px_0_var(--theme-ink,#5C4033)] sm:px-6 ${
          allMilestonesCompleted ? 'py-2.5 sm:py-3.5' : 'py-3.5 sm:py-5'
        }`}
      >
        <div className="mb-0.5 flex items-center justify-center gap-2">
          <RecipeIcon id="pastel_fresa" className="h-6 w-6 animate-kawaii-sway" />
          <RecipeIcon id="matcha_latte" className="h-6 w-6 animate-kawaii-sway" />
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
            allMilestonesCompleted ? 'my-1' : 'my-1.5'
          }`}
        >
          <div
            className={`absolute rounded-full bg-[var(--theme-header,#FFD1DC)]/70 ${
              allMilestonesCompleted ? 'h-16 w-16 sm:h-20 sm:w-20' : 'h-20 w-20'
            }`}
            aria-hidden="true"
          />
          <KittyChefSvg
            className={`relative z-10 animate-kawaii-bounce ${
              allMilestonesCompleted ? 'h-16 w-16 sm:h-20 sm:w-20' : 'h-20 w-20 sm:h-24 sm:w-24'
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

        <p className="mb-2.5 min-h-[26px] text-[11px] font-bold leading-snug text-[var(--theme-ink-soft,#8B6554)]">
          {activeOption.desc}
        </p>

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
        className="relative z-10 grid w-full max-w-sm grid-cols-2 gap-2"
      >
        <button
          type="button"
          onClick={() => onOpenCollection('diarios')}
          className="flex min-h-[44px] items-center justify-between gap-1.5 rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-soft,#FFFDD0)] px-3 py-1.5 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_3px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none"
        >
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 shrink-0 text-[var(--theme-accent,#E0284F)]" />
            <span>Diarios</span>
          </span>
          {readyDailyCount > 0 && (
            <span className="text-[11px] font-extrabold text-[var(--theme-accent,#E0284F)] tabular-nums">
              {readyDailyCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onOpenCollection('amigos')}
          className="flex min-h-[44px] items-center justify-between gap-1.5 rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-soft,#FFFDD0)] px-3 py-1.5 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_3px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none"
        >
          <span className="flex items-center gap-1.5">
            <Users className="h-4 w-4 shrink-0 text-[var(--theme-accent,#E0284F)]" />
            <span>Amigos</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => onOpenCollection('metas')}
          className="flex min-h-[44px] items-center justify-between gap-1.5 rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-soft,#FFFDD0)] px-3 py-1.5 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_3px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none"
        >
          <span className="flex items-center gap-1.5">
            <Trophy className="h-4 w-4 shrink-0 text-[var(--theme-accent,#E0284F)]" />
            <span>Metas</span>
          </span>
          {readyMilestonesCount > 0 && (
            <span className="text-[11px] font-extrabold text-[var(--theme-accent,#E0284F)] tabular-nums">
              {readyMilestonesCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onOpenCollection('recetas')}
          className="flex min-h-[44px] items-center justify-between gap-1.5 rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-soft,#FFFDD0)] px-3 py-1.5 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_3px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none"
        >
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <BookOpen className="h-4 w-4 shrink-0 text-[var(--theme-accent,#E0284F)]" />
            <span>Diario de Recetas</span>
          </span>
          <span className="text-[10px] font-bold text-[var(--theme-ink-soft,#8B6554)] tabular-nums">
            {discoveredRecipesCount}/{totalRecipesCount}
          </span>
        </button>
      </nav>

      {/* Shop & Reset from zero */}
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center gap-1">
        <div className="grid w-full grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenShop}
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border-2 border-[var(--theme-ink,#5C4033)] bg-[var(--theme-header,#FFD1DC)] px-2.5 py-1 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_2px_0_var(--theme-ink,#5C4033)] transition-transform active:translate-y-0.5 active:shadow-none tabular-nums"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0 text-[var(--theme-accent,#E0284F)]" />
            <span>Tienda ({ownedDecorCount}/{totalDecorCount})</span>
          </button>

          <button
            type="button"
            onClick={onRequestReset}
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border-2 border-[var(--theme-ink,#5C4033)]/45 bg-[var(--theme-surface,#FFF9F2)]/95 px-2.5 py-1 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] transition-colors hover:bg-[#FFD6E0] active:translate-y-0.5"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0 text-[var(--theme-accent,#E0284F)]" />
            <span>Reiniciar desde 0</span>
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

