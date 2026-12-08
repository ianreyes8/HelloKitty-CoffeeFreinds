import {
  CharacterDef,
  CharacterId,
  DecorId,
  DecorItemDef,
  IngredientDef,
  MilestoneDef,
  RecipeDef,
  SaveData,
} from './types';

export const INGREDIENTS: IngredientDef[] = [
  { id: 'masa', name: 'Masa', shortName: 'Masa', bgHex: '#FFF0C2' },
  { id: 'fresas', name: 'Fresas', shortName: 'Fresas', bgHex: '#FFD6E0' },
  { id: 'chocolate', name: 'Chocolate', shortName: 'Choco', bgHex: '#F3DFD3' },
  { id: 'leche', name: 'Leche', shortName: 'Leche', bgHex: '#F0F8FF' },
  { id: 'matcha', name: 'Té Matcha', shortName: 'Matcha', bgHex: '#E0F5DF' },
  { id: 'crema', name: 'Crema', shortName: 'Crema', bgHex: '#FFF8EC' },
];

export const RECIPES: RecipeDef[] = [
  {
    id: 'pastel_fresa',
    name: 'Pastel de Fresa',
    ingredients: ['masa', 'fresas', 'crema'],
    rewardCoins: 12,
    starter: true,
  },
  {
    id: 'matcha_latte',
    name: 'Matcha Latte',
    ingredients: ['leche', 'matcha'],
    rewardCoins: 8,
    starter: true,
  },
  {
    id: 'choco_cupcake',
    name: 'Cupcake Choco',
    ingredients: ['masa', 'chocolate', 'crema'],
    rewardCoins: 12,
    starter: true,
  },
  {
    id: 'leche_fresa',
    name: 'Batido de Fresa',
    ingredients: ['leche', 'fresas'],
    rewardCoins: 8,
    starter: true,
  },
  {
    id: 'tarta_choco',
    name: 'Tarta Choco-Fresa',
    ingredients: ['masa', 'chocolate', 'fresas'],
    rewardCoins: 16,
    unlockRequirementText: 'Amistad Nv. 2 o Día 2',
    starter: false,
  },
  {
    id: 'mousse_choco',
    name: 'Mousse Choco',
    ingredients: ['crema', 'chocolate', 'fresas'],
    rewardCoins: 18,
    unlockRequirementText: 'Amistad Nv. 2 o Día 2',
    starter: false,
  },
  {
    id: 'parfait_magico',
    name: 'Parfait Mágico',
    ingredients: ['fresas', 'matcha', 'crema'],
    rewardCoins: 20,
    unlockRequirementText: 'Amistad Nv. 3 o Día 3',
    starter: false,
  },
  {
    id: 'helado_fresa',
    name: 'Helado de Fresa',
    ingredients: ['fresas', 'leche', 'crema'],
    rewardCoins: 22,
    unlockRequirementText: 'Amistad Nv. 3 o Día 4',
    starter: false,
  },
];

export const MILESTONES: MilestoneDef[] = [
  {
    id: 'serve_5',
    title: 'Primera Tarde Dulce (5 pedidos)',
    target: 5,
    metric: 'totalServed',
    rewardCoins: 15,
  },
  {
    id: 'serve_15',
    title: 'Pastelera Estrella (15 pedidos)',
    target: 15,
    metric: 'totalServed',
    rewardCoins: 28,
  },
  {
    id: 'serve_35',
    title: 'Reina del Café (35 pedidos)',
    target: 35,
    metric: 'totalServed',
    rewardCoins: 50,
  },
  {
    id: 'hearts_10',
    title: 'Corazón Kawaii (15 corazones)',
    target: 15,
    metric: 'totalHearts',
    rewardCoins: 22,
  },
  {
    id: 'day_3',
    title: 'Completa el Día 3 en Niveles',
    target: 3,
    metric: 'highestDay',
    rewardCoins: 38,
  },
  {
    id: 'rush_6',
    title: 'Hora Pico: 6+ pedidos en 60s',
    target: 6,
    metric: 'bestRushServed',
    rewardCoins: 35,
  },
  {
    id: 'endless_10',
    title: 'Modo Infinito: 10+ pedidos',
    target: 10,
    metric: 'bestEndlessServed',
    rewardCoins: 42,
  },
];

export const CHARACTERS: Record<CharacterId, CharacterDef> = {
  mimi: {
    id: 'mimi',
    name: 'My Melody',
    speciesLabel: 'Conejita de Capucha Rosa',
    favoriteRecipe: 'pastel_fresa',
    giftName: 'Lazo de Fresa',
    giftUnlockLevel: 2,
    accentHex: '#FF9EB5',
  },
  pochin: {
    id: 'pochin',
    name: 'Cinnamoroll',
    speciesLabel: 'Perrito Nube',
    favoriteRecipe: 'leche_fresa',
    giftName: 'Rollito de Canela',
    giftUnlockLevel: 2,
    accentHex: '#8ECAE6',
  },
  kuromi: {
    id: 'kuromi',
    name: 'Kuromi',
    speciesLabel: 'Bufón Dark Kawaii',
    favoriteRecipe: 'choco_cupcake',
    giftName: 'Diadema Calavera',
    giftUnlockLevel: 2,
    accentHex: '#C8A2FF',
  },
  keropi: {
    id: 'keropi',
    name: 'Keroppi',
    speciesLabel: 'Ranita Feliz',
    favoriteRecipe: 'matcha_latte',
    giftName: 'Taza Hoja Verde',
    giftUnlockLevel: 2,
    accentHex: '#9DE0AD',
  },
  pingu: {
    id: 'pingu',
    name: 'Tuxedosam',
    speciesLabel: 'Pingüino Elegante',
    favoriteRecipe: 'helado_fresa',
    giftName: 'Corbatín Pastel',
    giftUnlockLevel: 2,
    accentHex: '#9CC7FF',
  },
  pompom: {
    id: 'pompom',
    name: 'Pompompurin',
    speciesLabel: 'Perrito Caramelo VIP',
    favoriteRecipe: 'tarta_choco',
    giftName: 'Boina Caramelo',
    giftUnlockLevel: 2,
    accentHex: '#FFD166',
    vipEligible: true,
  },
  pochacco: {
    id: 'pochacco',
    name: 'Pochacco',
    speciesLabel: 'Perrito Deportista VIP',
    favoriteRecipe: 'parfait_magico',
    giftName: 'Visera Pastel',
    giftUnlockLevel: 2,
    accentHex: '#B8E0D2',
    vipEligible: true,
  },
};

export const CHARACTER_LIST: CharacterDef[] = [
  CHARACTERS.mimi,
  CHARACTERS.pochin,
  CHARACTERS.kuromi,
  CHARACTERS.keropi,
  CHARACTERS.pingu,
  CHARACTERS.pompom,
  CHARACTERS.pochacco,
];

export const DECOR_ITEMS: DecorItemDef[] = [
  // Wallpapers
  {
    id: 'rosa',
    category: 'wallpaper',
    name: 'Papel Rosa Pastel',
    description: 'Rayas suaves color fresa y crema.',
    price: 0,
    swatchHex: '#FFD1DC',
  },
  {
    id: 'cielo',
    category: 'wallpaper',
    name: 'Cielo de Algodón',
    description: 'Azul cielo luminoso con nubecitas.',
    price: 45,
    swatchHex: '#CBEAFE',
  },
  {
    id: 'menta',
    category: 'wallpaper',
    name: 'Menta Macaron',
    description: 'Verde menta fresco de pastelería.',
    price: 70,
    swatchHex: '#CCF2DC',
  },
  {
    id: 'lavanda',
    category: 'wallpaper',
    name: 'Lavanda Soñada',
    description: 'Tono lila dulce con estrellitas.',
    price: 95,
    swatchHex: '#E5D4FF',
  },
  // Plants
  {
    id: 'ninguna',
    category: 'plant',
    name: 'Mostrador Despejado',
    description: 'Estilo minimalista y limpio.',
    price: 0,
    swatchHex: '#FFFDD0',
  },
  {
    id: 'tulipan',
    category: 'plant',
    name: 'Maceta Tulipán',
    description: 'Tulipanes rosas en maceta kawaii.',
    price: 40,
    swatchHex: '#FFB6C9',
  },
  {
    id: 'sakura',
    category: 'plant',
    name: 'Bonsái Sakura',
    description: 'Cerezos en flor para tu rincón.',
    price: 85,
    swatchHex: '#FF9BB8',
  },
  // Tables
  {
    id: 'madera',
    category: 'table',
    name: 'Mesas Miel',
    description: 'Madera cálida clásica de cafetería.',
    price: 0,
    swatchHex: '#E8B88A',
  },
  {
    id: 'vichy',
    category: 'table',
    name: 'Mantel Vichy Rosa',
    description: 'Cuadritos rosas estilo picnic.',
    price: 55,
    swatchHex: '#FFAFCC',
  },
  {
    id: 'nube',
    category: 'table',
    name: 'Mesas Nube Blanca',
    description: 'Acabado crema con ribete cereza.',
    price: 90,
    swatchHex: '#FFFFFF',
  },
  // Music
  {
    id: 'clasica',
    category: 'music',
    name: 'Caja Musical Suave',
    description: 'Melodía tranquila de mañana.',
    price: 0,
    swatchHex: '#FFE5B4',
  },
  {
    id: 'alegre',
    category: 'music',
    name: 'Melodía Fiesta Dulce',
    description: 'Ritmo más alegre y saltarín.',
    price: 60,
    swatchHex: '#FFD166',
  },
];

export const DEFAULT_OWNED_DECOR: DecorId[] = [
  'rosa',
  'ninguna',
  'madera',
  'clasica',
];

export const INITIAL_SAVE_DATA: SaveData = {
  coins: 15,
  totalServed: 0,
  totalHearts: 0,
  highestDay: 1,
  bestRushServed: 0,
  bestEndlessServed: 0,
  claimedMilestones: [],
  dailyQuests: {
    dateKey: '',
    quests: [],
  },
  dailyStreak: {
    count: 1,
    lastDateKey: '',
    claimedToday: false,
  },
  secretNoteRead: false,
  unlockedRecipes: ['pastel_fresa', 'matcha_latte', 'choco_cupcake', 'leche_fresa'],
  discoveredRecipes: [],
  friendships: {
    mimi: { points: 0, level: 1 },
    pochin: { points: 0, level: 1 },
    kuromi: { points: 0, level: 1 },
    keropi: { points: 0, level: 1 },
    pingu: { points: 0, level: 1 },
    pompom: { points: 0, level: 1 },
    pochacco: { points: 0, level: 1 },
  },
  ownedDecor: [...DEFAULT_OWNED_DECOR],
  equippedDecor: {
    wallpaper: 'rosa',
    plant: 'ninguna',
    table: 'madera',
    music: 'clasica',
  },
  muted: false,
};

export const FRIENDSHIP_PHRASES_BY_LEVEL: Record<number, string[]> = {
  1: [
    '¡Qué rico!',
    '¡Muchas gracias!',
    '¡Me encanta!',
    '¡Dulce y suave!',
  ],
  2: [
    '¡Esto sabe a magia!',
    '¡Siempre vengo feliz!',
    '¡Eres la mejor chef!',
    '¡Qué detalle tan lindo!',
  ],
  3: [
    '¡Eres mi mejor amiga!',
    '¡Tu café alegra mi día!',
    '¡Mi corazón hace bum!',
    '¡Un abrazo enorme!',
  ],
  4: [
    '¡Mejores amigos siempre!',
    '¡Nadie cocina como tú!',
    '¡Eres pura magia, Kitty!',
    '¡Mi lugar favorito!',
  ],
};

export const VIP_SURPRISE_PHRASES: string[] = [
  '¡Combo VIP perfecto!',
  '¡Propina doble para ti!',
  '¡El mejor café del mundo!',
];
