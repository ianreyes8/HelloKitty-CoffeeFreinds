import React from 'react';
import {
  Music,
  Sliders,
  Smartphone,
  Sparkles,
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import { SaveData } from '../game/types';

interface SettingsModalProps {
  save: SaveData;
  onChangeMusicVolume: (val: number) => void;
  onChangeSfxVolume: (val: number) => void;
  onToggleHaptics: () => void;
  onToggleKitchenAssist: () => void;
  onToggleAutoDeliver: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  save,
  onChangeMusicVolume,
  onChangeSfxVolume,
  onToggleHaptics,
  onToggleKitchenAssist,
  onToggleAutoDeliver,
  onClose,
}) => {
  const musicPct = Math.round((save.musicVolume ?? 0.85) * 100);
  const sfxPct = Math.round((save.sfxVolume ?? 0.9) * 100);
  const hapticsOn = save.hapticsEnabled ?? true;
  const kitchenAssistOn = save.kitchenAssistEnabled ?? true;
  const autoDeliverOn = save.autoDeliverEnabled ?? true;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#5C4033]/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-sm flex-col overflow-hidden rounded-[28px] border-[3px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-surface,#FFF9F2)] shadow-[0_8px_0_var(--theme-ink,#5C4033)] animate-kawaii-pop">
        {/* Header */}
        <div className="flex items-center justify-between border-b-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-header,#FFD1DC)] px-4 py-3">
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-[var(--theme-ink,#5C4033)]" />
            <h2
              id="settings-modal-title"
              className="font-display text-lg font-bold text-[var(--theme-ink,#5C4033)]"
            >
              Ajustes
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ajustes"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border-2 border-[var(--theme-ink,#5C4033)] bg-white text-[var(--theme-ink,#5C4033)] shadow-[0_2px_0_var(--theme-ink,#5C4033)] active:translate-y-0.5 active:shadow-none"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {/* Audio Volume Controls */}
          <div className="space-y-2.5 rounded-2xl border-2 border-[#5C4033]/30 bg-white p-3">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-extrabold text-[#5C4033]">
                <span className="flex items-center gap-1.5">
                  <Music className="h-3.5 w-3.5 text-[#E0284F]" />
                  Música del café
                </span>
                <span className="tabular-nums">{musicPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={musicPct}
                aria-label="Volumen de música"
                onChange={(e) => onChangeMusicVolume(Number(e.target.value) / 100)}
                className="h-2 w-full cursor-pointer accent-[#E0284F]"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-extrabold text-[#5C4033]">
                <span className="flex items-center gap-1.5">
                  <Volume2 className="h-3.5 w-3.5 text-[#E0284F]" />
                  Efectos de cocina
                </span>
                <span className="tabular-nums">{sfxPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={sfxPct}
                aria-label="Volumen de efectos"
                onChange={(e) => onChangeSfxVolume(Number(e.target.value) / 100)}
                className="h-2 w-full cursor-pointer accent-[#E0284F]"
              />
            </div>
          </div>

          {/* Haptics Toggle */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#5C4033]/30 bg-white p-3">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#5C4033]">
                <Smartphone className="h-4 w-4 text-[#E0284F]" />
                Vibración táctil
              </p>
              <p className="mt-0.5 text-[10.5px] font-bold text-[#8B6554]">
                Toque suave al cocinar y entregar pedidos
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={hapticsOn}
              aria-label="Alternar vibración táctil"
              onClick={onToggleHaptics}
              className={`min-h-[40px] shrink-0 rounded-xl border-2 border-[#5C4033] px-3 text-xs font-extrabold transition-colors ${
                hapticsOn
                  ? 'bg-[#CCF2DC] text-[#1F7A4D]'
                  : 'bg-[#F5EDE6] text-[#8B6554]'
              }`}
            >
              {hapticsOn ? 'Activada' : 'Apagada'}
            </button>
          </div>

          {/* Comfort Gameplay Controls */}
          <div className="space-y-2.5 rounded-2xl border-2 border-[#5C4033]/30 bg-[#FFFDD0] p-3">
            <h3 className="text-xs font-extrabold text-[#5C4033]">
              Comodidad en cocina
            </h3>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#5C4033]/20 bg-white p-2.5">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#5C4033]">
                  <Wand2 className="h-3.5 w-3.5 text-[#E0284F]" />
                  Guía inteligente
                </p>
                <p className="mt-0.5 text-[10.5px] font-bold leading-snug text-[#8B6554]">
                  Resalta ingredientes válidos al mezclar y sube los pedidos al libro
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={kitchenAssistOn}
                aria-label="Alternar guía inteligente en cocina"
                onClick={onToggleKitchenAssist}
                className={`min-h-[40px] shrink-0 rounded-xl border-2 border-[#5C4033] px-3 text-xs font-extrabold transition-colors ${
                  kitchenAssistOn
                    ? 'bg-[#CCF2DC] text-[#1F7A4D]'
                    : 'bg-[#F5EDE6] text-[#8B6554]'
                }`}
              >
                {kitchenAssistOn ? 'Activada' : 'Apagada'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#5C4033]/20 bg-white p-2.5">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#5C4033]">
                  <Sparkles className="h-3.5 w-3.5 text-[#E0284F]" />
                  Entrega automática
                </p>
                <p className="mt-0.5 text-[10.5px] font-bold leading-snug text-[#8B6554]">
                  Sirve el postre listo al cliente automáticamente al completarlo
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={autoDeliverOn}
                aria-label="Alternar entrega automática"
                onClick={onToggleAutoDeliver}
                className={`min-h-[40px] shrink-0 rounded-xl border-2 border-[#5C4033] px-3 text-xs font-extrabold transition-colors ${
                  autoDeliverOn
                    ? 'bg-[#CCF2DC] text-[#1F7A4D]'
                    : 'bg-[#F5EDE6] text-[#8B6554]'
                }`}
              >
                {autoDeliverOn ? 'Activada' : 'Apagada'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
