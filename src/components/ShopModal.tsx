import React, { useEffect, useState } from 'react';
import { Check, Lock, Play, Sparkles, Square, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { DECOR_ITEMS } from '../game/data';
import { DecorCategory, DecorId, EquippedDecor, MusicTrackId } from '../game/types';
import { GoldenBowIcon } from './svg/FoodAndItems';

interface ShopModalProps {
  coins: number;
  ownedDecor: DecorId[];
  equippedDecor: EquippedDecor;
  onBuyOrEquip: (decorId: DecorId) => void;
  onClose: () => void;
}

const CATEGORIES: { id: DecorCategory; label: string }[] = [
  { id: 'theme', label: 'Temas' },
  { id: 'wallpaper', label: 'Paredes' },
  { id: 'plant', label: 'Plantas' },
  { id: 'table', label: 'Mostrador' },
  { id: 'garland', label: 'Adornos' },
  { id: 'outfit', label: 'Kitty' },
  { id: 'music', label: 'Música' },
];

export const ShopModal: React.FC<ShopModalProps> = ({
  coins,
  ownedDecor,
  equippedDecor,
  onBuyOrEquip,
  onClose,
}) => {
  const [activeCat, setActiveCat] = useState<DecorCategory>('theme');
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);
  const [previewingId, setPreviewingId] = useState<MusicTrackId | null>(() =>
    soundEngine.getPreviewTrack(),
  );
  const ownedSet = new Set<DecorId>(ownedDecor);
  const items = DECOR_ITEMS.filter((item) => item.category === activeCat);

  useEffect(() => {
    return () => {
      soundEngine.stopPreview();
    };
  }, []);

  const handleTogglePreview = (trackId: MusicTrackId) => {
    soundEngine.unlock();
    if (previewingId === trackId) {
      soundEngine.stopPreview();
      setPreviewingId(null);
    } else {
      soundEngine.startPreview(trackId);
      setPreviewingId(trackId);
    }
  };

  const handleAction = (item: (typeof DECOR_ITEMS)[number], wasOwned: boolean) => {
    onBuyOrEquip(item.id);
    if (item.category === 'music') {
      soundEngine.stopPreview();
      setPreviewingId(null);
    }
    setSavedFeedback(
      wasOwned
        ? `¡${item.name} equipado y guardado!`
        : `¡${item.name} comprado y guardado!`,
    );
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#5C4033]/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-modal-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-[28px] border-[3px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-surface,#FFF9F2)] shadow-[0_8px_0_var(--theme-ink,#5C4033)] animate-kawaii-pop">
        {/* Header */}
        <div className="flex items-center justify-between border-b-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-header,#FFD1DC)] px-4 py-3">
          <div>
            <h2
              id="shop-modal-title"
              className="font-display text-lg font-bold text-[var(--theme-ink,#5C4033)]"
            >
              Tienda de Diseños
            </h2>
            <p className="flex items-center gap-1 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] tabular-nums">
              <span>Tus lazos:</span>
              <GoldenBowIcon className="h-4 w-4" />
              <span data-testid="shop-coins">{coins}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar tienda"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border-2 border-[var(--theme-ink,#5C4033)] bg-white text-[var(--theme-ink,#5C4033)] shadow-[0_2px_0_var(--theme-ink,#5C4033)] active:translate-y-0.5 active:shadow-none"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 4x2 Category Tabs + Owned Counter */}
        <div className="grid grid-cols-4 gap-1.5 border-b-2 border-[var(--theme-ink,#5C4033)]/20 bg-[var(--theme-soft,#FFFDD0)] p-2">
          {CATEGORIES.map((cat) => {
            const active = activeCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCat(cat.id)}
                className={`min-h-[38px] rounded-xl border-2 px-1 text-[11px] font-extrabold transition-colors ${
                  active
                    ? 'border-[var(--theme-ink,#5C4033)] bg-[var(--theme-accent,#E0284F)] text-white'
                    : 'border-transparent bg-white/80 text-[var(--theme-ink,#5C4033)] hover:bg-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
          <div
            data-testid="shop-owned-count"
            className="flex min-h-[38px] items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[var(--theme-ink,#5C4033)]/30 bg-white/65 px-1 text-[10.5px] font-extrabold text-[var(--theme-ink,#5C4033)] tabular-nums"
            title="Diseños en tu colección"
          >
            <Sparkles className="h-3 w-3 shrink-0 text-[var(--theme-accent,#E0284F)]" />
            <span>{ownedSet.size}/{DECOR_ITEMS.length}</span>
          </div>
        </div>

        {savedFeedback && (
          <div
            role="status"
            data-testid="shop-saved-banner"
            className="flex items-center justify-center gap-1.5 border-b-2 border-[var(--theme-ink,#5C4033)]/15 bg-[#CCF2DC] px-3 py-1.5 text-xs font-extrabold text-[#244237]"
          >
            <Check className="h-3.5 w-3.5 shrink-0" />
            <span>{savedFeedback}</span>
          </div>
        )}

        {activeCat === 'theme' && (
          <div className="border-b border-[var(--theme-ink,#5C4033)]/15 bg-white/70 px-4 py-1.5 text-center text-[11px] font-bold text-[var(--theme-ink-soft,#8B6554)]">
            Los temas de estación cambian el fondo del café y los colores del juego.
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {items.map((item) => {
            const isOwned = ownedSet.has(item.id);
            const isEquipped = equippedDecor[item.category] === item.id;
            const isExclusiveLocked = Boolean(item.exclusiveUnlock && !isOwned);
            const canAfford = !isExclusiveLocked && coins >= item.price;

            return (
              <div
                key={item.id}
                data-testid={`shop-item-${item.id}`}
                className={`flex gap-2.5 rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] bg-white p-3 shadow-[0_3px_0_var(--theme-ink,#5C4033)]/20 ${
                  item.category === 'music'
                    ? 'flex-col sm:flex-row sm:items-center sm:justify-between'
                    : 'items-center justify-between'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border-2 border-[var(--theme-ink,#5C4033)]"
                    style={{ backgroundColor: item.swatchHex }}
                    aria-hidden="true"
                  >
                    {item.accentHex && (
                      <div
                        className="absolute right-0 bottom-0 h-5 w-5 rounded-tl-xl border-t-2 border-l-2 border-[var(--theme-ink,#5C4033)]/60"
                        style={{ backgroundColor: item.accentHex }}
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="truncate text-sm font-extrabold text-[var(--theme-ink,#5C4033)]">
                        {item.name}
                      </h3>
                      {item.seasonTag && (
                        <span
                          className={`rounded-md border px-1.5 py-0.5 text-[9.5px] font-extrabold ${
                            item.exclusiveUnlock
                              ? 'border-[#C9962B] bg-[#FFF4C2] text-[#7A4B00]'
                              : 'border-[var(--theme-ink,#5C4033)]/25 bg-[var(--theme-soft,#FFFDD0)] text-[var(--theme-ink,#5C4033)]'
                          }`}
                        >
                          {item.seasonTag}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-[var(--theme-ink-soft,#8B6554)]">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div
                  className={`flex shrink-0 items-center gap-1.5 ${
                    item.category === 'music' ? 'justify-end' : ''
                  }`}
                >
                  {item.category === 'music' && (
                    <button
                      type="button"
                      onClick={() => handleTogglePreview(item.id as MusicTrackId)}
                      data-testid={`preview-music-${item.id}`}
                      aria-label={
                        previewingId === item.id
                          ? `Detener vista previa de ${item.name}`
                          : `Escuchar ${item.name}`
                      }
                      className={`flex min-h-[44px] items-center gap-1 rounded-xl border-2 border-[var(--theme-ink,#5C4033)] px-2.5 text-xs font-extrabold shadow-[0_2px_0_var(--theme-ink,#5C4033)] active:translate-y-0.5 active:shadow-none ${
                        previewingId === item.id
                          ? 'bg-[var(--theme-accent,#E0284F)] text-white'
                          : 'bg-white text-[var(--theme-ink,#5C4033)]'
                      }`}
                    >
                      {previewingId === item.id ? (
                        <>
                          <Square className="h-3.5 w-3.5 fill-current" />
                          <span>Parar</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5 fill-current" />
                          <span>Oír</span>
                        </>
                      )}
                    </button>
                  )}

                  {isEquipped ? (
                    <span className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border-2 border-[var(--theme-ink,#5C4033)] bg-[#CCF2DC] px-2.5 text-xs font-extrabold text-[#244237]">
                      <Check className="h-4 w-4" />
                      Equipado
                    </span>
                  ) : isOwned ? (
                    <button
                      type="button"
                      onClick={() => handleAction(item, true)}
                      className="min-h-[44px] shrink-0 rounded-xl border-2 border-[var(--theme-ink,#5C4033)] bg-[var(--theme-soft,#FFFDD0)] px-3 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_2px_0_var(--theme-ink,#5C4033)] active:translate-y-0.5 active:shadow-none"
                    >
                      Equipar
                    </button>
                  ) : isExclusiveLocked ? (
                    <span
                      data-testid={`shop-exclusive-locked-${item.id}`}
                      aria-label={`${item.name}: exclusivo al completar 28/28 hitos de amistad`}
                      className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border-2 border-dashed border-[#C9962B] bg-[#FFF8DC] px-2.5 text-[11px] font-extrabold text-[#7A4B00]"
                    >
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      <span>28/28 Amigos</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAction(item, false)}
                      disabled={!canAfford}
                      aria-label={`Comprar ${item.name} por ${item.price} lazos`}
                      className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border-2 border-[var(--theme-ink,#5C4033)] bg-[var(--theme-header,#FFD1DC)] px-3 text-xs font-extrabold text-[var(--theme-ink,#5C4033)] shadow-[0_2px_0_var(--theme-ink,#5C4033)] active:translate-y-0.5 active:shadow-none disabled:opacity-45 tabular-nums"
                    >
                      <GoldenBowIcon className="h-4 w-4" />
                      <span>{item.price}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

