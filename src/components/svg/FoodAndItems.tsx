import React from 'react';
import { CharacterId, IngredientId, RecipeId } from '../../game/types';

export const IngredientIcon: React.FC<{
  id: IngredientId;
  className?: string;
}> = ({ id, className = 'w-9 h-9' }) => {
  switch (id) {
    case 'masa':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <ellipse cx="24" cy="30" rx="16" ry="11" fill="#F9D58B" stroke="#5C4033" strokeWidth="2.8" />
          <path d="M13 28 C13 20, 35 20, 35 28" fill="#FFE7AD" stroke="#5C4033" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="20" cy="27" r="1.5" fill="#5C4033" />
          <circle cx="28" cy="27" r="1.5" fill="#5C4033" />
          <path d="M22 31 Q24 33 26 31" stroke="#5C4033" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'fresas':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path
            d="M24 14 C35 14, 38 25, 31 35 C28 39, 24 41, 24 41 C24 41, 20 39, 17 35 C10 25, 13 14, 24 14 Z"
            fill="#FF5C8A"
            stroke="#5C4033"
            strokeWidth="2.8"
          />
          <path d="M18 15 L24 9 L30 15 L24 17 Z" fill="#7ED957" stroke="#5C4033" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="19" cy="24" r="1.3" fill="#FFFDD0" />
          <circle cx="29" cy="24" r="1.3" fill="#FFFDD0" />
          <circle cx="24" cy="30" r="1.3" fill="#FFFDD0" />
          <circle cx="21" cy="34" r="1.2" fill="#FFFDD0" />
          <circle cx="27" cy="34" r="1.2" fill="#FFFDD0" />
        </svg>
      );
    case 'chocolate':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <rect x="11" y="10" width="26" height="30" rx="5" fill="#8B5A42" stroke="#5C4033" strokeWidth="2.8" />
          <line x1="24" y1="11" x2="24" y2="39" stroke="#5C4033" strokeWidth="2" />
          <line x1="12" y1="20" x2="36" y2="20" stroke="#5C4033" strokeWidth="2" />
          <line x1="12" y1="30" x2="36" y2="30" stroke="#5C4033" strokeWidth="2" />
          <path d="M10 26 L38 24 L38 40 C38 41, 10 41, 10 40 Z" fill="#FFD1DC" stroke="#5C4033" strokeWidth="2.4" />
        </svg>
      );
    case 'leche':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M15 17 L33 17 L33 39 C33 41, 15 41, 15 39 Z" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M15 17 L19 10 L29 10 L33 17 Z" fill="#CBEAFE" stroke="#5C4033" strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="17" y="23" width="14" height="10" rx="2" fill="#CBEAFE" />
          <circle cx="24" cy="28" r="2.5" fill="#FFFFFF" stroke="#5C4033" strokeWidth="1.6" />
        </svg>
      );
    case 'matcha':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path d="M12 24 C12 36, 36 36, 36 24 Z" fill="#FFFDD0" stroke="#5C4033" strokeWidth="2.8" strokeLinejoin="round" />
          <ellipse cx="24" cy="24" rx="12" ry="4.5" fill="#95D5B2" stroke="#5C4033" strokeWidth="2.5" />
          <path d="M22 14 C22 10, 27 9, 29 12 C27 16, 23 16, 22 14 Z" fill="#74C69D" stroke="#5C4033" strokeWidth="2" />
        </svg>
      );
    case 'crema':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 35 C10 29, 15 26, 17 26 C16 20, 22 17, 24 12 C27 17, 32 20, 31 26 C34 26, 38 30, 36 35 C34 38, 14 38, 12 35 Z"
            fill="#FFFFFF"
            stroke="#5C4033"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="11" r="3" fill="#FF9EB5" stroke="#5C4033" strokeWidth="2" />
        </svg>
      );
  }
};

export const RecipeIcon: React.FC<{
  id: RecipeId;
  className?: string;
}> = ({ id, className = 'w-12 h-12' }) => {
  switch (id) {
    case 'pastel_fresa':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
          <ellipse cx="28" cy="44" rx="20" ry="5.5" fill="#FFFDD0" stroke="#5C4033" strokeWidth="2.4" />
          <path d="M13 27 L43 27 L41 42 C41 44, 15 44, 15 42 Z" fill="#F9D58B" stroke="#5C4033" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M12 27 C12 21, 44 21, 44 27 C41 31, 37 28, 34 31 C31 34, 25 34, 22 31 C19 28, 15 31, 12 27 Z" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M28 11 C33 11, 34 18, 28 22 C22 18, 23 11, 28 11 Z" fill="#FF5C8A" stroke="#5C4033" strokeWidth="2.2" />
          <path d="M25 12 L28 8 L31 12" stroke="#7ED957" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'matcha_latte':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
          <path d="M14 23 L40 23 L37 44 C37 46, 17 46, 17 44 Z" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M40 26 C46 26, 46 37, 38 37" stroke="#5C4033" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="27" cy="23" rx="13" ry="4.5" fill="#95D5B2" stroke="#5C4033" strokeWidth="2.4" />
          <path d="M27 25 C24 23, 24 20.5, 25.8 20 C26.6 19.8, 27 21, 27 21 C27 21, 27.4 19.8, 28.2 20 C30 20.5, 30 23, 27 25 Z" fill="#FFFFFF" />
          <path d="M22 14 Q23 10 21 8 M31 15 Q32 11 30 9" stroke="#95D5B2" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'choco_cupcake':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
          <path d="M16 30 L40 30 L37 45 C37 46, 19 46, 19 45 Z" fill="#FFD1DC" stroke="#5C4033" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M13 30 C12 22, 19 18, 28 18 C37 18, 44 22, 43 30 Z" fill="#8B5A42" stroke="#5C4033" strokeWidth="2.6" />
          <path d="M19 20 C19 13, 26 11, 28 8 C30 11, 37 13, 37 20 Z" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="28" cy="11" r="3.2" fill="#E0284F" stroke="#5C4033" strokeWidth="2" />
        </svg>
      );
    case 'leche_fresa':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
          <path d="M32 8 L28 24" stroke="#E0284F" strokeWidth="3" strokeLinecap="round" />
          <path d="M18 22 L38 22 L35 45 C35 47, 21 47, 21 45 Z" fill="#FFB5C8" stroke="#5C4033" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M16 22 C16 16, 40 16, 40 22 Z" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.4" />
          <circle cx="25" cy="34" r="3" fill="#FF5C8A" />
          <circle cx="31" cy="30" r="2.2" fill="#FF5C8A" />
        </svg>
      );
    case 'tarta_choco':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
          <ellipse cx="28" cy="44" rx="20" ry="5" fill="#FFFDD0" stroke="#5C4033" strokeWidth="2.4" />
          <path d="M14 26 L42 26 L40 42 C40 44, 16 44, 16 42 Z" fill="#7F4F39" stroke="#5C4033" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M14 26 C14 20, 42 20, 42 26 L38 30 L33 27 L28 31 L23 27 L18 30 Z" fill="#5C4033" stroke="#5C4033" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="22" cy="18" r="4" fill="#FF5C8A" stroke="#5C4033" strokeWidth="2" />
          <circle cx="34" cy="18" r="4" fill="#FF5C8A" stroke="#5C4033" strokeWidth="2" />
        </svg>
      );
    case 'parfait_magico':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
          <path d="M23 43 L33 43 L28 37 Z" fill="#FFFDD0" stroke="#5C4033" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M17 20 L39 20 L34 38 C34 39, 22 39, 22 38 Z" fill="#A8E6B4" stroke="#5C4033" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M16 20 C16 13, 40 13, 40 20 Z" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.4" />
          <circle cx="23" cy="14" r="3.5" fill="#FF5C8A" stroke="#5C4033" strokeWidth="2" />
          <path d="M32 10 L33.5 13.5 L37 14 L34.5 16.5 L35 20 L32 18 L29 20 L29.5 16.5 L27 14 L30.5 13.5 Z" fill="#FFD166" stroke="#5C4033" strokeWidth="1.5" />
        </svg>
      );
    case 'mousse_choco':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
          <path d="M16 25 L40 25 L37 44 C37 46, 19 46, 19 44 Z" fill="#8B5A42" stroke="#5C4033" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M14 25 C14 17, 42 17, 42 25 Z" fill="#FFFDD0" stroke="#5C4033" strokeWidth="2.4" />
          <circle cx="28" cy="14" r="4" fill="#FF5C8A" stroke="#5C4033" strokeWidth="2.1" />
          <path d="M22 33 Q28 36 34 33" stroke="#FFFDD0" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'helado_fresa':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
          <path d="M20 28 L36 28 L28 47 Z" fill="#F9D58B" stroke="#5C4033" strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="28" cy="22" r="10" fill="#FFB5C8" stroke="#5C4033" strokeWidth="2.6" />
          <path d="M21 17 C23 11, 33 11, 35 17" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="28" cy="11" r="3" fill="#E0284F" stroke="#5C4033" strokeWidth="2" />
        </svg>
      );
  }
};

export const GoldenBowIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
    <path
      d="M14 14 C6 6, 3 20, 14 17 Z"
      fill="#FFD166"
      stroke="#5C4033"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M18 14 C26 6, 29 20, 18 17 Z"
      fill="#FFD166"
      stroke="#5C4033"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M13 18 L9 26 L14 23 Z M19 18 L23 26 L18 23 Z"
      fill="#F4B43A"
      stroke="#5C4033"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="16" cy="15.5" r="3.5" fill="#FFE699" stroke="#5C4033" strokeWidth="2.2" />
  </svg>
);

export const HeartIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 28 28" className={className} fill="none" aria-hidden="true">
    <path
      d="M14 24 C6 18.5, 3 13.5, 4.5 9 C6 5, 11 4.5, 14 8.5 C17 4.5, 22 5, 23.5 9 C25 13.5, 22 18.5, 14 24 Z"
      fill="#FF5C8A"
      stroke="#5C4033"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
  </svg>
);

export const GiftBadgeIcon: React.FC<{
  characterId: CharacterId;
  unlocked: boolean;
  className?: string;
}> = ({ characterId, unlocked, className = 'w-8 h-8' }) => {
  const fill = unlocked
    ? characterId === 'mimi'
      ? '#FF5C8A'
      : characterId === 'pochin'
        ? '#8ECAE6'
        : characterId === 'kuromi'
          ? '#C8A2FF'
          : characterId === 'keropi'
            ? '#74C69D'
            : characterId === 'pompom'
              ? '#FFD166'
              : characterId === 'pochacco'
                ? '#B8E0D2'
                : '#9CC7FF'
    : '#E5DCD5';

  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <rect x="6" y="14" width="24" height="16" rx="4" fill={fill} stroke="#5C4033" strokeWidth="2.2" />
      <rect x="4" y="10" width="28" height="6" rx="2.5" fill="#FFFDD0" stroke="#5C4033" strokeWidth="2.2" />
      <line x1="18" y1="10" x2="18" y2="30" stroke="#5C4033" strokeWidth="2.2" />
      <path d="M18 10 C13 4, 10 9, 15 10 M18 10 C23 4, 26 9, 21 10" stroke="#E0284F" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
};
