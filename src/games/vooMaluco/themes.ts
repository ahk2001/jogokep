export type VooThemeId =
  | 'default'
  | 'minecraft'
  | 'campo'
  | 'praia'
  | 'cidade'
  | 'rosa'
  | 'gelo'
  | 'magico'
  | 'velocidade';

export interface ObstacleRect {
  x: number;
  width: number;
  gapY: number; // centro da abertura
  gapHeight: number;
}

export interface ThemePalette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  groundTop: string;
  groundBottom: string;
  groundLine: string;
  coinColor: string;
  coinGlow: string;
  capeFallback: string;
  particleColors: string[];
  badgeBg: string;
  badgeText: string;
  accentLabel: string;
}

export function resolveThemeId(raw?: string): VooThemeId {
  switch (raw) {
    case 'minecraft':
    case 'campo':
    case 'praia':
    case 'cidade':
    case 'rosa':
    case 'gelo':
    case 'magico':
    case 'velocidade':
      return raw;
    default:
      return 'default';
  }
}

export function getThemePalette(themeId: VooThemeId): ThemePalette {
  switch (themeId) {
    case 'minecraft':
      return {
        skyTop: '#56b4ff',
        skyMid: '#8ad4ff',
        skyBottom: '#c9efff',
        groundTop: '#55b848',
        groundBottom: '#7c5333',
        groundLine: '#3c8532',
        coinColor: '#ffd633',
        coinGlow: 'rgba(255, 224, 71, 0.55)',
        capeFallback: '#22c55e',
        particleColors: ['#55b848', '#ffd633', '#38bdf8', '#ffffff'],
        badgeBg: 'rgba(34, 197, 94, 0.9)',
        badgeText: '#ffffff',
        accentLabel: 'Mundo Pixel',
      };
    case 'campo':
      return {
        skyTop: '#2563eb',
        skyMid: '#60a5fa',
        skyBottom: '#dbeafe',
        groundTop: '#22c55e',
        groundBottom: '#15803d',
        groundLine: '#ffffff',
        coinColor: '#facc15',
        coinGlow: 'rgba(250, 204, 21, 0.6)',
        capeFallback: '#f59e0b',
        particleColors: ['#facc15', '#ffffff', '#22c55e', '#38bdf8'],
        badgeBg: 'rgba(245, 158, 11, 0.92)',
        badgeText: '#1e1b4b',
        accentLabel: 'Estádio',
      };
    case 'praia':
      return {
        skyTop: '#0ea5e9',
        skyMid: '#38bdf8',
        skyBottom: '#fef08a',
        groundTop: '#fde047',
        groundBottom: '#f59e0b',
        groundLine: '#ffffff',
        coinColor: '#fbbf24',
        coinGlow: 'rgba(251, 191, 36, 0.6)',
        capeFallback: '#06b6d4',
        particleColors: ['#38bdf8', '#fde047', '#fb7185', '#ffffff'],
        badgeBg: 'rgba(14, 165, 233, 0.92)',
        badgeText: '#ffffff',
        accentLabel: 'Praia Tropical',
      };
    case 'cidade':
      return {
        skyTop: '#1e1b4b',
        skyMid: '#7c3aed',
        skyBottom: '#fb923c',
        groundTop: '#475569',
        groundBottom: '#1e293b',
        groundLine: '#f8fafc',
        coinColor: '#facc15',
        coinGlow: 'rgba(250, 204, 21, 0.6)',
        capeFallback: '#ef4444',
        particleColors: ['#ef4444', '#3b82f6', '#facc15', '#ffffff'],
        badgeBg: 'rgba(239, 68, 68, 0.92)',
        badgeText: '#ffffff',
        accentLabel: 'Cidade Herói',
      };
    case 'rosa':
      return {
        skyTop: '#f472b6',
        skyMid: '#fbcfe8',
        skyBottom: '#fef3c7',
        groundTop: '#ec4899',
        groundBottom: '#be185d',
        groundLine: '#fdf2f8',
        coinColor: '#fde047',
        coinGlow: 'rgba(253, 224, 71, 0.65)',
        capeFallback: '#ec4899',
        particleColors: ['#ec4899', '#fde047', '#f9a8d4', '#ffffff'],
        badgeBg: 'rgba(236, 72, 153, 0.92)',
        badgeText: '#ffffff',
        accentLabel: 'Mundo Rosa',
      };
    case 'gelo':
      return {
        skyTop: '#0284c7',
        skyMid: '#7dd3fc',
        skyBottom: '#e0f2fe',
        groundTop: '#e0f2fe',
        groundBottom: '#93c5fd',
        groundLine: '#ffffff',
        coinColor: '#fef08a',
        coinGlow: 'rgba(224, 242, 254, 0.85)',
        capeFallback: '#38bdf8',
        particleColors: ['#e0f2fe', '#7dd3fc', '#fef08a', '#ffffff'],
        badgeBg: 'rgba(14, 165, 233, 0.9)',
        badgeText: '#ffffff',
        accentLabel: 'Reino de Gelo',
      };
    case 'magico':
      return {
        skyTop: '#8b5cf6',
        skyMid: '#f0abfc',
        skyBottom: '#bae6fd',
        groundTop: '#f5d0fe',
        groundBottom: '#c084fc',
        groundLine: '#ffffff',
        coinColor: '#fde047',
        coinGlow: 'rgba(253, 224, 71, 0.7)',
        capeFallback: '#c084fc',
        particleColors: ['#f472b6', '#facc15', '#38bdf8', '#a78bfa', '#34d399'],
        badgeBg: 'rgba(168, 85, 247, 0.92)',
        badgeText: '#ffffff',
        accentLabel: 'Arco-Íris',
      };
    case 'velocidade':
      return {
        skyTop: '#0c4a6e',
        skyMid: '#0284c7',
        skyBottom: '#38bdf8',
        groundTop: '#2563eb',
        groundBottom: '#1e3a8a',
        groundLine: '#facc15',
        coinColor: '#facc15',
        coinGlow: 'rgba(250, 204, 21, 0.75)',
        capeFallback: '#2563eb',
        particleColors: ['#facc15', '#38bdf8', '#ef4444', '#ffffff'],
        badgeBg: 'rgba(37, 99, 235, 0.92)',
        badgeText: '#facc15',
        accentLabel: 'Turbo Azul',
      };
    default:
      return {
        skyTop: '#38bdf8',
        skyMid: '#7dd3fc',
        skyBottom: '#fef9c3',
        groundTop: '#4ade80',
        groundBottom: '#16a34a',
        groundLine: '#ffffff',
        coinColor: '#facc15',
        coinGlow: 'rgba(250, 204, 21, 0.65)',
        capeFallback: '#f43f5e',
        particleColors: ['#facc15', '#f472b6', '#4ade80', '#38bdf8', '#ffffff'],
        badgeBg: 'rgba(14, 165, 233, 0.9)',
        badgeText: '#ffffff',
        accentLabel: 'Parque Feliz',
      };
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawFluffyCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  color: string,
  outlineColor?: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.arc(24, -8, 28, 0, Math.PI * 2);
  ctx.arc(54, 0, 22, 0, Math.PI * 2);
  ctx.arc(26, 8, 22, 0, Math.PI * 2);
  ctx.fill();
  if (outlineColor) {
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number,
  color: string,
  strokeColor?: string
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerR);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export function drawThemeBackground(
  ctx: CanvasRenderingContext2D,
  themeId: VooThemeId,
  width: number,
  height: number,
  groundHeight: number,
  scroll: number,
  time: number
) {
  const palette = getThemePalette(themeId);
  const horizonY = height - groundHeight;

  ctx.save();

  // Céu em gradiente (com margem extra para não expor bordas durante screen shake)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  skyGrad.addColorStop(0, palette.skyTop);
  skyGrad.addColorStop(0.58, palette.skyMid);
  skyGrad.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-24, -24, width + 48, horizonY + 48);

  // Elementos específicos de cada tema no céu e parallax
  switch (themeId) {
    case 'minecraft': {
      // Sol quadrado pixel
      const sunX = width * 0.8;
      const sunY = height * 0.16;
      ctx.fillStyle = 'rgba(255, 241, 118, 0.32)';
      ctx.fillRect(sunX - 46, sunY - 46, 92, 92);
      ctx.fillStyle = '#fff59d';
      ctx.fillRect(sunX - 32, sunY - 32, 64, 64);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.strokeRect(sunX - 32, sunY - 32, 64, 64);

      // Nuvens quadradas em parallax
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      const cloudStep = 260;
      const cloudCount = Math.ceil(width / cloudStep) + 2;
      for (let i = 0; i < cloudCount; i++) {
        const cx = ((i * cloudStep - scroll * 0.2) % (cloudCount * cloudStep) + cloudCount * cloudStep) % (cloudCount * cloudStep) - 120;
        const cy = 62 + (i % 3) * 44;
        ctx.fillRect(cx, cy, 86, 22);
        ctx.fillRect(cx + 18, cy - 16, 48, 18);
      }

      // Colinas em blocos
      const blockW = 48;
      const cols = Math.ceil(width / blockW) + 2;
      const offset = (scroll * 0.32) % blockW;
      for (let i = 0; i < cols; i++) {
        const worldIdx = Math.floor((scroll * 0.32) / blockW) + i;
        const hillH = 44 + ((Math.abs(worldIdx * 37) % 4) * 24);
        const bx = i * blockW - offset;
        ctx.fillStyle = '#78b85c';
        ctx.fillRect(bx, horizonY - hillH, blockW + 1, hillH);
        ctx.fillStyle = '#5a9440';
        ctx.fillRect(bx, horizonY - hillH, blockW + 1, 10);
      }
      break;
    }

    case 'campo': {
      // Refletores de estádio
      for (let i = 0; i < 2; i++) {
        const lx = i === 0 ? width * 0.16 : width * 0.84;
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.beginPath();
        ctx.moveTo(lx - 14, 0);
        ctx.lineTo(lx + 14, 0);
        ctx.lineTo(lx + 120, horizonY);
        ctx.lineTo(lx - 120, horizonY);
        ctx.closePath();
        ctx.fill();
      }
      // Nuvens suaves
      const cStep = 280;
      const cCount = Math.ceil(width / cStep) + 2;
      for (let i = 0; i < cCount; i++) {
        const cx = ((i * cStep - scroll * 0.18) % (cCount * cStep) + cCount * cStep) % (cCount * cStep) - 100;
        drawFluffyCloud(ctx, cx, 78 + (i % 2) * 38, 0.9, 'rgba(255,255,255,0.75)');
      }
      // Arquibancada distante
      const standH = Math.min(110, height * 0.18);
      const standY = horizonY - standH;
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(0, standY, width, standH);
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(0, standY, width, 16);
      // Pontinhos coloridos da torcida em parallax
      const fanStep = 18;
      const fOffset = (scroll * 0.25) % fanStep;
      const fanColors = ['#facc15', '#ef4444', '#ffffff', '#38bdf8', '#22c55e', '#f97316'];
      for (let row = 0; row < 4; row++) {
        for (let i = -1; i < Math.ceil(width / fanStep) + 1; i++) {
          const idx = Math.floor((scroll * 0.25) / fanStep) + i + row * 17;
          ctx.fillStyle = fanColors[Math.abs(idx) % fanColors.length];
          const bounce = Math.sin(time * 5 + idx) * 2;
          ctx.beginPath();
          ctx.arc(i * fanStep - fOffset + 9, standY + 28 + row * 18 + bounce, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'praia': {
      // Sol tropical brilhante
      const sunX = width * 0.78;
      const sunY = height * 0.22;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 120);
      sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
      sunGlow.addColorStop(0.45, 'rgba(251, 191, 36, 0.35)');
      sunGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
      ctx.fill();

      // Nuvens tropicais
      const cStep = 260;
      const cCount = Math.ceil(width / cStep) + 2;
      for (let i = 0; i < cCount; i++) {
        const cx = ((i * cStep - scroll * 0.16) % (cCount * cStep) + cCount * cStep) % (cCount * cStep) - 100;
        drawFluffyCloud(ctx, cx, 72 + (i % 3) * 32, 0.85, 'rgba(255,255,255,0.85)');
      }

      // Mar azul com ondinhas
      const seaY = horizonY - Math.min(92, height * 0.15);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, seaY, width, horizonY - seaY);
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      for (let x = 0; x <= width + 24; x += 24) {
        const y = seaY + 18 + Math.sin(x * 0.03 + time * 3 + scroll * 0.01) * 6;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, horizonY);
      ctx.closePath();
      ctx.fill();
      // Espuma branca
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let x = 0; x <= width + 24; x += 24) {
        const y = seaY + 18 + Math.sin(x * 0.03 + time * 3 + scroll * 0.01) * 6;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      break;
    }

    case 'cidade': {
      // Estrelinhas no topo da noite urbana
      for (let i = 0; i < 20; i++) {
        const sx = (i * 97) % width;
        const sy = 20 + ((i * 53) % Math.max(80, horizonY * 0.35));
        const alpha = 0.4 + 0.5 * Math.sin(time * 2.5 + i);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
        ctx.fillRect(sx, sy, 3, 3);
      }
      // Lua suave
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(width * 0.82, height * 0.16, 28, 0, Math.PI * 2);
      ctx.fill();
      // Silhueta de prédios ao fundo
      const bW = 72;
      const count = Math.ceil(width / bW) + 2;
      const off = (scroll * 0.25) % bW;
      for (let i = 0; i < count; i++) {
        const idx = Math.floor((scroll * 0.25) / bW) + i;
        const bH = 90 + (Math.abs(idx * 53) % 5) * 34;
        const bx = i * bW - off;
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(30, 27, 75, 0.72)' : 'rgba(49, 46, 129, 0.65)';
        ctx.fillRect(bx, horizonY - bH, bW - 4, bH);
        // Janelas amarelas
        ctx.fillStyle = 'rgba(253, 224, 71, 0.55)';
        for (let wy = horizonY - bH + 14; wy < horizonY - 18; wy += 20) {
          for (let wx = bx + 10; wx < bx + bW - 18; wx += 18) {
            if ((Math.abs(idx + wx + wy) % 3) !== 0) {
              ctx.fillRect(wx, wy, 9, 10);
            }
          }
        }
      }
      break;
    }

    case 'rosa': {
      // Nuvens doces cor-de-rosa
      const cStep = 240;
      const cCount = Math.ceil(width / cStep) + 2;
      for (let i = 0; i < cCount; i++) {
        const cx = ((i * cStep - scroll * 0.2) % (cCount * cStep) + cCount * cStep) % (cCount * cStep) - 100;
        drawFluffyCloud(ctx, cx, 78 + (i % 3) * 42, 0.95, 'rgba(255, 240, 246, 0.92)', 'rgba(244, 114, 182, 0.35)');
      }
      // Estrelinhas/brilhos flutuantes
      for (let i = 0; i < 14; i++) {
        const sx = ((i * 113 - scroll * 0.14) % width + width) % width;
        const sy = 50 + ((i * 71) % Math.max(100, horizonY - 100));
        const s = 5 + Math.sin(time * 4 + i) * 3;
        drawStar(ctx, sx, sy, 4, s + 2, s * 0.38, 'rgba(255, 255, 255, 0.85)');
      }
      // Castelo/colinas rosa pastel ao fundo
      ctx.fillStyle = 'rgba(244, 114, 182, 0.32)';
      const hillStep = 220;
      const hOff = (scroll * 0.22) % hillStep;
      for (let i = -1; i < Math.ceil(width / hillStep) + 2; i++) {
        ctx.beginPath();
        ctx.arc(i * hillStep - hOff + 110, horizonY + 10, 120, Math.PI, 0);
        ctx.fill();
      }
      break;
    }

    case 'gelo': {
      // Aurora boreal sutil
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = '#a5f3fc';
      ctx.lineWidth = 36;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 32) {
        const y = height * 0.2 + Math.sin(x * 0.008 + time * 1.1) * 28;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Montanhas de cristal nevadas
      const mStep = 210;
      const mScroll = scroll * 0.24;
      const mBase = Math.floor(mScroll / mStep);
      const mOff = mScroll - mBase * mStep;
      for (let i = -1; i < Math.ceil(width / mStep) + 2; i++) {
        const worldIdx = mBase + i;
        const mx = i * mStep - mOff;
        const mH = 120 + (Math.abs(worldIdx * 41) % 3) * 32;
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.moveTo(mx, horizonY);
        ctx.lineTo(mx + mStep * 0.5, horizonY - mH);
        ctx.lineTo(mx + mStep, horizonY);
        ctx.closePath();
        ctx.fill();
        // Pico branco de neve
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(mx + mStep * 0.5, horizonY - mH);
        ctx.lineTo(mx + mStep * 0.34, horizonY - mH * 0.62);
        ctx.lineTo(mx + mStep * 0.5, horizonY - mH * 0.52);
        ctx.lineTo(mx + mStep * 0.66, horizonY - mH * 0.62);
        ctx.closePath();
        ctx.fill();
      }

      // Flocos de neve caindo suavemente
      for (let i = 0; i < 36; i++) {
        const fx = ((i * 89 - scroll * 0.35 + Math.sin(time + i) * 20) % width + width) % width;
        const fy = ((i * 57 + time * (45 + (i % 4) * 14)) % horizonY);
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.beginPath();
        ctx.arc(fx, fy, 2 + (i % 3) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'magico': {
      // Arco-íris gigante no fundo
      const rbX = width * 0.5;
      const rbY = horizonY + 40;
      const rbColors = ['#f87171', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#a78bfa'];
      const baseR = Math.min(width, height) * 0.52;
      ctx.save();
      ctx.globalAlpha = 0.42;
      rbColors.forEach((col, idx) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(rbX, rbY, baseR - idx * 14, Math.PI, 0);
        ctx.stroke();
      });
      ctx.restore();

      // Nuvens doces e estrelas cintilantes
      const cStep = 250;
      const cCount = Math.ceil(width / cStep) + 2;
      for (let i = 0; i < cCount; i++) {
        const cx = ((i * cStep - scroll * 0.2) % (cCount * cStep) + cCount * cStep) % (cCount * cStep) - 100;
        drawFluffyCloud(ctx, cx, 75 + (i % 3) * 38, 0.9, 'rgba(255,255,255,0.9)');
      }
      for (let i = 0; i < 16; i++) {
        const sx = ((i * 107 - scroll * 0.16) % width + width) % width;
        const sy = 36 + ((i * 61) % Math.max(90, horizonY - 80));
        const r = 4 + Math.abs(Math.sin(time * 3 + i)) * 5;
        drawStar(ctx, sx, sy, 5, r, r * 0.45, '#fef08a');
      }
      break;
    }

    case 'velocidade': {
      // Linhas cinéticas de velocidade no céu
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 10; i++) {
        const ly = 35 + ((i * 67) % Math.max(100, horizonY - 40));
        const len = 70 + (i % 3) * 45;
        const lx = ((i * 190 - scroll * 1.15) % (width + len) + (width + len)) % (width + len) - len;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + len, ly);
        ctx.stroke();
      }
      // Montanhas geométricas estilo Green Hill / Turbo
      const hStep = 180;
      const hScroll = scroll * 0.28;
      const hBase = Math.floor(hScroll / hStep);
      const hOff = hScroll - hBase * hStep;
      for (let i = -1; i < Math.ceil(width / hStep) + 2; i++) {
        const worldIdx = hBase + i;
        const hx = i * hStep - hOff;
        const hh = 86 + (Math.abs(worldIdx * 29) % 3) * 28;
        ctx.fillStyle = '#0369a1';
        ctx.beginPath();
        ctx.moveTo(hx, horizonY);
        ctx.lineTo(hx + hStep * 0.5, horizonY - hh);
        ctx.lineTo(hx + hStep, horizonY);
        ctx.closePath();
        ctx.fill();
      }
      // Anéis gigantes ao fundo
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.25)';
      ctx.lineWidth = 6;
      const rStep = 340;
      const rCount = Math.ceil(width / rStep) + 2;
      for (let i = 0; i < rCount; i++) {
        const rx = ((i * rStep - scroll * 0.36) % (rCount * rStep) + rCount * rStep) % (rCount * rStep) - 80;
        ctx.beginPath();
        ctx.arc(rx, horizonY - 120 - (i % 2) * 50, 36, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    default: {
      // Sol alegre
      const sunX = width * 0.82;
      const sunY = height * 0.17;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.4)';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
      ctx.fill();

      // Nuvens doces
      const cStep = 250;
      const cCount = Math.ceil(width / cStep) + 2;
      for (let i = 0; i < cCount; i++) {
        const cx = ((i * cStep - scroll * 0.2) % (cCount * cStep) + cCount * cStep) % (cCount * cStep) - 100;
        drawFluffyCloud(ctx, cx, 68 + (i % 3) * 40, 0.9, 'rgba(255,255,255,0.92)');
      }

      // Colinas verdes suaves
      const hStep = 230;
      const hScroll = scroll * 0.25;
      const hBase = Math.floor(hScroll / hStep);
      const hOff = hScroll - hBase * hStep;
      for (let i = -1; i < Math.ceil(width / hStep) + 2; i++) {
        const worldIdx = hBase + i;
        ctx.fillStyle = ((worldIdx % 2) + 2) % 2 === 0 ? '#86efac' : '#4ade80';
        ctx.beginPath();
        ctx.arc(i * hStep - hOff + 115, horizonY + 18, 128, Math.PI, 0);
        ctx.fill();
      }
      break;
    }
  }

  ctx.restore();
}

export function drawThemeGround(
  ctx: CanvasRenderingContext2D,
  themeId: VooThemeId,
  width: number,
  height: number,
  groundHeight: number,
  scroll: number
) {
  const palette = getThemePalette(themeId);
  const y = height - groundHeight;

  ctx.save();

  // Base do chão (com margem extra para não expor bordas durante screen shake)
  ctx.fillStyle = palette.groundBottom;
  ctx.fillRect(-24, y, width + 48, groundHeight + 24);

  // Faixa superior
  const stripH = Math.min(20, groundHeight * 0.36);
  ctx.fillStyle = palette.groundTop;
  ctx.fillRect(-24, y, width + 48, stripH);

  // Textura em parallax contínuo (período 2*tileW evita inversão/flicker de cor)
  const tileW = 44;
  const period = tileW * 2;
  const off = ((scroll % period) + period) % period;
  const cols = Math.ceil((width + period) / tileW) + 2;

  if (themeId === 'minecraft') {
    for (let i = -2; i < cols; i++) {
      const tx = i * tileW - off;
      const isEven = ((i % 2) + 2) % 2 === 0;
      // Grama quadrada
      ctx.fillStyle = isEven ? '#55b848' : '#49a63d';
      ctx.fillRect(tx, y, tileW + 0.5, stripH);
      // Dentes da grama caindo na terra
      ctx.fillRect(tx + 6, y + stripH, 10, 7);
      ctx.fillRect(tx + 24, y + stripH, 12, 5);
      // Quadradinhos na terra
      ctx.fillStyle = '#634128';
      ctx.fillRect(tx + 8, y + stripH + 14, 10, 10);
      ctx.fillRect(tx + 28, y + stripH + 22, 9, 8);
    }
  } else if (themeId === 'campo') {
    for (let i = -2; i < cols; i++) {
      const tx = i * tileW - off;
      const isEven = ((i % 2) + 2) % 2 === 0;
      ctx.fillStyle = isEven ? '#22c55e' : '#16a34a';
      ctx.fillRect(tx, y, tileW + 0.5, groundHeight + 24);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(-24, y, width + 48, 4);
  } else if (themeId === 'velocidade') {
    for (let i = -2; i < cols; i++) {
      const tx = i * tileW - off;
      const isEven = ((i % 2) + 2) % 2 === 0;
      ctx.fillStyle = isEven ? '#1d4ed8' : '#1e40af';
      ctx.fillRect(tx, y + stripH, tileW + 0.5, groundHeight - stripH + 24);
      ctx.fillStyle = isEven ? '#facc15' : '#38bdf8';
      ctx.fillRect(tx, y, tileW + 0.5, 8);
    }
  } else if (themeId === 'praia') {
    for (let i = -2; i < cols; i++) {
      const tx = i * tileW - off;
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(tx + 12, y + 6, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc(tx + 26, y + stripH + 14, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  } else if (themeId === 'rosa' || themeId === 'magico') {
    for (let i = -2; i < cols; i++) {
      const tx = i * tileW - off;
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(tx + 22, y + 2, 16, Math.PI, 0);
      ctx.fill();
    }
  } else {
    // Listras diagonais alegres (default, cidade, gelo)
    for (let i = -2; i < cols; i++) {
      const tx = i * tileW - off;
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.moveTo(tx, y);
      ctx.lineTo(tx + 18, y);
      ctx.lineTo(tx + 6, y + stripH);
      ctx.lineTo(tx - 12, y + stripH);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Borda superior branca / adesivo
  ctx.fillStyle = palette.groundLine;
  ctx.fillRect(-24, y - 2, width + 48, 4);

  ctx.restore();
}

export function drawThemeObstacle(
  ctx: CanvasRenderingContext2D,
  themeId: VooThemeId,
  obs: ObstacleRect,
  horizonY: number,
  time: number
) {
  const { x, width, gapY, gapHeight } = obs;
  const topH = Math.max(0, gapY - gapHeight / 2);
  const botY = gapY + gapHeight / 2;
  const botH = Math.max(0, horizonY - botY);
  const capH = 26;
  const capPad = 7;

  ctx.save();

  const drawTopAndBottom = (drawPart: (py: number, ph: number, isTop: boolean) => void) => {
    if (topH > 0) drawPart(0, topH, true);
    if (botH > 0) drawPart(botY, botH, false);
  };

  switch (themeId) {
    case 'minecraft': {
      drawTopAndBottom((py, ph, isTop) => {
        // Bloco de terra quadriculado
        const blockS = 24;
        ctx.fillStyle = '#8b5e34';
        ctx.fillRect(x, py, width, ph);
        ctx.strokeStyle = '#5c3a1d';
        ctx.lineWidth = 2;
        for (let by = py; by < py + ph; by += blockS) {
          for (let bx = x; bx < x + width; bx += blockS) {
            const bw = Math.min(blockS, x + width - bx);
            const bh = Math.min(blockS, py + ph - by);
            ctx.fillStyle = ((Math.floor(bx / blockS) + Math.floor(by / blockS)) % 2 === 0) ? '#8b5e34' : '#7a5029';
            ctx.fillRect(bx, by, bw, bh);
            ctx.strokeRect(bx, by, bw, bh);
          }
        }
        // Contorno branco sutil estilo adesivo
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, py, width, ph);

        // Tampa de grama verde
        const cy = isTop ? py + ph - capH : py;
        ctx.fillStyle = '#55b848';
        ctx.fillRect(x - capPad, cy, width + capPad * 2, capH);
        ctx.fillStyle = '#3c8532';
        ctx.fillRect(x - capPad, isTop ? cy : cy + capH - 6, width + capPad * 2, 6);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.strokeRect(x - capPad, cy, width + capPad * 2, capH);
      });
      break;
    }

    case 'campo': {
      drawTopAndBottom((py, ph, isTop) => {
        // Rede quadriculada interna
        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.fillRect(x + 6, py, width - 12, ph);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = 1.6;
        for (let ny = py; ny < py + ph; ny += 16) {
          ctx.beginPath();
          ctx.moveTo(x + 6, ny);
          ctx.lineTo(x + width - 6, ny);
          ctx.stroke();
        }
        for (let nx = x + 10; nx < x + width - 6; nx += 14) {
          ctx.beginPath();
          ctx.moveTo(nx, py);
          ctx.lineTo(nx, py + ph);
          ctx.stroke();
        }
        // Traves laterais brancas com contorno dourado/escuro
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.5;
        ctx.fillRect(x, py, 10, ph);
        ctx.strokeRect(x, py, 10, ph);
        ctx.fillRect(x + width - 10, py, 10, ph);
        ctx.strokeRect(x + width - 10, py, 10, ph);

        // Travessão dourado/branco na ponta do vão
        const cy = isTop ? py + ph - capH : py;
        drawRoundedRect(ctx, x - capPad, cy, width + capPad * 2, capH, 10);
        ctx.fillStyle = '#facc15';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        ctx.stroke();
      });
      break;
    }

    case 'praia': {
      drawTopAndBottom((py, ph, isTop) => {
        // Tronco de coqueiro listrado
        ctx.fillStyle = '#b45309';
        drawRoundedRect(ctx, x + 6, py, width - 12, ph, 10);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Aneis horizontais do tronco
        ctx.fillStyle = '#92400e';
        for (let ry = py + 12; ry < py + ph - 8; ry += 18) {
          ctx.fillRect(x + 8, ry, width - 16, 6);
        }

        // Copa de folhas verdes e cocos na borda do vão
        const leafY = isTop ? py + ph - 6 : py + 6;
        const cx = x + width / 2;
        ctx.fillStyle = '#16a34a';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        const dir = isTop ? 1 : -1;
        for (const angle of [-0.65, -0.25, 0.25, 0.65]) {
          ctx.save();
          ctx.translate(cx, leafY);
          ctx.rotate(angle * dir);
          ctx.beginPath();
          ctx.ellipse(0, dir * -6, width * 0.62, 13, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        // Cocos fofos
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.arc(cx - 10, leafY + (isTop ? -10 : 10), 8, 0, Math.PI * 2);
        ctx.arc(cx + 10, leafY + (isTop ? -10 : 10), 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
      break;
    }

    case 'cidade': {
      // Teia fininha no vão (decorativa)
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + width * 0.5, topH);
      ctx.lineTo(x + width * 0.5, botY);
      ctx.stroke();
      ctx.restore();

      drawTopAndBottom((py, ph, isTop) => {
        // Prédio urbano vermelho/azul
        const grad = ctx.createLinearGradient(x, py, x + width, py);
        grad.addColorStop(0, '#dc2626');
        grad.addColorStop(0.5, '#ef4444');
        grad.addColorStop(1, '#b91c1c');
        ctx.fillStyle = grad;
        ctx.fillRect(x, py, width, ph);
        // Janelas azuis/amarelas
        for (let wy = py + 12; wy < py + ph - 34; wy += 24) {
          for (let wx = x + 10; wx < x + width - 16; wx += 22) {
            ctx.fillStyle = (wx + wy) % 2 === 0 ? '#fef08a' : '#93c5fd';
            ctx.fillRect(wx, wy, 12, 14);
          }
        }
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, py, width, ph);

        // Topo azul com detalhes de teia
        const cy = isTop ? py + ph - capH : py;
        ctx.fillStyle = '#1d4ed8';
        drawRoundedRect(ctx, x - capPad, cy, width + capPad * 2, capH, 6);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
      });
      break;
    }

    case 'rosa': {
      drawTopAndBottom((py, ph, isTop) => {
        const grad = ctx.createLinearGradient(x, py, x + width, py);
        grad.addColorStop(0, '#ec4899');
        grad.addColorStop(0.5, '#f9a8d4');
        grad.addColorStop(1, '#db2777');
        ctx.fillStyle = grad;
        drawRoundedRect(ctx, x, py, width, ph, 14);
        ctx.fill();
        // Listras douradas diagonais suaves
        ctx.save();
        ctx.beginPath();
        drawRoundedRect(ctx, x, py, width, ph, 14);
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        for (let sy = py - 20; sy < py + ph + 20; sy += 26) {
          ctx.beginPath();
          ctx.moveTo(x, sy);
          ctx.lineTo(x + width, sy - 14);
          ctx.lineTo(x + width, sy - 4);
          ctx.lineTo(x, sy + 10);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        drawRoundedRect(ctx, x, py, width, ph, 14);
        ctx.stroke();

        // Arco/coroa glamourosa na ponta
        const cy = isTop ? py + ph - capH : py;
        drawRoundedRect(ctx, x - capPad, cy, width + capPad * 2, capH, 12);
        ctx.fillStyle = '#fde047';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        ctx.stroke();
        drawStar(ctx, x + width / 2, cy + capH / 2, 5, 9, 4, '#ec4899');
      });
      break;
    }

    case 'gelo': {
      drawTopAndBottom((py, ph, isTop) => {
        const grad = ctx.createLinearGradient(x, py, x + width, py);
        grad.addColorStop(0, '#0284c7');
        grad.addColorStop(0.45, '#bae6fd');
        grad.addColorStop(1, '#38bdf8');
        ctx.fillStyle = grad;
        drawRoundedRect(ctx, x, py, width, ph, 10);
        ctx.fill();

        // Facetas de cristal
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.beginPath();
        ctx.moveTo(x + 6, py);
        ctx.lineTo(x + width * 0.42, py);
        ctx.lineTo(x + width * 0.25, py + ph);
        ctx.lineTo(x + 6, py + ph);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        drawRoundedRect(ctx, x, py, width, ph, 10);
        ctx.stroke();

        // Ponta cristalina facetada
        const cy = isTop ? py + ph - capH : py;
        drawRoundedRect(ctx, x - capPad, cy, width + capPad * 2, capH, 10);
        ctx.fillStyle = '#e0f2fe';
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.stroke();
      });
      break;
    }

    case 'magico': {
      drawTopAndBottom((py, ph, isTop) => {
        // Pilar arco-íris vertical
        const stripes = ['#f472b6', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#a78bfa'];
        ctx.save();
        drawRoundedRect(ctx, x, py, width, ph, 14);
        ctx.clip();
        const sw = width / stripes.length;
        stripes.forEach((c, idx) => {
          ctx.fillStyle = c;
          ctx.fillRect(x + idx * sw, py, sw + 1, ph);
        });
        ctx.restore();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        drawRoundedRect(ctx, x, py, width, ph, 14);
        ctx.stroke();

        // Nuvem doce + estrela na ponta do vão
        const cy = isTop ? py + ph - 8 : py + 8;
        drawFluffyCloud(ctx, x + 6, cy, 0.72, '#ffffff', '#e879f9');
        drawStar(
          ctx,
          x + width / 2,
          cy + (isTop ? -4 : 4),
          5,
          10 + Math.sin(time * 6) * 1.5,
          4.5,
          '#fde047',
          '#ffffff'
        );
      });
      break;
    }

    case 'velocidade': {
      drawTopAndBottom((py, ph, isTop) => {
        const grad = ctx.createLinearGradient(x, py, x + width, py);
        grad.addColorStop(0, '#1e3a8a');
        grad.addColorStop(0.5, '#3b82f6');
        grad.addColorStop(1, '#1d4ed8');
        ctx.fillStyle = grad;
        drawRoundedRect(ctx, x, py, width, ph, 8);
        ctx.fill();

        // Setas neon amarelas
        ctx.fillStyle = '#facc15';
        for (let sy = py + 20; sy < py + ph - 30; sy += 34) {
          ctx.beginPath();
          ctx.moveTo(x + 12, sy);
          ctx.lineTo(x + width / 2, sy + 10);
          ctx.lineTo(x + width - 12, sy);
          ctx.lineTo(x + width - 12, sy + 7);
          ctx.lineTo(x + width / 2, sy + 17);
          ctx.lineTo(x + 12, sy + 7);
          ctx.closePath();
          ctx.fill();
        }
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3.5;
        drawRoundedRect(ctx, x, py, width, ph, 8);
        ctx.stroke();

        // Anel / cap brilhante
        const cy = isTop ? py + ph - capH : py;
        drawRoundedRect(ctx, x - capPad, cy, width + capPad * 2, capH, 10);
        ctx.fillStyle = '#facc15';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        ctx.stroke();
      });
      break;
    }

    default: {
      drawTopAndBottom((py, ph, isTop) => {
        // Postes coloridos de parque
        const grad = ctx.createLinearGradient(x, py, x + width, py);
        grad.addColorStop(0, '#3b82f6');
        grad.addColorStop(0.5, '#60a5fa');
        grad.addColorStop(1, '#2563eb');
        ctx.fillStyle = grad;
        drawRoundedRect(ctx, x, py, width, ph, 12);
        ctx.fill();

        // Listras coloridas alegres
        ctx.save();
        drawRoundedRect(ctx, x, py, width, ph, 12);
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        for (let sy = py; sy < py + ph; sy += 28) {
          ctx.fillRect(x, sy, width, 10);
        }
        ctx.restore();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        drawRoundedRect(ctx, x, py, width, ph, 12);
        ctx.stroke();

        const cy = isTop ? py + ph - capH : py;
        drawRoundedRect(ctx, x - capPad, cy, width + capPad * 2, capH, 12);
        ctx.fillStyle = '#f43f5e';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        ctx.stroke();
      });
      break;
    }
  }

  ctx.restore();
}

export function drawCollectibleCoin(
  ctx: CanvasRenderingContext2D,
  themeId: VooThemeId,
  x: number,
  y: number,
  radius: number,
  time: number
) {
  const pulse = 1 + Math.sin(time * 6 + x * 0.03) * 0.09;
  const r = radius * pulse;
  const spinX = Math.max(0.38, Math.abs(Math.cos(time * 3.5 + x * 0.04)));

  ctx.save();
  ctx.translate(x, y);

  // Halo brilhante
  const glow = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.9);
  glow.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
  glow.addColorStop(0.6, 'rgba(250, 204, 21, 0.28)');
  glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(spinX, 1);

  if (themeId === 'velocidade') {
    // Anel dourado estilo Sonic
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Moeda adesivo dourada brilhante
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, r + 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.fill();

    // Estrela no centro da moeda
    drawStar(ctx, 0, 0, 5, r * 0.46, r * 0.22, '#ffffff');
  }

  ctx.restore();
}
