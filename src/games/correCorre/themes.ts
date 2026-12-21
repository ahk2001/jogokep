import type { ThemeId } from '../../types/arcade';

export interface CorreCorreTheme {
  id: ThemeId;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  sunColor: string;
  sunGlow: string;
  cloudColor: string;
  cloudShadow: string;
  farMountain: string;
  farMountainCap?: string;
  midHill: string;
  midHillHighlight: string;
  grassTop: string;
  grassHighlight: string;
  grassLip: string;
  dirtA: string;
  dirtB: string;
  platformTop: string;
  platformBody: string;
  platformTrim: string;
  treeTrunk: string;
  treeLeafA: string;
  treeLeafB: string;
  ringColor: string;
  ringInner: string;
  ringLabel: 'anel' | 'estrela' | 'moeda';
  accentParticle: string;
  ambientType: 'none' | 'snow' | 'sparkle' | 'bubbles' | 'pixels' | 'confetti';
  decorStyle:
    | 'palm'
    | 'pixel'
    | 'stadium'
    | 'city'
    | 'candy'
    | 'beach'
    | 'ice'
    | 'rainbow'
    | 'greenhill';
  hazardLabelColor: string;
}

const THEMES: Record<ThemeId, CorreCorreTheme> = {
  // Base clássica Green Hill vibrante
  default: {
    id: 'default',
    skyTop: '#29b6f6',
    skyMid: '#73d6ff',
    skyBottom: '#d8f6ff',
    sunColor: '#ffe066',
    sunGlow: 'rgba(255, 224, 102, 0.35)',
    cloudColor: '#ffffff',
    cloudShadow: '#cfefff',
    farMountain: '#2e86de',
    midHill: '#27ae60',
    midHillHighlight: '#55efc4',
    grassTop: '#2ecc71',
    grassHighlight: '#7bed9f',
    grassLip: '#1e8449',
    dirtA: '#c47b34',
    dirtB: '#8e511e',
    platformTop: '#2ecc71',
    platformBody: '#b86f2d',
    platformTrim: '#1e8449',
    treeTrunk: '#8d5524',
    treeLeafA: '#27ae60',
    treeLeafB: '#55e082',
    ringColor: '#ffd43b',
    ringInner: '#ff922b',
    ringLabel: 'anel',
    accentParticle: '#ffe066',
    ambientType: 'sparkle',
    decorStyle: 'greenhill',
    hazardLabelColor: '#ffca28',
  },
  // Sonic — Green Hill clássico azul & verde super saturado
  velocidade: {
    id: 'velocidade',
    skyTop: '#0077ff',
    skyMid: '#38b6ff',
    skyBottom: '#b8f2ff',
    sunColor: '#fff176',
    sunGlow: 'rgba(255, 241, 118, 0.4)',
    cloudColor: '#ffffff',
    cloudShadow: '#bce8ff',
    farMountain: '#0056b3',
    midHill: '#199e44',
    midHillHighlight: '#4ef07c',
    grassTop: '#22c55e',
    grassHighlight: '#86efac',
    grassLip: '#15803d',
    dirtA: '#d97706',
    dirtB: '#92400e',
    platformTop: '#22c55e',
    platformBody: '#c26917',
    platformTrim: '#166534',
    treeTrunk: '#78350f',
    treeLeafA: '#16a34a',
    treeLeafB: '#4ade80',
    ringColor: '#facc15',
    ringInner: '#f97316',
    ringLabel: 'anel',
    accentParticle: '#38bdf8',
    ambientType: 'sparkle',
    decorStyle: 'palm',
    hazardLabelColor: '#facc15',
  },
  // Steve — Mundo Pixel / Minecraft
  minecraft: {
    id: 'minecraft',
    skyTop: '#4ea8de',
    skyMid: '#8ecae6',
    skyBottom: '#d9f2ff',
    sunColor: '#ffe066',
    sunGlow: 'rgba(255, 224, 102, 0.28)',
    cloudColor: '#f8fafc',
    cloudShadow: '#cbd5e1',
    farMountain: '#52796f',
    midHill: '#588157',
    midHillHighlight: '#a3b18a',
    grassTop: '#5cb85c',
    grassHighlight: '#8ee48e',
    grassLip: '#3d8b3d',
    dirtA: '#9b6b43',
    dirtB: '#7a5230',
    platformTop: '#5cb85c',
    platformBody: '#8a5a32',
    platformTrim: '#3d8b3d',
    treeTrunk: '#6c4727',
    treeLeafA: '#3b8c3b',
    treeLeafB: '#66c266',
    ringColor: '#f5d042',
    ringInner: '#d97706',
    ringLabel: 'moeda',
    accentParticle: '#4ade80',
    ambientType: 'pixels',
    decorStyle: 'pixel',
    hazardLabelColor: '#fbbf24',
  },
  // CR7 — Estádio & Campo de Futebol
  campo: {
    id: 'campo',
    skyTop: '#1d4ed8',
    skyMid: '#60a5fa',
    skyBottom: '#dbeafe',
    sunColor: '#fef08a',
    sunGlow: 'rgba(254, 240, 138, 0.35)',
    cloudColor: '#ffffff',
    cloudShadow: '#dbeafe',
    farMountain: '#334155',
    midHill: '#15803d',
    midHillHighlight: '#22c55e',
    grassTop: '#16a34a',
    grassHighlight: '#4ade80',
    grassLip: '#14532d',
    dirtA: '#15803d',
    dirtB: '#166534',
    platformTop: '#facc15',
    platformBody: '#1e3a8a',
    platformTrim: '#ffffff',
    treeTrunk: '#64748b',
    treeLeafA: '#f8fafc',
    treeLeafB: '#facc15',
    ringColor: '#fde047',
    ringInner: '#eab308',
    ringLabel: 'anel',
    accentParticle: '#facc15',
    ambientType: 'confetti',
    decorStyle: 'stadium',
    hazardLabelColor: '#facc15',
  },
  // Homem-Aranha — Cidade vibrante ao pôr do sol
  cidade: {
    id: 'cidade',
    skyTop: '#1e3a8a',
    skyMid: '#3b82f6',
    skyBottom: '#fca5a5',
    sunColor: '#fde047',
    sunGlow: 'rgba(251, 146, 60, 0.4)',
    cloudColor: '#fff1f2',
    cloudShadow: '#fbcfe8',
    farMountain: '#1e293b',
    midHill: '#334155',
    midHillHighlight: '#ef4444',
    grassTop: '#ef4444',
    grassHighlight: '#f87171',
    grassLip: '#991b1b',
    dirtA: '#475569',
    dirtB: '#334155',
    platformTop: '#ef4444',
    platformBody: '#1e3a8a',
    platformTrim: '#f8fafc',
    treeTrunk: '#1f2937',
    treeLeafA: '#dc2626',
    treeLeafB: '#3b82f6',
    ringColor: '#fbbf24',
    ringInner: '#f97316',
    ringLabel: 'anel',
    accentParticle: '#f87171',
    ambientType: 'sparkle',
    decorStyle: 'city',
    hazardLabelColor: '#fde047',
  },
  // Barbie — Mundo Rosa Brilhante
  rosa: {
    id: 'rosa',
    skyTop: '#f472b6',
    skyMid: '#f9a8d4',
    skyBottom: '#fff0f6',
    sunColor: '#fef08a',
    sunGlow: 'rgba(255, 255, 255, 0.5)',
    cloudColor: '#ffffff',
    cloudShadow: '#fce7f3',
    farMountain: '#ec4899',
    midHill: '#f472b6',
    midHillHighlight: '#fbcfe8',
    grassTop: '#ec4899',
    grassHighlight: '#f9a8d4',
    grassLip: '#be185d',
    dirtA: '#db2777',
    dirtB: '#be185d',
    platformTop: '#ffffff',
    platformBody: '#f472b6',
    platformTrim: '#db2777',
    treeTrunk: '#f9a8d4',
    treeLeafA: '#fb7185',
    treeLeafB: '#fde047',
    ringColor: '#fde047',
    ringInner: '#f472b6',
    ringLabel: 'estrela',
    accentParticle: '#ffffff',
    ambientType: 'sparkle',
    decorStyle: 'candy',
    hazardLabelColor: '#fde047',
  },
  // Stitch — Praia do Havaí / Tropical
  praia: {
    id: 'praia',
    skyTop: '#0284c7',
    skyMid: '#38bdf8',
    skyBottom: '#bae6fd',
    sunColor: '#fde047',
    sunGlow: 'rgba(253, 224, 71, 0.45)',
    cloudColor: '#ffffff',
    cloudShadow: '#e0f2fe',
    farMountain: '#0d9488',
    midHill: '#0ea5e9',
    midHillHighlight: '#7dd3fc',
    grassTop: '#10b981',
    grassHighlight: '#6ee7b7',
    grassLip: '#047857',
    dirtA: '#f59e0b',
    dirtB: '#d97706',
    platformTop: '#fde68a',
    platformBody: '#d97706',
    platformTrim: '#0ea5e9',
    treeTrunk: '#92400e',
    treeLeafA: '#16a34a',
    treeLeafB: '#4ade80',
    ringColor: '#facc15',
    ringInner: '#06b6d4',
    ringLabel: 'anel',
    accentParticle: '#38bdf8',
    ambientType: 'bubbles',
    decorStyle: 'beach',
    hazardLabelColor: '#fde047',
  },
  // Elsa — Reino de Gelo & Neve
  gelo: {
    id: 'gelo',
    skyTop: '#1e40af',
    skyMid: '#60a5fa',
    skyBottom: '#e0f2fe',
    sunColor: '#f0f9ff',
    sunGlow: 'rgba(224, 242, 254, 0.6)',
    cloudColor: '#f8fafc',
    cloudShadow: '#bae6fd',
    farMountain: '#3b82f6',
    farMountainCap: '#f8fafc',
    midHill: '#7dd3fc',
    midHillHighlight: '#f0f9ff',
    grassTop: '#f8fafc',
    grassHighlight: '#ffffff',
    grassLip: '#38bdf8',
    dirtA: '#0284c7',
    dirtB: '#0369a1',
    platformTop: '#f0f9ff',
    platformBody: '#38bdf8',
    platformTrim: '#0284c7',
    treeTrunk: '#64748b',
    treeLeafA: '#bae6fd',
    treeLeafB: '#f0f9ff',
    ringColor: '#fde047',
    ringInner: '#38bdf8',
    ringLabel: 'estrela',
    accentParticle: '#e0f2fe',
    ambientType: 'snow',
    decorStyle: 'ice',
    hazardLabelColor: '#fbbf24',
  },
  // Unicórnio — Vale Mágico Arco-Íris
  magico: {
    id: 'magico',
    skyTop: '#8b5cf6',
    skyMid: '#c4b5fd',
    skyBottom: '#fce7f3',
    sunColor: '#fef08a',
    sunGlow: 'rgba(254, 240, 138, 0.45)',
    cloudColor: '#ffffff',
    cloudShadow: '#ede9fe',
    farMountain: '#a78bfa',
    midHill: '#f472b6',
    midHillHighlight: '#fde047',
    grassTop: '#34d399',
    grassHighlight: '#a7f3d0',
    grassLip: '#059669',
    dirtA: '#a855f7',
    dirtB: '#7e22ce',
    platformTop: '#fde047',
    platformBody: '#c084fc',
    platformTrim: '#ec4899',
    treeTrunk: '#f9a8d4',
    treeLeafA: '#60a5fa',
    treeLeafB: '#f472b6',
    ringColor: '#fde047',
    ringInner: '#f472b6',
    ringLabel: 'estrela',
    accentParticle: '#fde047',
    ambientType: 'confetti',
    decorStyle: 'rainbow',
    hazardLabelColor: '#fde047',
  },
};

export function getCorreCorreTheme(themeId: ThemeId | undefined): CorreCorreTheme {
  if (!themeId) return THEMES.default;
  return THEMES[themeId] ?? THEMES.default;
}
