import type { ThemeId } from '../../types/arcade';
import type { ThemeStyle } from './types';

export const THEME_STYLES: Record<ThemeId, ThemeStyle> = {
  default: {
    id: 'default',
    bgTop: '#9c5a2c',
    bgMid: '#7c431f',
    bgBottom: '#5a2e14',
    plankColorA: '#8b4e26',
    plankColorB: '#7a421e',
    plankLine: 'rgba(42, 18, 5, 0.35)',
    vignetteColor: 'rgba(34, 14, 4, 0.42)',
    glowColor: 'rgba(255, 226, 138, 0.28)',
    accentColor: '#fde047',
    trailColors: ['#38bdf8', '#fde047', '#fb7185', '#4ade80'],
    decorType: 'wood',
  },
  minecraft: {
    id: 'minecraft',
    bgTop: '#734b2a',
    bgMid: '#5f3c20',
    bgBottom: '#472c16',
    plankColorA: '#6c4526',
    plankColorB: '#5c3a1f',
    plankLine: 'rgba(35, 20, 8, 0.4)',
    vignetteColor: 'rgba(20, 12, 4, 0.45)',
    glowColor: 'rgba(134, 239, 172, 0.22)',
    accentColor: '#4ade80',
    trailColors: ['#4ade80', '#22d3ee', '#fde047', '#a3e635'],
    decorType: 'minecraft',
  },
  campo: {
    id: 'campo',
    bgTop: '#16803d',
    bgMid: '#15803d',
    bgBottom: '#14532d',
    plankColorA: '#1d9349',
    plankColorB: '#167d3c',
    plankLine: 'rgba(255, 255, 255, 0.14)',
    vignetteColor: 'rgba(5, 46, 22, 0.45)',
    glowColor: 'rgba(254, 240, 138, 0.26)',
    accentColor: '#facc15',
    trailColors: ['#ffffff', '#facc15', '#4ade80', '#fef08a'],
    decorType: 'campo',
  },
  velocidade: {
    id: 'velocidade',
    bgTop: '#1e3a8a',
    bgMid: '#1d4ed8',
    bgBottom: '#0f172a',
    plankColorA: '#1e40af',
    plankColorB: '#172f7e',
    plankLine: 'rgba(96, 165, 250, 0.22)',
    vignetteColor: 'rgba(2, 6, 23, 0.5)',
    glowColor: 'rgba(56, 189, 248, 0.34)',
    accentColor: '#38bdf8',
    trailColors: ['#38bdf8', '#fde047', '#60a5fa', '#ffffff'],
    decorType: 'velocidade',
  },
  cidade: {
    id: 'cidade',
    bgTop: '#1f2937',
    bgMid: '#312e81',
    bgBottom: '#450a0a',
    plankColorA: '#273449',
    plankColorB: '#1e293b',
    plankLine: 'rgba(248, 113, 113, 0.16)',
    vignetteColor: 'rgba(15, 23, 42, 0.5)',
    glowColor: 'rgba(248, 113, 113, 0.25)',
    accentColor: '#ef4444',
    trailColors: ['#ef4444', '#60a5fa', '#ffffff', '#fb7185'],
    decorType: 'cidade',
  },
  rosa: {
    id: 'rosa',
    bgTop: '#db2777',
    bgMid: '#be185d',
    bgBottom: '#831843',
    plankColorA: '#ec4899',
    plankColorB: '#db2777',
    plankLine: 'rgba(255, 255, 255, 0.18)',
    vignetteColor: 'rgba(80, 7, 36, 0.35)',
    glowColor: 'rgba(255, 241, 242, 0.32)',
    accentColor: '#fbcfe8',
    trailColors: ['#f9a8d4', '#fde047', '#ffffff', '#f472b6'],
    decorType: 'rosa',
  },
  praia: {
    id: 'praia',
    bgTop: '#0ea5e9',
    bgMid: '#0284c7',
    bgBottom: '#b45309',
    plankColorA: '#c48f4d',
    plankColorB: '#b57e3f',
    plankLine: 'rgba(72, 42, 12, 0.25)',
    vignetteColor: 'rgba(12, 74, 110, 0.34)',
    glowColor: 'rgba(254, 240, 138, 0.32)',
    accentColor: '#fde047',
    trailColors: ['#38bdf8', '#fde047', '#fb7185', '#2dd4bf'],
    decorType: 'praia',
  },
  gelo: {
    id: 'gelo',
    bgTop: '#0369a1',
    bgMid: '#0284c7',
    bgBottom: '#164e63',
    plankColorA: '#0ea5e9',
    plankColorB: '#0284c7',
    plankLine: 'rgba(224, 242, 254, 0.22)',
    vignetteColor: 'rgba(8, 47, 73, 0.42)',
    glowColor: 'rgba(224, 242, 254, 0.34)',
    accentColor: '#bae6fd',
    trailColors: ['#e0f2fe', '#38bdf8', '#a5f3fc', '#c084fc'],
    decorType: 'gelo',
  },
  magico: {
    id: 'magico',
    bgTop: '#6d28d9',
    bgMid: '#9333ea',
    bgBottom: '#be185d',
    plankColorA: '#7e22ce',
    plankColorB: '#6b21a8',
    plankLine: 'rgba(253, 224, 71, 0.14)',
    vignetteColor: 'rgba(46, 16, 101, 0.38)',
    glowColor: 'rgba(254, 240, 138, 0.28)',
    accentColor: '#fde047',
    trailColors: ['#f472b6', '#fde047', '#4ade80', '#38bdf8', '#c084fc'],
    decorType: 'magico',
  },
};

export function drawThemedBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: ThemeStyle,
  time: number
) {
  // Base studio gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  bgGrad.addColorStop(0, theme.bgTop);
  bgGrad.addColorStop(0.55, theme.bgMid);
  bgGrad.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Horizontal planks or themed stripes
  const plankCount = theme.decorType === 'minecraft' ? 10 : 8;
  const plankH = h / plankCount;

  if (theme.decorType === 'campo') {
    // Vertical football pitch stripes
    const stripes = 10;
    const sw = w / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? theme.plankColorA : theme.plankColorB;
      ctx.fillRect(i * sw, 0, sw + 1, h);
    }
    // Subtle white pitch markings
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = Math.max(3, Math.min(w, h) * 0.006);
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (theme.decorType === 'velocidade') {
    // Diagonal glowing speed panels
    ctx.save();
    const stripeW = 70;
    const shift = (time * 40) % (stripeW * 2);
    for (let x = -h; x < w + h; x += stripeW * 2) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.11)';
      ctx.beginPath();
      ctx.moveTo(x + shift, 0);
      ctx.lineTo(x + shift + stripeW, 0);
      ctx.lineTo(x + shift + stripeW - h * 0.45, h);
      ctx.lineTo(x + shift - h * 0.45, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (theme.decorType === 'praia') {
    // Warm sunlit sky band + bamboo wood lower deck
    const horizon = h * 0.52;
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#0ea5e9');
    sky.addColorStop(1, '#7dd3fc');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizon);

    // Sun glow
    const sunX = w * 0.82;
    const sunY = h * 0.2;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 160);
    sunGrad.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
    sunGrad.addColorStop(0.3, 'rgba(253, 224, 71, 0.45)');
    sunGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 160, 0, Math.PI * 2);
    ctx.fill();

    // Calm turquoise wave strip
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, horizon - 28, w, 34);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    for (let x = 0; x <= w; x += 24) {
      ctx.lineTo(x, horizon - 4 + Math.sin(x * 0.025 + time * 2.5) * 4);
    }
    ctx.lineTo(w, horizon + 12);
    ctx.lineTo(0, horizon + 12);
    ctx.closePath();
    ctx.fill();

    // Bamboo planks below horizon
    const deckCount = 5;
    const dh = (h - horizon) / deckCount;
    for (let i = 0; i < deckCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? theme.plankColorA : theme.plankColorB;
      ctx.fillRect(0, horizon + i * dh, w, dh + 1);
      ctx.fillStyle = theme.plankLine;
      ctx.fillRect(0, horizon + i * dh, w, 3);
    }
  } else {
    // Classic wood / themed wooden studio boards
    for (let i = 0; i < plankCount; i++) {
      const py = i * plankH;
      ctx.fillStyle = i % 2 === 0 ? theme.plankColorA : theme.plankColorB;
      ctx.fillRect(0, py, w, plankH + 1);

      // Subtle wood grain lines
      if (theme.decorType === 'wood' || theme.decorType === 'minecraft') {
        ctx.fillStyle = 'rgba(255, 225, 185, 0.05)';
        ctx.fillRect(0, py + plankH * 0.22, w, Math.max(2, plankH * 0.14));
        ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.fillRect(0, py + plankH * 0.68, w, Math.max(2, plankH * 0.09));
      }

      // Plank divider shadow & highlight
      ctx.fillStyle = theme.plankLine;
      ctx.fillRect(0, py, w, 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
      ctx.fillRect(0, py + 3, w, 2);
    }

    // Minecraft pixel tile overlay
    if (theme.decorType === 'minecraft') {
      const tile = 44;
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.06)';
      for (let gx = 0; gx < w; gx += tile) {
        for (let gy = 0; gy < h; gy += tile) {
          if (((gx / tile + gy / tile) | 0) % 2 === 0) {
            ctx.fillRect(gx, gy, tile, tile);
          }
        }
      }
      // Pixel grass top border accent
      ctx.fillStyle = 'rgba(74, 222, 128, 0.2)';
      ctx.fillRect(0, 0, w, 14);
      ctx.restore();
    }
  }

  // Cheerful studio spotlight in center
  const spotGrad = ctx.createRadialGradient(
    w * 0.5,
    h * 0.42,
    Math.min(w, h) * 0.08,
    w * 0.5,
    h * 0.45,
    Math.max(w, h) * 0.68
  );
  spotGrad.addColorStop(0, theme.glowColor);
  spotGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = spotGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative details per theme
  ctx.save();
  if (theme.decorType === 'rosa') {
    // Twinkling hearts & sparkles
    for (let i = 0; i < 12; i++) {
      const sx = ((i * 197 + 60) % Math.max(100, w - 80)) + 40;
      const sy = ((i * 131 + 50) % Math.max(100, h - 80)) + 40;
      const pulse = 0.22 + 0.14 * Math.sin(time * 2.2 + i);
      ctx.fillStyle = `rgba(255, 241, 242, ${pulse})`;
      drawTinySparkle(ctx, sx, sy, 10 + (i % 3) * 4);
    }
  } else if (theme.decorType === 'gelo') {
    // Soft falling snowflakes
    for (let i = 0; i < 20; i++) {
      const fx = ((i * 113 + Math.sin(time + i) * 28) % w + w) % w;
      const fy = ((i * 89 + time * (22 + (i % 4) * 8)) % h + h) % h;
      const r = 3 + (i % 3) * 2;
      ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme.decorType === 'magico') {
    // Soft pastel rainbow arc behind the studio
    const arcR = Math.min(w, h) * 0.62;
    const rainbow = ['#fb7185', '#fb923c', '#fde047', '#4ade80', '#38bdf8', '#c084fc'];
    ctx.globalAlpha = 0.14;
    rainbow.forEach((col, idx) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(10, Math.min(w, h) * 0.025);
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.92, arcR - idx * ctx.lineWidth, Math.PI, 0, false);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    for (let i = 0; i < 14; i++) {
      const sx = ((i * 173 + 35) % Math.max(100, w - 70)) + 35;
      const sy = ((i * 97 + 45) % Math.max(100, h - 90)) + 45;
      const pulse = 0.25 + 0.18 * Math.sin(time * 2.8 + i * 1.3);
      ctx.fillStyle = `rgba(254, 240, 138, ${pulse})`;
      drawTinySparkle(ctx, sx, sy, 8 + (i % 3) * 5);
    }
  } else if (theme.decorType === 'cidade') {
    // Subtle spider-web lines in top corners
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 2;
    drawCornerWeb(ctx, 0, 0, 1, 1, Math.min(w, h) * 0.28);
    drawCornerWeb(ctx, w, 0, -1, 1, Math.min(w, h) * 0.28);
  } else if (theme.decorType === 'wood') {
    // Subtle nail dots & warm wood ring highlight
    ctx.fillStyle = 'rgba(35, 15, 5, 0.25)';
    for (let i = 0; i < plankCount; i++) {
      const py = i * plankH + plankH * 0.5;
      ctx.beginPath();
      ctx.arc(22, py, 3.5, 0, Math.PI * 2);
      ctx.arc(w - 22, py, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Gentle vignette to keep fruits and bombs super vivid
  const vig = ctx.createRadialGradient(
    w * 0.5,
    h * 0.5,
    Math.min(w, h) * 0.32,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.78
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, theme.vignetteColor);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

function drawTinySparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.28;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawCornerWeb(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  size: number
) {
  const rays = 5;
  for (let i = 0; i < rays; i++) {
    const a = (i / (rays - 1)) * (Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox + Math.cos(a) * size * dx, oy + Math.sin(a) * size * dy);
    ctx.stroke();
  }
  for (let r = 0.33; r <= 1.01; r += 0.33) {
    ctx.beginPath();
    for (let i = 0; i < rays; i++) {
      const a = (i / (rays - 1)) * (Math.PI / 2);
      const px = ox + Math.cos(a) * size * r * dx;
      const py = oy + Math.sin(a) * size * r * dy;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
}
