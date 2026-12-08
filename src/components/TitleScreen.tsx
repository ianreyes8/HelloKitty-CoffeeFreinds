import React from 'react';
import {
  BookOpen,
  CalendarDays,
  Flame,
  Mail,
  Play,
  RotateCcw,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ActiveSessionSnapshot, CollectionTab, GameMode } from '../game/types';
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
  savedSession: ActiveSessionSnapshot | null;
  selectedMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  onOpenCollection: (tab: CollectionTab) => void;
  onOpenSecretNote: () => void;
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
    desc: 'Cumple metas por día, gana bonos y desbloquea recetas.',
  },
  {
    id: 'hora_pico',
    label: 'Hora Pico',
    tag: '60s',
    desc: 'Contrarreloj de 60s con combos rápidos y récord.',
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
  savedSession,
  selectedMode,
  onSelectMode,
  onOpenCollection,
  onOpenSecretNote,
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
      className="relative flex h-full w-full flex-col items-center justify-between gap-1.5 overflow-hidden px-4 py-3.5 sm:px-5 sm:py-5"
      style={{
        background:
          'repeating-linear-gradient(90deg, #FFD1DC 0px, #FFD1DC 28px, #FFE2EA 28px, #FFE2EA 56px)',
      }}
    >
      {/* Cute top café awning */}
      <div
        className="pointer-events-none absolute top-0 left-0 right-0 flex h-8 overflow-hidden border-b-[3px] border-[#5C4033]"
        aria-hidden="true"
      >
        {Array.from({ length: 18 }).map((_, idx) => (
          <div
            key={idx}
            className="h-full flex-1 border-r-2 border-[#5C4033]/20"
            style={{
              backgroundColor: idx % 2 === 0 ? '#E0284F' : '#FFFDD0',
            }}
          />
        ))}
      </div>

      {/* Top stats, surprise letter & mute */}
      <div className="relative z-10 mt-5 flex w-full max-w-md items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold text-[#5C4033] sm:text-sm">
          <span className="flex items-center gap-1 tabular-nums">
            <GoldenBowIcon className="h-5 w-5" />
            {totalCoins}
          </span>
          <span aria-hidden="true" className="text-[#8B6554]">·</span>
          <span className="tabular-nums">Día {highestDay}</span>
          <span aria-hidden="true" className="text-[#8B6554]">·</span>
          <span
            className="flex items-center gap-0.5 tabular-nums text-[#E0284F]"
            title={`Racha diaria: ${streakCount} días`}
          >
            <Flame className="h-3.5 w-3.5 shrink-0" />
            {streakCount}d
          </span>
          {(bestRushServed > 0 || bestEndlessServed > 0) && (
            <>
              <span aria-hidden="true" className="text-[#8B6554]">·</span>
              <span className="flex items-center gap-1 tabular-nums">
                <HeartIcon className="h-3.5 w-3.5" />
                {Math.max(bestRushServed, bestEndlessServed)}
              </span>
            </>
          )}
          {bestRushServed === 0 && bestEndlessServed === 0 && totalServed > 0 && (
            <>
              <span aria-hidden="true" className="text-[#8B6554]">·</span>
              <span className="tabular-nums">{totalServed} ped.</span>
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenSecretNote}
            aria-label="Abrir carta sorpresa"
            className={`relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border-[2.5px] border-[#5C4033] px-2.5 shadow-[0_3px_0_#5C4033] transition-transform active:translate-y-0.5 active:shadow-none ${
              secretUnlocked ? 'bg-[#FFD166] text-[#5C4033]' : 'bg-[#FFF9F2] text-[#8B6554]'
            }`}
          >
            <Mail className="h-4 w-4" />
            {secretUnread && (
              <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-[#5C4033] bg-[#E0284F]" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-2xl border-[2.5px] border-[#5C4033] bg-[#FFFDD0] px-3 py-2 text-xs font-extrabold text-[#5C4033] shadow-[0_3px_0_#5C4033] transition-transform active:translate-y-0.5 active:shadow-none"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span>{muted ? 'Silencio' : 'Sonido'}</span>
          </button>
        </div>
      </div>

      {/* Center Hero Showcase Card */}
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center rounded-[28px] border-[3.5px] border-[#5C4033] bg-[#FFF9F2] px-4 py-3.5 text-center shadow-[0_8px_0_#5C4033] sm:px-6 sm:py-5">
        <div className="mb-0.5 flex items-center justify-center gap-2">
          <RecipeIcon id="pastel_fresa" className="h-6 w-6 animate-kawaii-sway" />
          <RecipeIcon id="matcha_latte" className="h-6 w-6 animate-kawaii-sway" />
        </div>

        <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-[#5C4033] sm:text-4xl">
          Kitty&apos;s Sweet Café
        </h1>
        <p className="mt-0.5 text-xs font-bold text-[#8B6554] sm:text-sm">
          Pastelería mágica y amigos adorables
        </p>

        {/* Kitty Protagonist */}
        <div className="relative my-1.5 flex items-center justify-center">
          <div
            className="absolute h-20 w-20 rounded-full bg-[#FFD1DC]/70"
            aria-hidden="true"
          />
          <KittyChefSvg
            className="relative z-10 h-20 w-20 animate-kawaii-bounce sm:h-24 sm:w-24"
            celebrating
          />
        </div>

        {/* 2x2 Mode Selector */}
        <div
          className="mb-1.5 grid w-full grid-cols-2 gap-1.5 rounded-2xl border-2 border-[#5C4033]/25 bg-[#FFFDD0] p-1.5"
          role="radiogroup"
          aria-label="Modo de juego"
        >
          {MODE_OPTIONS.map((opt) => {
            const active = selectedMode === opt.id;
            const subTag =
              opt.id === 'niveles'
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
                onClick={() => onSelectMode(opt.id)}
                className={`flex min-h-[44px] items-center justify-between gap-1 rounded-xl px-2.5 py-1 text-left transition-colors ${
                  active
                    ? 'border-2 border-[#5C4033] bg-[#FFD1DC] text-[#5C4033] shadow-[0_2px_0_#5C4033]'
                    : 'border-2 border-transparent text-[#8B6554] hover:bg-white/60'
                }`}
              >
                <span className="text-[11.5px] font-extrabold leading-tight">
                  {opt.label}
                </span>
                <span className="shrink-0 text-[10px] font-bold opacity-80 tabular-nums">
                  {subTag}
                </span>
              </button>
            );
          })}
        </div>

        <p className="mb-2.5 min-h-[26px] text-[11px] font-bold leading-snug text-[#8B6554]">
          {activeOption.desc}
        </p>

        {/* Primary Play / Resume Actions */}
        {savedSession ? (
          <div className="flex w-full gap-2">
            <button
              type="button"
              onClick={onResumeSession}
              aria-label={`Continuar partida guardada (${savedLabel})`}
              className="flex min-h-[48px] flex-1 flex-col items-center justify-center rounded-2xl border-[3px] border-[#5C4033] bg-[#FFD166] px-3 py-1 text-[#5C4033] shadow-[0_5px_0_#5C4033] transition-transform hover:bg-[#FFE082] active:translate-y-1 active:shadow-none"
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
              className="font-display flex min-h-[48px] flex-1 items-center justify-center rounded-2xl border-[3px] border-[#5C4033] bg-[#E0284F] px-4 py-1.5 text-xl font-bold tracking-wide text-white shadow-[0_5px_0_#5C4033] transition-transform hover:bg-[#EA385E] active:translate-y-1 active:shadow-none focus-visible:outline-4 focus-visible:outline-[#FFD166]"
            >
              Jugar
            </button>
          </div>
        ) : (
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="font-display flex min-h-[48px] w-full items-center justify-center rounded-2xl border-[3px] border-[#5C4033] bg-[#E0284F] px-8 py-1.5 text-2xl font-bold tracking-wide text-white shadow-[0_5px_0_#5C4033] transition-transform hover:bg-[#EA385E] active:translate-y-1 active:shadow-none focus-visible:outline-4 focus-visible:outline-[#FFD166]"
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
          className="flex min-h-[44px] items-center justify-between gap-1.5 rounded-2xl border-[2.5px] border-[#5C4033] bg-[#FFFDD0] px-3 py-1.5 text-xs font-extrabold text-[#5C4033] shadow-[0_3px_0_#5C4033] transition-transform active:translate-y-0.5 active:shadow-none"
        >
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 shrink-0 text-[#E0284F]" />
            <span>Diarios</span>
          </span>
          {readyDailyCount > 0 && (
            <span className="text-[11px] font-extrabold text-[#E0284F] tabular-nums">
              {readyDailyCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onOpenCollection('amigos')}
          className="flex min-h-[44px] items-center justify-between gap-1.5 rounded-2xl border-[2.5px] border-[#5C4033] bg-[#FFFDD0] px-3 py-1.5 text-xs font-extrabold text-[#5C4033] shadow-[0_3px_0_#5C4033] transition-transform active:translate-y-0.5 active:shadow-none"
        >
          <span className="flex items-center gap-1.5">
            <Users className="h-4 w-4 shrink-0 text-[#E0284F]" />
            <span>Amigos</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => onOpenCollection('metas')}
          className="flex min-h-[44px] items-center justify-between gap-1.5 rounded-2xl border-[2.5px] border-[#5C4033] bg-[#FFFDD0] px-3 py-1.5 text-xs font-extrabold text-[#5C4033] shadow-[0_3px_0_#5C4033] transition-transform active:translate-y-0.5 active:shadow-none"
        >
          <span className="flex items-center gap-1.5">
            <Trophy className="h-4 w-4 shrink-0 text-[#E0284F]" />
            <span>Metas</span>
          </span>
          {readyMilestonesCount > 0 && (
            <span className="text-[11px] font-extrabold text-[#E0284F] tabular-nums">
              {readyMilestonesCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onOpenCollection('recetas')}
          className="flex min-h-[44px] items-center justify-between gap-1.5 rounded-2xl border-[2.5px] border-[#5C4033] bg-[#FFFDD0] px-3 py-1.5 text-xs font-extrabold text-[#5C4033] shadow-[0_3px_0_#5C4033] transition-transform active:translate-y-0.5 active:shadow-none"
        >
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <BookOpen className="h-4 w-4 shrink-0 text-[#E0284F]" />
            <span>Diario de Recetas</span>
          </span>
          <span className="text-[10px] font-bold text-[#8B6554] tabular-nums">
            {discoveredRecipesCount}/{totalRecipesCount}
          </span>
        </button>
      </nav>

      {/* Reset from zero & bottom control hint */}
      <div className="relative z-10 flex flex-col items-center gap-1">
        <button
          type="button"
          onClick={onRequestReset}
          className="flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 border-[#5C4033]/35 bg-[#FFF9F2]/90 px-3.5 py-1 text-xs font-extrabold text-[#5C4033] transition-colors hover:bg-[#FFD6E0] active:translate-y-0.5"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#E0284F]" />
          <span>Reiniciar partida desde 0</span>
        </button>
        <p className="text-center text-[10.5px] font-bold text-[#5C4033]/85">
          Guardado automático activo · Colecciona recetas y regalos
        </p>
      </div>
    </main>
  );
};
