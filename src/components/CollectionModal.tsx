import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarDays,
  Camera,
  Check,
  Clock,
  Download,
  Flame,
  Gift,
  HelpCircle,
  Lock,
  Mail,
  Sparkles,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import friendsCafeMemory from '../assets/images/friends_cafe_memory.jpg';
import { CHARACTER_LIST, INGREDIENTS, MILESTONES, RECIPES } from '../game/data';
import {
  areRecipeIngredientsUnlocked,
  FRIENDSHIP_MASTER_REWARD_COINS,
  getDailyConnectionHistory,
  getDailyStreakRewardCoins,
  getFriendshipTierStatuses,
  getMilestoneProgress,
  getNextLevelProgress,
  getRecipeFriendsProgress,
  getRecipeRequiredDay,
  getTimeUntilDayDeadline,
  getTodayDateKey,
  getUnlockedFriendshipTiersSummary,
  getUnlockedIngredients,
  isSecretNoteUnlocked,
} from '../game/logic';
import { CharacterId, CollectionTab, FriendshipTierLevel, SaveData } from '../game/types';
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
  onClaimFriendshipReward: (characterId: CharacterId, level: FriendshipTierLevel) => void;
  onClaimAllFriendshipRewards: () => void;
  onClaimFriendshipMasterReward: () => void;
  onOpenSecretNote: () => void;
  onClose: () => void;
}

export const CollectionModal: React.FC<CollectionModalProps> = ({
  save,
  initialTab = 'diarios',
  onClaimDailyQuest,
  onClaimDailyStreak,
  onClaimMilestone,
  onClaimFriendshipReward,
  onClaimAllFriendshipRewards,
  onClaimFriendshipMasterReward,
  onOpenSecretNote,
  onClose,
}) => {
  const streakReady = !save.dailyStreak.claimedToday ? 1 : 0;
  const readyDailyCount =
    save.dailyQuests.quests.filter((q) => q.progress >= q.target && !q.claimed).length +
    streakReady;
  const friendshipSummary = getUnlockedFriendshipTiersSummary(save);
  const readyFriendsCount = friendshipSummary.readyCount;
  const readyMilestonesCount = MILESTONES.filter(
    (m) => getMilestoneProgress(save, m) >= m.target && !save.claimedMilestones.includes(m.id),
  ).length;
  const claimedMilestonesCount = MILESTONES.filter((m) =>
    save.claimedMilestones.includes(m.id),
  ).length;
  const specialMilestonesTotal = MILESTONES.filter((m) => m.category === 'especial').length;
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
  const [metasFilter, setMetasFilter] = useState<'todas' | 'especiales' | 'listas'>('todas');
  const [memoryPhotoOpen, setMemoryPhotoOpen] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const filteredMilestones = sortedMilestones.filter((m) => {
    if (metasFilter === 'especiales') return m.category === 'especial';
    if (metasFilter === 'listas') {
      return !save.claimedMilestones.includes(m.id) && getMilestoneProgress(save, m) >= m.target;
    }
    return true;
  });

  useEffect(() => {
    if (tab !== 'diarios') return;
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, [tab]);

  const todayKey = getTodayDateKey(now);
  const deadlineInfo = getTimeUntilDayDeadline(now);
  const connectionHistory = getDailyConnectionHistory(save.dailyStreak, todayKey, 7);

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
            {readyFriendsCount > 0 ? `Amigos (${readyFriendsCount})` : 'Amigos'}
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
              className="rounded-2xl border-[2.5px] border-[#5C4033] bg-[#FFFDD0] p-3 shadow-[0_3px_0_#5C4033]/20"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <Flame className="h-4 w-4 shrink-0 text-[#E0284F]" />
                    <h3 className="text-xs font-extrabold text-[#5C4033] sm:text-sm">
                      Racha Diaria · {save.dailyStreak.count} {save.dailyStreak.count === 1 ? 'día' : 'días'}
                    </h3>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] font-bold text-[#8B6554]">
                    <Clock className={`h-3 w-3 shrink-0 ${deadlineInfo.isUrgent ? 'text-[#E0284F]' : 'text-[#8B6554]'}`} />
                    <span className="tabular-nums">
                      Límite de hoy: <strong className="whitespace-nowrap text-[#5C4033]">11:59 p. m.</strong>{' '}
                      <span className="whitespace-nowrap">({deadlineInfo.label})</span>
                    </span>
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

              {/* 7-Day Connection History Strip */}
              <div
                data-testid="streak-history-grid"
                className="mt-2.5 grid grid-cols-7 gap-1"
                aria-label="Registro de conexión de los últimos 7 días"
              >
                {connectionHistory.map((entry) => {
                  const isConnected = entry.status === 'connected';
                  const isMissed = entry.status === 'missed';
                  return (
                    <div
                      key={entry.dateKey}
                      data-status={entry.status}
                      title={`${entry.weekdayShort} ${entry.dayNumber}: ${
                        isConnected
                          ? 'Conectado'
                          : isMissed
                            ? 'No se conectó antes de las 11:59 p. m.'
                            : 'Sin registro'
                      }`}
                      className={`flex flex-col items-center justify-center rounded-xl border px-0.5 py-1.5 text-center ${
                        entry.isToday
                          ? 'border-[2px] border-[#5C4033] bg-[#CCF2DC]'
                          : isConnected
                            ? 'border-[#5C4033]/40 bg-[#E6FAEE]'
                            : isMissed
                              ? 'border-dashed border-[#E0284F]/55 bg-[#FFE5EC]'
                              : 'border-dashed border-[#5C4033]/25 bg-white/60 opacity-70'
                      }`}
                    >
                      <span className="text-[9px] font-extrabold leading-none text-[#5C4033]">
                        {entry.isToday ? 'Hoy' : entry.weekdayShort}
                      </span>
                      <span className="mt-0.5 text-[9px] font-bold leading-none text-[#8B6554] tabular-nums">
                        {entry.dayNumber}
                      </span>
                      <span className="mt-1 flex h-4 w-4 items-center justify-center">
                        {isConnected ? (
                          <Check className="h-3.5 w-3.5 text-[#1F7A4D]" strokeWidth={3} />
                        ) : isMissed ? (
                          <X className="h-3.5 w-3.5 text-[#D6284F]" strokeWidth={3} />
                        ) : (
                          <span className="text-[10px] font-extrabold text-[#8B6554]">—</span>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="mt-2 text-[10px] font-bold text-[#8B6554]">
                {save.dailyStreak.claimedToday
                  ? '✓ Conexión de hoy registrada · Tienes hasta las 11:59 p. m. cada día para no perder la racha.'
                  : '✓ Conexión de hoy registrada · Cobra tu premio y vuelve mañana antes de las 11:59 p. m.'}
              </p>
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
            {/* Friendship Summary & Bulk Claim */}
            <div
              data-testid="friendship-rewards-summary"
              className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[#5C4033]/25 bg-[#FFFDD0] px-3 py-2"
            >
              <div className="min-w-0">
                <p className="flex items-center gap-1 text-xs font-extrabold text-[#5C4033]">
                  <Gift className="h-3.5 w-3.5 shrink-0 text-[#E0284F]" />
                  <span>Recompensas por Nivel de Amistad</span>
                </p>
                <p className="text-[10.5px] font-bold text-[#8B6554] tabular-nums">
                  {friendshipSummary.unlockedCount}/{friendshipSummary.totalCount} hitos · {friendshipSummary.claimedCount}/{friendshipSummary.totalCount} cobrados · Nv.3 (+3 fav) · Nv.5 (+2/pedido)
                </p>
              </div>
              {friendshipSummary.readyCount >= 1 && (
                <button
                  type="button"
                  data-testid="claim-all-friends-btn"
                  onClick={onClaimAllFriendshipRewards}
                  className="flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border-2 border-[#5C4033] bg-[#FFD166] px-2.5 text-[11px] font-extrabold text-[#5C4033] shadow-[0_2px_0_#5C4033] active:translate-y-0.5 active:shadow-none tabular-nums"
                >
                  <GoldenBowIcon className="h-3.5 w-3.5" />
                  <span>Cobrar +{friendshipSummary.readyCoinsTotal}</span>
                </button>
              )}
            </div>

            {/* 28/28 Master Friendship Reward: Golden Heart Theme + Group Café Photo */}
            <div
              data-testid="friendship-master-reward-card"
              className={`rounded-2xl border-[2.5px] p-3 transition-colors ${
                friendshipSummary.masterClaimed
                  ? 'border-[#C9962B] bg-[#FFFDF2] shadow-[0_3px_0_#C9962B]/30'
                  : friendshipSummary.masterUnlocked
                    ? 'border-[#C9962B] bg-[#FFF8D6] shadow-[0_3px_0_#C9962B]'
                    : 'border-dashed border-[#C9962B]/65 bg-[#FFFBF0]'
              }`}
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={!friendshipSummary.masterClaimed}
                  onClick={() => {
                    if (friendshipSummary.masterClaimed) setMemoryPhotoOpen(true);
                  }}
                  aria-label={
                    friendshipSummary.masterClaimed
                      ? 'Ampliar foto recuerdo de todos juntos en el café'
                      : 'Foto recuerdo bloqueada hasta completar 28/28 hitos'
                  }
                  className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-[#5C4033] bg-[#FFE4EC] shadow-sm disabled:cursor-default"
                >
                  <img
                    src={friendsCafeMemory}
                    alt="Todos los amigos compartiendo juntos en Kitty's Sweet Café"
                    className={`h-full w-full object-cover transition-all ${
                      friendshipSummary.masterClaimed
                        ? ''
                        : friendshipSummary.masterUnlocked
                          ? 'scale-105 blur-[2px] brightness-95'
                          : 'scale-105 blur-[5px] brightness-75 saturate-50'
                    }`}
                  />
                  {!friendshipSummary.masterClaimed && (
                    <span className="absolute inset-0 flex items-center justify-center bg-[#5C4033]/25">
                      {friendshipSummary.masterUnlocked ? (
                        <Sparkles className="h-5 w-5 text-[#FFE066]" />
                      ) : (
                        <Lock className="h-5 w-5 text-white drop-shadow" />
                      )}
                    </span>
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="inline-flex items-center gap-0.5 rounded-md border border-[#C9962B]/60 bg-[#FFF4C2] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#7A4B00]">
                      <Trophy className="h-2.5 w-2.5 text-[#C9962B]" />
                      Premio 28/28
                    </span>
                    <h3 className="text-xs font-extrabold text-[#5C4033] sm:text-sm">
                      Corazón Dorado y Foto del Café
                    </h3>
                  </div>
                  <p className="mt-0.5 text-[10.5px] font-bold leading-snug text-[#8B6554]">
                    {friendshipSummary.masterClaimed
                      ? '¡Desbloqueado! Ya tienes el tema Corazón Dorado en la Tienda y esta foto recuerdo.'
                      : `Al completar los 28/28 hitos de tus 7 amigos ganas +${FRIENDSHIP_MASTER_REWARD_COINS} Lazos, el tema exclusivo Corazón Dorado y la foto de todos juntos.`}
                  </p>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-extrabold text-[#7A4B00] tabular-nums">
                  Progreso: {friendshipSummary.unlockedCount}/28 hitos
                </span>

                {friendshipSummary.masterClaimed ? (
                  <button
                    type="button"
                    data-testid="open-friendship-photo-btn"
                    onClick={() => setMemoryPhotoOpen(true)}
                    className="flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border-2 border-[#5C4033] bg-[#FFE896] px-3 text-[11px] font-extrabold text-[#5C4033] shadow-[0_2px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Ver Foto Recuerdo</span>
                  </button>
                ) : friendshipSummary.masterUnlocked ? (
                  <button
                    type="button"
                    data-testid="claim-friendship-master-btn"
                    onClick={onClaimFriendshipMasterReward}
                    className="flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border-2 border-[#5C4033] bg-[#FFD166] px-3 text-[11px] font-extrabold text-[#5C4033] shadow-[0_2px_0_#5C4033] active:translate-y-0.5 active:shadow-none tabular-nums"
                  >
                    <GoldenBowIcon className="h-3.5 w-3.5" />
                    <span>Reclamar +{FRIENDSHIP_MASTER_REWARD_COINS} + Tema + Foto</span>
                  </button>
                ) : (
                  <span className="flex min-h-[32px] shrink-0 items-center gap-1 rounded-xl border border-[#C9962B]/50 bg-white/80 px-2.5 text-[10.5px] font-extrabold text-[#8B6554]">
                    <Lock className="h-3 w-3" />
                    <span>Tema + Foto + {FRIENDSHIP_MASTER_REWARD_COINS}</span>
                  </span>
                )}
              </div>
            </div>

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
              const noteUnlocked = progress.level >= 4;
              const bestFriendUnlocked = progress.level >= 5;
              const tierStatuses = getFriendshipTierStatuses(save, char.id);
              const barPct = lvlInfo.isMax
                ? 100
                : Math.round((lvlInfo.currentIntoLevel / lvlInfo.requiredForNext) * 100);

              return (
                <div
                  key={char.id}
                  data-testid={`friend-card-${char.id}`}
                  className="rounded-2xl border-[2.5px] border-[#5C4033] bg-white p-3 shadow-[0_3px_0_#5C4033]/20"
                >
                  <div className="flex items-center gap-3">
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
                      {bestFriendUnlocked && (
                        <div className="mt-0.5">
                          <span className="inline-flex items-center gap-1 rounded-lg border border-[#C9962B] bg-[#FFF4C2] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#7A4B00]">
                            <Award className="h-3 w-3 shrink-0" />
                            <span>{char.bestFriendTitle}</span>
                          </span>
                        </div>
                      )}
                      <p className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#8B6554]">
                        <span className="truncate">{char.speciesLabel}</span>
                        <span className="shrink-0 tabular-nums">
                          {lvlInfo.isMax
                            ? `${progress.points} ♥ (Máx)`
                            : `${lvlInfo.currentIntoLevel}/${lvlInfo.requiredForNext} ♥`}
                        </span>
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

                  {/* Personal Friendship Note unlocked at Nv. 4 */}
                  {noteUnlocked && (
                    <div className="mt-2.5 rounded-xl border border-[#E0284F]/30 bg-[#FFF5F8] px-2.5 py-1.5 text-[11px] font-bold italic text-[#5C4033]">
                      {char.friendshipNote}
                    </div>
                  )}

                  {/* 4-Tier Friendship Rewards Ladder */}
                  <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                    {tierStatuses.map((tier) => {
                      const canClaim = tier.unlocked && !tier.claimed;
                      return (
                        <div
                          key={tier.id}
                          className={`flex items-center justify-between gap-1.5 rounded-xl border px-2 py-1.5 ${
                            tier.claimed
                              ? 'border-[#74C69D] bg-[#EAFBF0]'
                              : canClaim
                                ? 'border-[#5C4033] bg-[#FFF8D6]'
                                : 'border-dashed border-[#5C4033]/25 bg-[#FFF9F2] opacity-80'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-[10px] font-extrabold leading-tight text-[#5C4033] tabular-nums">
                              Nv.{tier.level} · {tier.title}
                            </p>
                            <p className="mt-0.5 text-[9.5px] font-bold leading-tight text-[#8B6554]">
                              {tier.perkLabel}
                            </p>
                          </div>

                          {tier.claimed ? (
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[#5C4033]/40 bg-[#CCF2DC] text-[#1F7A4D]">
                              <Check className="h-3.5 w-3.5" strokeWidth={3} />
                            </span>
                          ) : canClaim ? (
                            <button
                              type="button"
                              data-testid={`claim-friend-${tier.id}`}
                              onClick={() => onClaimFriendshipReward(char.id, tier.level)}
                              aria-label={`Cobrar premio Nv.${tier.level} de ${char.name}`}
                              className="flex min-h-[30px] shrink-0 items-center gap-0.5 rounded-lg border-[1.5px] border-[#5C4033] bg-[#FFD166] px-2 text-[10.5px] font-extrabold text-[#5C4033] shadow-[0_1.5px_0_#5C4033] active:translate-y-0.5 active:shadow-none tabular-nums"
                            >
                              <GoldenBowIcon className="h-3 w-3" />
                              <span>+{tier.rewardCoins}</span>
                            </button>
                          ) : (
                            <Lock className="h-3.5 w-3.5 shrink-0 text-[#8B6554]" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : tab === 'metas' ? (
          <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
            <div className="flex items-center justify-between text-xs font-bold text-[#8B6554]">
              <span>Logros y Metas del Café</span>
              <span className="tabular-nums">
                {claimedMilestonesCount}/{MILESTONES.length} completadas
              </span>
            </div>

            {/* Filter Strip: Todas / Especiales / Listas */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setMetasFilter('todas')}
                className={`min-h-[34px] whitespace-nowrap rounded-xl border-2 px-1 text-[10.5px] font-extrabold transition-colors sm:px-2 sm:text-[11px] ${
                  metasFilter === 'todas'
                    ? 'border-[#5C4033] bg-[#FFD1DC] text-[#5C4033]'
                    : 'border-[#5C4033]/20 bg-white text-[#8B6554]'
                }`}
              >
                Todas ({MILESTONES.length})
              </button>
              <button
                type="button"
                data-testid="filter-metas-especiales"
                onClick={() => setMetasFilter('especiales')}
                className={`flex min-h-[34px] items-center justify-center gap-1 whitespace-nowrap rounded-xl border-2 px-1 text-[10.5px] font-extrabold transition-colors sm:px-2 sm:text-[11px] ${
                  metasFilter === 'especiales'
                    ? 'border-[#5C4033] bg-[#FFE896] text-[#5C4033]'
                    : 'border-[#5C4033]/20 bg-white text-[#8B6554]'
                }`}
              >
                <Star className="h-3 w-3 shrink-0 fill-[#FFD166] text-[#C9962B]" />
                <span>Especiales ({specialMilestonesTotal})</span>
              </button>
              <button
                type="button"
                onClick={() => setMetasFilter('listas')}
                className={`min-h-[34px] whitespace-nowrap rounded-xl border-2 px-1 text-[10.5px] font-extrabold transition-colors sm:px-2 sm:text-[11px] ${
                  metasFilter === 'listas'
                    ? 'border-[#5C4033] bg-[#CCF2DC] text-[#5C4033]'
                    : 'border-[#5C4033]/20 bg-white text-[#8B6554]'
                }`}
              >
                Por cobrar ({readyMilestonesCount})
              </button>
            </div>

            {filteredMilestones.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-[#5C4033]/30 bg-white/80 p-5 text-center text-xs font-bold text-[#8B6554]">
                No tienes logros pendientes por cobrar en este momento. ¡Sigue jugando para desbloquear más!
              </div>
            ) : (
              filteredMilestones.map((m) => {
                const current = Math.min(m.target, getMilestoneProgress(save, m));
                const isDone = current >= m.target;
                const isClaimed = save.claimedMilestones.includes(m.id);
                const isSpecial = m.category === 'especial';
                const pct = Math.round((current / m.target) * 100);

                return (
                  <div
                    key={m.id}
                    data-testid={`milestone-card-${m.id}`}
                    className={`flex items-center justify-between gap-3 rounded-2xl border-[2.5px] p-3 ${
                      isSpecial
                        ? 'border-[#C9962B] bg-[#FFFDF2]'
                        : 'border-[#5C4033] bg-white'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {isSpecial && (
                          <span className="inline-flex items-center gap-0.5 rounded-md border border-[#C9962B]/60 bg-[#FFF4C2] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#7A4B00]">
                            <Star className="h-2.5 w-2.5 fill-[#FFD166] text-[#9A5B00]" />
                            Especial
                          </span>
                        )}
                        <h3 className="text-xs font-extrabold text-[#5C4033] sm:text-sm">
                          {m.title}
                        </h3>
                      </div>
                      {m.description && (
                        <p className="mt-0.5 text-[10.5px] font-bold text-[#8B6554]">
                          {m.description}
                        </p>
                      )}
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full border border-[#5C4033]/30 bg-[#FFF0F5]">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isSpecial ? 'bg-[#F59F00]' : 'bg-[#74C69D]'
                            }`}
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
                        data-testid={`claim-milestone-${m.id}`}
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
              })
            )}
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

      {memoryPhotoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D2518]/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="friendship-memory-photo-title"
          data-testid="friendship-memory-photo-modal"
        >
          <div className="w-full max-w-md overflow-hidden rounded-[26px] border-[3px] border-[#C9962B] bg-[#FFFDF5] p-3.5 shadow-[0_12px_30px_rgba(0,0,0,0.35)] animate-kawaii-pop">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div>
                <h3
                  id="friendship-memory-photo-title"
                  className="font-display text-base font-bold text-[#5C4033] sm:text-lg"
                >
                  Recuerdo de Amistad 28/28
                </h3>
                <p className="text-[11px] font-bold text-[#8B6554]">
                  Todos juntos compartiendo en Kitty&apos;s Sweet Café
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMemoryPhotoOpen(false)}
                aria-label="Cerrar foto recuerdo"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border-2 border-[#5C4033] bg-white text-[#5C4033]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border-[2.5px] border-[#5C4033] bg-[#FFF5F8]">
              <img
                src={friendsCafeMemory}
                alt="Kitty, My Melody, Cinnamoroll, Kuromi, Keroppi, Tuxedosam, Pompompurin y Pochacco juntos en la cafetería"
                className="h-auto w-full object-cover"
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="rounded-xl border border-[#C9962B]/60 bg-[#FFF4C2] px-2.5 py-1.5 text-[11px] font-extrabold text-[#7A4B00]">
                Tema Corazón Dorado activo en Tienda
              </span>
              <a
                href={friendsCafeMemory}
                download="kittys-sweet-cafe-amigos.jpg"
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 border-[#5C4033] bg-[#FFD166] px-3 text-xs font-extrabold text-[#5C4033] shadow-[0_2px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Guardar</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
