import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import { DECOR_ITEMS } from '../game/data';
import { DecorCategory, DecorId, EquippedDecor } from '../game/types';
import { GoldenBowIcon } from './svg/FoodAndItems';

interface ShopModalProps {
  coins: number;
  ownedDecor: DecorId[];
  equippedDecor: EquippedDecor;
  onBuyOrEquip: (decorId: DecorId) => void;
  onClose: () => void;
}

const CATEGORIES: { id: DecorCategory; label: string }[] = [
  { id: 'wallpaper', label: 'Paredes' },
  { id: 'plant', label: 'Plantas' },
  { id: 'table', label: 'Mostrador' },
  { id: 'music', label: 'Música' },
];

export const ShopModal: React.FC<ShopModalProps> = ({
  coins,
  ownedDecor,
  equippedDecor,
  onBuyOrEquip,
  onClose,
}) => {
  const [activeCat, setActiveCat] = useState<DecorCategory>('wallpaper');
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);
  const items = DECOR_ITEMS.filter((item) => item.category === activeCat);

  const handleAction = (item: (typeof DECOR_ITEMS)[number], wasOwned: boolean) => {
    onBuyOrEquip(item.id);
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
      <div className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-[28px] border-[3px] border-[#5C4033] bg-[#FFF9F2] shadow-[0_8px_0_#5C4033] animate-kawaii-pop">
        {/* Header */}
        <div className="flex items-center justify-between border-b-[2.5px] border-[#5C4033] bg-[#FFD1DC] px-4 py-3">
          <div>
            <h2
              id="shop-modal-title"
              className="font-display text-lg font-bold text-[#5C4033]"
            >
              Tienda de Decoración
            </h2>
            <p className="flex items-center gap-1 text-xs font-extrabold text-[#5C4033] tabular-nums">
              <span>Tus lazos:</span>
              <GoldenBowIcon className="h-4 w-4" />
              <span>{coins}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar tienda"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border-2 border-[#5C4033] bg-white text-[#5C4033] shadow-[0_2px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-4 gap-1.5 border-b-2 border-[#5C4033]/20 bg-[#FFFDD0] p-2">
          {CATEGORIES.map((cat) => {
            const active = activeCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCat(cat.id)}
                className={`min-h-[40px] rounded-xl border-2 px-1 text-xs font-extrabold transition-colors ${
                  active
                    ? 'border-[#5C4033] bg-[#E0284F] text-white'
                    : 'border-transparent bg-white/70 text-[#5C4033] hover:bg-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {savedFeedback && (
          <div
            role="status"
            data-testid="shop-saved-banner"
            className="flex items-center justify-center gap-1.5 border-b-2 border-[#5C4033]/15 bg-[#CCF2DC] px-3 py-1.5 text-xs font-extrabold text-[#5C4033]"
          >
            <Check className="h-3.5 w-3.5 shrink-0" />
            <span>{savedFeedback}</span>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {items.map((item) => {
            const isOwned = ownedDecor.includes(item.id);
            const isEquipped = equippedDecor[item.category] === item.id;
            const canAfford = coins >= item.price;

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl border-[2.5px] border-[#5C4033] bg-white p-3 shadow-[0_3px_0_#5C4033]/20"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="h-11 w-11 shrink-0 rounded-xl border-2 border-[#5C4033]"
                    style={{ backgroundColor: item.swatchHex }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-extrabold text-[#5C4033]">
                      {item.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#8B6554]">
                      {item.description}
                    </p>
                  </div>
                </div>

                {isEquipped ? (
                  <span className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border-2 border-[#5C4033] bg-[#CCF2DC] px-3 text-xs font-extrabold text-[#5C4033]">
                    <Check className="h-4 w-4" />
                    Equipado
                  </span>
                ) : isOwned ? (
                  <button
                    type="button"
                    onClick={() => handleAction(item, true)}
                    className="min-h-[44px] shrink-0 rounded-xl border-2 border-[#5C4033] bg-[#FFFDD0] px-3.5 text-xs font-extrabold text-[#5C4033] shadow-[0_2px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
                  >
                    Equipar
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAction(item, false)}
                    disabled={!canAfford}
                    className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border-2 border-[#5C4033] bg-[#FFD1DC] px-3 text-xs font-extrabold text-[#5C4033] shadow-[0_2px_0_#5C4033] active:translate-y-0.5 active:shadow-none disabled:opacity-45 tabular-nums"
                  >
                    <GoldenBowIcon className="h-4 w-4" />
                    <span>{item.price}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
