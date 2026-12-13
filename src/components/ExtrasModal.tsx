import React, { useState } from 'react';
import {
  BookOpen,
  Camera,
  Check,
  Cookie,
  Download,
  Heart,
  HelpCircle,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { CHARACTER_LIST, DECOR_ITEMS, RECIPES, THEME_PALETTES } from '../game/data';
import { canOpenDailyFortune, getDailySpecialRecipeId, getTodayDateKey } from '../game/logic';
import { SaveData, ThemePalette } from '../game/types';
import postcardArt from '../assets/images/cafe_postcard_flat_1797152073462.jpg';
import { GoldenBowIcon, RecipeIcon } from './svg/FoodAndItems';

type ExtrasTab = 'galleta' | 'postal' | 'guia';

interface ExtrasModalProps {
  save: SaveData;
  onOpenFortune: () => { coinsEarned: number; message: string } | null;
  onClose: () => void;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.18, cy - r * 0.18, cx + r, cy);
  ctx.quadraticCurveTo(cx + r * 0.18, cy + r * 0.18, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.18, cy + r * 0.18, cx - r, cy);
  ctx.quadraticCurveTo(cx - r * 0.18, cy - r * 0.18, cx, cy - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMiniHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.35);
  ctx.bezierCurveTo(cx - size * 0.7, cy - size * 0.25, cx - size * 0.4, cy - size * 0.75, cx, cy - size * 0.3);
  ctx.bezierCurveTo(cx + size * 0.4, cy - size * 0.75, cx + size * 0.7, cy - size * 0.25, cx, cy + size * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

async function renderPostcardDataUrl(opts: {
  save: SaveData;
  theme: ThemePalette;
  outfitName: string;
  bowColor: string;
  maxFriendsCount: number;
}): Promise<string> {
  const { save, theme, outfitName, bowColor, maxFriendsCount } = opts;
  const w = 720;
  const h = 820;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  const artImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = postcardArt;
  });

  for (let x = 0; x < w; x += 44) {
    ctx.fillStyle = (x / 44) % 2 === 0 ? theme.cafeStripeA : theme.cafeStripeB;
    ctx.fillRect(x, 0, 44, h);
  }

  const cols = 12;
  const colW = w / cols;
  for (let i = 0; i < cols; i++) {
    ctx.fillStyle = i % 2 === 0 ? theme.awningA : theme.awningB;
    ctx.fillRect(i * colW, 0, colW + 1, 38);
    ctx.beginPath();
    ctx.arc(i * colW + colW / 2, 38, colW / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = theme.inkColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i < cols; i++) {
    ctx.arc(i * colW + colW / 2, 38, colW / 2, 0, Math.PI);
  }
  ctx.stroke();

  ctx.save();
  drawRoundedRect(ctx, 32, 74, w - 64, h - 100, 36);
  ctx.fillStyle = theme.inkColor;
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, 32, 66, w - 64, h - 100, 36);
  ctx.fillStyle = theme.surfaceBg;
  ctx.fill();
  ctx.lineWidth = 5.5;
  ctx.strokeStyle = theme.inkColor;
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = theme.inkColor;
  ctx.textAlign = 'center';
  ctx.font = 'bold 36px Fredoka, ui-rounded, sans-serif';
  ctx.fillText("Kitty's Sweet Café", w / 2, 122);

  ctx.fillStyle = theme.inkSoftColor;
  ctx.font = 'bold 18px Nunito, sans-serif';
  ctx.fillText(`Postal Kawaii · ${theme.name}`, w / 2, 150);

  drawSparkle(ctx, 96, 112, 13, '#FFD166');
  drawSparkle(ctx, w - 96, 112, 13, '#FFD166');
  drawMiniHeart(ctx, 130, 134, 15, theme.accentBg);
  drawMiniHeart(ctx, w - 130, 134, 15, theme.accentBg);

  const frameX = 62;
  const frameY = 172;
  const frameW = w - 124;
  const frameH = 446;

  ctx.save();
  drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 28);
  ctx.clip();
  const scale = Math.max(frameW / artImg.naturalWidth, frameH / artImg.naturalHeight);
  const drawW = artImg.naturalWidth * scale;
  const drawH = artImg.naturalHeight * scale;
  ctx.drawImage(
    artImg,
    frameX + (frameW - drawW) / 2,
    frameY + (frameH - drawH) / 2,
    drawW,
    drawH,
  );
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, frameX, frameY, frameW, frameH, 28);
  ctx.lineWidth = 5;
  ctx.strokeStyle = theme.inkColor;
  ctx.stroke();
  ctx.restore();

  const drawTape = (tx: number, ty: number, angle: number, fill: string) => {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(angle);
    drawRoundedRect(ctx, -34, -11, 68, 22, 6);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = theme.inkColor;
    ctx.stroke();
    ctx.restore();
  };
  drawTape(frameX + 34, frameY + 4, -0.35, '#FFD166');
  drawTape(frameX + frameW - 34, frameY + 4, 0.35, bowColor);

  ctx.save();
  drawRoundedRect(ctx, 62, 636, w - 124, 134, 24);
  ctx.fillStyle = theme.softBg;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = theme.inkColor;
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = theme.inkColor;
  ctx.font = 'bold 22px Nunito, sans-serif';
  ctx.fillText(`Día ${save.highestDay} · ${save.totalServed} pedidos servidos`, w / 2, 678);
  ctx.fillText(
    `Recetas: ${save.discoveredRecipes.length}/${RECIPES.length} · Racha: ${save.dailyStreak.count}d`,
    w / 2,
    716,
  );
  ctx.fillStyle = theme.accentBg;
  ctx.font = 'bold 19px Nunito, sans-serif';
  ctx.fillText(
    `Atuendo: ${outfitName} · Amigos Nv.2+: ${maxFriendsCount}/${CHARACTER_LIST.length}`,
    w / 2,
    752,
  );

  return canvas.toDataURL('image/png');
}

export const ExtrasModal: React.FC<ExtrasModalProps> = ({
  save,
  onOpenFortune,
  onClose,
}) => {
  const [tab, setTab] = useState<ExtrasTab>('galleta');
  const [justOpened, setJustOpened] = useState<{ coins: number; msg: string } | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const todayKey = getTodayDateKey();
  const fortuneReady = canOpenDailyFortune(save, todayKey);
  const specialRecipeId = getDailySpecialRecipeId(todayKey, save.unlockedRecipes);
  const specialRecipe = RECIPES.find((r) => r.id === specialRecipeId) ?? RECIPES[0];
  const theme = THEME_PALETTES[save.equippedDecor.theme] ?? THEME_PALETTES.clasico;
  const outfitItem = DECOR_ITEMS.find((d) => d.id === save.equippedDecor.outfit);
  const bowColor = outfitItem?.swatchHex ?? theme.accentBg;
  const maxFriendsCount = CHARACTER_LIST.filter(
    (c) => (save.friendships[c.id]?.level ?? 1) >= 2,
  ).length;

  const handleCrackCookie = () => {
    const res = onOpenFortune();
    if (res) {
      setJustOpened({ coins: res.coinsEarned, msg: res.message });
    }
  };

  const handleDownloadPostcard = async () => {
    try {
      const url = await renderPostcardDataUrl({
        save,
        theme,
        outfitName: outfitItem?.name ?? 'Lazo Clásico',
        bowColor,
        maxFriendsCount,
      });
      const a = document.createElement('a');
      a.href = url;
      a.download = `kittys-sweet-cafe-dia${save.highestDay}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setSaveStatus('¡Postal guardada en tu dispositivo!');
    } catch {
      setSaveStatus('No se pudo guardar la postal en este navegador.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#5C4033]/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="extras-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-[28px] border-[3px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-surface,#FFF9F2)] shadow-[0_8px_0_var(--theme-ink,#5C4033)] animate-kawaii-pop">
        {/* Header */}
        <div className="flex items-center justify-between border-b-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[var(--theme-header,#FFD1DC)] px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[var(--theme-accent,#E0284F)]" />
            <h2
              id="extras-modal-title"
              className="font-display text-lg font-bold text-[var(--theme-ink,#5C4033)]"
            >
              Extras del Café
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar extras"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border-2 border-[var(--theme-ink,#5C4033)] bg-white text-[var(--theme-ink,#5C4033)] shadow-[0_2px_0_var(--theme-ink,#5C4033)] active:translate-y-0.5 active:shadow-none"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 3 Offline Extra Tabs */}
        <div className="grid grid-cols-3 gap-1.5 border-b-2 border-[var(--theme-ink,#5C4033)]/20 bg-[var(--theme-soft,#FFFDD0)] p-2">
          <button
            type="button"
            onClick={() => setTab('galleta')}
            className={`relative flex min-h-[40px] items-center justify-center gap-1 rounded-xl border-2 px-2 text-xs font-extrabold transition-colors ${
              tab === 'galleta'
                ? 'border-[var(--theme-ink,#5C4033)] bg-[var(--theme-accent,#E0284F)] text-white'
                : 'border-transparent bg-white/80 text-[var(--theme-ink,#5C4033)]'
            }`}
          >
            <Cookie className="h-3.5 w-3.5 shrink-0" />
            <span>Galleta</span>
            {fortuneReady && tab !== 'galleta' && (
              <span className="h-2 w-2 rounded-full bg-[#E0284F]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setTab('postal')}
            className={`flex min-h-[40px] items-center justify-center gap-1 rounded-xl border-2 px-2 text-xs font-extrabold transition-colors ${
              tab === 'postal'
                ? 'border-[var(--theme-ink,#5C4033)] bg-[var(--theme-accent,#E0284F)] text-white'
                : 'border-transparent bg-white/80 text-[var(--theme-ink,#5C4033)]'
            }`}
          >
            <Camera className="h-3.5 w-3.5 shrink-0" />
            <span>Postal</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('guia')}
            className={`flex min-h-[40px] items-center justify-center gap-1 rounded-xl border-2 px-2 text-xs font-extrabold transition-colors ${
              tab === 'guia'
                ? 'border-[var(--theme-ink,#5C4033)] bg-[var(--theme-accent,#E0284F)] text-white'
                : 'border-transparent bg-white/80 text-[var(--theme-ink,#5C4033)]'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5 shrink-0" />
            <span>Cómo jugar</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4">
          {tab === 'galleta' ? (
            <div className="space-y-3">
              {/* Today's Featured Dessert (+50%) */}
              <div
                data-testid="daily-special-card"
                className="flex items-center gap-3 rounded-2xl border-[2.5px] border-[#C9962B] bg-[#FFFBEB] p-3"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#C9962B] bg-white">
                  <RecipeIcon id={specialRecipe.id} className="h-10 w-10" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wide text-[#9A6700]">
                    <Star className="h-3.5 w-3.5 fill-[#FFD166] text-[#9A6700]" />
                    Especial de Hoy (+50% Lazos)
                  </p>
                  <p className="truncate font-display text-base font-bold text-[#5C4033]">
                    {specialRecipe.name}
                  </p>
                  <p className="text-[10.5px] font-bold text-[#8B6554]">
                    Cada cliente que lo pida hoy da premio dorado extra.
                  </p>
                </div>
              </div>

              {/* Daily Offline Fortune Cookie */}
              <div className="rounded-2xl border-[2.5px] border-[#5C4033] bg-white p-4 text-center shadow-[0_4px_0_#5C4033]/20">
                <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#5C4033] bg-[#FFFDD0]">
                  <Cookie className="h-8 w-8 text-[#C97A3B]" />
                </div>
                <h3 className="font-display text-base font-bold text-[#5C4033]">
                  Galleta Dulce del Día
                </h3>
                <p className="mt-0.5 text-[11px] font-bold text-[#8B6554]">
                  Abre una galleta gratis cada día para recibir un mensaje y lazos extra.
                </p>

                {fortuneReady ? (
                  <button
                    type="button"
                    data-testid="open-fortune-btn"
                    onClick={handleCrackCookie}
                    className="font-display mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border-[2.5px] border-[#5C4033] bg-[#FFD166] px-4 text-base font-bold text-[#5C4033] shadow-[0_3px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
                  >
                    <Sparkles className="h-4 w-4 text-[#E0284F]" />
                    <span>Abrir Galleta Gratis</span>
                  </button>
                ) : (
                  <div className="mt-3 rounded-2xl border-2 border-[#E0284F]/35 bg-[#FFF0F5] p-3 text-center">
                    {justOpened && (
                      <p className="mb-1.5 inline-flex items-center gap-1 rounded-lg bg-[#FFD166] px-2 py-0.5 text-xs font-extrabold text-[#5C4033]">
                        +{justOpened.coins}
                        <GoldenBowIcon className="h-3.5 w-3.5" />
                      </p>
                    )}
                    <p
                      data-testid="fortune-message"
                      className="text-xs font-extrabold italic leading-relaxed text-[#5C4033]"
                    >
                      “{justOpened?.msg || save.lastFortuneText}”
                    </p>
                    <p className="mt-2 flex items-center justify-center gap-1 text-[10.5px] font-bold text-[#1F7A4D]">
                      <Check className="h-3.5 w-3.5" />
                      Galleta de hoy abierta · Vuelve mañana
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : tab === 'postal' ? (
            <div className="space-y-3 text-center">
              {/* Crisp live Retina postcard frame */}
              <div
                aria-label="Vista previa de tu postal del café"
                className="relative overflow-hidden rounded-3xl border-[3px] border-[var(--theme-ink,#5C4033)] pt-5 pb-3 px-3 shadow-sm"
                style={{
                  background: `repeating-linear-gradient(90deg, ${theme.cafeStripeA} 0px, ${theme.cafeStripeA} 22px, ${theme.cafeStripeB} 22px, ${theme.cafeStripeB} 44px)`,
                }}
              >
                {/* Awning */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 right-0 flex h-4 overflow-hidden border-b-2 border-[var(--theme-ink,#5C4033)]"
                >
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-full flex-1"
                      style={{
                        backgroundColor: i % 2 === 0 ? theme.awningA : theme.awningB,
                      }}
                    />
                  ))}
                </div>

                {/* Inner cream postcard */}
                <div
                  className="rounded-[22px] border-[2.5px] px-3 pt-2.5 pb-3 shadow-[0_4px_0_var(--theme-ink,#5C4033)]"
                  style={{
                    backgroundColor: theme.surfaceBg,
                    borderColor: theme.inkColor,
                  }}
                >
                  <div className="mb-2 flex items-center justify-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-[#C9962B]" />
                    <div>
                      <h3
                        className="font-display text-lg font-bold leading-none"
                        style={{ color: theme.inkColor }}
                      >
                        Kitty&apos;s Sweet Café
                      </h3>
                      <p
                        className="mt-0.5 text-[10.5px] font-extrabold"
                        style={{ color: theme.inkSoftColor }}
                      >
                        Postal Kawaii · {theme.name}
                      </p>
                    </div>
                    <Heart
                      className="h-3.5 w-3.5 fill-current"
                      style={{ color: theme.accentBg }}
                    />
                  </div>

                  {/* Polaroid frame with crisp kawaii illustration */}
                  <div className="relative mx-auto">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-1.5 left-3 z-10 h-3 w-10 -rotate-12 rounded border-2 bg-[#FFD166]"
                      style={{ borderColor: theme.inkColor }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-1.5 right-3 z-10 h-3 w-10 rotate-12 rounded border-2"
                      style={{ backgroundColor: bowColor, borderColor: theme.inkColor }}
                    />
                    <div
                      className="overflow-hidden rounded-2xl border-[2.5px]"
                      style={{ borderColor: theme.inkColor }}
                    >
                      <img
                        src={postcardArt}
                        alt="Kitty pastelera en Kitty's Sweet Café"
                        referrerPolicy="no-referrer"
                        className="block aspect-[4/3] w-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Stats summary pill */}
                  <div
                    className="mt-2.5 rounded-2xl border-2 px-2.5 py-2 text-[11px] font-extrabold leading-snug tabular-nums"
                    style={{
                      backgroundColor: theme.softBg,
                      borderColor: theme.inkColor,
                      color: theme.inkColor,
                    }}
                  >
                    <p>
                      Día {save.highestDay} · {save.totalServed} pedidos · Racha {save.dailyStreak.count}d
                    </p>
                    <p className="mt-0.5" style={{ color: theme.accentBg }}>
                      Recetas {save.discoveredRecipes.length}/{RECIPES.length} ·{' '}
                      {outfitItem?.name ?? 'Lazo Clásico'} · Amigos Nv.2+: {maxFriendsCount}/
                      {CHARACTER_LIST.length}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownloadPostcard}
                className="font-display flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border-[2.5px] border-[#5C4033] bg-[#E0284F] px-4 text-base font-bold text-white shadow-[0_3px_0_#5C4033] active:translate-y-0.5 active:shadow-none"
              >
                <Download className="h-4 w-4" />
                <span>Guardar Postal (PNG)</span>
              </button>

              {saveStatus && (
                <p role="status" className="text-xs font-extrabold text-[#1F7A4D]">
                  {saveStatus}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-start gap-3 rounded-2xl border-2 border-[#5C4033]/30 bg-white p-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#5C4033] bg-[#FFD1DC] font-display text-sm font-bold text-[#5C4033]">
                  1
                </span>
                <div>
                  <h3 className="text-xs font-extrabold text-[#5C4033]">
                    Mira qué piden tus clientes
                  </h3>
                  <p className="mt-0.5 text-[11px] font-bold leading-snug text-[#8B6554]">
                    Cada cliente muestra su postre deseado. Los pedidos{' '}
                    <strong className="text-[#5C4033]">★ VIP</strong> y el{' '}
                    <strong className="text-[#9A6700]">Especial ★ +50%</strong> dan recompensas extra.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border-2 border-[#5C4033]/30 bg-white p-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#5C4033] bg-[#FFFDD0] font-display text-sm font-bold text-[#5C4033]">
                  2
                </span>
                <div>
                  <h3 className="flex items-center gap-1 text-xs font-extrabold text-[#5C4033]">
                    <BookOpen className="h-3.5 w-3.5 text-[#E0284F]" />
                    <span>Sigue los íconos del recetario</span>
                  </h3>
                  <p className="mt-0.5 text-[11px] font-bold leading-snug text-[#8B6554]">
                    Toca los ingredientes en el orden exacto. Si te equivocas, usa{' '}
                    <strong className="text-[#5C4033]">Atrás</strong> para quitar el último paso sin reiniciar toda la mezcla.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border-2 border-[#5C4033]/30 bg-white p-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#5C4033] bg-[#CCF2DC] font-display text-sm font-bold text-[#5C4033]">
                  3
                </span>
                <div>
                  <h3 className="flex items-center gap-1 text-xs font-extrabold text-[#5C4033]">
                    <Heart className="h-3.5 w-3.5 fill-[#FF5C8A] text-[#5C4033]" />
                    <span>Crece tu cafetería y amistad</span>
                  </h3>
                  <p className="mt-0.5 text-[11px] font-bold leading-snug text-[#8B6554]">
                    Avanza días para desbloquear <strong className="text-[#5C4033]">Miel</strong> (Día 5),{' '}
                    <strong className="text-[#5C4033]">Arándanos</strong> (Día 10) y nuevos modos de juego, todo guardado localmente sin conexión.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
