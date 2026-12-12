import React from 'react';
import { Sparkles, X } from 'lucide-react';
import { PastelGoldEnvelopeIcon } from './svg/FoodAndItems';

interface GrandFinaleBannerProps {
  unread?: boolean;
  floating?: boolean;
  onOpenLetter: () => void;
  onDismissFloating?: () => void;
}

export const GrandFinaleBanner: React.FC<GrandFinaleBannerProps> = ({
  unread = false,
  floating = false,
  onOpenLetter,
  onDismissFloating,
}) => {
  return (
    <div
      data-testid="grand-finale-banner"
      className={`relative overflow-hidden rounded-[22px] border-[3px] border-[var(--theme-ink,#5C4033)] px-3 py-2 shadow-[0_5px_0_var(--theme-ink,#5C4033)] animate-finale-rise ${
        floating ? 'w-full max-w-md' : 'w-full max-w-sm'
      }`}
      style={{
        background:
          'linear-gradient(135deg, #FFF8D6 0%, #FFE896 52%, #FFD966 100%)',
      }}
    >
      {/* Subtle golden sheen sweep */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-white/45 blur-[1px] animate-gold-shimmer"
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <Sparkles
              className="h-4 w-4 shrink-0 text-[#B46900]"
              aria-hidden="true"
            />
            <span
              className="font-display text-base font-bold tracking-wide text-[#9A5B00] sm:text-lg"
              style={{
                textShadow: '0 1px 0 rgba(255, 255, 255, 0.85)',
              }}
            >
              ¡Felicidades!
            </span>
          </div>
          <p className="truncate text-[11px] font-extrabold text-[#6E4400]">
            Todas las metas completadas
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            data-testid="open-grand-finale-btn"
            onClick={onOpenLetter}
            aria-label="Abrir carta de felicitación con sobre dorado pastel"
            className="relative flex min-h-[44px] items-center gap-1.5 rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[#FFFDF0] px-2.5 py-1 text-xs font-extrabold text-[#6E4400] shadow-[0_3px_0_var(--theme-ink,#5C4033)] transition-transform hover:bg-white active:translate-y-0.5 active:shadow-none"
          >
            <PastelGoldEnvelopeIcon className="h-6 w-7 shrink-0 animate-envelope-wiggle" />
            <span className="whitespace-nowrap">Abrir carta</span>
            {unread && (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-[var(--theme-ink,#5C4033)] bg-[#E0284F]"
              />
            )}
          </button>

          {floating && onDismissFloating && (
            <button
              type="button"
              onClick={onDismissFloating}
              aria-label="Ocultar aviso de felicitación"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border-2 border-[var(--theme-ink,#5C4033)]/50 bg-[#FFFDF0]/90 text-[#6E4400] hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
