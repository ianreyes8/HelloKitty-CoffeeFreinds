import React from 'react';
import { CharacterId, OutfitId } from '../../game/types';

interface KittyProps {
  className?: string;
  celebrating?: boolean;
  outfit?: OutfitId;
}

export const KittyChefSvg: React.FC<KittyProps> = ({
  className = 'w-24 h-24',
  celebrating = false,
  outfit = 'lazo_rojo',
}) => {
  const apronFill =
    outfit === 'lazo_dorado'
      ? '#FFF0C2'
      : outfit === 'diadema_fresa'
        ? '#FFC4D6'
        : outfit === 'boina_pastel'
          ? '#CCF2DC'
          : outfit === 'gorro_chef'
            ? '#FFB3C6'
            : outfit === 'corona_princesa'
              ? '#E5D4FF'
              : outfit === 'gorro_brujita'
                ? '#D8B4FE'
                : outfit === 'gorro_santa'
                  ? '#E0284F'
                  : outfit === 'diadema_conejo'
                    ? '#E5D4FF'
                    : outfit === 'boina_matcha'
                      ? '#F5F7DC'
                      : outfit === 'lentes_estrella'
                        ? '#FFB5C8'
                        : '#FFD1DC';

  const pocketFill =
    outfit === 'gorro_brujita'
      ? '#FF922B'
      : outfit === 'gorro_santa' || outfit === 'gorro_chef'
        ? '#FFFFFF'
        : outfit === 'boina_matcha'
          ? '#CCF2DC'
          : outfit === 'lentes_estrella'
            ? '#FFF3BF'
            : '#FFFDD0';

  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Body + Café Apron */}
      <path
        d="M36 86 C36 74, 84 74, 84 86 L88 112 C88 115, 32 115, 32 112 Z"
        fill={apronFill}
        stroke="#5C4033"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* White, mint, or gold collar */}
      <path
        d="M46 77 Q60 88 74 77"
        fill={
          outfit === 'diadema_fresa'
            ? '#CCF2DC'
            : outfit === 'corona_princesa'
              ? '#FFF3BF'
              : outfit === 'diadema_conejo'
                ? '#FFD1DC'
                : outfit === 'boina_matcha'
                  ? '#D8F3DC'
                  : '#FFFFFF'
        }
        stroke="#5C4033"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Apron pocket with tiny heart */}
      <rect
        x="49"
        y="90"
        width="22"
        height="15"
        rx="5"
        fill={pocketFill}
        stroke="#5C4033"
        strokeWidth="2.4"
      />
      <path
        d="M60 101 C56 97.5, 55 94.5, 57.5 93.5 C59 93, 60 94.5, 60 94.5 C60 94.5, 61 93, 62.5 93.5 C65 94.5, 64 97.5, 60 101 Z"
        fill={
          outfit === 'lazo_dorado'
            ? '#F59F00'
            : outfit === 'gorro_brujita'
              ? '#3B2357'
              : outfit === 'corona_princesa' || outfit === 'diadema_conejo'
                ? '#9D4EDD'
                : outfit === 'boina_matcha'
                  ? '#2D6A4F'
                  : '#E0284F'
        }
      />

      {/* Little paws */}
      <ellipse
        cx={celebrating ? 29 : 33}
        cy={celebrating ? 74 : 88}
        rx="8"
        ry="6.5"
        fill="#FFFFFF"
        stroke="#5C4033"
        strokeWidth="3"
      />
      <ellipse
        cx={celebrating ? 91 : 87}
        cy={celebrating ? 74 : 88}
        rx="8"
        ry="6.5"
        fill="#FFFFFF"
        stroke="#5C4033"
        strokeWidth="3"
      />

      {/* Head with Cat Ears */}
      <path
        d="M27 42 C24 22, 33 17, 45 26 C53 23, 67 23, 75 26 C87 17, 96 22, 93 42 C99 56, 94 78, 60 79 C26 78, 21 56, 27 42 Z"
        fill="#FFFFFF"
        stroke="#5C4033"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />

      {/* Inner right ear subtle blush */}
      <path
        d="M80 28 L87 24 L86 33 Z"
        fill="#FFD1DC"
        opacity="0.7"
      />

      {/* Outfit Headwear */}
      {outfit === 'gorro_brujita' ? (
        <g transform="translate(56, 24) rotate(-8)">
          <ellipse cx="0" cy="4" rx="26" ry="5.5" fill="#6741D9" stroke="#3B2357" strokeWidth="2.6" />
          <path d="M-14 3 L-2 -20 L13 3 Z" fill="#6741D9" stroke="#3B2357" strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="-12" y="-1" width="23" height="4.5" rx="1.5" fill="#FF922B" stroke="#3B2357" strokeWidth="1.6" />
          <rect x="-3" y="-2" width="6" height="6" rx="1" fill="#FFD166" stroke="#3B2357" strokeWidth="1.4" />
        </g>
      ) : outfit === 'gorro_santa' ? (
        <g transform="translate(58, 22) rotate(6)">
          <path
            d="M-21 4 C-14 -16, 6 -20, 22 -4 C16 2, 2 3, -21 4 Z"
            fill="#C92A2A"
            stroke="#5C4033"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <rect x="-22" y="1" width="40" height="7" rx="3.5" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.4" />
          <circle cx="23" cy="-3" r="5" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.2" />
        </g>
      ) : outfit === 'boina_pastel' ? (
        <g transform="translate(61, 21) rotate(9)">
          <path d="M-1 -12 L2 -17" stroke="#5C4033" strokeWidth="2.6" strokeLinecap="round" />
          <path
            d="M-21 3 C-24 -11, 22 -14, 22 2 C22 7, -18 8, -21 3 Z"
            fill="#FF85A1"
            stroke="#5C4033"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M-16 4 C-6 1, 8 1, 18 4"
            stroke="#5C4033"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      ) : outfit === 'gorro_chef' ? (
        <g transform="translate(60, 23)">
          <path
            d="M-17 0 C-23 -8, -14 -19, -5 -16 C-2 -22, 6 -22, 9 -16 C18 -18, 23 -7, 17 0 Z"
            fill="#FFFFFF"
            stroke="#5C4033"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <rect
            x="-16"
            y="-2"
            width="32"
            height="7"
            rx="2.5"
            fill="#FFFFFF"
            stroke="#5C4033"
            strokeWidth="2.5"
          />
          <path d="M-6 -12 L-5 -3 M0 -14 L0 -3 M6 -12 L5 -3" stroke="#5C4033" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        </g>
      ) : outfit === 'corona_princesa' ? (
        <g transform="translate(60, 23)">
          <path
            d="M-16 3 L-18 -10 L-7 -2 L0 -14 L7 -2 L18 -10 L16 3 Z"
            fill="#FFD166"
            stroke="#5C4033"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="-18" cy="-11" r="2.2" fill="#FFF3BF" stroke="#5C4033" strokeWidth="1.4" />
          <circle cx="0" cy="-15" r="2.5" fill="#FFF3BF" stroke="#5C4033" strokeWidth="1.4" />
          <circle cx="18" cy="-11" r="2.2" fill="#FFF3BF" stroke="#5C4033" strokeWidth="1.4" />
          <path
            d="M0 -1 C-2.5 -3.5, -3 -5.5, -1.5 -6.2 C-0.5 -6.6, 0 -5.5, 0 -5.5 C0 -5.5, 0.5 -6.6, 1.5 -6.2 C3 -5.5, 2.5 -3.5, 0 -1 Z"
            fill="#FF476F"
          />
        </g>
      ) : outfit === 'diadema_conejo' ? (
        <g transform="translate(60, 22)">
          <path d="M-20 4 Q0 -4 20 4" stroke="#E5D4FF" strokeWidth="4.2" strokeLinecap="round" />
          <ellipse cx="-10" cy="-10" rx="5.5" ry="13" transform="rotate(-10 -10 -10)" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.4" />
          <ellipse cx="-10" cy="-9" rx="2.6" ry="8" transform="rotate(-10 -10 -9)" fill="#FF9EB5" />
          <ellipse cx="10" cy="-10" rx="5.5" ry="13" transform="rotate(10 10 -10)" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.4" />
          <ellipse cx="10" cy="-9" rx="2.6" ry="8" transform="rotate(10 10 -9)" fill="#FF9EB5" />
          <circle cx="0" cy="-1" r="3.4" fill="#FF9EB5" stroke="#5C4033" strokeWidth="2" />
        </g>
      ) : outfit === 'boina_matcha' ? (
        <g transform="translate(61, 21) rotate(8)">
          <path d="M-2 -11 Q2 -18 8 -16 Q4 -10 -2 -11 Z" fill="#52B788" stroke="#244237" strokeWidth="2" strokeLinejoin="round" />
          <path
            d="M-21 3 C-24 -11, 22 -14, 22 2 C22 7, -18 8, -21 3 Z"
            fill="#74C69D"
            stroke="#244237"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M-16 4 C-6 1, 8 1, 18 4" stroke="#244237" strokeWidth="2" strokeLinecap="round" />
        </g>
      ) : outfit === 'diadema_fresa' ? (
        <g transform="translate(34, 25) rotate(-14)">
          {/* Little strawberry clip with green leaves */}
          <path d="M-7 -4 L0 1 L7 -4 L2 -8 L-2 -8 Z" fill="#74C69D" stroke="#5C4033" strokeWidth="2" strokeLinejoin="round" />
          <path
            d="M-7 0 C-7 -4, 7 -4, 7 0 C7 8, 2 13, 0 13 C-2 13, -7 8, -7 0 Z"
            fill="#FF476F"
            stroke="#5C4033"
            strokeWidth="2.4"
          />
          <circle cx="-2.5" cy="3" r="0.9" fill="#FFFDD0" />
          <circle cx="2.5" cy="4" r="0.9" fill="#FFFDD0" />
          <circle cx="0" cy="7.5" r="0.9" fill="#FFFDD0" />
        </g>
      ) : (
        <g transform="translate(33, 25) rotate(-18)">
          <path
            d="M-3 0 C-13 -9, -17 6, -3 4 Z"
            fill={
              outfit === 'lazo_dorado'
                ? '#FFD166'
                : outfit === 'lentes_estrella'
                  ? '#FF7AA2'
                  : '#E0284F'
            }
            stroke="#5C4033"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M3 0 C13 -9, 17 6, 3 4 Z"
            fill={
              outfit === 'lazo_dorado'
                ? '#FFD166'
                : outfit === 'lentes_estrella'
                  ? '#FF7AA2'
                  : '#E0284F'
            }
            stroke="#5C4033"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <circle
            cx="0"
            cy="2"
            r="4.5"
            fill={
              outfit === 'lazo_dorado'
                ? '#FFF3BF'
                : outfit === 'lentes_estrella'
                  ? '#FFE066'
                  : '#FF476F'
            }
            stroke="#5C4033"
            strokeWidth="2.6"
          />
        </g>
      )}

      {/* Eyes */}
      {celebrating ? (
        <>
          <path
            d="M40 53 Q44 48 48 53"
            stroke="#5C4033"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M72 53 Q76 48 80 53"
            stroke="#5C4033"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <ellipse cx="44" cy="53" rx="3.4" ry="4.4" fill="#5C4033" />
          <circle cx="43" cy="51.2" r="1.2" fill="#FFFFFF" />
          <ellipse cx="76" cy="53" rx="3.4" ry="4.4" fill="#5C4033" />
          <circle cx="75" cy="51.2" r="1.2" fill="#FFFFFF" />
        </>
      )}

      {/* Star Pop Sunglasses for lentes_estrella */}
      {outfit === 'lentes_estrella' && (
        <g>
          <polygon
            points="44,41 47.4,48.5 55.5,49.4 49.5,54.8 51.2,62.8 44,58.6 36.8,62.8 38.5,54.8 32.5,49.4 40.6,48.5"
            fill="#FF7AA2"
            fillOpacity="0.45"
            stroke="#FF476F"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <polygon
            points="76,41 79.4,48.5 87.5,49.4 81.5,54.8 83.2,62.8 76,58.6 68.8,62.8 70.5,54.8 64.5,49.4 72.6,48.5"
            fill="#FF7AA2"
            fillOpacity="0.45"
            stroke="#FF476F"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <line x1="53" y1="51" x2="67" y2="51" stroke="#FF476F" strokeWidth="2.3" strokeLinecap="round" />
        </g>
      )}

      {/* Rosy cheeks */}
      <ellipse cx="36" cy="60" rx="5.5" ry="3.2" fill="#FFB3C6" opacity="0.85" />
      <ellipse cx="84" cy="60" rx="5.5" ry="3.2" fill="#FFB3C6" opacity="0.85" />

      {/* Sunny yellow oval nose */}
      <ellipse
        cx="60"
        cy="58"
        rx="4.4"
        ry="3.1"
        fill="#FFD166"
        stroke="#5C4033"
        strokeWidth="2.2"
      />

      {/* Whiskers */}
      <path
        d="M17 48 L29 51 M15 56 L28 56 M18 64 L30 61"
        stroke="#5C4033"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M103 48 L91 51 M105 56 L92 56 M102 64 L90 61"
        stroke="#5C4033"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
};

interface CustomerSvgProps {
  characterId: CharacterId;
  mood?: 'happy' | 'waiting' | 'served';
  className?: string;
}

export const CustomerSvg: React.FC<CustomerSvgProps> = ({
  characterId,
  mood = 'waiting',
  className = 'w-20 h-20',
}) => {
  const happy = mood === 'happy' || mood === 'served';

  if (characterId === 'mimi') {
    // My Melody: bunny with pink hood, bent right ear, white flower & yellow nose
    return (
      <svg viewBox="0 0 110 110" className={className} fill="none" aria-hidden="true">
        {/* Left upright pink hood ear */}
        <path
          d="M35 42 C27 12, 46 9, 49 36 Z"
          fill="#FF9EB5"
          stroke="#5C4033"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Right gently bent pink hood ear (signature My Melody silhouette) */}
        <path
          d="M63 36 C67 14, 88 18, 86 33 C84 40, 74 42, 68 38 Z"
          fill="#FF9EB5"
          stroke="#5C4033"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Body + pink café dress */}
        <path
          d="M35 84 C35 73, 75 73, 75 84 L78 104 C78 106, 32 106, 32 104 Z"
          fill="#FFB5C8"
          stroke="#5C4033"
          strokeWidth="3"
        />
        <path
          d="M46 78 Q55 86 64 78"
          fill="#FFFFFF"
          stroke="#5C4033"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Pink hood */}
        <ellipse
          cx="55"
          cy="57"
          rx="27"
          ry="23"
          fill="#FF9EB5"
          stroke="#5C4033"
          strokeWidth="3.2"
        />
        {/* White inner face */}
        <ellipse
          cx="55"
          cy="60"
          rx="19"
          ry="15.5"
          fill="#FFFFFF"
          stroke="#5C4033"
          strokeWidth="2.4"
        />
        {/* Classic 5-petal white flower on pink hood */}
        <g transform="translate(38, 35)">
          <circle cx="0" cy="-4.5" r="3" fill="#FFFFFF" stroke="#5C4033" strokeWidth="1.6" />
          <circle cx="4.3" cy="-1.4" r="3" fill="#FFFFFF" stroke="#5C4033" strokeWidth="1.6" />
          <circle cx="2.7" cy="3.6" r="3" fill="#FFFFFF" stroke="#5C4033" strokeWidth="1.6" />
          <circle cx="-2.7" cy="3.6" r="3" fill="#FFFFFF" stroke="#5C4033" strokeWidth="1.6" />
          <circle cx="-4.3" cy="-1.4" r="3" fill="#FFFFFF" stroke="#5C4033" strokeWidth="1.6" />
          <circle cx="0" cy="0" r="2.6" fill="#FFD166" stroke="#5C4033" strokeWidth="1.4" />
        </g>
        {/* Eyes */}
        {happy ? (
          <>
            <path d="M44 58 Q47 54 50 58" stroke="#5C4033" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M60 58 Q63 54 66 58" stroke="#5C4033" strokeWidth="2.6" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="46.5" cy="58" rx="2.6" ry="3.2" fill="#5C4033" />
            <ellipse cx="63.5" cy="58" rx="2.6" ry="3.2" fill="#5C4033" />
          </>
        )}
        {/* Rosy cheeks */}
        <ellipse cx="41" cy="63" rx="4" ry="2.2" fill="#FFD1DC" />
        <ellipse cx="69" cy="63" rx="4" ry="2.2" fill="#FFD1DC" />
        {/* Signature tiny yellow oval nose */}
        <ellipse
          cx="55"
          cy="61"
          rx="2.9"
          ry="2"
          fill="#FFD166"
          stroke="#5C4033"
          strokeWidth="1.6"
        />
        <path
          d="M52 65.5 Q55 68.5 58 65.5"
          stroke="#5C4033"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (characterId === 'pochin') {
    // Cinnamoroll: chubby white puppy with super long wing-like floppy ears & sky-blue eyes
    return (
      <svg viewBox="0 0 110 110" className={className} fill="none" aria-hidden="true">
        {/* Curled cinnamon-roll tail peeking on right */}
        <circle cx="80" cy="95" r="7" fill="#FFFFFF" stroke="#5C4033" strokeWidth="2.6" />
        <path
          d="M78 95 C78 92, 83 92, 83 95 C83 98, 79 98, 79 96"
          stroke="#5C4033"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Super long wing-like floppy white ears */}
        <path
          d="M34 50 C12 45, 7 66, 16 74 C24 80, 34 68, 35 56 Z"
          fill="#FFFFFF"
          stroke="#5C4033"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M76 50 C98 45, 103 66, 94 74 C86 80, 76 68, 75 56 Z"
          fill="#FFFFFF"
          stroke="#5C4033"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Body + pastel sky-blue outfit */}
        <path
          d="M37 83 C37 73, 73 73, 73 83 L76 104 C76 106, 34 106, 34 104 Z"
          fill="#CBEAFE"
          stroke="#5C4033"
          strokeWidth="3"
        />
        {/* Fluffy white head */}
        <ellipse
          cx="55"
          cy="55"
          rx="25"
          ry="21.5"
          fill="#FFFFFF"
          stroke="#5C4033"
          strokeWidth="3.2"
        />
        {/* Sky-blue café ribbon at neck */}
        <path
          d="M48 77 L55 81 L48 85 Z M62 77 L55 81 L62 85 Z"
          fill="#74C0FC"
          stroke="#5C4033"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="55" cy="81" r="2.8" fill="#A5D8FF" stroke="#5C4033" strokeWidth="1.8" />
        {/* Signature sky-blue oval eyes */}
        {happy ? (
          <>
            <path d="M42 54 Q45.5 50 49 54" stroke="#3B82C4" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M61 54 Q64.5 50 68 54" stroke="#3B82C4" strokeWidth="2.8" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="45.5" cy="54" rx="3.1" ry="4" fill="#4EA8DE" stroke="#5C4033" strokeWidth="1.2" />
            <circle cx="44.5" cy="52.4" r="1.2" fill="#FFFFFF" />
            <ellipse cx="64.5" cy="54" rx="3.1" ry="4" fill="#4EA8DE" stroke="#5C4033" strokeWidth="1.2" />
            <circle cx="63.5" cy="52.4" r="1.2" fill="#FFFFFF" />
          </>
        )}
        {/* Rosy pink cheeks */}
        <ellipse cx="38" cy="60" rx="4.8" ry="2.6" fill="#FF9EB5" opacity="0.85" />
        <ellipse cx="72" cy="60" rx="4.8" ry="2.6" fill="#FF9EB5" opacity="0.85" />
        {/* Cute 'w' puppy smile */}
        <path
          d="M49 58 Q52 63 55 58 Q58 63 61 58"
          stroke="#5C4033"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (characterId === 'kuromi') {
    // Kuromi: black jester hood with pointy ears, pink pom-poms, pink skull emblem & devil tail
    return (
      <svg viewBox="0 0 110 110" className={className} fill="none" aria-hidden="true">
        {/* Little black pointed devil tail */}
        <path
          d="M73 95 Q89 94 92 84"
          stroke="#2E2532"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path d="M90 80 L96 84 L90 88 Z" fill="#2E2532" stroke="#1F1722" strokeWidth="1.5" strokeLinejoin="round" />

        {/* Pointy jester ears */}
        <path
          d="M36 44 C25 26, 20 17, 21 13 C29 16, 42 25, 48 37 Z"
          fill="#2E2532"
          stroke="#1F1722"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M74 44 C85 26, 90 17, 89 13 C81 16, 68 25, 62 37 Z"
          fill="#2E2532"
          stroke="#1F1722"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Pink jester ear pom-poms */}
        <circle cx="20" cy="14" r="5" fill="#FF7AA2" stroke="#5C4033" strokeWidth="2.2" />
        <circle cx="90" cy="14" r="5" fill="#FF7AA2" stroke="#5C4033" strokeWidth="2.2" />

        {/* Body + dark plum/pink jester outfit */}
        <path
          d="M36 84 C36 73, 74 73, 74 84 L77 104 C77 106, 33 106, 33 104 Z"
          fill="#2E2532"
          stroke="#1F1722"
          strokeWidth="3"
        />
        {/* Scalloped jester collar */}
        <path
          d="M37 78 L46 86 L55 79 L64 86 L73 78 Z"
          fill="#E9D8FD"
          stroke="#5C4033"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="46" cy="86" r="2.2" fill="#FF7AA2" />
        <circle cx="64" cy="86" r="2.2" fill="#FF7AA2" />

        {/* Black jester hood */}
        <ellipse
          cx="55"
          cy="56"
          rx="27"
          ry="23.5"
          fill="#2E2532"
          stroke="#1F1722"
          strokeWidth="3.2"
        />

        {/* White inner face with signature widow's-peak dip */}
        <path
          d="M36 59 C36 45, 50 45, 55 51 C60 45, 74 45, 74 59 C74 71, 65 76, 55 76 C45 76, 36 71, 36 59 Z"
          fill="#FFFFFF"
          stroke="#1F1722"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Signature pink skull emblem on forehead */}
        <g transform="translate(55, 40)">
          <circle cx="0" cy="-1" r="5.5" fill="#FF7AA2" stroke="#1F1722" strokeWidth="1.6" />
          <rect x="-3.2" y="2.5" width="6.4" height="3.2" rx="1.2" fill="#FF7AA2" stroke="#1F1722" strokeWidth="1.4" />
          <circle cx="-2" cy="-1.2" r="1.2" fill="#2E2532" />
          <circle cx="2" cy="-1.2" r="1.2" fill="#2E2532" />
        </g>

        {/* Cheeky eyes + lashes */}
        {happy ? (
          <>
            <path d="M43 58 Q46 54 49 58" stroke="#2E2532" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M61 58 Q64 54 67 58" stroke="#2E2532" strokeWidth="2.6" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="46" cy="58" rx="2.9" ry="3.4" fill="#2E2532" />
            <path d="M42 54 L46 55.5" stroke="#2E2532" strokeWidth="2" strokeLinecap="round" />
            <ellipse cx="64" cy="58" rx="2.9" ry="3.4" fill="#2E2532" />
            <path d="M68 54 L64 55.5" stroke="#2E2532" strokeWidth="2" strokeLinecap="round" />
          </>
        )}

        {/* Pink cheeks & pink nose */}
        <ellipse cx="40.5" cy="63" rx="3.8" ry="2" fill="#FFB3C6" />
        <ellipse cx="69.5" cy="63" rx="3.8" ry="2" fill="#FFB3C6" />
        <ellipse cx="55" cy="61" rx="2.7" ry="1.9" fill="#FF7AA2" />

        {/* Playful Kuromi smirk */}
        <path
          d="M50 65.5 Q55 69 60 64.5"
          stroke="#2E2532"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (characterId === 'keropi') {
    // Keroppi: classic lime-green frog with big side-by-side eyes & red/white striped shirt
    return (
      <svg viewBox="0 0 110 110" className={className} fill="none" aria-hidden="true">
        {/* Body + white & red striped shirt */}
        <path
          d="M36 84 C36 74, 74 74, 74 84 L77 104 C77 106, 33 106, 33 104 Z"
          fill="#FFFFFF"
          stroke="#5C4033"
          strokeWidth="3"
        />
        <path d="M43 81 L43 104 M55 81 L55 104 M67 81 L67 104" stroke="#E0284F" strokeWidth="3" />
        {/* Red bow tie */}
        <path
          d="M49 77 L55 81 L49 85 Z M61 77 L55 81 L61 85 Z"
          fill="#E0284F"
          stroke="#5C4033"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Head */}
        <ellipse
          cx="55"
          cy="58"
          rx="27"
          ry="21"
          fill="#9EE493"
          stroke="#5C4033"
          strokeWidth="3.2"
        />
        {/* Big top frog eyes */}
        <circle cx="43" cy="37" r="10.5" fill="#FFFFFF" stroke="#5C4033" strokeWidth="3" />
        <circle cx="67" cy="37" r="10.5" fill="#FFFFFF" stroke="#5C4033" strokeWidth="3" />
        {happy ? (
          <>
            <path d="M40 38 Q43 34 46 38" stroke="#5C4033" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M64 38 Q67 34 70 38" stroke="#5C4033" strokeWidth="2.6" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="44.5" cy="37.5" r="4" fill="#5C4033" />
            <circle cx="43.5" cy="36" r="1.3" fill="#FFFFFF" />
            <circle cx="65.5" cy="37.5" r="4" fill="#5C4033" />
            <circle cx="64.5" cy="36" r="1.3" fill="#FFFFFF" />
          </>
        )}
        {/* Rosy cheeks */}
        <ellipse cx="37" cy="59" rx="5" ry="3" fill="#FF9EB5" />
        <ellipse cx="73" cy="59" rx="5" ry="3" fill="#FF9EB5" />
        {/* Classic V-shaped frog smile */}
        <path
          d="M44 59 L55 66 L66 59"
          stroke="#5C4033"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (characterId === 'pompom') {
    // Pompompurin: golden-yellow chubby puppy with iconic brown beret & caramel outfit
    return (
      <svg viewBox="0 0 110 110" className={className} fill="none" aria-hidden="true">
        {/* Floppy golden-yellow puppy ears */}
        <path
          d="M32 48 C17 49, 14 68, 22 75 C29 80, 35 67, 36 55 Z"
          fill="#FFE28A"
          stroke="#5C4033"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M78 48 C93 49, 96 68, 88 75 C81 80, 75 67, 74 55 Z"
          fill="#FFE28A"
          stroke="#5C4033"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Body + soft caramel café apron */}
        <path
          d="M35 84 C35 73, 75 73, 75 84 L79 104 C79 106, 31 106, 31 104 Z"
          fill="#FFE28A"
          stroke="#5C4033"
          strokeWidth="3"
        />
        <path
          d="M42 82 L68 82 L71 104 L39 104 Z"
          fill="#FFFDD0"
          stroke="#5C4033"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M47 78 Q55 85 63 78"
          stroke="#7F4F24"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Chubby butter-yellow head */}
        <ellipse
          cx="55"
          cy="58"
          rx="27"
          ry="23"
          fill="#FFE28A"
          stroke="#5C4033"
          strokeWidth="3.2"
        />
        {/* Signature dark-brown Pompompurin beret */}
        <path
          d="M35 39 C35 28, 75 28, 75 39 C75 43, 35 43, 35 39 Z"
          fill="#7F4F24"
          stroke="#5C4033"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <rect
          x="53"
          y="25"
          width="4"
          height="6"
          rx="2"
          fill="#7F4F24"
          stroke="#5C4033"
          strokeWidth="2"
        />
        {/* Eyes */}
        {happy ? (
          <>
            <path d="M42 56 Q45.5 52 49 56" stroke="#5C4033" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M61 56 Q64.5 52 68 56" stroke="#5C4033" strokeWidth="2.6" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="45.5" cy="56" r="2.9" fill="#5C4033" />
            <circle cx="64.5" cy="56" r="2.9" fill="#5C4033" />
          </>
        )}
        {/* Rosy cheeks */}
        <ellipse cx="38" cy="62" rx="4.4" ry="2.5" fill="#FFB3C6" opacity="0.85" />
        <ellipse cx="72" cy="62" rx="4.4" ry="2.5" fill="#FFB3C6" opacity="0.85" />
        {/* Tiny brown nose + 'w' smile */}
        <ellipse cx="55" cy="58" rx="3.1" ry="2.2" fill="#5C4033" />
        <path
          d="M49 62 Q52 66 55 61.5 Q58 66 61 62"
          stroke="#5C4033"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (characterId === 'pochacco') {
    // Pochacco: fluffy white puppy with floppy black ears, hair tufts & sporty red/mint vest
    return (
      <svg viewBox="0 0 110 110" className={className} fill="none" aria-hidden="true">
        {/* Floppy black puppy ears */}
        <path
          d="M32 45 C14 44, 11 66, 20 73 C27 77, 34 64, 34 52 Z"
          fill="#2E2532"
          stroke="#1F1722"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M78 45 C96 44, 99 66, 90 73 C83 77, 76 64, 76 52 Z"
          fill="#2E2532"
          stroke="#1F1722"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Body + mint & cherry sporty café vest */}
        <path
          d="M36 84 C36 73, 74 73, 74 84 L77 104 C77 106, 33 106, 33 104 Z"
          fill="#B8E0D2"
          stroke="#5C4033"
          strokeWidth="3"
        />
        <path
          d="M45 78 L55 89 L65 78"
          fill="#E0284F"
          stroke="#5C4033"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Fluffy white head */}
        <ellipse
          cx="55"
          cy="56"
          rx="25.5"
          ry="22.5"
          fill="#FFFFFF"
          stroke="#5C4033"
          strokeWidth="3.2"
        />
        {/* Iconic 3 black hair tufts on top */}
        <path
          d="M48 34 C46 27, 51 26, 53 33 C54 24, 59 24, 58 33 C62 27, 65 30, 61 35"
          stroke="#2E2532"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Eyes */}
        {happy ? (
          <>
            <path d="M42 54 Q45.5 50 49 54" stroke="#2E2532" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M61 54 Q64.5 50 68 54" stroke="#2E2532" strokeWidth="2.6" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="45.5" cy="54" r="2.8" fill="#2E2532" />
            <circle cx="64.5" cy="54" r="2.8" fill="#2E2532" />
          </>
        )}
        {/* Rosy cheeks */}
        <ellipse cx="38" cy="60" rx="4.2" ry="2.4" fill="#FFB3C6" opacity="0.85" />
        <ellipse cx="72" cy="60" rx="4.2" ry="2.4" fill="#FFB3C6" opacity="0.85" />
        {/* Round black puppy nose & happy smile */}
        <ellipse cx="55" cy="57" rx="3.4" ry="2.5" fill="#2E2532" />
        <path
          d="M50 63 Q55 67 60 63"
          stroke="#5C4033"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Tuxedosam: classic pastel blue penguin with sailor cap & red bow tie
  return (
    <svg viewBox="0 0 110 110" className={className} fill="none" aria-hidden="true">
      {/* Body */}
      <path
        d="M35 84 C35 72, 75 72, 75 84 L79 104 C79 106, 31 106, 31 104 Z"
        fill="#9CC7FF"
        stroke="#5C4033"
        strokeWidth="3"
      />
      <ellipse cx="55" cy="94" rx="14" ry="11" fill="#FFFFFF" />
      {/* Little flippers */}
      <ellipse cx="32" cy="86" rx="6" ry="9" transform="rotate(18 32 86)" fill="#9CC7FF" stroke="#5C4033" strokeWidth="2.8" />
      <ellipse cx="78" cy="86" rx="6" ry="9" transform="rotate(-18 78 86)" fill="#9CC7FF" stroke="#5C4033" strokeWidth="2.8" />
      {/* Head */}
      <ellipse
        cx="55"
        cy="56"
        rx="26"
        ry="24"
        fill="#9CC7FF"
        stroke="#5C4033"
        strokeWidth="3.2"
      />
      {/* White face heart-patch */}
      <path
        d="M37 57 C37 44, 52 44, 55 51 C58 44, 73 44, 73 57 C73 69, 64 74, 55 74 C46 74, 37 69, 37 57 Z"
        fill="#FFFFFF"
      />
      {/* Cute tilted sailor hat with blue band */}
      <g transform="rotate(-6 55 30)">
        <path
          d="M43 33 L67 33 L64 23 L46 23 Z"
          fill="#FFFFFF"
          stroke="#5C4033"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <line x1="44" y1="30" x2="66" y2="30" stroke="#4EA8DE" strokeWidth="2.6" />
      </g>
      {/* Eyes */}
      {happy ? (
        <>
          <path d="M43 56 Q46 52 49 56" stroke="#5C4033" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M61 56 Q64 52 67 56" stroke="#5C4033" strokeWidth="2.6" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="46" cy="56" r="2.8" fill="#5C4033" />
          <circle cx="64" cy="56" r="2.8" fill="#5C4033" />
        </>
      )}
      <ellipse cx="40" cy="62" rx="4" ry="2.3" fill="#FFD1DC" />
      <ellipse cx="70" cy="62" rx="4" ry="2.3" fill="#FFD1DC" />
      {/* Yellow beak */}
      <ellipse
        cx="55"
        cy="61"
        rx="5"
        ry="3.4"
        fill="#FFD166"
        stroke="#5C4033"
        strokeWidth="2.2"
      />
      {/* Red bow tie */}
      <path
        d="M49 77 L55 80 L49 83 Z M61 77 L55 80 L61 83 Z"
        fill="#E0284F"
        stroke="#5C4033"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
};
