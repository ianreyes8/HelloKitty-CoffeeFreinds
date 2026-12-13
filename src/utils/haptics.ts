export type HapticKind = 'tap' | 'craft' | 'deliver' | 'error' | 'levelUp';

interface CapacitorHapticsPlugin {
  impact?: (opts: { style: 'LIGHT' | 'MEDIUM' | 'HEAVY' }) => Promise<void>;
  notification?: (opts: { type: 'SUCCESS' | 'WARNING' | 'ERROR' }) => Promise<void>;
}

function getCapacitorHaptics(): CapacitorHapticsPlugin | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    Capacitor?: { Plugins?: { Haptics?: CapacitorHapticsPlugin } };
  };
  return win.Capacitor?.Plugins?.Haptics ?? null;
}

export function triggerHaptic(kind: HapticKind, enabled: boolean): void {
  if (!enabled || typeof window === 'undefined') return;

  try {
    const capHaptics = getCapacitorHaptics();
    if (capHaptics) {
      if (kind === 'tap') {
        void capHaptics.impact?.({ style: 'LIGHT' }).catch(() => {});
        return;
      }
      if (kind === 'craft') {
        void capHaptics.impact?.({ style: 'MEDIUM' }).catch(() => {});
        return;
      }
      if (kind === 'error') {
        void capHaptics.notification?.({ type: 'ERROR' }).catch(() => {});
        return;
      }
      void capHaptics.notification?.({ type: 'SUCCESS' }).catch(() => {});
      return;
    }

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      if (kind === 'tap') {
        navigator.vibrate(10);
      } else if (kind === 'craft') {
        navigator.vibrate(18);
      } else if (kind === 'deliver') {
        navigator.vibrate([12, 22, 14]);
      } else if (kind === 'error') {
        navigator.vibrate([22, 30, 22]);
      } else if (kind === 'levelUp') {
        navigator.vibrate([14, 24, 18, 24, 24]);
      }
    }
  } catch {
    // Ignore unsupported vibration environments
  }
}
