import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Clock,
  Heart,
  Infinity as InfinityIcon,
  Lock,
  Mail,
  Pause,
  Play,
  ShoppingBag,
  Sliders,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import { CafeScene, FloatingReward } from './components/CafeScene';
import { CollectionModal } from './components/CollectionModal';
import { ExtrasModal } from './components/ExtrasModal';
import { GrandFinaleBanner } from './components/GrandFinaleBanner';
import { GrandFinaleLetterModal } from './components/GrandFinaleLetterModal';
import { KitchenStation } from './components/KitchenStation';
import { OrientationLock } from './components/OrientationLock';
import { ParticleOverlay, ParticleOverlayHandle } from './components/ParticleOverlay';
import { SettingsModal } from './components/SettingsModal';
import { ShopModal } from './components/ShopModal';
import { TitleScreen } from './components/TitleScreen';
import { GoldenBowIcon, HeartIcon } from './components/svg/FoodAndItems';
import { triggerHaptic } from './utils/haptics';
import { DECOR_ITEMS, MILESTONES, RECIPES, THEME_PALETTES } from './game/data';
import {
  applyOrderDelivery,
  areAllMilestonesCompleted,
  canOpenDailyFortune,
  claimAllFriendshipTierRewards,
  claimDailyQuestReward,
  claimDailyStreakReward,
  claimFriendshipMasterReward,
  claimFriendshipTierReward,
  claimMilestoneReward,
  clearActiveSession,
  createCustomerOrder,
  deliverVipFirstStep,
  ensureDailyStreak,
  ensureTodayQuests,
  evaluateIngredientSequence,
  fillMissingCustomerSlots,
  getDailySpecialRecipeId,
  getDayConfig,
  getEndlessWaveConfig,
  getMaxCustomerSlots,
  getMilestoneProgress,
  getModePatienceAndSpawn,
  getReadyFriendshipRewardsCount,
  getRequestedRecipeIds,
  getStarterSlotIndices,
  getTodayDateKey,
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
  purchaseOrEquipDecor,
  recordDiscoveredRecipe,
  refreshDailyProgress,
  resetAllGameData,
  unlockRecipesForDay,
} from './game/logic';
import {
  ActiveSessionSnapshot,
  CharacterId,
  CollectionTab,
  CustomerOrder,
  DecorId,
  FriendshipTierLevel,
  GameMode,
  GameScreenState,
  IngredientId,
  RecipeDef,
  SaveData,
} from './game/types';

const RUSH_DURATION_SEC = 60;
const ENDLESS_MAX_LIVES = 3;

function getInitialParams(): { autostart: boolean; mode: GameMode } {
  if (typeof window === 'undefined') return { autostart: false, mode: 'niveles' };
  const params = new URLSearchParams(window.location.search);
  const autostart = params.get('autostart') === '1';
  const modeParam = params.get('mode');
  const mode: GameMode =
    modeParam === 'hora_pico' ||
    modeParam === 'relajado' ||
    modeParam === 'niveles' ||
    modeParam === 'infinito'
      ? modeParam
      : 'niveles';
  return { autostart, mode };
}

export default function App() {
  const initialParams = getInitialParams();
  const [save, setSave] = useState<SaveData>(() =>
    loadSaveData(typeof window !== 'undefined' ? window.localStorage : null),
  );
  const [savedSession, setSavedSession] = useState<ActiveSessionSnapshot | null>(() =>
    loadActiveSession(typeof window !== 'undefined' ? window.localStorage : null),
  );
  const [selectedMode, setSelectedMode] = useState<GameMode>(() =>
    isModeUnlocked(initialParams.mode, save.highestDay) ? initialParams.mode : 'niveles',
  );
  const [screen, setScreen] = useState<GameScreenState>(() =>
    initialParams.autostart && isModeUnlocked(initialParams.mode, save.highestDay)
      ? 'playing'
      : 'title',
  );
  const [activeModal, setActiveModal] = useState<'none' | 'shop' | 'collection'>('none');
  const [collectionTab, setCollectionTab] = useState<CollectionTab>('diarios');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [extrasOpen, setExtrasOpen] = useState(false);
  const [secretNoteOpen, setSecretNoteOpen] = useState(false);
  const [grandFinaleOpen, setGrandFinaleOpen] = useState(false);
  const [floatingFinaleVisible, setFloatingFinaleVisible] = useState(false);

  // Level Mode ("Por Niveles") state
  const [selectedLevelDay, setSelectedLevelDay] = useState<number>(() => save.highestDay);
  const [currentDay, setCurrentDay] = useState<number>(() => save.highestDay);
  const [dayOrdersServed, setDayOrdersServed] = useState(0);
  const [lastClearBonus, setLastClearBonus] = useState(0);
  const [lastDayUnlocks, setLastDayUnlocks] = useState<{
    ingredients: string[];
    recipes: string[];
  }>({ ingredients: [], recipes: [] });

  // Rush Mode ("Hora Pico") state
  const [rushTimeLeft, setRushTimeLeft] = useState(RUSH_DURATION_SEC);
  const [rushServed, setRushServed] = useState(0);
  const [rushCoins, setRushCoins] = useState(0);
  const [rushCombo, setRushCombo] = useState(0);
  const [rushBestCombo, setRushBestCombo] = useState(0);

  // Endless Mode ("Infinito") state
  const [endlessServed, setEndlessServed] = useState(0);
  const [endlessLives, setEndlessLives] = useState(ENDLESS_MAX_LIVES);
  const [endlessCoins, setEndlessCoins] = useState(0);

  const [customers, setCustomers] = useState<CustomerOrder[]>([]);
  const [tray, setTray] = useState<IngredientId[]>([]);
  const [craftedRecipe, setCraftedRecipe] = useState<RecipeDef | null>(null);
  const [trayError, setTrayError] = useState(false);
  const [kittyCelebrating, setKittyCelebrating] = useState(false);
  const [rewards, setRewards] = useState<FloatingReward[]>([]);
  const [unlockBanner, setUnlockBanner] = useState<string | null>(null);

  const autoDeliverTimerRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const particleRef = useRef<ParticleOverlayHandle | null>(null);
  const saveRef = useRef(save);
  saveRef.current = save;
  const customersRef = useRef(customers);
  customersRef.current = customers;

  const dayConfig = getDayConfig(currentDay);
  const endlessConfig = getEndlessWaveConfig(endlessServed);
  const secretInfo = isSecretNoteUnlocked(save);
  const activeTheme = THEME_PALETTES[save.equippedDecor.theme] ?? THEME_PALETTES.clasico;
  const themeCssVars = {
    '--theme-outer': activeTheme.outerBg,
    '--theme-surface': activeTheme.surfaceBg,
    '--theme-header': activeTheme.headerBg,
    '--theme-soft': activeTheme.softBg,
    '--theme-accent': activeTheme.accentBg,
    '--theme-ink': activeTheme.inkColor,
    '--theme-ink-soft': activeTheme.inkSoftColor,
  } as React.CSSProperties;

  const streakReadyCount = save.dailyStreak.claimedToday ? 0 : 1;
  const readyDailyCount =
    save.dailyQuests.quests.filter((q) => q.progress >= q.target && !q.claimed).length +
    streakReadyCount;
  const readyFriendsCount = getReadyFriendshipRewardsCount(save);
  const readyMilestonesCount = MILESTONES.filter(
    (m) => getMilestoneProgress(save, m) >= m.target && !save.claimedMilestones.includes(m.id),
  ).length;
  const totalReadyCount = readyDailyCount + readyFriendsCount + readyMilestonesCount;
  const todayDateKey = getTodayDateKey();
  const dailySpecialRecipeId = getDailySpecialRecipeId(todayDateKey, save.unlockedRecipes);
  const extrasUnread = canOpenDailyFortune(save, todayDateKey);
  const allMilestonesCompleted = areAllMilestonesCompleted(save);
  const prevAllMilestonesRef = useRef<boolean>(allMilestonesCompleted);

  useEffect(() => {
    if (!prevAllMilestonesRef.current && allMilestonesCompleted) {
      soundEngine.playLevelUp();
      particleRef.current?.burst('favorite', 0.5, 0.85);
      if (screen !== 'title' || activeModal !== 'none') {
        setFloatingFinaleVisible(true);
      }
    }
    prevAllMilestonesRef.current = allMilestonesCompleted;
  }, [allMilestonesCompleted, screen, activeModal]);

  useEffect(() => {
    document.body.dataset.state = screen;
  }, [screen]);

  useEffect(() => {
    document.body.style.backgroundColor = activeTheme.outerBg;
  }, [activeTheme.outerBg]);

  useEffect(() => {
    persistSaveData(
      typeof window !== 'undefined' ? window.localStorage : null,
      save,
    );
  }, [save]);

  // Register daily login and roll over cleanly after 11:59 p. m. (23:59 -> 00:00)
  useEffect(() => {
    const syncDailyStatus = () => {
      const todayKey = getTodayDateKey();
      const cur = saveRef.current;
      const alreadyConnectedToday = (cur.dailyStreak.connectedDates ?? []).includes(todayKey);
      if (
        cur.dailyStreak.lastDateKey !== todayKey ||
        cur.dailyQuests.dateKey !== todayKey ||
        !alreadyConnectedToday
      ) {
        setSave((prev) => refreshDailyProgress(prev, todayKey));
      }
    };

    syncDailyStatus();
    const timer = window.setInterval(syncDailyStatus, 15000);
    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncDailyStatus();
      }
    };
    window.addEventListener('focus', syncDailyStatus);
    document.addEventListener('visibilitychange', onVisibilityOrFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', syncDailyStatus);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
    };
  }, []);

  // Automatic save of active session progress mid-turn
  useEffect(() => {
    const storage = typeof window !== 'undefined' ? window.localStorage : null;
    if (screen === 'playing' || screen === 'paused') {
      const snapshot: ActiveSessionSnapshot = {
        mode: selectedMode,
        currentDay,
        dayOrdersServed,
        rushTimeLeft,
        rushServed,
        rushCoins,
        rushCombo,
        rushBestCombo,
        endlessServed,
        endlessLives,
        endlessCoins,
        customers: customers.filter((c) => c.mood !== 'served'),
        savedAt: Date.now(),
      };
      persistActiveSession(storage, snapshot);
      setSavedSession(snapshot);
    } else if (
      screen === 'level_clear' ||
      screen === 'rush_over' ||
      screen === 'endless_over'
    ) {
      clearActiveSession(storage);
      setSavedSession(null);
    }
  }, [
    screen,
    selectedMode,
    currentDay,
    dayOrdersServed,
    rushTimeLeft,
    rushServed,
    rushCoins,
    rushCombo,
    rushBestCombo,
    endlessServed,
    endlessLives,
    endlessCoins,
    customers,
  ]);

  useEffect(() => {
    soundEngine.setMuted(save.muted);
    soundEngine.setVolumes(save.musicVolume ?? 0.85, save.sfxVolume ?? 0.9);
    soundEngine.setTrack(save.equippedDecor.music);
  }, [save.muted, save.musicVolume, save.sfxVolume, save.equippedDecor.music]);

  // Auto-pause gameplay & suspend audio when Android app is minimized or screen locks
  useEffect(() => {
    const handleBackground = () => {
      soundEngine.suspendForBackground();
      setScreen((curr) => (curr === 'playing' ? 'paused' : curr));
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        handleBackground();
      } else {
        soundEngine.resumeFromBackground();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handleBackground);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handleBackground);
    };
  }, []);

  // Android back button / Escape closes active modals or pauses gameplay gracefully
  const backStateRef = useRef({
    confirmResetOpen: false,
    settingsOpen: false,
    extrasOpen: false,
    grandFinaleOpen: false,
    secretNoteOpen: false,
    activeModal: 'none' as 'none' | 'shop' | 'collection',
    screen: 'title' as GameScreenState,
  });
  backStateRef.current = {
    confirmResetOpen,
    settingsOpen,
    extrasOpen,
    grandFinaleOpen,
    secretNoteOpen,
    activeModal,
    screen,
  };

  useEffect(() => {
    const handleBackAction = (e?: Event) => {
      const st = backStateRef.current;
      if (st.confirmResetOpen) {
        e?.preventDefault?.();
        setConfirmResetOpen(false);
        return;
      }
      if (st.settingsOpen) {
        e?.preventDefault?.();
        setSettingsOpen(false);
        return;
      }
      if (st.extrasOpen) {
        e?.preventDefault?.();
        setExtrasOpen(false);
        return;
      }
      if (st.grandFinaleOpen) {
        e?.preventDefault?.();
        setGrandFinaleOpen(false);
        return;
      }
      if (st.secretNoteOpen) {
        e?.preventDefault?.();
        setSecretNoteOpen(false);
        return;
      }
      if (st.activeModal !== 'none') {
        e?.preventDefault?.();
        setActiveModal('none');
        return;
      }
      if (st.screen === 'playing') {
        e?.preventDefault?.();
        setScreen('paused');
        return;
      }
      if (st.screen === 'paused') {
        e?.preventDefault?.();
        setScreen('playing');
      }
    };

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        handleBackAction(ev);
      }
    };

    const onCapacitorBack = (ev: Event) => {
      handleBackAction(ev);
    };

    document.addEventListener('backbutton', onCapacitorBack);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('backbutton', onCapacitorBack);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const showUnlockNotice = useCallback((text: string) => {
    setUnlockBanner(text);
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
    }
    bannerTimerRef.current = window.setTimeout(() => {
      setUnlockBanner(null);
    }, 3200);
  }, []);

  const spawnStarterCustomers = useCallback(
    (recipes: SaveData['unlockedRecipes'], modeToSpawn: GameMode = selectedMode) => {
      const starterSlots = getStarterSlotIndices(modeToSpawn);
      const spawned: CustomerOrder[] = [];
      for (const slot of starterSlots) {
        const order = createCustomerOrder(
          slot,
          recipes,
          spawned.map((c) => c.characterId),
        );
        spawned.push(order);
      }
      setCustomers(spawned);
    },
    [selectedMode],
  );

  useEffect(() => {
    if (screen === 'playing' && customers.length === 0) {
      spawnStarterCustomers(saveRef.current.unlockedRecipes, selectedMode);
    }
  }, [screen, customers.length, selectedMode, spawnStarterCustomers]);

  const startSession = useCallback(
    (modeToStart: GameMode, dayOverride?: number) => {
      if (!isModeUnlocked(modeToStart, saveRef.current.highestDay)) {
        return;
      }
      soundEngine.unlock();
      soundEngine.playClick();
      soundEngine.startMusic(saveRef.current.equippedDecor.music);

      // Refresh daily quests & streak if calendar date rolled over
      setSave((prev) => ensureDailyStreak(ensureTodayQuests(prev)));

      try {
        const orientation = window.screen?.orientation as
          | (ScreenOrientation & { lock?: (o: string) => Promise<void> })
          | undefined;
        orientation?.lock?.('portrait').catch(() => {});
      } catch {
        // Ignore unsupported environments
      }

      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }

      if (autoDeliverTimerRef.current !== null) {
        window.clearTimeout(autoDeliverTimerRef.current);
        autoDeliverTimerRef.current = null;
      }

      setTray([]);
      setCraftedRecipe(null);
      setTrayError(false);
      setActiveModal('none');

      if (modeToStart === 'niveles') {
        setCurrentDay(dayOverride ?? saveRef.current.highestDay);
        setDayOrdersServed(0);
      } else if (modeToStart === 'hora_pico') {
        setRushTimeLeft(RUSH_DURATION_SEC);
        setRushServed(0);
        setRushCoins(0);
        setRushCombo(0);
        setRushBestCombo(0);
      } else if (modeToStart === 'infinito') {
        setEndlessServed(0);
        setEndlessLives(ENDLESS_MAX_LIVES);
        setEndlessCoins(0);
      }

      spawnStarterCustomers(saveRef.current.unlockedRecipes, modeToStart);
      setScreen('playing');
    },
    [spawnStarterCustomers],
  );

  const handleStartFromTitle = useCallback(() => {
    startSession(
      selectedMode,
      selectedMode === 'niveles' ? selectedLevelDay : undefined,
    );
  }, [selectedMode, selectedLevelDay, startSession]);

  const handleResumeSession = useCallback(() => {
    if (!savedSession) return;
    if (!isModeUnlocked(savedSession.mode, saveRef.current.highestDay)) return;
    soundEngine.unlock();
    soundEngine.playClick();
    soundEngine.startMusic(saveRef.current.equippedDecor.music);
    setSave((prev) => ensureDailyStreak(ensureTodayQuests(prev)));

    setTray([]);
    setCraftedRecipe(null);
    setTrayError(false);
    setActiveModal('none');
    setSelectedMode(savedSession.mode);
    setCurrentDay(savedSession.currentDay);
    setDayOrdersServed(savedSession.dayOrdersServed);
    setRushTimeLeft(savedSession.rushTimeLeft);
    setRushServed(savedSession.rushServed);
    setRushCoins(savedSession.rushCoins);
    setRushCombo(savedSession.rushCombo);
    setRushBestCombo(savedSession.rushBestCombo);
    setEndlessServed(savedSession.endlessServed);
    setEndlessLives(savedSession.endlessLives);
    setEndlessCoins(savedSession.endlessCoins);

    if (savedSession.customers.length > 0) {
      const restored =
        savedSession.mode === 'hora_pico'
          ? fillMissingCustomerSlots(
              savedSession.customers,
              'hora_pico',
              saveRef.current.unlockedRecipes,
              saveRef.current.totalServed >= 2,
            )
          : savedSession.customers;
      setCustomers(restored);
    } else {
      spawnStarterCustomers(saveRef.current.unlockedRecipes, savedSession.mode);
    }
    setScreen('playing');
  }, [savedSession, spawnStarterCustomers]);

  const handleConfirmResetFromZero = useCallback(() => {
    soundEngine.playClick();
    soundEngine.stopMusic();
    if (autoDeliverTimerRef.current !== null) {
      window.clearTimeout(autoDeliverTimerRef.current);
      autoDeliverTimerRef.current = null;
    }

    const storage = typeof window !== 'undefined' ? window.localStorage : null;
    const fresh = resetAllGameData(storage);
    soundEngine.setMuted(fresh.muted);
    soundEngine.setTrack(fresh.equippedDecor.music);

    setSave(fresh);
    setSavedSession(null);
    setSelectedMode('niveles');
    setSelectedLevelDay(1);
    setCurrentDay(1);
    setDayOrdersServed(0);
    setLastClearBonus(0);
    setRushTimeLeft(RUSH_DURATION_SEC);
    setRushServed(0);
    setRushCoins(0);
    setRushCombo(0);
    setRushBestCombo(0);
    setEndlessServed(0);
    setEndlessLives(ENDLESS_MAX_LIVES);
    setEndlessCoins(0);
    setCustomers([]);
    setTray([]);
    setCraftedRecipe(null);
    setTrayError(false);
    setRewards([]);
    setActiveModal('none');
    setConfirmResetOpen(false);
    setExtrasOpen(false);
    setGrandFinaleOpen(false);
    setFloatingFinaleVisible(false);
    particleRef.current?.clear();
    setScreen('title');
    showUnlockNotice('Partida reiniciada desde 0');
  }, [showUnlockNotice]);

  const handleNextDay = useCallback(() => {
    const nextDay = currentDay + 1;
    setSelectedLevelDay(Math.max(saveRef.current.highestDay, nextDay));
    startSession('niveles', nextDay);
  }, [currentDay, startSession]);

  const handleToggleMute = useCallback(() => {
    setSave((prev) => {
      const nextMuted = !prev.muted;
      soundEngine.setMuted(nextMuted);
      if (!nextMuted) {
        soundEngine.unlock();
        soundEngine.playClick();
        if (screen === 'playing') {
          soundEngine.startMusic(prev.equippedDecor.music);
        }
      }
      return { ...prev, muted: nextMuted };
    });
  }, [screen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (grandFinaleOpen || confirmResetOpen || extrasOpen || settingsOpen || secretNoteOpen) {
        return;
      }
      if (screen === 'title') {
        if (activeModal !== 'none') {
          return;
        }
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartFromTitle();
        }
      } else if (screen === 'playing' && e.key.toLowerCase() === 'p') {
        if (activeModal === 'none') {
          setScreen('paused');
        }
      } else if (screen === 'paused' && e.key.toLowerCase() === 'p') {
        setScreen('playing');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    activeModal,
    confirmResetOpen,
    extrasOpen,
    settingsOpen,
    secretNoteOpen,
    grandFinaleOpen,
    handleStartFromTitle,
  ]);

  // Rush Mode 1s Countdown Timer
  useEffect(() => {
    if (screen !== 'playing' || selectedMode !== 'hora_pico' || activeModal !== 'none') {
      return;
    }

    const timer = window.setInterval(() => {
      setRushTimeLeft((prev) => {
        if (prev <= 1) {
          soundEngine.playLevelUp();
          setScreen('rush_over');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [screen, selectedMode, activeModal]);

  // Simulation loop: patience decay & spawning new customers
  useEffect(() => {
    if (screen !== 'playing' || activeModal !== 'none') return;

    const { patienceDecayPerTick, spawnChance } = getModePatienceAndSpawn(
      selectedMode,
      currentDay,
      endlessServed,
    );

    const interval = window.setInterval(() => {
      setCustomers((prev) => {
        let leftCount = 0;
        const updated = prev
          .map((c) => {
            if (c.mood === 'served') return c;
            const nextPatience = c.patience - patienceDecayPerTick;
            if (nextPatience <= 0) {
              leftCount += 1;
            }
            return { ...c, patience: nextPatience };
          })
          .filter((c) => c.patience > 0);

        if (leftCount > 0) {
          if (selectedMode === 'hora_pico') {
            setRushCombo(0);
          } else if (selectedMode === 'infinito') {
            soundEngine.playOops();
            setEndlessLives((lives) => {
              const nextLives = Math.max(0, lives - leftCount);
              if (nextLives === 0) {
                setScreen('endless_over');
              }
              return nextLives;
            });
          }
        }

        const maxSlots = getMaxCustomerSlots(selectedMode);
        const allowVip =
          saveRef.current.totalServed >= 2 ||
          selectedMode === 'infinito' ||
          currentDay >= 2;
        if (selectedMode === 'hora_pico') {
          if (updated.length < maxSlots) {
            return fillMissingCustomerSlots(
              updated,
              'hora_pico',
              saveRef.current.unlockedRecipes,
              allowVip,
              Math.random,
            );
          }
          return updated;
        }
        if (updated.length < maxSlots && Math.random() < spawnChance) {
          const occupied = new Set(updated.map((c) => c.slotIndex));
          const freeSlots = Array.from({ length: maxSlots }, (_, i) => i).filter(
            (s) => !occupied.has(s),
          );
          if (freeSlots.length > 0) {
            const chosenSlot = freeSlots[Math.floor(Math.random() * freeSlots.length)];
            const newOrder = createCustomerOrder(
              chosenSlot,
              saveRef.current.unlockedRecipes,
              updated.map((c) => c.characterId),
              Math.random,
              allowVip,
            );
            return [...updated, newOrder];
          }
        }
        return updated;
      });
    }, 250);

    return () => window.clearInterval(interval);
  }, [screen, activeModal, selectedMode, currentDay, endlessServed]);

  const deliverToCustomer = useCallback(
    (orderId: string, recipeToDeliver: RecipeDef) => {
      if (autoDeliverTimerRef.current !== null) {
        window.clearTimeout(autoDeliverTimerRef.current);
        autoDeliverTimerRef.current = null;
      }

      const target = customersRef.current.find(
        (c) =>
          c.instanceId === orderId &&
          c.mood !== 'served' &&
          (c.recipeId === recipeToDeliver.id ||
            c.secondaryRecipeId === recipeToDeliver.id),
      );
      if (!target) return;

      const storage = typeof window !== 'undefined' ? window.localStorage : null;

      // VIP 2-dessert combo: complete step 1/2 cleanly
      if (target.isVip && target.secondaryRecipeId) {
        const stepRes = deliverVipFirstStep(
          saveRef.current,
          target,
          recipeToDeliver.id,
        );
        persistSaveData(storage, stepRes.nextSave);
        setSave(stepRes.nextSave);
        soundEngine.playDeliverSuccess(false);

        const maxSlots = getMaxCustomerSlots(selectedMode);
        const slotXRatio = (target.slotIndex + 0.5) / maxSlots;
        particleRef.current?.burst('craft', slotXRatio, 0.42);
        const rwId = `rw_vip_${Date.now()}_${Math.random()}`;
        setRewards((r) => [
          ...r,
          { id: rwId, slotIndex: target.slotIndex, coins: stepRes.partialCoins, hearts: 0 },
        ]);
        window.setTimeout(() => {
          setRewards((r) => r.filter((item) => item.id !== rwId));
        }, 1100);

        setCraftedRecipe(null);
        setTray([]);
        setCustomers((prevCustomers) =>
          prevCustomers.map((c) =>
            c.instanceId === orderId ? stepRes.updatedOrder : c,
          ),
        );
        return;
      }

      const result = applyOrderDelivery(
        saveRef.current,
        target,
        Math.random,
        dailySpecialRecipeId,
      );

      let extraCoins = 0;
      if (selectedMode === 'hora_pico') {
        const nextCombo = rushCombo + 1;
        extraCoins = Math.min(20, (nextCombo - 1) * 4);
        setRushCombo(nextCombo);
        setRushBestCombo((b) => Math.max(b, nextCombo));
        setRushServed((s) => {
          const nextServed = s + 1;
          setSave((prev) => ({
            ...result.nextSave,
            coins: result.nextSave.coins + extraCoins,
            bestRushServed: Math.max(prev.bestRushServed, nextServed),
            bestRushCombo: Math.max(prev.bestRushCombo ?? 0, nextCombo),
          }));
          return nextServed;
        });
        setRushCoins((c) => c + result.coinsEarned + extraCoins);
      } else if (selectedMode === 'infinito') {
        const nextEndless = endlessServed + 1;
        const reachedNewWave = nextEndless % 5 === 0;
        extraCoins = reachedNewWave ? 15 : 0;
        setEndlessServed(nextEndless);
        setEndlessCoins((c) => c + result.coinsEarned + extraCoins);
        setSave((prev) => ({
          ...result.nextSave,
          coins: result.nextSave.coins + extraCoins,
          bestEndlessServed: Math.max(prev.bestEndlessServed, nextEndless),
        }));
        if (reachedNewWave) {
          const newWave = getEndlessWaveConfig(nextEndless).wave;
          showUnlockNotice(`¡Ronda ${newWave} en Infinito! +15 Lazos`);
        }
      } else {
        setSave(result.nextSave);
      }

      if (result.leveledUp) {
        soundEngine.playLevelUp();
        triggerHaptic('levelUp', saveRef.current.hapticsEnabled ?? true);
      } else {
        soundEngine.playDeliverSuccess(result.isFavorite);
        triggerHaptic('deliver', saveRef.current.hapticsEnabled ?? true);
      }

      if (result.newlyUnlockedRecipes.length > 0) {
        showUnlockNotice(
          `¡Nueva receta desbloqueada: ${result.newlyUnlockedRecipes[0].name}!`,
        );
      } else if (result.unlockedGift) {
        showUnlockNotice(`¡Regalo y premio en Amigos: ${result.unlockedGift}!`);
      } else if (result.leveledUp && result.newLevel >= 3) {
        showUnlockNotice(`¡Amistad Nv.${result.newLevel}! Premio listo en Amigos`);
      } else if (result.newlyCompletedDailyQuests.length > 0) {
        showUnlockNotice(
          `¡Logro diario listo: ${result.newlyCompletedDailyQuests[0]}!`,
        );
      } else if (result.isDailySpecial) {
        showUnlockNotice('¡Especial del día! +50% Lazos extra');
      }

      const rewardId = `rw_${Date.now()}_${Math.random()}`;
      setRewards((r) => [
        ...r,
        {
          id: rewardId,
          slotIndex: target.slotIndex,
          coins: result.coinsEarned + extraCoins,
          hearts: result.heartsEarned,
        },
      ]);
      window.setTimeout(() => {
        setRewards((r) => r.filter((item) => item.id !== rewardId));
      }, 1250);

      const maxSlots = getMaxCustomerSlots(selectedMode);
      const slotXRatio = (target.slotIndex + 0.5) / maxSlots;
      particleRef.current?.burst(
        result.isFavorite || target.isVip ? 'favorite' : 'deliver',
        slotXRatio,
        0.4,
      );

      setKittyCelebrating(true);
      window.setTimeout(() => setKittyCelebrating(false), 650);

      setCraftedRecipe(null);
      setTray([]);

      setCustomers((prevCustomers) =>
        prevCustomers.map((c) =>
          c.instanceId === orderId
            ? { ...c, mood: 'served', servedPhrase: result.servedPhrase }
            : c,
        ),
      );

      if (selectedMode === 'niveles') {
        const nextCount = dayOrdersServed + 1;
        setDayOrdersServed(nextCount);
        if (nextCount >= dayConfig.targetOrders) {
          const nextHighest = Math.max(saveRef.current.highestDay, currentDay + 1);
          const bonus = dayConfig.clearBonusCoins;
          setLastClearBonus(bonus);

          const previewUnlock = unlockRecipesForDay(result.nextSave, nextHighest);
          const unlockedIngNames = previewUnlock.newlyUnlockedIngredients.map((i) => i.name);
          const unlockedRecipeNames = previewUnlock.newlyUnlockedRecipes.map((r) => r.name);
          setLastDayUnlocks({
            ingredients: unlockedIngNames,
            recipes: unlockedRecipeNames,
          });

          setSelectedLevelDay(nextHighest);
          setSave((prev) => {
            const synced = unlockRecipesForDay(prev, Math.max(prev.highestDay, currentDay + 1));
            return {
              ...synced.nextSave,
              coins: synced.nextSave.coins + bonus,
            };
          });

          if (currentDay < 5 && nextHighest >= 5) {
            showUnlockNotice('¡Día 5! Desbloqueaste Hora Pico y el ingrediente Miel');
          } else if (currentDay < 10 && nextHighest >= 10) {
            showUnlockNotice('¡Día 10! Desbloqueaste Infinito y Arándanos');
          } else if (currentDay < 20 && nextHighest >= 20) {
            showUnlockNotice('¡Nuevo modo desbloqueado: Relajado!');
          } else if (unlockedIngNames.length > 0) {
            showUnlockNotice(`¡Nuevo ingrediente desbloqueado: ${unlockedIngNames[0]}!`);
          } else if (unlockedRecipeNames.length > 0) {
            showUnlockNotice(`¡Nueva receta desbloqueada: ${unlockedRecipeNames[0]}!`);
          }

          window.setTimeout(() => {
            soundEngine.playLevelUp();
            setScreen('level_clear');
          }, 950);
        }
      }

      window.setTimeout(
        () => {
          setCustomers((curr) => curr.filter((c) => c.instanceId !== orderId));
        },
        selectedMode === 'hora_pico' ? 750 : 1150,
      );
    },
    [
      selectedMode,
      rushCombo,
      endlessServed,
      dayOrdersServed,
      dayConfig,
      currentDay,
      dailySpecialRecipeId,
      showUnlockNotice,
    ],
  );

  const handleAddIngredient = useCallback(
    (ingId: IngredientId) => {
      if (!isIngredientUnlocked(ingId, saveRef.current.highestDay)) {
        return;
      }
      soundEngine.unlock();

      const baseTray = craftedRecipe ? [] : tray;
      if (craftedRecipe) {
        setCraftedRecipe(null);
      }

      if (baseTray.length >= 3) return;

      const nextTray = [...baseTray, ingId];
      const evalResult = evaluateIngredientSequence(
        nextTray,
        saveRef.current.unlockedRecipes,
      );

      if (evalResult.status === 'matched') {
        soundEngine.playCraftSparkle();
        triggerHaptic('craft', saveRef.current.hapticsEnabled ?? true);
        setTray(nextTray);
        setCraftedRecipe(evalResult.recipe);
        setSave((prev) => recordDiscoveredRecipe(prev, evalResult.recipe.id));
        particleRef.current?.burst('craft', 0.5, 0.58);
        setKittyCelebrating(true);
        window.setTimeout(() => setKittyCelebrating(false), 550);

        const matchingCustomers = customers
          .filter(
            (c) =>
              c.mood !== 'served' &&
              (c.recipeId === evalResult.recipe.id ||
                c.secondaryRecipeId === evalResult.recipe.id),
          )
          .sort((a, b) => a.patience - b.patience);

        if (matchingCustomers.length > 0 && (saveRef.current.autoDeliverEnabled ?? true)) {
          const targetId = matchingCustomers[0].instanceId;
          if (autoDeliverTimerRef.current !== null) {
            window.clearTimeout(autoDeliverTimerRef.current);
          }
          autoDeliverTimerRef.current = window.setTimeout(() => {
            deliverToCustomer(targetId, evalResult.recipe);
          }, 420);
        }
      } else if (evalResult.status === 'partial') {
        soundEngine.playIngredient(nextTray.length - 1);
        triggerHaptic('tap', saveRef.current.hapticsEnabled ?? true);
        setTray(nextTray);
      } else {
        soundEngine.playOops();
        triggerHaptic('error', saveRef.current.hapticsEnabled ?? true);
        if (selectedMode === 'hora_pico') {
          setRushCombo(0);
        }
        setCustomers((prev) =>
          prev.map((c) =>
            c.mood === 'served'
              ? c
              : { ...c, patience: Math.max(8, c.patience - 4) },
          ),
        );
        setTray(nextTray);
        setTrayError(true);
        window.setTimeout(() => {
          setTrayError(false);
          setTray([]);
        }, 420);
      }
    },
    [craftedRecipe, tray, customers, deliverToCustomer, selectedMode],
  );

  const handleUndoIngredient = useCallback(() => {
    if (craftedRecipe || tray.length === 0) return;
    soundEngine.playClick();
    triggerHaptic('tap', saveRef.current.hapticsEnabled ?? true);
    setTray((prev) => prev.slice(0, -1));
  }, [craftedRecipe, tray.length]);

  const handleClearTray = useCallback(() => {
    soundEngine.playClick();
    if (autoDeliverTimerRef.current !== null) {
      window.clearTimeout(autoDeliverTimerRef.current);
      autoDeliverTimerRef.current = null;
    }
    setTray([]);
    setCraftedRecipe(null);
    setTrayError(false);
  }, []);

  const handleServeCustomer = useCallback(
    (instanceId: string) => {
      if (!craftedRecipe) return;
      deliverToCustomer(instanceId, craftedRecipe);
    },
    [craftedRecipe, deliverToCustomer],
  );

  const handleDeliverCraftedBtn = useCallback(() => {
    if (!craftedRecipe) return;
    const match = customers
      .filter(
        (c) =>
          c.mood !== 'served' &&
          (c.recipeId === craftedRecipe.id ||
            c.secondaryRecipeId === craftedRecipe.id),
      )
      .sort((a, b) => a.patience - b.patience)[0];
    if (match) {
      deliverToCustomer(match.instanceId, craftedRecipe);
    }
  }, [craftedRecipe, customers, deliverToCustomer]);

  const handleBuyOrEquip = useCallback((decorId: DecorId) => {
    soundEngine.playClick();
    const res = purchaseOrEquipDecor(saveRef.current, decorId);
    if (res.action === 'purchased_and_equipped') {
      soundEngine.playCraftSparkle();
      particleRef.current?.burst('craft', 0.5, 0.35);
    }
    if (res.action !== 'insufficient_coins') {
      const storage = typeof window !== 'undefined' ? window.localStorage : null;
      persistSaveData(storage, res.nextSave);
      setSave(res.nextSave);
    }
  }, []);

  const handleClaimDailyQuest = useCallback(
    (questId: string) => {
      const res = claimDailyQuestReward(saveRef.current, questId);
      if (res.claimedCoins > 0) {
        soundEngine.playLevelUp();
        const storage = typeof window !== 'undefined' ? window.localStorage : null;
        persistSaveData(storage, res.nextSave);
        setSave(res.nextSave);
        showUnlockNotice(`¡Logro diario cobrado: +${res.claimedCoins} Lazos!`);
      }
    },
    [showUnlockNotice],
  );

  const handleClaimDailyStreak = useCallback(() => {
    const res = claimDailyStreakReward(saveRef.current);
    if (res.claimedCoins > 0) {
      soundEngine.playLevelUp();
      particleRef.current?.burst('favorite', 0.5, 0.38);
      const storage = typeof window !== 'undefined' ? window.localStorage : null;
      persistSaveData(storage, res.nextSave);
      setSave(res.nextSave);
      showUnlockNotice(`¡Racha diaria cobrada: +${res.claimedCoins} Lazos!`);
    }
  }, [showUnlockNotice]);

  const handleClaimMilestone = useCallback(
    (milestoneId: string) => {
      const res = claimMilestoneReward(saveRef.current, milestoneId);
      if (res.claimedCoins > 0) {
        soundEngine.playLevelUp();
        const storage = typeof window !== 'undefined' ? window.localStorage : null;
        persistSaveData(storage, res.nextSave);
        setSave(res.nextSave);
        showUnlockNotice(`¡Meta completada: +${res.claimedCoins} Lazos!`);
      }
    },
    [showUnlockNotice],
  );

  const handleClaimFriendshipReward = useCallback(
    (characterId: CharacterId, level: FriendshipTierLevel) => {
      const res = claimFriendshipTierReward(saveRef.current, characterId, level);
      if (res.claimedCoins > 0) {
        soundEngine.playLevelUp();
        triggerHaptic('levelUp', saveRef.current.hapticsEnabled ?? true);
        particleRef.current?.burst('favorite', 0.5, 0.4);
        const storage = typeof window !== 'undefined' ? window.localStorage : null;
        persistSaveData(storage, res.nextSave);
        setSave(res.nextSave);
        showUnlockNotice(`¡${res.rewardTitle}: +${res.claimedCoins} Lazos!`);
      }
    },
    [showUnlockNotice],
  );

  const handleClaimAllFriendshipRewards = useCallback(() => {
    const res = claimAllFriendshipTierRewards(saveRef.current);
    if (res.claimedCoins > 0) {
      soundEngine.playLevelUp();
      triggerHaptic('levelUp', saveRef.current.hapticsEnabled ?? true);
      particleRef.current?.burst('favorite', 0.5, 0.42);
      const storage = typeof window !== 'undefined' ? window.localStorage : null;
      persistSaveData(storage, res.nextSave);
      setSave(res.nextSave);
      showUnlockNotice(`¡${res.claimedCount} premios de amistad: +${res.claimedCoins} Lazos!`);
    }
  }, [showUnlockNotice]);

  const handleClaimFriendshipMasterReward = useCallback(() => {
    const res = claimFriendshipMasterReward(saveRef.current);
    if (res.claimedCoins > 0) {
      soundEngine.playLevelUp();
      soundEngine.playCraftSparkle();
      triggerHaptic('levelUp', saveRef.current.hapticsEnabled ?? true);
      particleRef.current?.burst('favorite', 0.5, 0.42);
      const storage = typeof window !== 'undefined' ? window.localStorage : null;
      persistSaveData(storage, res.nextSave);
      setSave(res.nextSave);
      showUnlockNotice(`¡28/28 Amistad! +${res.claimedCoins} Lazos, Corazón Dorado y Foto`);
    }
  }, [showUnlockNotice]);

  const handleOpenGrandFinale = useCallback(() => {
    soundEngine.playClick();
    soundEngine.playCraftSparkle();
    particleRef.current?.burst('favorite', 0.5, 0.45);
    setFloatingFinaleVisible(false);
    setGrandFinaleOpen(true);
    if (!saveRef.current.grandFinaleRead) {
      const next = markGrandFinaleRead(saveRef.current);
      const storage = typeof window !== 'undefined' ? window.localStorage : null;
      persistSaveData(storage, next);
      setSave(next);
    }
  }, []);

  const handleOpenSecretNote = useCallback(() => {
    soundEngine.playClick();
    setSecretNoteOpen(true);
    const info = isSecretNoteUnlocked(saveRef.current);
    if (info.unlocked) {
      particleRef.current?.burst('favorite', 0.5, 0.35);
      if (!saveRef.current.secretNoteRead) {
        const next = markSecretNoteRead(saveRef.current);
        const storage = typeof window !== 'undefined' ? window.localStorage : null;
        persistSaveData(storage, next);
        setSave(next);
      }
    }
  }, []);

  const handleOpenFortune = useCallback(() => {
    const res = openDailyFortuneCookie(saveRef.current, getTodayDateKey());
    if (!res.opened) return null;
    soundEngine.unlock();
    soundEngine.playCraftSparkle();
    soundEngine.playLevelUp();
    triggerHaptic('levelUp', saveRef.current.hapticsEnabled ?? true);
    particleRef.current?.burst('favorite', 0.5, 0.45);
    const storage = typeof window !== 'undefined' ? window.localStorage : null;
    persistSaveData(storage, res.nextSave);
    setSave(res.nextSave);
    showUnlockNotice(`¡Galleta de hoy: +${res.coinsEarned} Lazos!`);
    return { coinsEarned: res.coinsEarned, message: res.message };
  }, [showUnlockNotice]);

  const matchingCraftedExists =
    craftedRecipe !== null &&
    customers.some(
      (c) =>
        c.mood !== 'served' &&
        (c.recipeId === craftedRecipe.id ||
          c.secondaryRecipeId === craftedRecipe.id),
    );

  return (
    <div
      style={themeCssVars}
      className="apk-safe-frame relative flex h-dvh w-full items-center justify-center overflow-hidden bg-[var(--theme-outer,#FFE4EC)] transition-colors duration-300"
    >
      <OrientationLock />

      <div className="relative flex h-full w-full max-w-2xl flex-col overflow-hidden bg-[var(--theme-surface,#FFF9F2)] sm:h-[95dvh] sm:max-h-[880px] sm:rounded-[32px] sm:border-[4px] sm:border-[var(--theme-ink,#5C4033)] sm:shadow-[0_12px_0_var(--theme-ink,#5C4033)]">
        {screen === 'title' ? (
          <TitleScreen
            muted={save.muted}
            totalCoins={save.coins}
            totalServed={save.totalServed}
            highestDay={save.highestDay}
            streakCount={save.dailyStreak.count}
            secretUnlocked={secretInfo.unlocked}
            secretUnread={secretInfo.unlocked && !save.secretNoteRead}
            bestRushServed={save.bestRushServed}
            bestEndlessServed={save.bestEndlessServed}
            readyDailyCount={readyDailyCount}
            readyFriendsCount={readyFriendsCount}
            readyMilestonesCount={readyMilestonesCount}
            discoveredRecipesCount={save.discoveredRecipes.length}
            totalRecipesCount={RECIPES.length}
            ownedDecorCount={new Set(save.ownedDecor).size}
            totalDecorCount={DECOR_ITEMS.length}
            extrasUnread={extrasUnread}
            theme={activeTheme}
            outfit={save.equippedDecor.outfit}
            savedSession={savedSession}
            selectedMode={selectedMode}
            selectedLevelDay={Math.min(selectedLevelDay, save.highestDay)}
            onChangeLevelDay={(day) => {
              soundEngine.playClick();
              setSelectedLevelDay(Math.max(1, Math.min(save.highestDay, day)));
            }}
            onSelectMode={(m) => {
              soundEngine.playClick();
              setSelectedMode(m);
            }}
            onOpenCollection={(tab) => {
              soundEngine.playClick();
              setCollectionTab(tab);
              setActiveModal('collection');
            }}
            onOpenShop={() => {
              soundEngine.playClick();
              setActiveModal('shop');
            }}
            onOpenExtras={() => {
              soundEngine.playClick();
              setExtrasOpen(true);
            }}
            onOpenSecretNote={handleOpenSecretNote}
            allMilestonesCompleted={allMilestonesCompleted}
            grandFinaleUnread={allMilestonesCompleted && !save.grandFinaleRead}
            onOpenGrandFinale={handleOpenGrandFinale}
            onResumeSession={handleResumeSession}
            onRequestReset={() => {
              soundEngine.playClick();
              setConfirmResetOpen(true);
            }}
            onOpenSettings={() => {
              soundEngine.playClick();
              setSettingsOpen(true);
            }}
            onStart={handleStartFromTitle}
            onToggleMute={handleToggleMute}
          />
        ) : (
          <>
            {/* Compact Top Game HUD */}
            <header className="flex h-13 shrink-0 items-center justify-between gap-2 border-b-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-soft,#FFFDD0)] px-3 sm:px-4">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex items-center gap-1"
                  aria-label={`Lazos dorados: ${save.coins}`}
                >
                  <GoldenBowIcon className="h-5 w-5 shrink-0" />
                  <span
                    data-testid="coins-count"
                    className="font-display text-base font-bold text-[var(--theme-ink,#5C4033)] tabular-nums"
                  >
                    {save.coins}
                  </span>
                </div>
                <span aria-hidden="true" className="text-[var(--theme-ink-soft,#8B6554)]">·</span>
                <div
                  className="flex items-center gap-1"
                  aria-label={`Corazones de amistad: ${save.totalHearts}`}
                >
                  <Heart className="h-4 w-4 shrink-0 fill-[#FF5C8A] text-[var(--theme-ink,#5C4033)]" />
                  <span
                    data-testid="hearts-count"
                    className="font-display text-base font-bold text-[var(--theme-ink,#5C4033)] tabular-nums"
                  >
                    {save.totalHearts}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setCollectionTab('diarios');
                    setActiveModal('collection');
                  }}
                  aria-label="Abrir logros diarios y amistad"
                  className="flex min-h-[44px] items-center gap-1 rounded-xl border-2 border-[var(--theme-ink,#5C4033)] bg-[var(--theme-header,#FFD1DC)] px-2.5 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_2px_0_var(--theme-ink,#5C4033)] active:translate-y-0.5 active:shadow-none"
                >
                  <Users className="h-4 w-4" />
                  <span className="hidden sm:inline">
                    {totalReadyCount > 0 ? `Logros (${totalReadyCount})` : 'Logros'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveModal('shop');
                  }}
                  aria-label="Abrir tienda de decoración"
                  className="flex min-h-[44px] items-center gap-1 rounded-xl border-2 border-[var(--theme-ink,#5C4033)] bg-white px-2.5 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_2px_0_var(--theme-ink,#5C4033)] active:translate-y-0.5 active:shadow-none"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span className="hidden sm:inline">Tienda</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={save.muted ? 'Activar sonido' : 'Silenciar sonido'}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border-2 border-[var(--theme-ink,#5C4033)] bg-white text-[var(--theme-ink,#5C4033)] shadow-[0_2px_0_var(--theme-ink,#5C4033)] active:translate-y-0.5 active:shadow-none"
                >
                  {save.muted ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setScreen((s) => (s === 'paused' ? 'playing' : 'paused'));
                  }}
                  aria-label={screen === 'paused' ? 'Reanudar juego' : 'Pausar juego'}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border-2 border-[var(--theme-ink,#5C4033)] bg-white text-[var(--theme-ink,#5C4033)] shadow-[0_2px_0_var(--theme-ink,#5C4033)] active:translate-y-0.5 active:shadow-none"
                >
                  {screen === 'paused' ? (
                    <Play className="h-4 w-4" />
                  ) : (
                    <Pause className="h-4 w-4" />
                  )}
                </button>
              </div>
            </header>

            {/* Slim Mode Progress Sub-Strip */}
            <div className="flex h-7 shrink-0 items-center justify-between border-b-2 border-[var(--theme-ink,#5C4033)]/25 bg-[var(--theme-surface,#FFF9F2)] px-3 text-[11px] font-extrabold text-[var(--theme-ink,#5C4033)] sm:px-4">
              {selectedMode === 'niveles' ? (
                <>
                  <span data-testid="mode-label">
                    Día {currentDay} · {dayConfig.title}
                  </span>
                  <span
                    data-testid="level-progress"
                    className="text-[var(--theme-accent,#E0284F)] tabular-nums"
                  >
                    Meta: {dayOrdersServed}/{dayConfig.targetOrders} pedidos
                  </span>
                </>
              ) : selectedMode === 'hora_pico' ? (
                <>
                  <span className="flex items-center gap-1" data-testid="mode-label">
                    <Clock className="h-3.5 w-3.5 text-[#E0284F]" />
                    <span data-testid="rush-timer" className="tabular-nums">
                      Tiempo: {rushTimeLeft}s
                    </span>
                  </span>
                  <span className="flex items-center gap-2 tabular-nums">
                    <span>Pedidos: {rushServed}</span>
                    {rushCombo > 1 && (
                      <span className="text-[#E0284F]">Combo x{rushCombo}</span>
                    )}
                  </span>
                </>
              ) : selectedMode === 'infinito' ? (
                <>
                  <span className="flex items-center gap-1" data-testid="mode-label">
                    <InfinityIcon className="h-3.5 w-3.5 text-[#E0284F]" />
                    <span data-testid="endless-wave" className="tabular-nums">
                      Infinito · Ronda {endlessConfig.wave}
                    </span>
                  </span>
                  <span className="flex items-center gap-2 tabular-nums">
                    <span data-testid="endless-served">
                      Pedidos: {endlessServed}
                    </span>
                    <span
                      className="text-[#E0284F]"
                      aria-label={`Vidas restantes: ${endlessLives}`}
                    >
                      {'♥'.repeat(endlessLives)}
                      {'♡'.repeat(ENDLESS_MAX_LIVES - endlessLives)}
                    </span>
                  </span>
                </>
              ) : (
                <>
                  <span data-testid="mode-label">Modo Relajado · Café Libre</span>
                  <span className="text-[#8B6554] tabular-nums">
                    {save.totalServed} pedidos totales
                  </span>
                </>
              )}
            </div>

            <CafeScene
              decor={save.equippedDecor}
              customers={customers}
              maxSlots={getMaxCustomerSlots(selectedMode)}
              craftedRecipe={craftedRecipe}
              dailySpecialRecipeId={dailySpecialRecipeId}
              kittyCelebrating={kittyCelebrating}
              rewards={rewards}
              onServeCustomer={handleServeCustomer}
            />

            <KitchenStation
              tray={tray}
              craftedRecipe={craftedRecipe}
              trayError={trayError}
              unlockedRecipes={save.unlockedRecipes}
              requestedRecipeIds={getRequestedRecipeIds(customers)}
              dailySpecialRecipeId={dailySpecialRecipeId}
              kitchenAssistEnabled={save.kitchenAssistEnabled ?? true}
              autoDeliverEnabled={save.autoDeliverEnabled ?? true}
              highestDay={save.highestDay}
              onAddIngredient={handleAddIngredient}
              onUndoIngredient={handleUndoIngredient}
              onClearTray={handleClearTray}
              onDeliverCrafted={handleDeliverCraftedBtn}
              canDeliverCrafted={matchingCraftedExists}
            />

            {/* Level Clear Modal */}
            {screen === 'level_clear' && (
              <div
                className="fixed inset-0 z-40 flex items-center justify-center bg-[#5C4033]/50 p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="level-clear-title"
              >
                <div className="w-full max-w-xs rounded-[28px] border-[3px] border-[#5C4033] bg-[#FFF9F2] p-6 text-center shadow-[0_8px_0_#5C4033] animate-kawaii-pop">
                  <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#5C4033] bg-[#FFD1DC]">
                    <Sparkles className="h-6 w-6 text-[#E0284F]" />
                  </div>
                  <h2
                    id="level-clear-title"
                    className="font-display text-2xl font-bold text-[#5C4033]"
                  >
                    ¡Día {currentDay} Superado!
                  </h2>
                  <p className="mt-1 text-xs font-bold text-[#8B6554]">
                    {dayConfig.title} · {dayConfig.targetOrders} pedidos completados
                  </p>
                  <div className="mt-3 flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[#5C4033]/30 bg-[#FFFDD0] py-2 text-sm font-extrabold text-[#5C4033] tabular-nums">
                    <span>Bono del día: +{lastClearBonus}</span>
                    <GoldenBowIcon className="h-4 w-4" />
                  </div>
                  {(currentDay + 1 === 5 || currentDay + 1 === 10 || currentDay + 1 === 20) && (
                    <div className="mt-2.5 rounded-2xl border-2 border-[#E0284F] bg-[#FFF0F5] px-3 py-1.5 text-xs font-extrabold text-[#E0284F]">
                      {currentDay + 1 === 5
                        ? '¡Desbloqueaste Hora Pico!'
                        : currentDay + 1 === 10
                          ? '¡Desbloqueaste Infinito!'
                          : '¡Desbloqueaste Relajado!'}
                    </div>
                  )}
                  {lastDayUnlocks.ingredients.length > 0 && (
                    <div className="mt-2 rounded-2xl border-2 border-[#C9962B] bg-[#FFF8DC] px-3 py-1.5 text-xs font-extrabold text-[#7A4B00]">
                      ¡Nuevo ingrediente: {lastDayUnlocks.ingredients.join(', ')}!
                    </div>
                  )}
                  {lastDayUnlocks.recipes.length > 0 && (
                    <div className="mt-2 rounded-2xl border-2 border-[#74C69D] bg-[#EAF9F0] px-3 py-1.5 text-xs font-extrabold text-[#2B463C]">
                      ¡Nuevas recetas: {lastDayUnlocks.recipes.join(', ')}!
                    </div>
                  )}
                  <div className="mt-5 flex flex-col gap-2.5">
                    <button
                      type="button"
                      data-start="true"
                      onClick={handleNextDay}
                      className="font-display min-h-[48px] rounded-2xl border-[2.5px] border-[#5C4033] bg-[#E0284F] text-base font-bold text-white shadow-[0_3px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
                    >
                      Siguiente Día (Día {currentDay + 1})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        soundEngine.stopMusic();
                        setScreen('title');
                      }}
                      className="min-h-[44px] rounded-2xl border-[2.5px] border-[#5C4033] bg-[#FFFDD0] text-sm font-extrabold text-[#5C4033] shadow-[0_3px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
                    >
                      Cambiar Modo
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Rush Over Modal */}
            {screen === 'rush_over' && (
              <div
                className="fixed inset-0 z-40 flex items-center justify-center bg-[#5C4033]/50 p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="rush-over-title"
              >
                <div className="w-full max-w-xs rounded-[28px] border-[3px] border-[#5C4033] bg-[#FFF9F2] p-6 text-center shadow-[0_8px_0_#5C4033] animate-kawaii-pop">
                  <h2
                    id="rush-over-title"
                    className="font-display text-2xl font-bold text-[#5C4033]"
                  >
                    ¡Fin de Hora Pico!
                  </h2>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-extrabold text-[#5C4033] tabular-nums">
                    <div className="rounded-xl border-2 border-[#5C4033]/25 bg-white p-2">
                      <p className="text-[10px] text-[#8B6554]">Pedidos</p>
                      <p className="font-display text-lg">{rushServed}</p>
                    </div>
                    <div className="rounded-xl border-2 border-[#5C4033]/25 bg-white p-2">
                      <p className="text-[10px] text-[#8B6554]">Mejor Combo</p>
                      <p className="font-display text-lg">x{rushBestCombo}</p>
                    </div>
                    <div className="rounded-xl border-2 border-[#5C4033]/25 bg-[#FFFDD0] p-2">
                      <p className="text-[10px] text-[#8B6554]">Lazos Ganados</p>
                      <p className="font-display text-lg">+{rushCoins}</p>
                    </div>
                    <div className="rounded-xl border-2 border-[#5C4033]/25 bg-[#FFD1DC] p-2">
                      <p className="text-[10px] text-[#8B6554]">Récord</p>
                      <p className="font-display text-lg">{save.bestRushServed}</p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-col gap-2.5">
                    <button
                      type="button"
                      data-start="true"
                      onClick={() => startSession('hora_pico')}
                      className="font-display min-h-[48px] rounded-2xl border-[2.5px] border-[#5C4033] bg-[#E0284F] text-base font-bold text-white shadow-[0_3px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
                    >
                      Jugar Otra Vez
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        soundEngine.stopMusic();
                        setScreen('title');
                      }}
                      className="min-h-[44px] rounded-2xl border-[2.5px] border-[#5C4033] bg-[#FFFDD0] text-sm font-extrabold text-[#5C4033] shadow-[0_3px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
                    >
                      Cambiar Modo
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Endless Over Modal */}
            {screen === 'endless_over' && (
              <div
                className="fixed inset-0 z-40 flex items-center justify-center bg-[#5C4033]/50 p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="endless-over-title"
              >
                <div className="w-full max-w-xs rounded-[28px] border-[3px] border-[#5C4033] bg-[#FFF9F2] p-6 text-center shadow-[0_8px_0_#5C4033] animate-kawaii-pop">
                  <h2
                    id="endless-over-title"
                    className="font-display text-2xl font-bold text-[#5C4033]"
                  >
                    ¡Fin de Turno Infinito!
                  </h2>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-extrabold text-[#5C4033] tabular-nums">
                    <div className="rounded-xl border-2 border-[#5C4033]/25 bg-white p-2">
                      <p className="text-[10px] text-[#8B6554]">Pedidos</p>
                      <p className="font-display text-lg">{endlessServed}</p>
                    </div>
                    <div className="rounded-xl border-2 border-[#5C4033]/25 bg-white p-2">
                      <p className="text-[10px] text-[#8B6554]">Ronda</p>
                      <p className="font-display text-lg">{endlessConfig.wave}</p>
                    </div>
                    <div className="rounded-xl border-2 border-[#5C4033]/25 bg-[#FFFDD0] p-2">
                      <p className="text-[10px] text-[#8B6554]">Lazos Ganados</p>
                      <p className="font-display text-lg">+{endlessCoins}</p>
                    </div>
                    <div className="rounded-xl border-2 border-[#5C4033]/25 bg-[#FFD1DC] p-2">
                      <p className="text-[10px] text-[#8B6554]">Récord</p>
                      <p className="font-display text-lg">{save.bestEndlessServed}</p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-col gap-2.5">
                    <button
                      type="button"
                      data-start="true"
                      onClick={() => startSession('infinito')}
                      className="font-display min-h-[48px] rounded-2xl border-[2.5px] border-[#5C4033] bg-[#E0284F] text-base font-bold text-white shadow-[0_3px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
                    >
                      Jugar Otra Vez
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        soundEngine.stopMusic();
                        setScreen('title');
                      }}
                      className="min-h-[44px] rounded-2xl border-[2.5px] border-[#5C4033] bg-[#FFFDD0] text-sm font-extrabold text-[#5C4033] shadow-[0_3px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
                    >
                      Cambiar Modo
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Pause Modal */}
            {screen === 'paused' && activeModal === 'none' && (
              <div
                className="fixed inset-0 z-40 flex items-center justify-center bg-[#5C4033]/50 p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="pause-modal-title"
              >
                <div className="w-full max-w-xs rounded-[28px] border-[3px] border-[#5C4033] bg-[#FFF9F2] p-6 text-center shadow-[0_8px_0_#5C4033] animate-kawaii-pop">
                  <h2
                    id="pause-modal-title"
                    className="font-display text-2xl font-bold text-[#5C4033]"
                  >
                    Juego en Pausa
                  </h2>
                  <p className="mt-1 text-xs font-bold text-[#8B6554]">
                    {save.totalServed} pedidos servidos · {save.unlockedRecipes.length}/{RECIPES.length} recetas
                  </p>
                  <div className="mt-5 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setScreen('playing');
                      }}
                      className="font-display min-h-[48px] rounded-2xl border-[2.5px] border-[#5C4033] bg-[#E0284F] text-base font-bold text-white shadow-[0_3px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
                    >
                      Seguir Jugando
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSettingsOpen(true);
                      }}
                      className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border-[2.5px] border-[#5C4033] bg-white text-sm font-extrabold text-[#5C4033] shadow-[0_3px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
                    >
                      <Sliders className="h-4 w-4 text-[#E0284F]" />
                      <span>Ajustes</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        soundEngine.stopMusic();
                        setScreen('title');
                      }}
                      className="min-h-[44px] rounded-2xl border-[2.5px] border-[#5C4033] bg-[#FFFDD0] text-sm font-extrabold text-[#5C4033] shadow-[0_3px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
                    >
                      Cambiar Modo / Inicio
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Global Toast Notification */}
        {unlockBanner && (
          <div
            role="status"
            className="pointer-events-none absolute top-3 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-2xl border-2 border-[#5C4033] bg-[#FFFDD0] px-4 py-1.5 text-xs font-extrabold text-[#5C4033] shadow-[0_4px_0_#5C4033] animate-kawaii-pop"
          >
            {unlockBanner}
          </div>
        )}

        <ParticleOverlay ref={particleRef} />

        {activeModal === 'shop' && (
          <ShopModal
            coins={save.coins}
            ownedDecor={save.ownedDecor}
            equippedDecor={save.equippedDecor}
            onBuyOrEquip={handleBuyOrEquip}
            onClose={() => {
              soundEngine.playClick();
              setActiveModal('none');
            }}
          />
        )}

        {activeModal === 'collection' && (
          <CollectionModal
            save={save}
            initialTab={collectionTab}
            onClaimDailyQuest={handleClaimDailyQuest}
            onClaimDailyStreak={handleClaimDailyStreak}
            onClaimMilestone={handleClaimMilestone}
            onClaimFriendshipReward={handleClaimFriendshipReward}
            onClaimAllFriendshipRewards={handleClaimAllFriendshipRewards}
            onClaimFriendshipMasterReward={handleClaimFriendshipMasterReward}
            onOpenSecretNote={handleOpenSecretNote}
            onClose={() => {
              soundEngine.playClick();
              setActiveModal('none');
            }}
          />
        )}

        {settingsOpen && (
          <SettingsModal
            save={save}
            onChangeMusicVolume={(val) => {
              setSave((prev) => ({ ...prev, musicVolume: val }));
            }}
            onChangeSfxVolume={(val) => {
              setSave((prev) => ({ ...prev, sfxVolume: val }));
            }}
            onToggleHaptics={() => {
              setSave((prev) => {
                const nextVal = !(prev.hapticsEnabled ?? true);
                if (nextVal) triggerHaptic('tap', true);
                return { ...prev, hapticsEnabled: nextVal };
              });
            }}
            onToggleKitchenAssist={() => {
              soundEngine.playClick();
              setSave((prev) => ({
                ...prev,
                kitchenAssistEnabled: !(prev.kitchenAssistEnabled ?? true),
              }));
            }}
            onToggleAutoDeliver={() => {
              soundEngine.playClick();
              setSave((prev) => ({
                ...prev,
                autoDeliverEnabled: !(prev.autoDeliverEnabled ?? true),
              }));
            }}
            onImportSave={(importedSave) => {
              const storage = typeof window !== 'undefined' ? window.localStorage : null;
              clearActiveSession(storage);
              persistSaveData(storage, importedSave);
              setSavedSession(null);
              setSave(importedSave);
              setSelectedLevelDay(importedSave.highestDay);
              soundEngine.playLevelUp();
              triggerHaptic('levelUp', importedSave.hapticsEnabled ?? true);
              showUnlockNotice(
                `¡Partida restaurada! Día ${importedSave.highestDay} · ${importedSave.coins} Lazos`,
              );
            }}
            onClose={() => {
              soundEngine.playClick();
              setSettingsOpen(false);
            }}
          />
        )}

        {extrasOpen && (
          <ExtrasModal
            save={save}
            onOpenFortune={handleOpenFortune}
            onClose={() => {
              soundEngine.playClick();
              setExtrasOpen(false);
            }}
          />
        )}

        {/* Floating Golden Completion Banner when earned mid-play or inside a modal */}
        {allMilestonesCompleted &&
          floatingFinaleVisible &&
          !grandFinaleOpen &&
          (screen !== 'title' || activeModal !== 'none') && (
            <div className="pointer-events-none absolute inset-x-3 bottom-3 z-[45] flex justify-center">
              <div className="pointer-events-auto flex w-full justify-center">
                <GrandFinaleBanner
                  unread={!save.grandFinaleRead}
                  floating
                  onOpenLetter={handleOpenGrandFinale}
                  onDismissFloating={() => setFloatingFinaleVisible(false)}
                />
              </div>
            </div>
          )}

        {grandFinaleOpen && (
          <GrandFinaleLetterModal
            onClose={() => {
              soundEngine.playClick();
              setGrandFinaleOpen(false);
            }}
          />
        )}

        {/* Secret Romantic Surprise Note Modal */}
        {secretNoteOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#5C4033]/55 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="secret-note-title"
          >
            <div className="w-full max-w-xs rounded-[28px] border-[3px] border-[#5C4033] bg-[#FFF9F2] p-6 text-center shadow-[0_8px_0_#5C4033] animate-kawaii-pop">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border-[2.5px] border-[#5C4033] bg-[#FFD1DC]">
                {secretInfo.unlocked ? (
                  <Mail className="h-7 w-7 text-[#E0284F]" />
                ) : (
                  <Lock className="h-7 w-7 text-[#8B6554]" />
                )}
              </div>

              <h2
                id="secret-note-title"
                className="font-display text-2xl font-bold text-[#5C4033]"
              >
                {secretInfo.unlocked ? 'Para Mi Pastelera Favorita' : 'Carta Secreta Sellada'}
              </h2>

              {secretInfo.unlocked ? (
                <div className="mt-3 rounded-2xl border-2 border-[#E0284F]/40 bg-[#FFF0F5] p-4 text-center">
                  <div className="mb-1.5 flex justify-center gap-1">
                    <HeartIcon className="h-4 w-4" />
                    <HeartIcon className="h-4 w-4" />
                    <HeartIcon className="h-4 w-4" />
                  </div>
                  <p className="text-xs font-extrabold leading-relaxed text-[#5C4033] sm:text-sm">
                    Gracias por hacer de cada día algo más dulce, bonito y especial. Igual que en esta cafetería, contigo todo sabe a magia y alegría.
                  </p>
                  <p className="mt-2.5 text-[11px] font-extrabold text-[#E0284F]">
                    Con todo mi cariño, siempre juntos
                  </p>
                </div>
              ) : (
                <div className="mt-3 space-y-2 rounded-2xl border-2 border-dashed border-[#5C4033]/35 bg-[#FFFDD0] p-4 text-xs font-bold text-[#8B6554]">
                  <p>
                    Desbloquea esta sorpresa llegando al <span className="text-[#5C4033] font-extrabold">Día {secretInfo.targetDay}</span> en Niveles o subiendo <span className="text-[#5C4033] font-extrabold">{secretInfo.targetFriends} amigos a Nivel 3</span>.
                  </p>
                  <p className="text-[11px] font-extrabold text-[#E0284F] tabular-nums">
                    Progreso actual: Día {save.highestDay}/{secretInfo.targetDay} · {secretInfo.level3FriendsCount}/{secretInfo.targetFriends} amigos Nv. 3
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSecretNoteOpen(false);
                }}
                className="font-display mt-5 min-h-[46px] w-full rounded-2xl border-[2.5px] border-[#5C4033] bg-[#E0284F] text-base font-bold text-white shadow-[0_3px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
              >
                {secretInfo.unlocked ? 'Guardar en el corazón' : 'Seguir jugando'}
              </button>
            </div>
          </div>
        )}

        {/* Confirm Reset From Zero Modal */}
        {confirmResetOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#5C4033]/55 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-modal-title"
          >
            <div className="w-full max-w-xs rounded-[28px] border-[3px] border-[#5C4033] bg-[#FFF9F2] p-6 text-center shadow-[0_8px_0_#5C4033] animate-kawaii-pop">
              <h2
                id="reset-modal-title"
                className="font-display text-2xl font-bold text-[#5C4033]"
              >
                ¿Reiniciar desde 0?
              </h2>
              <p className="mt-2 text-xs font-bold leading-relaxed text-[#8B6554]">
                Se borrará todo tu progreso guardado (lazos, corazones, amigos, recetas descubiertas y tienda) para empezar una partida nueva.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleConfirmResetFromZero}
                  className="font-display min-h-[48px] rounded-2xl border-[2.5px] border-[#5C4033] bg-[#E0284F] text-base font-bold text-white shadow-[0_3px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
                >
                  Sí, reiniciar desde 0
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setConfirmResetOpen(false);
                  }}
                  className="min-h-[44px] rounded-2xl border-[2.5px] border-[#5C4033] bg-[#FFFDD0] text-sm font-extrabold text-[#5C4033] shadow-[0_3px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
