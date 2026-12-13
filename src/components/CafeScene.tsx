import React from 'react';
import { CHARACTERS, RECIPES, THEME_PALETTES } from '../game/data';
import { CustomerOrder, EquippedDecor, RecipeDef, RecipeId, ThemePalette } from '../game/types';
import { CustomerSvg, KittyChefSvg } from './svg/Characters';
import { GoldenBowIcon, HeartIcon, RecipeIcon } from './svg/FoodAndItems';

export interface FloatingReward {
  id: string;
  slotIndex: number;
  coins: number;
  hearts: number;
  label?: string;
}

interface CafeSceneProps {
  decor: EquippedDecor;
  customers: CustomerOrder[];
  maxSlots?: number;
  dailySpecialRecipeId?: RecipeId;
  craftedRecipe: RecipeDef | null;
  kittyCelebrating: boolean;
  rewards: FloatingReward[];
  onServeCustomer: (instanceId: string) => void;
}

function getWallpaperStyle(
  wallpaper: EquippedDecor['wallpaper'],
  palette: ThemePalette,
): React.CSSProperties {
  switch (wallpaper) {
    case 'cielo':
      return {
        background:
          'repeating-linear-gradient(90deg, #D8EFFE 0px, #D8EFFE 28px, #EAF6FF 28px, #EAF6FF 56px)',
      };
    case 'menta':
      return {
        background:
          'repeating-linear-gradient(90deg, #D1F5E0 0px, #D1F5E0 28px, #E6FAEE 28px, #E6FAEE 56px)',
      };
    case 'durazno':
      return {
        background:
          'repeating-linear-gradient(90deg, #FFDAB9 0px, #FFDAB9 28px, #FFEFE0 28px, #FFEFE0 56px)',
      };
    case 'lavanda':
      return {
        background:
          'repeating-linear-gradient(90deg, #E8DAFF 0px, #E8DAFF 28px, #F3EBFF 28px, #F3EBFF 56px)',
      };
    case 'fresa_crema':
      return {
        backgroundColor: '#FFE5EC',
        backgroundImage:
          'radial-gradient(#FF7AA2 2.4px, transparent 2.4px), radial-gradient(#FF9EB5 2px, #FFE5EC 2px)',
        backgroundSize: '30px 30px',
        backgroundPosition: '0 0, 15px 15px',
      };
    case 'vichy_pared':
      return {
        backgroundColor: '#FFF5F8',
        backgroundImage:
          'linear-gradient(90deg, rgba(255,158,181,0.34) 50%, transparent 50%), linear-gradient(rgba(255,158,181,0.34) 50%, transparent 50%)',
        backgroundSize: '32px 32px',
      };
    case 'arcoiris':
      return {
        background:
          'repeating-linear-gradient(90deg, #FFD1DC 0px, #FFD1DC 24px, #FFE5B4 24px, #FFE5B4 48px, #FFFDD0 48px, #FFFDD0 72px, #CCF2DC 72px, #CCF2DC 96px, #CBEAFE 96px, #CBEAFE 120px, #E5D4FF 120px, #E5D4FF 144px)',
      };
    case 'estrellas':
      return {
        backgroundColor: '#3A315E',
        backgroundImage:
          'radial-gradient(#FFD166 2px, transparent 2px), radial-gradient(#FFF3BF 1.5px, #3A315E 1.5px)',
        backgroundSize: '36px 36px',
        backgroundPosition: '0 0, 18px 18px',
      };
    case 'cerezos_oro':
      return {
        backgroundColor: '#FFF7E6',
        backgroundImage:
          'radial-gradient(#FF85A1 2.4px, transparent 2.4px), radial-gradient(#FFD166 2px, #FFF7E6 2px)',
        backgroundSize: '34px 34px',
        backgroundPosition: '0 0, 17px 17px',
      };
    case 'cuadros_caramelo':
      return {
        backgroundColor: '#FFF3E0',
        backgroundImage:
          'linear-gradient(90deg, rgba(230,161,92,0.34) 50%, transparent 50%), linear-gradient(rgba(230,161,92,0.34) 50%, transparent 50%)',
        backgroundSize: '30px 30px',
      };
    case 'corazones_pared':
      return {
        backgroundColor: '#FFD6E8',
        backgroundImage:
          'radial-gradient(#E0284F 2.8px, transparent 2.8px), radial-gradient(#FF7AA2 2.2px, #FFD6E8 2.2px)',
        backgroundSize: '32px 32px',
        backgroundPosition: '0 0, 16px 16px',
      };
    case 'nubes_algodon':
      return {
        backgroundColor: '#D8F0FF',
        backgroundImage:
          'radial-gradient(circle at 20px 22px, #FFFFFF 10px, transparent 10.5px), radial-gradient(circle at 31px 22px, #FFFFFF 8px, transparent 8.5px), radial-gradient(circle at 11px 24px, #FFFFFF 7.5px, transparent 8px)',
        backgroundSize: '64px 48px',
      };
    case 'rosa':
    default:
      return {
        background: `repeating-linear-gradient(90deg, ${palette.cafeStripeA} 0px, ${palette.cafeStripeA} 28px, ${palette.cafeStripeB} 28px, ${palette.cafeStripeB} 56px)`,
      };
  }
}

function getCounterStyle(table: EquippedDecor['table']): React.CSSProperties {
  switch (table) {
    case 'vichy':
      return {
        background:
          'repeating-linear-gradient(45deg, #FFB5C8 0px, #FFB5C8 14px, #FFF9F2 14px, #FFF9F2 28px)',
      };
    case 'nube':
      return {
        backgroundColor: '#FFFFFF',
      };
    case 'marmol':
      return {
        background:
          'linear-gradient(125deg, #FCE7ED 0%, #FFF8FA 40%, #F7D6E0 70%, #FFFDF9 100%)',
      };
    case 'chocolate':
      return {
        background:
          'repeating-linear-gradient(90deg, #7F4F24 0px, #7F4F24 22px, #9C6644 22px, #9C6644 44px)',
      };
    case 'azulejo':
      return {
        backgroundColor: '#FFFFFF',
        backgroundImage:
          'linear-gradient(45deg, #A8E6CF 25%, transparent 25%), linear-gradient(-45deg, #A8E6CF 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #A8E6CF 75%), linear-gradient(-45deg, transparent 75%, #A8E6CF 75%)',
        backgroundSize: '24px 24px',
        backgroundPosition: '0 0, 0 12px, 12px -12px, -12px 0',
      };
    case 'terciopelo':
      return {
        background:
          'linear-gradient(180deg, #B197FC 0%, #845EF7 70%, #FFD166 70%, #FFD166 78%, #7048E8 78%, #7048E8 100%)',
      };
    case 'festivo':
      return {
        background:
          'repeating-linear-gradient(45deg, #C92A2A 0px, #C92A2A 14px, #2F9E44 14px, #2F9E44 28px)',
      };
    case 'fresa_barra':
      return {
        background:
          'linear-gradient(180deg, #FFF8EC 0%, #FFF8EC 30%, #FF9EB5 30%, #FF9EB5 36%, #FFB5C8 36%, #FFB5C8 100%)',
      };
    case 'bambu':
      return {
        background:
          'repeating-linear-gradient(90deg, #D8E8B5 0px, #D8E8B5 18px, #C5DC99 18px, #C5DC99 20px, #E3F0C8 20px, #E3F0C8 38px, #C5DC99 38px, #C5DC99 40px)',
      };
    case 'arcoiris_barra':
      return {
        background:
          'linear-gradient(180deg, #FFD166 0%, #FFD166 16%, transparent 16%), repeating-linear-gradient(90deg, #FFD1DC 0px, #FFD1DC 26px, #FFE5B4 26px, #FFE5B4 52px, #CCF2DC 52px, #CCF2DC 78px, #CBEAFE 78px, #CBEAFE 104px, #E5D4FF 104px, #E5D4FF 130px)',
      };
    case 'madera':
    default:
      return {
        backgroundColor: '#E8B88A',
      };
  }
}

const GarlandDecoration: React.FC<{ garland: EquippedDecor['garland'] }> = ({
  garland,
}) => {
  if (garland === 'sin_guirnalda') return null;

  if (garland === 'banderines') {
    const colors = ['#FF9EB5', '#FFD166', '#A0E7E5', '#C8A2FF', '#FF9EB5', '#FFD166', '#A0E7E5', '#C8A2FF'];
    return (
      <svg viewBox="0 0 320 28" className="pointer-events-none absolute top-3.5 inset-x-0 z-10 h-6 w-full" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 2 Q160 12 320 2" stroke="#5C4033" strokeWidth="2" fill="none" />
        {colors.map((c, idx) => {
          const x = 16 + idx * 38;
          return (
            <polygon
              key={idx}
              points={`${x},6 ${x + 22},6 ${x + 11},24`}
              fill={c}
              stroke="#5C4033"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          );
        })}
      </svg>
    );
  }

  if (garland === 'corazones') {
    return (
      <svg viewBox="0 0 320 28" className="pointer-events-none absolute top-3.5 inset-x-0 z-10 h-6 w-full" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 3 Q160 13 320 3" stroke="#E0284F" strokeWidth="1.8" fill="none" />
        {[24, 72, 120, 200, 248, 296].map((cx, idx) => (
          <path
            key={idx}
            d={`M${cx} 20 C${cx - 7} 14, ${cx - 8} 8, ${cx - 3.5} 7 C${cx - 1} 6.5, ${cx} 9, ${cx} 9 C${cx} 9, ${cx + 1} 6.5, ${cx + 3.5} 7 C${cx + 8} 8, ${cx + 7} 14, ${cx} 20 Z`}
            fill={idx % 2 === 0 ? '#E0284F' : '#FF85A1'}
            stroke="#5C4033"
            strokeWidth="1.4"
          />
        ))}
      </svg>
    );
  }

  if (garland === 'luces') {
    return (
      <svg viewBox="0 0 320 28" className="pointer-events-none absolute top-3.5 inset-x-0 z-10 h-6 w-full" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 3 Q80 14 160 5 Q240 14 320 3" stroke="#2B463C" strokeWidth="2" fill="none" />
        {[24, 64, 108, 212, 256, 296].map((cx, idx) => (
          <g key={idx}>
            <circle cx={cx} cy={13} r="6.5" fill="#FFE066" opacity="0.35" />
            <circle cx={cx} cy={13} r="4" fill={idx % 2 === 0 ? '#FFE066' : '#FF8787'} stroke="#5C4033" strokeWidth="1.5" />
          </g>
        ))}
      </svg>
    );
  }

  if (garland === 'flores') {
    const petalColors = ['#FFB5C8', '#FFF3BF', '#CBEAFE', '#E5D4FF', '#FFB5C8', '#FFF3BF'];
    return (
      <svg viewBox="0 0 320 30" className="pointer-events-none absolute top-3.5 inset-x-0 z-10 h-6 w-full" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 3 Q160 13 320 3" stroke="#52B788" strokeWidth="2.2" fill="none" />
        {[26, 78, 130, 190, 242, 294].map((cx, idx) => (
          <g key={idx} transform={`translate(${cx}, 14)`}>
            <circle cx="0" cy="-4.5" r="3" fill={petalColors[idx]} stroke="#5C4033" strokeWidth="1.1" />
            <circle cx="4.2" cy="-1.4" r="3" fill={petalColors[idx]} stroke="#5C4033" strokeWidth="1.1" />
            <circle cx="2.6" cy="3.6" r="3" fill={petalColors[idx]} stroke="#5C4033" strokeWidth="1.1" />
            <circle cx="-2.6" cy="3.6" r="3" fill={petalColors[idx]} stroke="#5C4033" strokeWidth="1.1" />
            <circle cx="-4.2" cy="-1.4" r="3" fill={petalColors[idx]} stroke="#5C4033" strokeWidth="1.1" />
            <circle cx="0" cy="0" r="2.4" fill="#FFD166" stroke="#5C4033" strokeWidth="1.1" />
          </g>
        ))}
      </svg>
    );
  }

  if (garland === 'hojas_otono') {
    const leafColors = ['#E85D04', '#FAA307', '#D62828', '#F48C06', '#E85D04', '#FAA307'];
    return (
      <svg viewBox="0 0 320 30" className="pointer-events-none absolute top-3.5 inset-x-0 z-10 h-6 w-full" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 3 Q160 12 320 3" stroke="#7F4F24" strokeWidth="2" fill="none" />
        {[28, 82, 136, 184, 238, 292].map((cx, idx) => (
          <g key={idx} transform={`translate(${cx}, 14) rotate(${idx % 2 === 0 ? -12 : 12})`}>
            <path
              d="M0 -6 L2.5 -1.5 L7 -2 L3.5 2 L4.5 6.5 L0 4 L-4.5 6.5 L-3.5 2 L-7 -2 L-2.5 -1.5 Z"
              fill={leafColors[idx]}
              stroke="#4E3121"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </g>
        ))}
      </svg>
    );
  }

  if (garland === 'estrellitas') {
    return (
      <svg viewBox="0 0 320 30" className="pointer-events-none absolute top-3.5 inset-x-0 z-10 h-6 w-full" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 3 Q160 13 320 3" stroke="#6D28D9" strokeWidth="1.8" fill="none" />
        {[26, 78, 130, 190, 242, 294].map((cx, idx) => (
          <g key={idx} transform={`translate(${cx}, 14)`}>
            {idx % 2 === 0 ? (
              <polygon
                points="0,-6 1.8,-1.8 6.4,-1.8 2.7,1 4,5.6 0,2.9 -4,5.6 -2.7,1 -6.4,-1.8 -1.8,-1.8"
                fill="#FFE066"
                stroke="#3B2357"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
            ) : (
              <path
                d="M2 -5 C-3 -4.5, -4 3.5, 2 5 C-1 3, -1 -3, 2 -5 Z"
                fill="#FFF3BF"
                stroke="#3B2357"
                strokeWidth="1.1"
              />
            )}
          </g>
        ))}
      </svg>
    );
  }

  if (garland === 'campanitas') {
    return (
      <svg viewBox="0 0 320 30" className="pointer-events-none absolute top-3.5 inset-x-0 z-10 h-6 w-full" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 3 Q160 12 320 3" stroke="#7F4F24" strokeWidth="2" fill="none" />
        {[28, 82, 136, 184, 238, 292].map((cx, idx) => (
          <g key={idx} transform={`translate(${cx}, 13)`}>
            <path
              d="M-6 6 L6 6 L4 -2 C3.5 -5, -3.5 -5, -4 -2 Z"
              fill="#FFD166"
              stroke="#5C4033"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="7.2" r="1.6" fill="#E0284F" />
            <circle cx="0" cy="-5.2" r="2" fill="#E0284F" stroke="#5C4033" strokeWidth="1" />
          </g>
        ))}
      </svg>
    );
  }

  if (garland === 'dulces_colgantes') {
    const candyColors = ['#FF85A1', '#A0E7E5', '#FFD166', '#C8A2FF', '#FF85A1', '#A0E7E5'];
    return (
      <svg viewBox="0 0 320 30" className="pointer-events-none absolute top-3.5 inset-x-0 z-10 h-6 w-full" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 3 Q160 13 320 3" stroke="#FF85A1" strokeWidth="2" fill="none" />
        {[26, 78, 130, 190, 242, 294].map((cx, idx) => (
          <g key={idx} transform={`translate(${cx}, 14)`}>
            <polygon points="-8,-3 -4,0 -8,3" fill={candyColors[idx]} stroke="#5C4033" strokeWidth="1.1" />
            <polygon points="8,-3 4,0 8,3" fill={candyColors[idx]} stroke="#5C4033" strokeWidth="1.1" />
            <circle cx="0" cy="0" r="4.5" fill={candyColors[idx]} stroke="#5C4033" strokeWidth="1.3" />
            <circle cx="0" cy="0" r="1.8" fill="#FFFFFF" opacity="0.85" />
          </g>
        ))}
      </svg>
    );
  }

  if (garland === 'farolillos') {
    return (
      <svg viewBox="0 0 320 32" className="pointer-events-none absolute top-3.5 inset-x-0 z-10 h-7 w-full" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 3 Q160 12 320 3" stroke="#5C4033" strokeWidth="2" fill="none" />
        {[28, 82, 136, 184, 238, 292].map((cx, idx) => (
          <g key={idx} transform={`translate(${cx}, 15)`}>
            <line x1="0" y1="-8" x2="0" y2="-4" stroke="#5C4033" strokeWidth="1.5" />
            <ellipse
              cx="0"
              cy="1.5"
              rx="6.2"
              ry="7"
              fill={idx % 2 === 0 ? '#FFB5C8' : '#FFE066'}
              stroke="#5C4033"
              strokeWidth="1.4"
            />
            <line x1="-5" y1="1.5" x2="5" y2="1.5" stroke="#5C4033" strokeWidth="1" opacity="0.45" />
            <rect x="-3" y="-6.2" width="6" height="2" rx="0.8" fill="#E0284F" />
            <line x1="0" y1="8.5" x2="0" y2="12" stroke="#E0284F" strokeWidth="1.6" />
          </g>
        ))}
      </svg>
    );
  }

  // murcielagos
  return (
    <svg viewBox="0 0 320 30" className="pointer-events-none absolute top-3.5 inset-x-0 z-10 h-6 w-full" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 3 Q160 12 320 3" stroke="#3B2357" strokeWidth="2" fill="none" />
      {[30, 95, 225, 290].map((cx, idx) => (
        <g key={idx} transform={`translate(${cx}, 14)`}>
          <path
            d="M-11 -2 C-6 -8, -3 -2, 0 -3 C3 -2, 6 -8, 11 -2 C8 3, 4 1, 0 5 C-4 1, -8 3, -11 -2 Z"
            fill="#2E2532"
            stroke="#FF922B"
            strokeWidth="1.2"
          />
          <circle cx="-2" cy="-1" r="0.9" fill="#FFD166" />
          <circle cx="2" cy="-1" r="0.9" fill="#FFD166" />
        </g>
      ))}
    </svg>
  );
};

const PlantDecor: React.FC<{ plant: EquippedDecor['plant'] }> = ({ plant }) => {
  if (plant === 'ninguna') return null;

  if (plant === 'tulipan') {
    return (
      <svg viewBox="0 0 48 54" className="h-14 w-12 sm:h-16 sm:w-14" fill="none">
        <path d="M18 36 L30 36 L28 50 L20 50 Z" fill="#FFFDD0" stroke="#5C4033" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M24 36 L24 20 M24 30 L17 24 M24 28 L31 22" stroke="#74C69D" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M18 16 C18 9, 30 9, 30 16 C30 22, 18 22, 18 16 Z" fill="#FF5C8A" stroke="#5C4033" strokeWidth="2.2" />
        <circle cx="15" cy="22" r="4.5" fill="#FF9EB5" stroke="#5C4033" strokeWidth="2" />
        <circle cx="33" cy="20" r="4.5" fill="#FF9EB5" stroke="#5C4033" strokeWidth="2" />
      </svg>
    );
  }

  if (plant === 'girasol') {
    return (
      <svg viewBox="0 0 50 56" className="h-14 w-12 sm:h-16 sm:w-14" fill="none">
        <path d="M17 38 L33 38 L30 52 L20 52 Z" fill="#E8B88A" stroke="#5C4033" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M25 38 L25 22 M25 32 L18 27" stroke="#52B788" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="25" cy="16" r="10" fill="#FFD166" stroke="#5C4033" strokeWidth="2.2" strokeDasharray="4 2" />
        <circle cx="25" cy="16" r="5.5" fill="#7F4F24" stroke="#5C4033" strokeWidth="2" />
      </svg>
    );
  }

  if (plant === 'cactus') {
    return (
      <svg viewBox="0 0 52 56" className="h-14 w-12 sm:h-16 sm:w-14" fill="none">
        <path d="M17 38 L35 38 L32 51 L20 51 Z" fill="#FFB5C8" stroke="#5C4033" strokeWidth="2.4" strokeLinejoin="round" />
        <rect x="19" y="15" width="14" height="23" rx="7" fill="#74C69D" stroke="#5C4033" strokeWidth="2.4" />
        <path d="M19 27 C13 27, 13 20, 16 19" stroke="#74C69D" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M19 27 C13 27, 13 20, 16 19" stroke="#5C4033" strokeWidth="2" strokeLinecap="round" />
        <path d="M33 25 C39 25, 39 18, 36 17" stroke="#74C69D" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M33 25 C39 25, 39 18, 36 17" stroke="#5C4033" strokeWidth="2" strokeLinecap="round" />
        <circle cx="23.5" cy="24" r="1.4" fill="#5C4033" />
        <circle cx="28.5" cy="24" r="1.4" fill="#5C4033" />
        <path d="M24 27.5 Q26 29.5 28 27.5" stroke="#5C4033" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="26" cy="13" r="4" fill="#FF5C8A" stroke="#5C4033" strokeWidth="1.8" />
        <circle cx="26" cy="13" r="1.4" fill="#FFD166" />
      </svg>
    );
  }

  if (plant === 'monstera') {
    return (
      <svg viewBox="0 0 54 56" className="h-14 w-14 sm:h-16 sm:w-16" fill="none">
        <path d="M18 39 L36 39 L33 52 L21 52 Z" fill="#FFFDD0" stroke="#5C4033" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M27 39 L27 25 M27 34 L18 24 M27 33 L36 22" stroke="#40916C" strokeWidth="2.6" strokeLinecap="round" />
        <ellipse cx="17" cy="22" rx="8" ry="6" transform="rotate(-25 17 22)" fill="#52B788" stroke="#244237" strokeWidth="2" />
        <ellipse cx="36" cy="21" rx="8.5" ry="6" transform="rotate(22 36 21)" fill="#74C69D" stroke="#244237" strokeWidth="2" />
        <ellipse cx="27" cy="17" rx="7.5" ry="9" fill="#40916C" stroke="#244237" strokeWidth="2.2" />
      </svg>
    );
  }

  if (plant === 'palmera') {
    return (
      <svg viewBox="0 0 56 58" className="h-16 w-14 sm:h-18 sm:w-16" fill="none">
        <path d="M19 41 L37 41 L34 53 L22 53 Z" fill="#FFD166" stroke="#5C4033" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M28 41 C28 32, 30 25, 28 19" stroke="#9C6644" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M28 19 C20 13, 12 16, 10 21 C16 20, 22 20, 28 19 Z" fill="#52B788" stroke="#244237" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M28 19 C36 13, 44 16, 46 21 C40 20, 34 20, 28 19 Z" fill="#52B788" stroke="#244237" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M28 19 C22 10, 34 10, 28 19 Z" fill="#74C69D" stroke="#244237" strokeWidth="1.9" strokeLinejoin="round" />
        <circle cx="26" cy="21" r="2.2" fill="#7F4F24" />
        <circle cx="30" cy="21" r="2.2" fill="#7F4F24" />
      </svg>
    );
  }

  if (plant === 'calabaza_plant') {
    return (
      <svg viewBox="0 0 54 54" className="h-14 w-14 sm:h-16 sm:w-16" fill="none">
        <rect x="24" y="12" width="6" height="8" rx="2" fill="#40916C" stroke="#3B2357" strokeWidth="2" />
        <ellipse cx="27" cy="34" rx="18" ry="14" fill="#FF922B" stroke="#3B2357" strokeWidth="2.5" />
        <ellipse cx="27" cy="34" rx="8" ry="14" fill="#FFA94D" stroke="#3B2357" strokeWidth="2" />
        <circle cx="21" cy="32" r="2.2" fill="#3B2357" />
        <circle cx="33" cy="32" r="2.2" fill="#3B2357" />
        <path d="M21 38 Q27 42 33 38" stroke="#3B2357" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (plant === 'pino_navidad') {
    return (
      <svg viewBox="0 0 56 60" className="h-16 w-14 sm:h-18 sm:w-16" fill="none">
        <rect x="23" y="45" width="10" height="9" rx="2" fill="#7F4F24" stroke="#244237" strokeWidth="2.2" />
        <polygon points="28,12 14,32 42,32" fill="#40916C" stroke="#244237" strokeWidth="2.3" strokeLinejoin="round" />
        <polygon points="28,22 10,46 46,46" fill="#2D6A4F" stroke="#244237" strokeWidth="2.3" strokeLinejoin="round" />
        <circle cx="28" cy="10" r="4" fill="#FFD166" stroke="#244237" strokeWidth="1.8" />
        <circle cx="23" cy="30" r="2.3" fill="#E0284F" />
        <circle cx="33" cy="36" r="2.3" fill="#FFD166" />
        <circle cx="20" cy="41" r="2.3" fill="#FF9EB5" />
      </svg>
    );
  }

  if (plant === 'lavanda_maceta') {
    return (
      <svg viewBox="0 0 54 58" className="h-14 w-14 sm:h-16 sm:w-16" fill="none">
        <path d="M18 39 L36 39 L33 52 L21 52 Z" fill="#FFFDD0" stroke="#5C4033" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M27 39 L27 17 M23 39 L19 21 M31 39 L35 21" stroke="#52B788" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="27" cy="17" rx="3.2" ry="7" fill="#B197FC" stroke="#5C4033" strokeWidth="1.8" />
        <ellipse cx="19" cy="21" rx="2.8" ry="6" transform="rotate(-10 19 21)" fill="#C8A2FF" stroke="#5C4033" strokeWidth="1.8" />
        <ellipse cx="35" cy="21" rx="2.8" ry="6" transform="rotate(10 35 21)" fill="#C8A2FF" stroke="#5C4033" strokeWidth="1.8" />
      </svg>
    );
  }

  if (plant === 'fresas_maceta') {
    return (
      <svg viewBox="0 0 56 58" className="h-14 w-14 sm:h-16 sm:w-16" fill="none">
        <path d="M17 39 L39 39 L35 53 L21 53 Z" fill="#FFD1DC" stroke="#5C4033" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M28 39 L28 24 M23 39 L17 29 M33 39 L39 29" stroke="#52B788" strokeWidth="2.6" strokeLinecap="round" />
        <ellipse cx="28" cy="21" rx="7" ry="4.5" fill="#74C69D" stroke="#244237" strokeWidth="2" />
        <path d="M15 28 C15 25, 22 25, 22 28 C22 33, 19.5 36, 18.5 36 C17.5 36, 15 33, 15 28 Z" fill="#FF476F" stroke="#5C4033" strokeWidth="1.8" />
        <path d="M34 28 C34 25, 41 25, 41 28 C41 33, 38.5 36, 37.5 36 C36.5 36, 34 33, 34 28 Z" fill="#FF476F" stroke="#5C4033" strokeWidth="1.8" />
        <circle cx="28" cy="16" r="3.4" fill="#FFFFFF" stroke="#5C4033" strokeWidth="1.6" />
        <circle cx="28" cy="16" r="1.2" fill="#FFD166" />
      </svg>
    );
  }

  if (plant === 'rosa_encantada') {
    return (
      <svg viewBox="0 0 56 60" className="h-16 w-14 sm:h-18 sm:w-16" fill="none">
        <rect x="15" y="47" width="26" height="7" rx="3" fill="#FFD166" stroke="#5C4033" strokeWidth="2.3" />
        <path d="M17 47 L17 25 C17 13, 39 13, 39 25 L39 47 Z" fill="#E8F6FF" fillOpacity="0.45" stroke="#5C4033" strokeWidth="2.2" />
        <path d="M28 47 L28 31 M28 39 L22 36" stroke="#40916C" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="28" cy="27" r="6.5" fill="#E0284F" stroke="#5C4033" strokeWidth="2" />
        <circle cx="28" cy="26" r="3" fill="#FF7AA2" />
        <circle cx="23" cy="21" r="1.3" fill="#FFE066" />
        <circle cx="34" cy="32" r="1.2" fill="#FFE066" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 56 58" className="h-16 w-14 sm:h-18 sm:w-16" fill="none">
      <rect x="16" y="42" width="24" height="10" rx="3" fill="#FFFDD0" stroke="#5C4033" strokeWidth="2.4" />
      <path d="M28 42 C28 32, 22 28, 25 20 M27 32 L36 25" stroke="#8B5A42" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="23" cy="18" r="8" fill="#FFB5C8" stroke="#5C4033" strokeWidth="2.2" />
      <circle cx="34" cy="22" r="7" fill="#FFD1DC" stroke="#5C4033" strokeWidth="2.2" />
      <circle cx="17" cy="24" r="6" fill="#FF9EB5" stroke="#5C4033" strokeWidth="2.2" />
    </svg>
  );
};

export const CafeScene: React.FC<CafeSceneProps> = ({
  decor,
  customers,
  maxSlots = 3,
  dailySpecialRecipeId,
  craftedRecipe,
  kittyCelebrating,
  rewards,
  onServeCustomer,
}) => {
  const slots = Array.from({ length: maxSlots }, (_, i) => i);
  const isFourCols = maxSlots >= 4;
  const palette = THEME_PALETTES[decor.theme] ?? THEME_PALETTES.clasico;

  return (
    <section
      aria-label="Salón de la cafetería"
      data-theme={palette.id}
      className="relative flex flex-1 min-h-0 w-full flex-col justify-between overflow-hidden border-b-[3px] border-[var(--theme-ink,#5C4033)]"
      style={getWallpaperStyle(decor.wallpaper, palette)}
    >
      {/* Top Scalloped Awning Trim */}
      <div
        className="pointer-events-none relative z-20 flex h-3.5 w-full shrink-0 border-b-2 border-[var(--theme-ink,#5C4033)]/50"
        aria-hidden="true"
      >
        {Array.from({ length: 16 }).map((_, idx) => (
          <div
            key={idx}
            className="h-full flex-1"
            style={{
              backgroundColor: idx % 2 === 0 ? palette.awningA : palette.awningB,
            }}
          />
        ))}
      </div>

      <GarlandDecoration garland={decor.garland} />

      {/* Seasonal ambient floating details */}
      {palette.ambientKind !== 'none' && (
        <div
          className="pointer-events-none absolute inset-x-0 top-10 z-0 flex justify-between px-12 opacity-65"
          aria-hidden="true"
        >
          <span className="text-base animate-kawaii-sway">
            {palette.ambientKind === 'spooky'
              ? '🎃'
              : palette.ambientKind === 'snow'
                ? '❄️'
                : palette.ambientKind === 'hearts'
                  ? '💕'
                  : palette.ambientKind === 'tropical'
                    ? '☀️'
                    : palette.ambientKind === 'autumn'
                      ? '🍂'
                      : palette.ambientKind === 'galaxy'
                        ? '🪐'
                        : palette.ambientKind === 'tea'
                          ? '🍵'
                          : palette.ambientKind === 'candy'
                            ? '🍬'
                            : '🌸'}
          </span>
          <span className="text-base animate-kawaii-bounce">
            {palette.ambientKind === 'spooky'
              ? '✨'
              : palette.ambientKind === 'snow'
                ? '❄️'
                : palette.ambientKind === 'hearts'
                  ? '💖'
                  : palette.ambientKind === 'tropical'
                    ? '🌴'
                    : palette.ambientKind === 'autumn'
                      ? '🍁'
                      : palette.ambientKind === 'galaxy'
                        ? '✨'
                        : palette.ambientKind === 'tea'
                          ? '🍃'
                          : palette.ambientKind === 'candy'
                            ? '🍭'
                            : palette.ambientKind === 'golden_hearts'
                              ? '💛'
                              : '🌸'}
          </span>
        </div>
      )}

      {/* Background Window + Cozy Café Sign + Plant */}
      <div className="pointer-events-none absolute inset-x-0 top-9 flex items-start justify-between px-4 sm:px-8" aria-hidden="true">
        {/* Cute Café Window */}
        <div className="relative h-14 w-18 rounded-2xl border-[2.5px] border-[var(--theme-ink,#5C4033)] bg-[#FFFDD0]/90 p-1.5 shadow-sm sm:h-18 sm:w-22">
          <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-1">
            {[0, 1, 2, 3].map((pane) => (
              <div
                key={pane}
                className="relative overflow-hidden rounded-sm"
                style={{ backgroundColor: palette.windowSky }}
              >
                {palette.ambientKind === 'spooky' && pane === 0 && (
                  <span className="absolute top-0.5 left-1 text-[9px]">🌙</span>
                )}
                {palette.ambientKind === 'snow' && (
                  <span className="absolute top-0.5 right-1 text-[8px] text-white">❄</span>
                )}
                {palette.ambientKind === 'hearts' && pane === 1 && (
                  <span className="absolute top-0.5 right-0.5 text-[8px]">💗</span>
                )}
                {palette.ambientKind === 'petals' && pane === 1 && (
                  <span className="absolute top-0.5 right-0.5 text-[8px]">🌸</span>
                )}
                {palette.ambientKind === 'tropical' && pane === 0 && (
                  <span className="absolute top-0.5 left-0.5 text-[8px]">☀️</span>
                )}
                {palette.ambientKind === 'autumn' && pane === 1 && (
                  <span className="absolute top-0.5 right-0.5 text-[8px]">🍁</span>
                )}
                {palette.ambientKind === 'tea' && pane === 1 && (
                  <span className="absolute top-0.5 right-0.5 text-[8px]">🍃</span>
                )}
                {palette.ambientKind === 'candy' && pane === 1 && (
                  <span className="absolute top-0.5 right-0.5 text-[8px]">🍬</span>
                )}
                {palette.ambientKind === 'galaxy' && pane === 0 && (
                  <span className="absolute top-0.5 left-0.5 text-[8px]">🌙</span>
                )}
                {palette.ambientKind === 'galaxy' && pane === 3 && (
                  <span className="absolute right-0.5 bottom-0.5 text-[7px]">⭐</span>
                )}
                {palette.ambientKind === 'golden_hearts' && pane === 0 && (
                  <span className="absolute top-0.5 left-0.5 text-[8px]">💛</span>
                )}
                {palette.ambientKind === 'golden_hearts' && pane === 3 && (
                  <span className="absolute right-0.5 bottom-0.5 text-[7px]">✨</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Cozy Café Sign */}
        <div className="mt-1 flex flex-col items-center">
          <div
            className="rounded-2xl border-[2.5px] px-3 py-1 shadow-[0_2px_0_var(--theme-ink,#5C4033)]"
            style={{
              backgroundColor: palette.softBg,
              borderColor: palette.inkColor,
            }}
          >
            <span
              className="font-display text-xs font-bold tracking-wide sm:text-sm"
              style={{ color: palette.inkColor }}
            >
              {palette.id === 'clasico' ? 'Sweet Café' : palette.name}
            </span>
          </div>
        </div>

        {/* Optional Plant Decor */}
        <div className="flex w-16 justify-end sm:w-22">
          {decor.plant !== 'ninguna' && (
            <div className="flex flex-col items-center animate-kawaii-sway">
              <PlantDecor plant={decor.plant} />
            </div>
          )}
        </div>
      </div>

      {/* Customer Row + Thought Bubbles */}
      <div
        className={`relative z-10 mt-auto grid w-full items-end pb-10 sm:pb-12 ${
          isFourCols
            ? 'grid-cols-4 gap-1 px-1.5 sm:gap-3 sm:px-5'
            : 'grid-cols-3 gap-1.5 px-2 sm:gap-4 sm:px-6'
        }`}
      >
        {slots.map((slotIndex) => {
          const order = customers.find((c) => c.slotIndex === slotIndex);
          const slotRewards = rewards.filter((r) => r.slotIndex === slotIndex);

          if (!order) {
            return (
              <div
                key={slotIndex}
                className="flex h-36 flex-col items-center justify-end sm:h-44"
              >
                <span
                  className={`mb-2 rounded-lg bg-white/75 px-1.5 py-0.5 font-bold text-[#5C4033] ${
                    isFourCols ? 'text-[10px] sm:text-[11px]' : 'px-2 text-[11px]'
                  }`}
                >
                  Esperando...
                </span>
              </div>
            );
          }

          const charDef = CHARACTERS[order.characterId];
          const recipeDef = RECIPES.find((r) => r.id === order.recipeId) ?? RECIPES[0];
          const secondaryDef = order.secondaryRecipeId
            ? RECIPES.find((r) => r.id === order.secondaryRecipeId)
            : undefined;
          const canReceiveCrafted =
            craftedRecipe !== null &&
            (craftedRecipe.id === order.recipeId ||
              craftedRecipe.id === order.secondaryRecipeId);
          const isFav =
            charDef.favoriteRecipe === order.recipeId ||
            charDef.favoriteRecipe === order.secondaryRecipeId;
          const isDailySpecial =
            Boolean(dailySpecialRecipeId) &&
            (order.recipeId === dailySpecialRecipeId ||
              order.secondaryRecipeId === dailySpecialRecipeId);
          const patiencePct = Math.max(0, Math.min(100, (order.patience / order.maxPatience) * 100));
          const barColor =
            patiencePct > 55 ? '#74C69D' : patiencePct > 25 ? '#FFD166' : '#FF5C8A';

          return (
            <div
              key={order.instanceId}
              className="relative flex flex-col items-center justify-end"
            >
              {/* Floating reward feedback */}
              {slotRewards.map((rw) => (
                <div
                  key={rw.id}
                  className="pointer-events-none absolute -top-9 z-30 flex items-center gap-1 rounded-xl border-2 border-[#5C4033] bg-[#FFFDD0] px-2 py-0.5 text-xs font-extrabold text-[#5C4033] shadow-sm animate-kawaii-float"
                >
                  <span className="flex items-center gap-0.5 tabular-nums">
                    +{rw.coins}
                    <GoldenBowIcon className="h-3.5 w-3.5" />
                  </span>
                  {rw.hearts > 0 && (
                    <span className="flex items-center gap-0.5 tabular-nums text-[#E0284F]">
                      +{rw.hearts}
                      <HeartIcon className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              ))}

              {/* Thought Bubble */}
              {order.mood === 'served' && order.servedPhrase ? (
                <div
                  data-testid="friendship-phrase"
                  role="status"
                  className={`relative mb-1 flex flex-col items-center rounded-2xl border-[2.5px] border-[#E0284F] bg-[#FFF0F5] text-center shadow-[0_3px_0_#E0284F] animate-kawaii-pop ${
                    isFourCols
                      ? 'max-w-[86px] px-1.5 py-1 sm:max-w-[126px] sm:px-2.5 sm:py-1.5'
                      : 'max-w-[114px] px-2.5 py-1.5 sm:max-w-[136px]'
                  }`}
                >
                  <div className="mb-0.5 flex items-center gap-1">
                    <HeartIcon className="h-3.5 w-3.5 shrink-0" />
                    <RecipeIcon id={recipeDef.id} className="h-5 w-5 shrink-0" />
                  </div>
                  <span
                    className={`font-extrabold leading-tight text-[#5C4033] ${
                      isFourCols ? 'text-[9.5px] sm:text-xs' : 'text-[10.5px] sm:text-xs'
                    }`}
                  >
                    {order.servedPhrase}
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onServeCustomer(order.instanceId)}
                  aria-label={`Pedido${order.isVip ? ' VIP' : ''} de ${charDef.name}: ${recipeDef.name}${secondaryDef ? ` + ${secondaryDef.name}` : ''}${canReceiveCrafted ? ' (Tocar para entregar)' : ''}`}
                  className={`group relative mb-1 flex flex-col items-center rounded-2xl border-[2.5px] transition-transform animate-kawaii-pop ${
                    isFourCols ? 'px-1.5 py-1 sm:px-2 sm:py-1.5' : 'px-2 py-1.5'
                  } ${
                    canReceiveCrafted
                      ? 'border-[#E0284F] bg-[#FFFDD0] ring-2 ring-[#FF9EB5] scale-105 cursor-pointer shadow-[0_3px_0_#E0284F]'
                      : order.isVip
                        ? 'border-[#B45309] bg-[#FFFBEB] shadow-[0_2px_0_#B45309]'
                        : 'border-[#5C4033] bg-white shadow-[0_2px_0_#5C4033]'
                  }`}
                >
                  {order.isVip ? (
                    <span
                      className={`-mt-3 mb-0.5 rounded-md border border-[#5C4033] bg-[#FFD166] font-black tracking-wide text-[#5C4033] ${
                        isFourCols ? 'px-1 text-[8px] sm:px-1.5 sm:text-[9px]' : 'px-1.5 py-0.2 text-[9px]'
                      }`}
                    >
                      ★ VIP {secondaryDef ? 'COMBO' : ''}
                    </span>
                  ) : isDailySpecial ? (
                    <span
                      className={`-mt-3 mb-0.5 rounded-md border border-[#8A5A00] bg-[#FFE066] font-black tracking-wide text-[#5C4033] ${
                        isFourCols ? 'px-1 text-[8px] sm:px-1.5 sm:text-[9px]' : 'px-1.5 py-0.2 text-[9px]'
                      }`}
                    >
                      ★ +50%
                    </span>
                  ) : null}
                  <div className="flex items-center gap-0.5">
                    <RecipeIcon
                      id={recipeDef.id}
                      className={
                        isFourCols
                          ? secondaryDef
                            ? 'h-5.5 w-5.5 sm:h-7 sm:w-7'
                            : 'h-7 w-7 sm:h-9 sm:w-9'
                          : secondaryDef
                            ? 'h-7 w-7 sm:h-8 sm:w-8'
                            : 'h-8 w-8 sm:h-10 sm:w-10'
                      }
                    />
                    {secondaryDef && (
                      <>
                        <span className="text-[10px] font-black text-[#8B6554]">+</span>
                        <RecipeIcon
                          id={secondaryDef.id}
                          className={
                            isFourCols ? 'h-5.5 w-5.5 sm:h-7 sm:w-7' : 'h-7 w-7 sm:h-8 sm:w-8'
                          }
                        />
                      </>
                    )}
                    {isFav && (
                      <HeartIcon className="h-3.5 w-3.5 shrink-0" />
                    )}
                  </div>
                  <span
                    className={`truncate font-extrabold text-[#5C4033] ${
                      isFourCols
                        ? 'max-w-[76px] text-[9.5px] sm:max-w-[104px] sm:text-xs'
                        : 'max-w-[96px] text-[10px] sm:text-xs'
                    }`}
                  >
                    {canReceiveCrafted
                      ? '¡Entregar!'
                      : secondaryDef
                        ? 'Combo x2'
                        : recipeDef.name}
                  </span>

                  {/* Patience Bar */}
                  <div
                    className={`mt-1 h-1.5 overflow-hidden rounded-full bg-[#EFE5DC] ${
                      isFourCols ? 'w-14 sm:w-18' : 'w-16 sm:w-20'
                    }`}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${patiencePct}%`,
                        backgroundColor: barColor,
                      }}
                    />
                  </div>
                </button>
              )}

              {/* Character Avatar */}
              <button
                type="button"
                onClick={() => onServeCustomer(order.instanceId)}
                aria-label={`${charDef.name} (${charDef.speciesLabel})`}
                className="relative flex flex-col items-center focus-visible:outline-none"
              >
                <CustomerSvg
                  characterId={order.characterId}
                  mood={order.mood}
                  className={
                    isFourCols
                      ? 'h-14 w-14 animate-kawaii-bounce sm:h-19 sm:w-19'
                      : 'h-16 w-16 animate-kawaii-bounce sm:h-20 sm:w-20'
                  }
                />
                <span
                  className={`-mt-1 rounded-lg border border-[#5C4033]/30 bg-[#FFF9F2]/95 px-1.5 py-0.5 font-extrabold leading-none text-[#5C4033] ${
                    isFourCols
                      ? 'max-w-[84px] truncate text-[9.5px] sm:max-w-none sm:text-[10px]'
                      : 'text-[10px]'
                  }`}
                >
                  {charDef.name}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Café Counter with Kitty Chef */}
      <div
        className="relative z-20 flex h-13 w-full shrink-0 items-center justify-center border-t-[3px] border-[var(--theme-ink,#5C4033)] px-4 sm:h-15"
        style={getCounterStyle(decor.table)}
      >
        <div className="relative -top-2 flex items-center gap-2 sm:-top-3">
          <KittyChefSvg
            className="h-16 w-16 sm:h-20 sm:w-20"
            celebrating={kittyCelebrating}
            outfit={decor.outfit}
          />
        </div>
      </div>
    </section>
  );
};
