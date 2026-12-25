import type {
  CharacterId,
  CharacterMeta,
  ChildId,
  Expression,
  FamilyCharacterId,
  SpecialCharacterId,
} from '../types/arcade';

export const CHILD_IDS: ChildId[] = ['kennedy', 'eloa', 'pietro'];

export const PIETRO_FAMILY_IDS: FamilyCharacterId[] = [
  'vo',
  'pai',
  'vo_f',
  'tio_di',
  'mae',
  'dinda',
];

export const KE_FAMILY_IDS: FamilyCharacterId[] = [
  'ke_mae',
  'ke_dinda',
  'ke_tia_magda',
  'ke_vo',
  'ke_vo_m',
  'ke_pai',
];

export const ALL_FAMILY_IDS: FamilyCharacterId[] = [
  ...PIETRO_FAMILY_IDS,
  ...KE_FAMILY_IDS,
];

export const SPECIAL_IDS: SpecialCharacterId[] = [
  'unicornio',
  'barbie',
  'elsa',
  'sonic',
  'spiderman',
  'stitch',
  'steve',
  'cr7',
];

export const CHARACTERS: Record<CharacterId, CharacterMeta> = {
  kennedy: {
    id: 'kennedy',
    name: 'Kennedy',
    isChild: true,
    cost: 0,
    primaryColor: '#0EA5E9',
    secondaryColor: '#22C55E',
    accentColor: '#FACC15',
    emoji: '⚡',
    themeLabel: 'Raio Turbo',
    themeId: 'default',
  },
  eloa: {
    id: 'eloa',
    name: 'Eloa',
    isChild: true,
    cost: 0,
    primaryColor: '#EC4899',
    secondaryColor: '#38BDF8',
    accentColor: '#FDE047',
    emoji: '🌸',
    themeLabel: 'Doce Brilho',
    themeId: 'rosa',
  },
  pietro: {
    id: 'pietro',
    name: 'Pietro',
    isChild: true,
    cost: 0,
    primaryColor: '#EF4444',
    secondaryColor: '#2563EB',
    accentColor: '#FACC15',
    emoji: '🦸',
    themeLabel: 'Super Herói',
    themeId: 'cidade',
  },
  vo: {
    id: 'vo',
    name: 'Vô',
    isChild: false,
    exclusiveTo: 'pietro',
    cost: 90,
    primaryColor: '#64748B',
    secondaryColor: '#0EA5E9',
    accentColor: '#FACC15',
    emoji: '👴',
    themeLabel: 'Vô Turbo',
    themeId: 'default',
  },
  pai: {
    id: 'pai',
    name: 'Pai',
    isChild: false,
    exclusiveTo: 'pietro',
    cost: 140,
    primaryColor: '#1D4ED8',
    secondaryColor: '#EF4444',
    accentColor: '#FACC15',
    emoji: '👨',
    themeLabel: 'Pai Herói',
    themeId: 'cidade',
  },
  vo_f: {
    id: 'vo_f',
    name: 'Vó',
    isChild: false,
    exclusiveTo: 'pietro',
    cost: 80,
    primaryColor: '#EC4899',
    secondaryColor: '#A855F7',
    accentColor: '#FDE047',
    emoji: '👵',
    themeLabel: 'Doce Vó',
    themeId: 'rosa',
  },
  tio_di: {
    id: 'tio_di',
    name: 'Tio Di',
    isChild: false,
    exclusiveTo: 'pietro',
    cost: 110,
    primaryColor: '#16A34A',
    secondaryColor: '#FACC15',
    accentColor: '#FFFFFF',
    emoji: '🧔',
    themeLabel: 'Tio Craque',
    themeId: 'campo',
  },
  mae: {
    id: 'mae',
    name: 'Mãe',
    isChild: false,
    exclusiveTo: 'pietro',
    cost: 130,
    primaryColor: '#9333EA',
    secondaryColor: '#F472B6',
    accentColor: '#FDE047',
    emoji: '👩',
    themeLabel: 'Super Mãe',
    themeId: 'magico',
  },
  dinda: {
    id: 'dinda',
    name: 'Dinda',
    nameByPlayer: {
      kennedy: 'Tia Duda',
      eloa: 'Tia Duda',
      pietro: 'Dinda',
    },
    isChild: false,
    cost: 100,
    primaryColor: '#0284C7',
    secondaryColor: '#F59E0B',
    accentColor: '#FDE047',
    emoji: '🌟',
    themeLabel: 'Sol da Praia',
    themeId: 'praia',
  },
  ke_mae: {
    id: 'ke_mae',
    name: 'Mãe',
    isChild: false,
    exclusiveTo: ['kennedy', 'eloa'],
    cost: 130,
    primaryColor: '#EC4899',
    secondaryColor: '#A855F7',
    accentColor: '#FDE047',
    emoji: '👩',
    themeLabel: 'Super Mãe',
    themeId: 'magico',
  },
  ke_dinda: {
    id: 'ke_dinda',
    name: 'Dinda',
    isChild: false,
    exclusiveTo: ['kennedy', 'eloa'],
    cost: 110,
    primaryColor: '#0EA5E9',
    secondaryColor: '#6366F1',
    accentColor: '#FACC15',
    emoji: '💜',
    themeLabel: 'Dinda Estrela',
    themeId: 'velocidade',
  },
  ke_tia_magda: {
    id: 'ke_tia_magda',
    name: 'Tia Magda',
    isChild: false,
    exclusiveTo: ['kennedy', 'eloa'],
    cost: 95,
    primaryColor: '#F43F5E',
    secondaryColor: '#FB923C',
    accentColor: '#FDE047',
    emoji: '🌸',
    themeLabel: 'Doce Alegria',
    themeId: 'rosa',
  },
  ke_vo: {
    id: 'ke_vo',
    name: 'Vó',
    isChild: false,
    exclusiveTo: ['kennedy', 'eloa'],
    cost: 80,
    primaryColor: '#A855F7',
    secondaryColor: '#EC4899',
    accentColor: '#FFFFFF',
    emoji: '👵',
    themeLabel: 'Vó Querida',
    themeId: 'gelo',
  },
  ke_vo_m: {
    id: 'ke_vo_m',
    name: 'Vô',
    isChild: false,
    exclusiveTo: ['kennedy', 'eloa'],
    cost: 90,
    primaryColor: '#3B82F6',
    secondaryColor: '#64748B',
    accentColor: '#FACC15',
    emoji: '👴',
    themeLabel: 'Vô Amigo',
    themeId: 'default',
  },
  ke_pai: {
    id: 'ke_pai',
    name: 'Pai',
    isChild: false,
    exclusiveTo: ['kennedy', 'eloa'],
    cost: 140,
    primaryColor: '#16A34A',
    secondaryColor: '#0EA5E9',
    accentColor: '#FACC15',
    emoji: '👨',
    themeLabel: 'Pai Turbo',
    themeId: 'campo',
  },
  steve: {
    id: 'steve',
    name: 'Steve',
    isChild: false,
    cost: 480,
    primaryColor: '#16A34A',
    secondaryColor: '#06B6D4',
    accentColor: '#78350F',
    emoji: '⛏️',
    themeLabel: 'Mundo Pixel',
    themeId: 'minecraft',
  },
  cr7: {
    id: 'cr7',
    name: 'CR7',
    isChild: false,
    cost: 560,
    primaryColor: '#F59E0B',
    secondaryColor: '#16A34A',
    accentColor: '#FFFFFF',
    emoji: '⚽',
    themeLabel: 'Estádio #7',
    themeId: 'campo',
  },
  sonic: {
    id: 'sonic',
    name: 'Sonic',
    isChild: false,
    cost: 260,
    primaryColor: '#2563EB',
    secondaryColor: '#EF4444',
    accentColor: '#FACC15',
    emoji: '💨',
    themeLabel: 'Velocidade',
    themeId: 'velocidade',
  },
  spiderman: {
    id: 'spiderman',
    name: 'Homem-Aranha',
    isChild: false,
    cost: 320,
    primaryColor: '#DC2626',
    secondaryColor: '#1D4ED8',
    accentColor: '#FFFFFF',
    emoji: '🕸️',
    themeLabel: 'Cidade Teia',
    themeId: 'cidade',
  },
  barbie: {
    id: 'barbie',
    name: 'Barbie',
    isChild: false,
    cost: 150,
    primaryColor: '#EC4899',
    secondaryColor: '#F472B6',
    accentColor: '#FDE047',
    emoji: '💖',
    themeLabel: 'Mundo Rosa',
    themeId: 'rosa',
  },
  stitch: {
    id: 'stitch',
    name: 'Stitch',
    isChild: false,
    cost: 420,
    primaryColor: '#0284C7',
    secondaryColor: '#38BDF8',
    accentColor: '#F472B6',
    emoji: '🌺',
    themeLabel: 'Praia Tropical',
    themeId: 'praia',
  },
  elsa: {
    id: 'elsa',
    name: 'Elsa',
    isChild: false,
    cost: 190,
    primaryColor: '#38BDF8',
    secondaryColor: '#E0F2FE',
    accentColor: '#A5B4FC',
    emoji: '❄️',
    themeLabel: 'Reino de Gelo',
    themeId: 'gelo',
  },
  unicornio: {
    id: 'unicornio',
    name: 'Unicórnio',
    isChild: false,
    cost: 120,
    primaryColor: '#A855F7',
    secondaryColor: '#F472B6',
    accentColor: '#FDE047',
    emoji: '🦄',
    themeLabel: 'Arco-Íris',
    themeId: 'magico',
  },
};

export const CHARACTER_LIST: CharacterMeta[] = [
  ...CHILD_IDS.map((id) => CHARACTERS[id]),
  ...ALL_FAMILY_IDS.map((id) => CHARACTERS[id]),
  ...SPECIAL_IDS.map((id) => CHARACTERS[id]),
];

export function isChildCharacter(id: CharacterId): id is ChildId {
  return CHILD_IDS.includes(id as ChildId);
}

export function isFamilyCharacter(id: CharacterId): id is FamilyCharacterId {
  return ALL_FAMILY_IDS.includes(id as FamilyCharacterId);
}

export function hasFacePhoto(id: CharacterId): id is ChildId | FamilyCharacterId {
  return isChildCharacter(id) || isFamilyCharacter(id);
}

export function isCharacterAvailableForPlayer(id: CharacterId, player: ChildId): boolean {
  const meta = CHARACTERS[id];
  if (!meta) return false;
  if (!meta.exclusiveTo) return true;
  return Array.isArray(meta.exclusiveTo)
    ? meta.exclusiveTo.includes(player)
    : meta.exclusiveTo === player;
}

export function getFamilyCharactersForPlayer(player: ChildId): CharacterMeta[] {
  const ids =
    player === 'pietro' ? PIETRO_FAMILY_IDS : [...KE_FAMILY_IDS, 'dinda' as FamilyCharacterId];
  return ids.map((id) => CHARACTERS[id]);
}

export function getCharacterName(id: CharacterId, player?: ChildId): string {
  const meta = CHARACTERS[id];
  if (!meta) return id;
  if (player && meta.nameByPlayer?.[player]) {
    return meta.nameByPlayer[player]!;
  }
  return meta.name;
}

export function getShopCharactersForPlayer(player: ChildId): CharacterMeta[] {
  return CHARACTER_LIST.filter(
    (meta) => !meta.isChild && isCharacterAvailableForPlayer(meta.id, player)
  );
}

export function getFaceUrl(id: CharacterId, expression: Expression = 'feliz'): string | null {
  if (hasFacePhoto(id)) {
    return `/assets/rostos/${id}_${expression}.webp`;
  }
  // Personagens especiais usam ilustrações SVG/Canvas embutidas (evita 404 desnecessários)
  return null;
}

// Cache de imagens em memória com notificação reativa e retry suave
type ImageState = {
  img: HTMLImageElement;
  status: 'loading' | 'loaded' | 'failed';
  failedAt?: number;
};

const imageCache = new Map<string, ImageState>();
const imageListeners = new Map<string, Set<() => void>>();
const EXPRESSIONS: Expression[] = ['feliz', 'susto', 'derrota'];
const RETRY_COOLDOWN_MS = 4000;
let idlePreloadScheduled = false;

function getCacheKey(id: CharacterId, expression: Expression): string {
  return hasFacePhoto(id) ? `${id}_${expression}` : id;
}

function notifyImageListeners(key: string): void {
  const listeners = imageListeners.get(key);
  if (!listeners) return;
  listeners.forEach((cb) => cb());
}

export function subscribeImageStatus(
  id: CharacterId,
  expression: Expression,
  callback: () => void
): () => void {
  if (!hasFacePhoto(id)) return () => undefined;
  const key = getCacheKey(id, expression);
  let set = imageListeners.get(key);
  if (!set) {
    set = new Set();
    imageListeners.set(key, set);
  }
  set.add(callback);
  return () => {
    set?.delete(callback);
    if (set && set.size === 0) {
      imageListeners.delete(key);
    }
  };
}

export function isImageFailed(id: CharacterId, expression: Expression = 'feliz'): boolean {
  const entry = imageCache.get(getCacheKey(id, expression));
  if (!entry || entry.status !== 'failed') return false;
  // Permite tentar novamente se já passou o cooldown
  if (entry.failedAt && Date.now() - entry.failedAt > RETRY_COOLDOWN_MS) {
    return false;
  }
  return true;
}

export function isImageLoaded(id: CharacterId, expression: Expression = 'feliz'): boolean {
  const entry = imageCache.get(getCacheKey(id, expression));
  return Boolean(entry && entry.status === 'loaded' && entry.img.naturalWidth > 0);
}

function loadSingleImage(id: CharacterId, expression: Expression, highPriority = false): void {
  const url = getFaceUrl(id, expression);
  if (!url || typeof Image === 'undefined') return;
  const key = getCacheKey(id, expression);
  const existing = imageCache.get(key);

  if (existing) {
    if (existing.status === 'loaded' || existing.status === 'loading') return;
    if (existing.failedAt && Date.now() - existing.failedAt < RETRY_COOLDOWN_MS) return;
  }

  const img = new Image();
  img.decoding = 'async';
  if (highPriority) {
    (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = 'high';
  }

  const entry: ImageState = { img, status: 'loading' };
  imageCache.set(key, entry);

  img.onload = () => {
    if (img.naturalWidth > 0) {
      entry.status = 'loaded';
      // Pré-decodifica em segundo plano para evitar engasgo ao desenhar no canvas no iOS
      if (typeof img.decode === 'function') {
        img.decode().catch(() => undefined);
      }
    } else {
      entry.status = 'failed';
      entry.failedAt = Date.now();
    }
    notifyImageListeners(key);
  };
  img.onerror = () => {
    // Falha silenciosa: marca como failed temporariamente para usar fallback SVG/Canvas imediato
    entry.status = 'failed';
    entry.failedAt = Date.now();
    notifyImageListeners(key);
  };
  img.src = url;
}

function scheduleSecondaryExpressions(): void {
  if (idlePreloadScheduled || typeof window === 'undefined') return;
  idlePreloadScheduled = true;
  const run = () => {
    for (const id of CHILD_IDS) {
      loadSingleImage(id, 'susto', false);
      loadSingleImage(id, 'derrota', false);
    }
    for (const id of ALL_FAMILY_IDS) {
      loadSingleImage(id, 'feliz', false);
    }
  };
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(run, { timeout: 1800 });
  } else {
    window.setTimeout(run, 700);
  }
}

export function preloadCharacterImages(ids?: CharacterId[]): void {
  if (typeof Image === 'undefined') return;
  if (!ids) {
    // Prioriza as 3 fotos "feliz" usadas logo na primeira tela; carrega o resto em idle
    for (const id of CHILD_IDS) {
      loadSingleImage(id, 'feliz', true);
    }
    scheduleSecondaryExpressions();
    return;
  }

  for (const id of ids) {
    if (hasFacePhoto(id)) {
      for (const expr of EXPRESSIONS) {
        loadSingleImage(id, expr, expr === 'feliz');
      }
    }
  }
}

export function getCachedImage(id: CharacterId, expression: Expression): HTMLImageElement | null {
  if (!hasFacePhoto(id)) return null;
  const key = getCacheKey(id, expression);
  let entry = imageCache.get(key);
  if (
    (!entry || (entry.status === 'failed' && entry.failedAt && Date.now() - entry.failedAt > RETRY_COOLDOWN_MS)) &&
    typeof Image !== 'undefined'
  ) {
    loadSingleImage(id, expression);
    entry = imageCache.get(key);
  }
  if (entry && entry.status === 'loaded' && entry.img.naturalWidth > 0) {
    return entry.img;
  }
  // Para personagens com foto real, tenta cair para a expressão feliz se a solicitada ainda estiver carregando
  if (expression !== 'feliz') {
    const felizEntry = imageCache.get(`${id}_feliz`);
    if (felizEntry && felizEntry.status === 'loaded' && felizEntry.img.naturalWidth > 0) {
      return felizEntry.img;
    }
  }
  return null;
}

export interface DrawCharacterOptions {
  characterId: CharacterId;
  expression: Expression;
  x: number;
  y: number;
  size: number;
  angle?: number;
  animTime?: number;
  showBody?: boolean;
  capeColor?: string;
  facing?: 1 | -1;
}

function drawDizzyStars(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, t: number): void {
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const a = t * 5 + (i * Math.PI * 2) / 3;
    const sx = cx + Math.cos(a) * r;
    const sy = cy + Math.sin(a) * r * 0.36;
    drawMiniStar(ctx, sx, sy, r * 0.24, '#FDE047', '#F59E0B');
  }
  ctx.restore();
}

function drawMiniStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  fill: string,
  stroke?: string
): void {
  ctx.save();
  ctx.beginPath();
  const innerR = outerR * 0.45;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1, outerR * 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSweatDrop(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.4);
  ctx.quadraticCurveTo(x + r, y, x, y + r * 0.9);
  ctx.quadraticCurveTo(x - r, y, x, y - r * 1.4);
  ctx.fillStyle = '#7DD3FC';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(1.2, r * 0.28);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCartoonEyesAndMouth(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  expression: Expression,
  opts?: { eyeColor?: string; darkBg?: boolean; noseColor?: string }
): void {
  const eyeColor = opts?.eyeColor ?? '#1E293B';
  const strokeMain = opts?.darkBg ? '#FFFFFF' : '#1E293B';
  const eyeOffsetX = scale * 0.24;
  const eyeY = cy - scale * 0.06;

  // Bochechas rosadas
  ctx.fillStyle = 'rgba(244, 114, 182, 0.48)';
  ctx.beginPath();
  ctx.ellipse(cx - scale * 0.36, cy + scale * 0.14, scale * 0.11, scale * 0.07, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + scale * 0.36, cy + scale * 0.14, scale * 0.11, scale * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();

  if (expression === 'derrota') {
    // Olhos em X
    ctx.strokeStyle = strokeMain;
    ctx.lineWidth = Math.max(2, scale * 0.07);
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      const ex = cx + side * eyeOffsetX;
      const d = scale * 0.095;
      ctx.beginPath();
      ctx.moveTo(ex - d, eyeY - d);
      ctx.lineTo(ex + d, eyeY + d);
      ctx.moveTo(ex + d, eyeY - d);
      ctx.lineTo(ex - d, eyeY + d);
      ctx.stroke();
    }
    // Boca ondulada triste/engraçada
    ctx.beginPath();
    ctx.arc(cx, cy + scale * 0.34, scale * 0.16, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    return;
  }

  if (expression === 'susto') {
    // Olhos arregalados
    for (const side of [-1, 1]) {
      const ex = cx + side * eyeOffsetX;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = Math.max(1.5, scale * 0.045);
      ctx.beginPath();
      ctx.arc(ex, eyeY, scale * 0.145, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = eyeColor;
      ctx.beginPath();
      ctx.arc(ex, eyeY, scale * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
    // Boca em O
    ctx.fillStyle = '#991B1B';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = Math.max(1.5, scale * 0.045);
    ctx.beginPath();
    ctx.ellipse(cx, cy + scale * 0.28, scale * 0.11, scale * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    return;
  }

  // Feliz!
  for (const side of [-1, 1]) {
    const ex = cx + side * eyeOffsetX;
    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.arc(ex, eyeY, scale * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex - scale * 0.03, eyeY - scale * 0.035, scale * 0.035, 0, Math.PI * 2);
    ctx.fill();
  }

  if (opts?.noseColor) {
    ctx.fillStyle = opts.noseColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy + scale * 0.08, scale * 0.09, scale * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sorriso feliz aberto
  ctx.fillStyle = '#991B1B';
  ctx.strokeStyle = strokeMain;
  ctx.lineWidth = Math.max(1.6, scale * 0.05);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy + scale * 0.16, scale * 0.17, 0.15, Math.PI - 0.15);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F472B6';
  ctx.beginPath();
  ctx.arc(cx, cy + scale * 0.29, scale * 0.08, Math.PI, 0, true);
  ctx.fill();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawBodyAndLimbs(
  ctx: CanvasRenderingContext2D,
  opts: {
    size: number;
    animTime: number;
    shirtColor: string;
    pantsColor: string;
    shoeColor: string;
    capeColor?: string;
    skinColor?: string;
  }
): void {
  const { size, animTime, shirtColor, pantsColor, shoeColor, capeColor, skinColor = '#FDE2C8' } = opts;
  const swing = Math.sin(animTime * 11);
  const legA = swing * size * 0.12;
  const armA = -swing * size * 0.1;

  // Capa opcional voando atrás
  if (capeColor) {
    ctx.save();
    const wave = Math.sin(animTime * 14) * size * 0.06;
    ctx.beginPath();
    ctx.moveTo(-size * 0.12, size * 0.04);
    ctx.quadraticCurveTo(-size * 0.42, size * 0.18 + wave, -size * 0.56, size * 0.34 + wave * 1.4);
    ctx.lineTo(-size * 0.32, size * 0.42 - wave * 0.5);
    ctx.quadraticCurveTo(-size * 0.14, size * 0.3, -size * 0.02, size * 0.16);
    ctx.closePath();
    ctx.fillStyle = capeColor;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, size * 0.04);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Perninhas
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(2, size * 0.035);
  for (const side of [-1, 1]) {
    const offset = side === -1 ? legA : -legA;
    ctx.fillStyle = pantsColor;
    drawRoundedRect(
      ctx,
      side * size * 0.1 - size * 0.065 + offset * 0.25,
      size * 0.26,
      size * 0.13,
      size * 0.18,
      size * 0.05
    );
    ctx.fill();
    ctx.stroke();

    // Tênis colorido
    ctx.fillStyle = shoeColor;
    ctx.beginPath();
    ctx.ellipse(
      side * size * 0.1 + offset * 0.35 + size * 0.03,
      size * 0.44,
      size * 0.095,
      size * 0.055,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.stroke();
  }

  // Tronco / camiseta
  ctx.fillStyle = shirtColor;
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(2.5, size * 0.045);
  drawRoundedRect(ctx, -size * 0.21, size * 0.05, size * 0.42, size * 0.26, size * 0.1);
  ctx.fill();
  ctx.stroke();

  // Bracinhos
  for (const side of [-1, 1]) {
    const offset = side === -1 ? armA : -armA;
    ctx.save();
    ctx.translate(side * size * 0.2, size * 0.12);
    ctx.rotate(side * 0.45 + offset * 0.025);
    ctx.fillStyle = shirtColor;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, size * 0.032);
    drawRoundedRect(ctx, -size * 0.045, 0, size * 0.09, size * 0.16, size * 0.045);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.arc(0, size * 0.165, size * 0.048, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawSpecialIllustration(
  ctx: CanvasRenderingContext2D,
  id: SpecialCharacterId,
  expression: Expression,
  size: number,
  animTime: number,
  showBody: boolean,
  capeColor?: string
): void {
  const s = size;
  const headY = showBody ? -s * 0.16 : 0;
  const headR = showBody ? s * 0.29 : s * 0.4;
  const stickerW = Math.max(3, s * 0.055);

  ctx.save();
  // Sem shadowBlur por frame (muito custoso no iOS Safari)

  switch (id) {
    case 'steve': {
      if (showBody) {
        drawBodyAndLimbs(ctx, {
          size: s,
          animTime,
          shirtColor: '#06B6D4',
          pantsColor: '#1D4ED8',
          shoeColor: '#4B5563',
          capeColor: capeColor ?? '#16A34A',
          skinColor: '#E5B08B',
        });
      }
      // Cabeça quadrada pixel
      const hw = headR * 1.92;
      const hx = -hw / 2;
      const hy = headY - hw / 2;
      ctx.fillStyle = '#E5B08B';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = stickerW;
      drawRoundedRect(ctx, hx, hy, hw, hw, s * 0.04);
      ctx.fill();
      ctx.stroke();

      ctx.shadowColor = 'transparent';
      // Cabelo castanho em bloco
      ctx.fillStyle = '#5C3A21';
      ctx.fillRect(hx, hy, hw, hw * 0.3);
      ctx.fillRect(hx, hy, hw * 0.16, hw * 0.45);
      ctx.fillRect(hx + hw * 0.84, hy, hw * 0.16, hw * 0.45);

      // Olhos pixel / reativos
      const ey = headY + hw * 0.02;
      if (expression === 'derrota') {
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = Math.max(2, s * 0.045);
        for (const side of [-1, 1]) {
          const ex = side * hw * 0.2;
          const d = hw * 0.09;
          ctx.beginPath();
          ctx.moveTo(ex - d, ey - d);
          ctx.lineTo(ex + d, ey + d);
          ctx.moveTo(ex + d, ey - d);
          ctx.lineTo(ex - d, ey + d);
          ctx.stroke();
        }
        ctx.fillStyle = '#7C2D12';
        ctx.fillRect(-hw * 0.16, headY + hw * 0.24, hw * 0.32, hw * 0.08);
      } else if (expression === 'susto') {
        for (const side of [-1, 1]) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(side * hw * 0.2 - hw * 0.1, ey - hw * 0.08, hw * 0.2, hw * 0.16);
          ctx.fillStyle = '#3B82F6';
          ctx.fillRect(side * hw * 0.2 - hw * 0.045, ey - hw * 0.045, hw * 0.09, hw * 0.09);
        }
        ctx.fillStyle = '#451A03';
        ctx.fillRect(-hw * 0.1, headY + hw * 0.2, hw * 0.2, hw * 0.16);
      } else {
        for (const side of [-1, 1]) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(side * hw * 0.21 - hw * 0.09, ey - hw * 0.06, hw * 0.18, hw * 0.11);
          ctx.fillStyle = '#4338CA';
          ctx.fillRect(side * hw * 0.21 - hw * 0.03, ey - hw * 0.06, hw * 0.09, hw * 0.11);
        }
        // Narizinho e sorriso quadrado
        ctx.fillStyle = '#C9906B';
        ctx.fillRect(-hw * 0.09, headY + hw * 0.1, hw * 0.18, hw * 0.09);
        ctx.fillStyle = '#6B4226';
        ctx.fillRect(-hw * 0.18, headY + hw * 0.22, hw * 0.36, hw * 0.08);
        ctx.fillRect(-hw * 0.22, headY + hw * 0.18, hw * 0.06, hw * 0.08);
        ctx.fillRect(hw * 0.16, headY + hw * 0.18, hw * 0.06, hw * 0.08);
      }
      break;
    }

    case 'cr7': {
      if (showBody) {
        drawBodyAndLimbs(ctx, {
          size: s,
          animTime,
          shirtColor: '#FFFFFF',
          pantsColor: '#F1F5F9',
          shoeColor: '#F59E0B',
          capeColor,
          skinColor: '#E5B08B',
        });
        ctx.save();
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#D97706';
        ctx.font = `900 ${Math.round(s * 0.18)}px Fredoka, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('7', 0, s * 0.19);
        ctx.restore();
      }
      // Cabeça
      ctx.fillStyle = '#EAB892';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = stickerW;
      ctx.beginPath();
      ctx.arc(0, headY, headR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.shadowColor = 'transparent';
      // Cabelo estilizado com topete dourado-castanho
      ctx.fillStyle = '#291D16';
      ctx.beginPath();
      ctx.arc(0, headY - headR * 0.22, headR * 0.92, Math.PI * 0.95, Math.PI * 2.05);
      ctx.lineTo(headR * 0.65, headY - headR * 0.88);
      ctx.quadraticCurveTo(0, headY - headR * 1.25, -headR * 0.55, headY - headR * 0.65);
      ctx.closePath();
      ctx.fill();
      // Faixa dourada brilho
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.ellipse(headR * 0.12, headY - headR * 0.86, headR * 0.25, headR * 0.08, -0.3, 0, Math.PI * 2);
      ctx.fill();

      drawCartoonEyesAndMouth(ctx, 0, headY + headR * 0.08, headR * 1.15, expression, {
        eyeColor: '#291D16',
      });

      // Bola de futebol ao lado
      const bx = headR * 0.98;
      const by = showBody ? s * 0.34 + Math.abs(Math.sin(animTime * 8)) * -s * 0.08 : headY + headR * 0.68;
      const br = s * 0.12;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = Math.max(1.5, s * 0.025);
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(bx, by, br * 0.38, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'sonic': {
      // Espinhos azuis traseiros (atrás da cabeça)
      ctx.fillStyle = '#2563EB';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = stickerW;
      ctx.beginPath();
      ctx.moveTo(-headR * 0.2, headY - headR * 0.9);
      ctx.lineTo(-headR * 1.45, headY - headR * 0.55);
      ctx.lineTo(-headR * 0.85, headY - headR * 0.15);
      ctx.lineTo(-headR * 1.55, headY + headR * 0.15);
      ctx.lineTo(-headR * 0.82, headY + headR * 0.48);
      ctx.lineTo(-headR * 1.25, headY + headR * 0.85);
      ctx.lineTo(0, headY + headR * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (showBody) {
        drawBodyAndLimbs(ctx, {
          size: s,
          animTime,
          shirtColor: '#2563EB',
          pantsColor: '#2563EB',
          shoeColor: '#EF4444',
          capeColor: capeColor ?? '#38BDF8',
          skinColor: '#FFFFFF',
        });
        // Barriga bege + faixa branca nos tênis
        ctx.save();
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#FCD9B6';
        ctx.beginPath();
        ctx.ellipse(0, s * 0.19, s * 0.13, s * 0.11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Cabeça azul
      ctx.fillStyle = '#2563EB';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = stickerW;
      ctx.beginPath();
      ctx.arc(0, headY, headR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.shadowColor = 'transparent';
      // Orelhas pontudas
      for (const side of [-0.55, 0.35]) {
        ctx.fillStyle = '#2563EB';
        ctx.beginPath();
        ctx.moveTo(headR * (side - 0.18), headY - headR * 0.7);
        ctx.lineTo(headR * side, headY - headR * 1.25);
        ctx.lineTo(headR * (side + 0.25), headY - headR * 0.65);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FCD9B6';
        ctx.beginPath();
        ctx.moveTo(headR * (side - 0.08), headY - headR * 0.75);
        ctx.lineTo(headR * side, headY - headR * 1.08);
        ctx.lineTo(headR * (side + 0.12), headY - headR * 0.72);
        ctx.closePath();
        ctx.fill();
      }

      // Focinho bege
      ctx.fillStyle = '#FCD9B6';
      ctx.beginPath();
      ctx.ellipse(headR * 0.1, headY + headR * 0.32, headR * 0.68, headR * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();

      // Olhos conectados clássicos
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = Math.max(1.2, s * 0.02);
      ctx.beginPath();
      ctx.ellipse(-headR * 0.16, headY - headR * 0.06, headR * 0.28, headR * 0.35, -0.1, 0, Math.PI * 2);
      ctx.ellipse(headR * 0.26, headY - headR * 0.06, headR * 0.26, headR * 0.34, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (expression === 'derrota') {
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = Math.max(2, s * 0.045);
        for (const ex of [-headR * 0.14, headR * 0.24]) {
          const d = headR * 0.11;
          ctx.beginPath();
          ctx.moveTo(ex - d, headY - headR * 0.06 - d);
          ctx.lineTo(ex + d, headY - headR * 0.06 + d);
          ctx.moveTo(ex + d, headY - headR * 0.06 - d);
          ctx.lineTo(ex - d, headY - headR * 0.06 + d);
          ctx.stroke();
        }
      } else {
        const pr = expression === 'susto' ? headR * 0.08 : headR * 0.13;
        ctx.fillStyle = '#16A34A';
        ctx.beginPath();
        ctx.ellipse(-headR * 0.08, headY - headR * 0.03, pr, pr * 1.35, 0, 0, Math.PI * 2);
        ctx.ellipse(headR * 0.2, headY - headR * 0.03, pr, pr * 1.35, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(-headR * 0.07, headY - headR * 0.03, pr * 0.55, 0, Math.PI * 2);
        ctx.arc(headR * 0.21, headY - headR * 0.03, pr * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      // Narizinho e boca
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(headR * 0.14, headY + headR * 0.22, headR * 0.11, headR * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = Math.max(1.5, s * 0.03);
      if (expression === 'susto') {
        ctx.fillStyle = '#991B1B';
        ctx.beginPath();
        ctx.ellipse(headR * 0.12, headY + headR * 0.45, headR * 0.13, headR * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (expression === 'derrota') {
        ctx.beginPath();
        ctx.arc(headR * 0.12, headY + headR * 0.54, headR * 0.16, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(headR * 0.2, headY + headR * 0.34, headR * 0.22, 0.2, Math.PI * 0.85);
        ctx.stroke();
      }
      break;
    }

    case 'spiderman': {
      if (showBody) {
        drawBodyAndLimbs(ctx, {
          size: s,
          animTime,
          shirtColor: '#DC2626',
          pantsColor: '#1D4ED8',
          shoeColor: '#DC2626',
          capeColor,
          skinColor: '#DC2626',
        });
        ctx.save();
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#1D4ED8';
        ctx.fillRect(-s * 0.21, s * 0.12, s * 0.08, s * 0.18);
        ctx.fillRect(s * 0.13, s * 0.12, s * 0.08, s * 0.18);
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(0, s * 0.16, s * 0.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Máscara vermelha
      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = stickerW;
      ctx.beginPath();
      ctx.ellipse(0, headY, headR * 0.92, headR * 1.04, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.shadowColor = 'transparent';
      // Linhas de teia
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.lineWidth = Math.max(1, s * 0.02);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.moveTo(0, headY);
        ctx.lineTo(Math.cos(a) * headR * 0.9, headY + Math.sin(a) * headR);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, headY, headR * 0.45, headR * 0.52, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Olhos brancos angulares
      const eyeScale = expression === 'susto' ? 1.25 : 1;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * headR * 0.34, headY - headR * 0.02);
        ctx.scale(side * eyeScale, eyeScale);
        if (expression === 'derrota') {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = Math.max(2.2, s * 0.055);
          const d = headR * 0.18;
          ctx.beginPath();
          ctx.moveTo(-d, -d);
          ctx.lineTo(d, d);
          ctx.moveTo(d, -d);
          ctx.lineTo(-d, d);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#0F172A';
          ctx.lineWidth = Math.max(1.8, s * 0.045);
          ctx.beginPath();
          ctx.moveTo(-headR * 0.2, headR * 0.12);
          ctx.quadraticCurveTo(0, -headR * 0.35, headR * 0.28, -headR * 0.22);
          ctx.quadraticCurveTo(headR * 0.22, headR * 0.28, -headR * 0.2, headR * 0.12);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
      break;
    }

    case 'barbie': {
      // Cabelo loiro volumoso atrás
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = stickerW;
      ctx.beginPath();
      ctx.arc(0, headY - headR * 0.05, headR * 1.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-headR * 0.65, headY + headR * 0.72, headR * 0.42, headR * 0.65, -0.3, 0, Math.PI * 2);
      ctx.ellipse(headR * 0.65, headY + headR * 0.72, headR * 0.42, headR * 0.65, 0.3, 0, Math.PI * 2);
      ctx.fill();

      if (showBody) {
        drawBodyAndLimbs(ctx, {
          size: s,
          animTime,
          shirtColor: '#EC4899',
          pantsColor: '#F472B6',
          shoeColor: '#DB2777',
          capeColor: capeColor ?? '#FBCFE8',
          skinColor: '#FDE2C8',
        });
        // Saiote brilhante rosa
        ctx.save();
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#EC4899';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(2, s * 0.035);
        ctx.beginPath();
        ctx.moveTo(-s * 0.18, s * 0.22);
        ctx.lineTo(s * 0.18, s * 0.22);
        ctx.lineTo(s * 0.31, s * 0.42);
        ctx.lineTo(-s * 0.31, s * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Rosto
      ctx.fillStyle = '#FDE2C8';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(2, stickerW * 0.7);
      ctx.beginPath();
      ctx.arc(0, headY, headR * 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.shadowColor = 'transparent';
      // Franja loira glamourosa
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(0, headY - headR * 0.26, headR * 0.88, Math.PI, Math.PI * 2);
      ctx.fill();

      // Tiara / laço rosa brilhante
      ctx.fillStyle = '#EC4899';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1.5, s * 0.03);
      ctx.beginPath();
      ctx.moveTo(-headR * 0.48, headY - headR * 0.78);
      ctx.lineTo(-headR * 0.32, headY - headR * 1.18);
      ctx.lineTo(0, headY - headR * 0.92);
      ctx.lineTo(headR * 0.32, headY - headR * 1.18);
      ctx.lineTo(headR * 0.48, headY - headR * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawMiniStar(ctx, 0, headY - headR * 0.98, headR * 0.17, '#FDE047');

      drawCartoonEyesAndMouth(ctx, 0, headY + headR * 0.05, headR * 1.05, expression, {
        eyeColor: '#2563EB',
      });
      break;
    }

    case 'stitch': {
      // Orelhas grandes fofas com interior rosa
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * headR * 0.72, headY - headR * 0.38);
        ctx.rotate(side * 0.5);
        ctx.fillStyle = '#0284C7';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = stickerW;
        ctx.beginPath();
        ctx.ellipse(side * headR * 0.28, -headR * 0.18, headR * 0.7, headR * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#F472B6';
        ctx.beginPath();
        ctx.ellipse(side * headR * 0.3, -headR * 0.18, headR * 0.48, headR * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (showBody) {
        drawBodyAndLimbs(ctx, {
          size: s,
          animTime,
          shirtColor: '#0284C7',
          pantsColor: '#0284C7',
          shoeColor: '#0369A1',
          capeColor: capeColor ?? '#38BDF8',
          skinColor: '#7DD3FC',
        });
        ctx.save();
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#BAE6FD';
        ctx.beginPath();
        ctx.ellipse(0, s * 0.19, s * 0.15, s * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Cabeça azul fofa
      ctx.fillStyle = '#0284C7';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = stickerW;
      ctx.beginPath();
      ctx.ellipse(0, headY, headR * 1.05, headR * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.shadowColor = 'transparent';
      // Manchas claras ao redor dos olhos
      ctx.fillStyle = '#7DD3FC';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(side * headR * 0.36, headY - headR * 0.04, headR * 0.27, headR * 0.32, side * -0.15, 0, Math.PI * 2);
        ctx.fill();
      }

      // Olhos / expressões
      if (expression === 'derrota') {
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = Math.max(2, s * 0.05);
        for (const side of [-1, 1]) {
          const ex = side * headR * 0.36;
          const d = headR * 0.13;
          ctx.beginPath();
          ctx.moveTo(ex - d, headY - headR * 0.04 - d);
          ctx.lineTo(ex + d, headY - headR * 0.04 + d);
          ctx.moveTo(ex + d, headY - headR * 0.04 - d);
          ctx.lineTo(ex - d, headY - headR * 0.04 + d);
          ctx.stroke();
        }
      } else {
        for (const side of [-1, 1]) {
          const ex = side * headR * 0.36;
          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.ellipse(ex, headY - headR * 0.04, headR * (expression === 'susto' ? 0.15 : 0.18), headR * (expression === 'susto' ? 0.18 : 0.22), 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(ex - headR * 0.05, headY - headR * 0.12, headR * 0.06, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Nariz azul escuro grandinho
      ctx.fillStyle = '#1E3A8A';
      ctx.beginPath();
      ctx.ellipse(0, headY + headR * 0.1, headR * 0.2, headR * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Boca fofa
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = Math.max(1.5, s * 0.032);
      if (expression === 'susto') {
        ctx.fillStyle = '#991B1B';
        ctx.beginPath();
        ctx.ellipse(0, headY + headR * 0.42, headR * 0.16, headR * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (expression === 'derrota') {
        ctx.beginPath();
        ctx.arc(0, headY + headR * 0.52, headR * 0.2, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, headY + headR * 0.22, headR * 0.34, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
      break;
    }

    case 'elsa': {
      // Trança loira platinada caindo ao lado
      ctx.fillStyle = '#FEF9C3';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(2, stickerW * 0.7);
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(headR * 0.62 + i * headR * 0.08, headY + headR * (0.45 + i * 0.26), headR * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      if (showBody) {
        drawBodyAndLimbs(ctx, {
          size: s,
          animTime,
          shirtColor: '#38BDF8',
          pantsColor: '#BAE6FD',
          shoeColor: '#7DD3FC',
          capeColor: capeColor ?? '#E0F2FE',
          skinColor: '#FDE8E0',
        });
        ctx.save();
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#7DD3FC';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(2, s * 0.032);
        ctx.beginPath();
        ctx.moveTo(-s * 0.17, s * 0.22);
        ctx.lineTo(s * 0.17, s * 0.22);
        ctx.lineTo(s * 0.3, s * 0.42);
        ctx.lineTo(-s * 0.3, s * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        drawMiniStar(ctx, 0, s * 0.32, s * 0.055, '#FFFFFF');
        ctx.restore();
      }

      // Cabeça
      ctx.fillStyle = '#FDE8E0';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = stickerW;
      ctx.beginPath();
      ctx.arc(0, headY, headR * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.shadowColor = 'transparent';
      // Cabelo platinado
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.arc(0, headY - headR * 0.22, headR * 0.92, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();

      // Coroa de cristal de gelo
      ctx.fillStyle = '#7DD3FC';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1.5, s * 0.03);
      ctx.beginPath();
      ctx.moveTo(-headR * 0.44, headY - headR * 0.78);
      ctx.lineTo(-headR * 0.24, headY - headR * 1.15);
      ctx.lineTo(0, headY - headR * 1.32);
      ctx.lineTo(headR * 0.24, headY - headR * 1.15);
      ctx.lineTo(headR * 0.44, headY - headR * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawCartoonEyesAndMouth(ctx, 0, headY + headR * 0.06, headR * 1.08, expression, {
        eyeColor: '#0284C7',
      });
      break;
    }

    case 'unicornio': {
      // Crina arco-íris atrás
      const rainbow = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#38BDF8', '#A855F7'];
      ctx.shadowColor = 'transparent';
      rainbow.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(-headR * 0.7, headY - headR * 0.42 + i * headR * 0.22, headR * 0.28, 0, Math.PI * 2);
        ctx.fill();
      });

      if (showBody) {
        drawBodyAndLimbs(ctx, {
          size: s,
          animTime,
          shirtColor: '#FFFFFF',
          pantsColor: '#F5F3FF',
          shoeColor: '#FACC15',
          capeColor: capeColor ?? '#C084FC',
          skinColor: '#FFFFFF',
        });
      }

      // Cabeça branca fofinha
      ctx.shadowColor = 'rgba(15, 23, 42, 0.25)';
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E879F9';
      ctx.lineWidth = Math.max(2.5, stickerW * 0.8);
      ctx.beginPath();
      ctx.ellipse(0, headY, headR * 0.98, headR * 0.94, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.shadowColor = 'transparent';
      // Orelhas brancas com rosa
      for (const side of [-1, 1]) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(side * headR * 0.3, headY - headR * 0.72);
        ctx.lineTo(side * headR * 0.56, headY - headR * 1.24);
        ctx.lineTo(side * headR * 0.72, headY - headR * 0.62);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#F9A8D4';
        ctx.beginPath();
        ctx.moveTo(side * headR * 0.4, headY - headR * 0.75);
        ctx.lineTo(side * headR * 0.55, headY - headR * 1.08);
        ctx.lineTo(side * headR * 0.63, headY - headR * 0.68);
        ctx.closePath();
        ctx.fill();
      }

      // Chifre dourado mágico
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = Math.max(1.5, s * 0.025);
      ctx.beginPath();
      ctx.moveTo(-headR * 0.16, headY - headR * 0.76);
      ctx.lineTo(0, headY - headR * 1.56);
      ctx.lineTo(headR * 0.16, headY - headR * 0.76);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Estrelinhas mágicas ao lado
      drawMiniStar(ctx, headR * 0.95, headY - headR * 0.72, headR * 0.2, '#FDE047', '#F59E0B');
      drawMiniStar(ctx, -headR * 0.95, headY - headR * 0.85, headR * 0.15, '#F472B6');

      drawCartoonEyesAndMouth(ctx, 0, headY + headR * 0.08, headR * 1.1, expression, {
        eyeColor: '#7E22CE',
        noseColor: '#F472B6',
      });
      break;
    }
  }

  ctx.restore();
}

export function drawCharacterOnCanvas(
  ctx: CanvasRenderingContext2D,
  opts: DrawCharacterOptions
): void {
  const {
    characterId,
    expression,
    x,
    y,
    size,
    angle = 0,
    animTime = 0,
    showBody = true,
    capeColor,
    facing = 1,
  } = opts;

  const meta = CHARACTERS[characterId];
  const safeSize = Math.max(16, size);
  const stickerW = Math.max(3, safeSize * 0.065);

  ctx.save();
  ctx.translate(x, y);
  if (angle !== 0) ctx.rotate(angle);
  if (facing === -1) ctx.scale(-1, 1);

  if (hasFacePhoto(characterId)) {
    const headY = showBody ? -safeSize * 0.14 : 0;
    const headR = showBody ? safeSize * 0.34 : safeSize * 0.44;

    if (showBody) {
      drawBodyAndLimbs(ctx, {
        size: safeSize,
        animTime,
        shirtColor: meta.primaryColor,
        pantsColor: meta.secondaryColor,
        shoeColor: meta.accentColor,
        capeColor: capeColor ?? meta.secondaryColor,
      });
    }

    // Sombra adesivo leve (sem shadowBlur para manter 60fps no iOS)
    ctx.beginPath();
    ctx.arc(0, headY + Math.max(2, safeSize * 0.045), headR + stickerW, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
    ctx.fill();

    // Anel externo branco de adesivo
    ctx.beginPath();
    ctx.arc(0, headY, headR + stickerW, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    // Anel fino na cor do tema
    ctx.beginPath();
    ctx.arc(0, headY, headR + stickerW * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = meta.primaryColor;
    ctx.fill();

    // Rosto real recortado em círculo
    const img = getCachedImage(characterId, expression);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, headY, headR, 0, Math.PI * 2);
    ctx.clip();

    if (img) {
      // Crop cover alinhado levemente ao topo (center 25%) para preservar rosto/cabelo
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const diameter = headR * 2;
      const scale = Math.max(diameter / iw, diameter / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dy = headY - headR - (dh - diameter) * 0.25;
      ctx.drawImage(img, -dw / 2, dy, dw, dh);
    } else {
      // Fallback cartoon simpático com a inicial enquanto carrega
      ctx.fillStyle = '#FDE2C8';
      ctx.fillRect(-headR, headY - headR, headR * 2, headR * 2);
      drawCartoonEyesAndMouth(ctx, 0, headY + headR * 0.05, headR * 1.15, expression, {
        eyeColor: meta.primaryColor,
      });
      ctx.fillStyle = meta.primaryColor;
      ctx.font = `800 ${Math.round(headR * 0.48)}px Fredoka, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(meta.name[0], 0, headY - headR * 0.62);
    }
    ctx.restore();

    // Efeitos de reação extra para deixar super expressivo
    if (expression === 'susto') {
      drawSweatDrop(ctx, headR * 0.88, headY - headR * 0.48, Math.max(4, safeSize * 0.08));
    } else if (expression === 'derrota') {
      drawDizzyStars(ctx, 0, headY - headR - safeSize * 0.06, headR * 0.72, animTime);
    }
  } else {
    // Personagem especial (ilustração vetorial/canvas embutida)
    drawSpecialIllustration(ctx, characterId, expression, safeSize, animTime, showBody, capeColor);

    if (expression === 'susto') {
      drawSweatDrop(ctx, safeSize * 0.34, -safeSize * 0.32, Math.max(4, safeSize * 0.08));
    } else if (expression === 'derrota') {
      drawDizzyStars(ctx, 0, -safeSize * 0.5, safeSize * 0.25, animTime);
    }
  }

  ctx.restore();
}

function renderEyesSvg(expression: Expression, eyeColor = '#1E293B'): string {
  if (expression === 'derrota') {
    return `
      <g stroke="${eyeColor}" stroke-width="5" stroke-linecap="round">
        <line x1="34" y1="45" x2="46" y2="57"/><line x1="46" y1="45" x2="34" y2="57"/>
        <line x1="74" y1="45" x2="86" y2="57"/><line x1="86" y1="45" x2="74" y2="57"/>
      </g>
      <path d="M44 76 Q60 66 76 76" fill="none" stroke="${eyeColor}" stroke-width="4.5" stroke-linecap="round"/>
    `;
  }
  if (expression === 'susto') {
    return `
      <circle cx="40" cy="51" r="10" fill="#fff" stroke="#1E293B" stroke-width="2.5"/>
      <circle cx="80" cy="51" r="10" fill="#fff" stroke="#1E293B" stroke-width="2.5"/>
      <circle cx="40" cy="51" r="4" fill="${eyeColor}"/>
      <circle cx="80" cy="51" r="4" fill="${eyeColor}"/>
      <ellipse cx="60" cy="74" rx="8" ry="10" fill="#991B1B" stroke="#1E293B" stroke-width="2.5"/>
    `;
  }
  return `
    <circle cx="40" cy="51" r="6.5" fill="${eyeColor}"/>
    <circle cx="80" cy="51" r="6.5" fill="${eyeColor}"/>
    <circle cx="38" cy="48.5" r="2.3" fill="#fff"/>
    <circle cx="78" cy="48.5" r="2.3" fill="#fff"/>
    <circle cx="29" cy="63" r="6" fill="rgba(244,114,182,0.45)"/>
    <circle cx="91" cy="63" r="6" fill="rgba(244,114,182,0.45)"/>
    <path d="M45 67 Q60 83 75 67" fill="#991B1B" stroke="#1E293B" stroke-width="2.5" stroke-linecap="round"/>
  `;
}

export function getFallbackSvgMarkup(
  characterId: CharacterId,
  expression: Expression = 'feliz'
): string {
  const meta = CHARACTERS[characterId];
  let inner = '';

  switch (characterId) {
    case 'steve':
      inner = `
        <rect x="20" y="20" width="80" height="80" rx="8" fill="#E5B08B" stroke="#fff" stroke-width="6"/>
        <rect x="20" y="20" width="80" height="24" rx="4" fill="#5C3A21"/>
        <rect x="20" y="20" width="14" height="36" fill="#5C3A21"/>
        <rect x="86" y="20" width="14" height="36" fill="#5C3A21"/>
        ${
          expression === 'derrota'
            ? `<g stroke="#1E293B" stroke-width="5" stroke-linecap="round">
                 <line x1="34" y1="50" x2="46" y2="62"/><line x1="46" y1="50" x2="34" y2="62"/>
                 <line x1="74" y1="50" x2="86" y2="62"/><line x1="86" y1="50" x2="74" y2="62"/>
               </g>
               <rect x="46" y="74" width="28" height="8" fill="#6B4226"/>`
            : `<rect x="31" y="51" width="18" height="11" fill="#fff"/>
               <rect x="37" y="51" width="9" height="11" fill="#4338CA"/>
               <rect x="71" y="51" width="18" height="11" fill="#fff"/>
               <rect x="74" y="51" width="9" height="11" fill="#4338CA"/>
               <rect x="52" y="64" width="16" height="8" fill="#C9906B"/>
               <rect x="44" y="75" width="32" height="${expression === 'susto' ? 14 : 8}" fill="#6B4226"/>`
        }
      `;
      break;

    case 'cr7':
      inner = `
        <circle cx="60" cy="62" r="40" fill="#EAB892" stroke="#fff" stroke-width="6"/>
        <path d="M22 52 Q24 18 62 18 Q98 18 98 52 Q78 36 60 36 Q42 36 22 52Z" fill="#291D16"/>
        <ellipse cx="66" cy="24" rx="14" ry="5" fill="#FACC15" transform="rotate(-10 66 24)"/>
        ${renderEyesSvg(expression, '#291D16')}
        <circle cx="96" cy="92" r="14" fill="#fff" stroke="#1E293B" stroke-width="3"/>
        <circle cx="96" cy="92" r="5" fill="#1E293B"/>
      `;
      break;

    case 'sonic':
      inner = `
        <polygon points="48,22 6,34 32,54 4,70 36,84 22,102 68,90" fill="#2563EB" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
        <polygon points="34,30 42,6 56,28" fill="#2563EB" stroke="#fff" stroke-width="3"/>
        <polygon points="66,28 80,6 88,32" fill="#2563EB" stroke="#fff" stroke-width="3"/>
        <circle cx="62" cy="60" r="37" fill="#2563EB" stroke="#fff" stroke-width="5"/>
        <ellipse cx="64" cy="74" rx="26" ry="17" fill="#FCD9B6"/>
        <ellipse cx="52" cy="52" rx="12" ry="16" fill="#fff" stroke="#1E293B" stroke-width="2"/>
        <ellipse cx="72" cy="52" rx="11" ry="15" fill="#fff" stroke="#1E293B" stroke-width="2"/>
        ${
          expression === 'derrota'
            ? `<g stroke="#1E293B" stroke-width="4" stroke-linecap="round">
                 <line x1="46" y1="46" x2="58" y2="58"/><line x1="58" y1="46" x2="46" y2="58"/>
                 <line x1="67" y1="46" x2="77" y2="58"/><line x1="77" y1="46" x2="67" y2="58"/>
               </g>`
            : `<ellipse cx="55" cy="54" rx="5" ry="7.5" fill="#16A34A"/>
               <ellipse cx="70" cy="54" rx="5" ry="7.5" fill="#16A34A"/>
               <circle cx="55" cy="54" r="2.5" fill="#0F172A"/>
               <circle cx="70" cy="54" r="2.5" fill="#0F172A"/>`
        }
        <ellipse cx="63" cy="68" rx="6" ry="4" fill="#0F172A"/>
        <path d="${expression === 'susto' ? 'M56 79 A7 7 0 1 0 70 79 A7 7 0 1 0 56 79' : expression === 'derrota' ? 'M50 83 Q63 73 76 83' : 'M54 76 Q66 86 78 76'}" fill="${expression === 'susto' ? '#991B1B' : 'none'}" stroke="#0F172A" stroke-width="3" stroke-linecap="round"/>
      `;
      break;

    case 'spiderman':
      inner = `
        <ellipse cx="60" cy="60" rx="37" ry="42" fill="#DC2626" stroke="#fff" stroke-width="6"/>
        <g stroke="rgba(15,23,42,0.55)" stroke-width="2">
          <line x1="60" y1="18" x2="60" y2="102"/>
          <line x1="23" y1="60" x2="97" y2="60"/>
          <line x1="33" y1="30" x2="87" y2="90"/>
          <line x1="87" y1="30" x2="33" y2="90"/>
          <ellipse cx="60" cy="60" rx="20" ry="23" fill="none"/>
        </g>
        ${
          expression === 'derrota'
            ? `<g stroke="#fff" stroke-width="6" stroke-linecap="round">
                 <line x1="35" y1="48" x2="50" y2="63"/><line x1="50" y1="48" x2="35" y2="63"/>
                 <line x1="70" y1="48" x2="85" y2="63"/><line x1="85" y1="48" x2="70" y2="63"/>
               </g>`
            : `<path d="M32 62 Q40 36 55 44 Q52 70 32 62Z" fill="#fff" stroke="#0F172A" stroke-width="3"/>
               <path d="M88 62 Q80 36 65 44 Q68 70 88 62Z" fill="#fff" stroke="#0F172A" stroke-width="3"/>`
        }
      `;
      break;

    case 'barbie':
      inner = `
        <circle cx="60" cy="58" r="46" fill="#FACC15" stroke="#fff" stroke-width="5"/>
        <ellipse cx="32" cy="88" rx="18" ry="22" fill="#FACC15"/>
        <ellipse cx="88" cy="88" rx="18" ry="22" fill="#FACC15"/>
        <circle cx="60" cy="60" r="34" fill="#FDE2C8" stroke="#fff" stroke-width="4"/>
        <path d="M26 52 Q36 22 60 22 Q84 22 94 52 Q72 40 60 40 Q48 40 26 52Z" fill="#FDE047"/>
        <polygon points="40,30 47,12 60,24 73,12 80,30" fill="#EC4899" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
        ${renderEyesSvg(expression, '#2563EB')}
      `;
      break;

    case 'stitch':
      inner = `
        <ellipse cx="26" cy="40" rx="22" ry="12" transform="rotate(-35 26 40)" fill="#0284C7" stroke="#fff" stroke-width="5"/>
        <ellipse cx="26" cy="40" rx="14" ry="7" transform="rotate(-35 26 40)" fill="#F472B6"/>
        <ellipse cx="94" cy="40" rx="22" ry="12" transform="rotate(35 94 40)" fill="#0284C7" stroke="#fff" stroke-width="5"/>
        <ellipse cx="94" cy="40" rx="14" ry="7" transform="rotate(35 94 40)" fill="#F472B6"/>
        <ellipse cx="60" cy="64" rx="39" ry="34" fill="#0284C7" stroke="#fff" stroke-width="5"/>
        <ellipse cx="44" cy="58" rx="11" ry="13" fill="#7DD3FC"/>
        <ellipse cx="76" cy="58" rx="11" ry="13" fill="#7DD3FC"/>
        ${
          expression === 'derrota'
            ? `<g stroke="#0F172A" stroke-width="4.5" stroke-linecap="round">
                 <line x1="38" y1="52" x2="50" y2="64"/><line x1="50" y1="52" x2="38" y2="64"/>
                 <line x1="70" y1="52" x2="82" y2="64"/><line x1="82" y1="52" x2="70" y2="64"/>
               </g>`
            : `<ellipse cx="44" cy="58" rx="7" ry="9" fill="#0F172A"/><circle cx="42" cy="54" r="2.5" fill="#fff"/>
               <ellipse cx="76" cy="58" rx="7" ry="9" fill="#0F172A"/><circle cx="74" cy="54" r="2.5" fill="#fff"/>`
        }
        <ellipse cx="60" cy="68" rx="8" ry="6" fill="#1E3A8A"/>
        <path d="${expression === 'susto' ? 'M53 81 A7 8 0 1 0 67 81 A7 8 0 1 0 53 81' : expression === 'derrota' ? 'M46 84 Q60 76 74 84' : 'M43 75 Q60 90 77 75'}" fill="${expression === 'susto' ? '#991B1B' : 'none'}" stroke="#0F172A" stroke-width="3" stroke-linecap="round"/>
      `;
      break;

    case 'elsa':
      inner = `
        <circle cx="88" cy="76" r="10" fill="#FEF9C3" stroke="#fff" stroke-width="3"/>
        <circle cx="92" cy="88" r="9" fill="#FEF9C3" stroke="#fff" stroke-width="3"/>
        <circle cx="94" cy="99" r="8" fill="#FEF9C3" stroke="#fff" stroke-width="3"/>
        <circle cx="60" cy="60" r="37" fill="#FDE8E0" stroke="#fff" stroke-width="6"/>
        <path d="M23 50 Q28 18 60 18 Q92 18 97 50 Q78 36 60 36 Q42 36 23 50Z" fill="#FEF9C3"/>
        <polygon points="40,30 50,14 60,4 70,14 80,30" fill="#7DD3FC" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
        ${renderEyesSvg(expression, '#0284C7')}
      `;
      break;

    case 'unicornio':
      inner = `
        <circle cx="28" cy="44" r="12" fill="#EF4444"/>
        <circle cx="24" cy="58" r="12" fill="#FACC15"/>
        <circle cx="26" cy="72" r="12" fill="#22C55E"/>
        <circle cx="32" cy="84" r="12" fill="#A855F7"/>
        <polygon points="52,32 60,2 68,32" fill="#FACC15" stroke="#D97706" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="34,34 40,12 52,32" fill="#fff" stroke="#E879F9" stroke-width="2.5"/>
        <polygon points="86,34 80,12 68,32" fill="#fff" stroke="#E879F9" stroke-width="2.5"/>
        <ellipse cx="60" cy="64" rx="38" ry="34" fill="#fff" stroke="#E879F9" stroke-width="5"/>
        ${renderEyesSvg(expression, '#7E22CE')}
        <ellipse cx="60" cy="62" rx="5" ry="4" fill="#F472B6"/>
      `;
      break;

    default:
      // Fallback cartoon para crianças se o webp não carregar
      inner = `
        <circle cx="60" cy="60" r="42" fill="${meta.primaryColor}" stroke="#fff" stroke-width="6"/>
        <circle cx="60" cy="62" r="32" fill="#FDE2C8"/>
        ${renderEyesSvg(expression, meta.primaryColor)}
      `;
      break;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">${inner}</svg>`;
}

export function getFallbackSvgDataUri(
  characterId: CharacterId,
  expression: Expression = 'feliz'
): string {
  const svg = getFallbackSvgMarkup(characterId, expression);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
