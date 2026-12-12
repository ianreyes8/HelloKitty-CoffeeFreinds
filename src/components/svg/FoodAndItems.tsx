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
    case 'miel':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          {/* Honey jar */}
          <rect x="13" y="17" width="22" height="22" rx="7" fill="#FFD166" stroke="#5C4033" strokeWidth="2.6" />
          <path d="M15 24 C19 27, 22 22, 26 25 C29 27, 32 23, 33 24 L33 33 C33 36, 15 36, 15 33 Z" fill="#F59F00" />
          {/* Jar cloth lid & ribbon */}
          <path d="M12 15 C12 11, 36 11, 36 15 L35 19 L13 19 Z" fill="#FFFDD0" stroke="#5C4033" strokeWidth="2.4" strokeLinejoin="round" />
          <line x1="15" y1="19" x2="33" y2="19" stroke="#E0284F" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="24" cy="29" r="2.2" fill="#FFF8DC" />
        </svg>
      );
    case 'arandanos':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          {/* Mint leaves */}
          <path d="M24 15 C19 9, 13 11, 15 17 Z" fill="#7ED957" stroke="#5C4033" strokeWidth="2" strokeLinejoin="round" />
          <path d="M24 15 C29 9, 35 11, 33 17 Z" fill="#7ED957" stroke="#5C4033" strokeWidth="2" strokeLinejoin="round" />
          {/* Trio of plump blueberries */}
          <circle cx="17" cy="29" r="8" fill="#6C7AF0" stroke="#5C4033" strokeWidth="2.5" />
          <circle cx="31" cy="29" r="8" fill="#6C7AF0" stroke="#5C4033" strokeWidth="2.5" />
          <circle cx="24" cy="22" r="8.5" fill="#8494FF" stroke="#5C4033" strokeWidth="2.5" />
          {/* Calyx crown and shine */}
          <path d="M21 16 L24 18 L27 16" stroke="#5C4033" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="21" cy="21" r="1.7" fill="#FFFFFF" />
          <circle cx="14.5" cy="27.5" r="1.4" fill="#FFFFFF" />
          <circle cx="28.5" cy="27.5" r="1.4" fill="#FFFFFF" />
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
    case 'waffle_miel':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
          <ellipse cx="28" cy="44" rx="20" ry="5.5" fill="#FFFDD0" stroke="#5C4033" strokeWidth="2.4" />
          <rect x="14" y="21" width="28" height="20" rx="5" fill="#F9D58B" stroke="#5C4033" strokeWidth="2.5" />
          <line x1="21" y1="22" x2="21" y2="40" stroke="#C98A3A" strokeWidth="1.8" />
          <line x1="28" y1="22" x2="28" y2="40" stroke="#C98A3A" strokeWidth="1.8" />
          <line x1="35" y1="22" x2="35" y2="40" stroke="#C98A3A" strokeWidth="1.8" />
          <line x1="15" y1="28" x2="41" y2="28" stroke="#C98A3A" strokeWidth="1.8" />
          <line x1="15" y1="34" x2="41" y2="34" stroke="#C98A3A" strokeWidth="1.8" />
          <path d="M16 22 C20 28, 25 23, 28 28 C31 24, 36 27, 40 22" stroke="#F59F00" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M22 20 C22 14, 34 14, 34 20 Z" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.2" />
        </svg>
      );
    case 'te_miel_matcha':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
          <path d="M14 24 L40 24 L37 44 C37 46, 17 46, 17 44 Z" fill="#E8F8E5" stroke="#5C4033" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M40 27 C46 27, 46 37, 38 37" stroke="#5C4033" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="27" cy="24" rx="13" ry="4.5" fill="#74C69D" stroke="#5C4033" strokeWidth="2.4" />
          <path d="M21 24 Q27 21 33 24" stroke="#FFD166" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M31 12 L27 23" stroke="#C98A3A" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="11" r="2.8" fill="#FFD166" stroke="#5C4033" strokeWidth="1.8" />
        </svg>
      );
    case 'crepa_miel':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
          <path d="M16 21 L40 21 L28 47 Z" fill="#F9D58B" stroke="#5C4033" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M15 21 C15 13, 41 13, 41 21 Z" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.4" />
          <circle cx="22" cy="16" r="4" fill="#FF5C8A" stroke="#5C4033" strokeWidth="2" />
          <circle cx="33" cy="16" r="3.8" fill="#FF5C8A" stroke="#5C4033" strokeWidth="2" />
          <path d="M20 26 Q28 29 36 25" stroke="#F59F00" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'mocha_miel':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
          <path d="M17 22 L39 22 L36 45 C36 47, 20 47, 20 45 Z" fill="#8B5A42" stroke="#5C4033" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M39 26 C44 26, 44 36, 37 36" stroke="#5C4033" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M16 22 C16 14, 40 14, 40 22 Z" fill="#FFFDF5" stroke="#5C4033" strokeWidth="2.4" />
          <path d="M22 17 Q28 14 34 17" stroke="#F59F00" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="28" cy="34" r="3.5" fill="#FFD166" stroke="#5C4033" strokeWidth="1.8" />
        </svg>
      );
    case 'batido_arandanos':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
          <path d="M33 8 L28 24" stroke="#6C7AF0" strokeWidth="3" strokeLinecap="round" />
          <path d="M18 22 L38 22 L35 45 C35 47, 21 47, 21 45 Z" fill="#B9C3FF" stroke="#5C4033" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M16 22 C16 16, 40 16, 40 22 Z" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.4" />
          <circle cx="24" cy="17" r="3.2" fill="#6C7AF0" stroke="#5C4033" strokeWidth="1.8" />
          <circle cx="31" cy="17" r="2.8" fill="#8494FF" stroke="#5C4033" strokeWidth="1.8" />
          <circle cx="25" cy="34" r="2.5" fill="#6C7AF0" />
        </svg>
      );
    case 'muffin_arandanos':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
          <path d="M16 30 L40 30 L37 45 C37 46, 19 46, 19 45 Z" fill="#CBEAFE" stroke="#5C4033" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M13 30 C12 20, 20 15, 28 15 C36 15, 44 20, 43 30 Z" fill="#F9D58B" stroke="#5C4033" strokeWidth="2.6" />
          <circle cx="22" cy="24" r="2.8" fill="#6C7AF0" stroke="#5C4033" strokeWidth="1.5" />
          <circle cx="33" cy="23" r="2.8" fill="#6C7AF0" stroke="#5C4033" strokeWidth="1.5" />
          <circle cx="28" cy="19" r="2.5" fill="#8494FF" stroke="#5C4033" strokeWidth="1.5" />
          <path d="M22 15 C23 11, 33 11, 34 15" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2" />
        </svg>
      );
    case 'tartaleta_frutos':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
          <ellipse cx="28" cy="44" rx="20" ry="5" fill="#FFFDD0" stroke="#5C4033" strokeWidth="2.3" />
          <path d="M14 29 L42 29 L38 42 C38 44, 18 44, 18 42 Z" fill="#F9D58B" stroke="#5C4033" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M13 29 C15 24, 41 24, 43 29 Z" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.2" />
          <circle cx="21" cy="23" r="4" fill="#FF5C8A" stroke="#5C4033" strokeWidth="1.9" />
          <circle cx="35" cy="23" r="4" fill="#6C7AF0" stroke="#5C4033" strokeWidth="1.9" />
          <circle cx="28" cy="21" r="4.2" fill="#8494FF" stroke="#5C4033" strokeWidth="1.9" />
        </svg>
      );
    case 'copa_real':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" aria-hidden="true">
          <path d="M22 44 L34 44 L28 38 Z" fill="#FFE59E" stroke="#5C4033" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M16 21 L40 21 L34 39 C34 40, 22 40, 22 39 Z" fill="#B9C3FF" stroke="#5C4033" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M18 29 L38 29 L35 35 L21 35 Z" fill="#FFD166" />
          <path d="M15 21 C15 14, 41 14, 41 21 Z" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.3" />
          <circle cx="22" cy="16" r="3.4" fill="#6C7AF0" stroke="#5C4033" strokeWidth="1.8" />
          <path d="M33 10 L34.5 13.5 L38 14 L35.2 16.4 L36 20 L33 18 L30 20 L30.8 16.4 L28 14 L31.5 13.5 Z" fill="#FFD166" stroke="#5C4033" strokeWidth="1.5" />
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

export const PastelGoldEnvelopeIcon: React.FC<{ className?: string }> = ({
  className = 'w-7 h-7',
}) => (
  <svg viewBox="0 0 44 36" className={className} fill="none" aria-hidden="true">
    {/* Pastel gold envelope body */}
    <rect
      x="3"
      y="6"
      width="38"
      height="25"
      rx="5.5"
      fill="#FBE494"
      stroke="#5C4033"
      strokeWidth="2.5"
    />
    {/* Subtle bottom fold lines */}
    <path
      d="M5 29 L17 19 M39 29 L27 19"
      stroke="#C9962B"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Lighter pastel gold top flap */}
    <path
      d="M4.5 7.5 L22 21.5 L39.5 7.5"
      fill="#FFF4C2"
      stroke="#5C4033"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    {/* Tiny heart wax seal */}
    <circle
      cx="22"
      cy="20"
      r="4.8"
      fill="#FF7AA2"
      stroke="#5C4033"
      strokeWidth="2"
    />
    <path
      d="M22 22.3 C20.3 20.9, 19.7 19.6, 20.6 18.9 C21.2 18.4, 22 19.2, 22 19.2 C22 19.2, 22.8 18.4, 23.4 18.9 C24.3 19.6, 23.7 20.9, 22 22.3 Z"
      fill="#FFF9F2"
    />
  </svg>
);

