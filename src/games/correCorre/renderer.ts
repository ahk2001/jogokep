import type { CorreCorreTheme } from './themes';
import type {
  AmbientMote,
  BgCloud,
  BgDecor,
  Enemy,
  FloatingText,
  GroundSegment,
  HeartItem,
  Particle,
  Platform,
  Ring,
  Spike,
  Spring,
  TurboItem,
} from './types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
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

export function drawSkyAndSun(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: CorreCorreTheme,
  time: number
) {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, theme.skyTop);
  grad.addColorStop(0.58, theme.skyMid);
  grad.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Arco-íris sutil nos temas mágico / default / rosa
  if (theme.decorStyle === 'rainbow' || theme.decorStyle === 'candy') {
    const rx = width * 0.52;
    const ry = height * 0.88;
    const baseR = Math.min(width, height) * 0.7;
    const colors = [
      'rgba(255,99,132,0.22)',
      'rgba(255,159,64,0.22)',
      'rgba(255,205,86,0.22)',
      'rgba(75,192,192,0.22)',
      'rgba(54,162,235,0.22)',
      'rgba(153,102,255,0.22)',
    ];
    ctx.save();
    colors.forEach((c, i) => {
      ctx.beginPath();
      ctx.arc(rx, ry, baseR - i * 18, Math.PI, 0, false);
      ctx.strokeStyle = c;
      ctx.lineWidth = 17;
      ctx.stroke();
    });
    ctx.restore();
  }

  // Sol estilizado
  const sunX = width * 0.8;
  const sunY = Math.max(76, height * 0.18);
  const pulse = 1 + Math.sin(time * 1.4) * 0.04;
  ctx.save();
  ctx.fillStyle = theme.sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 64 * pulse, 0, Math.PI * 2);
  ctx.fill();

  if (theme.decorStyle === 'pixel') {
    ctx.fillStyle = theme.sunColor;
    ctx.fillRect(sunX - 30, sunY - 30, 60, 60);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 4;
    ctx.strokeRect(sunX - 30, sunY - 30, 60, 60);
  } else {
    ctx.fillStyle = theme.sunColor;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawClouds(
  ctx: CanvasRenderingContext2D,
  clouds: BgCloud[],
  theme: CorreCorreTheme
) {
  ctx.save();
  for (const c of clouds) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.scale, c.scale);
    if (theme.decorStyle === 'pixel') {
      ctx.fillStyle = theme.cloudShadow;
      ctx.fillRect(-38, -2, 76, 20);
      ctx.fillStyle = theme.cloudColor;
      ctx.fillRect(-34, -10, 68, 22);
      ctx.fillRect(-18, -22, 36, 14);
    } else {
      ctx.fillStyle = theme.cloudShadow;
      ctx.beginPath();
      ctx.arc(-20, 4, 18, 0, Math.PI * 2);
      ctx.arc(2, 0, 24, 0, Math.PI * 2);
      ctx.arc(24, 5, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = theme.cloudColor;
      ctx.beginPath();
      ctx.arc(-20, 0, 18, 0, Math.PI * 2);
      ctx.arc(2, -4, 24, 0, Math.PI * 2);
      ctx.arc(24, 1, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawParallaxHills(
  ctx: CanvasRenderingContext2D,
  width: number,
  groundY: number,
  scrollDist: number,
  theme: CorreCorreTheme
) {
  // Camada 1: Montanhas distantes / skyline
  const farSpan = 260;
  const farOffset = -((scrollDist * 0.12) % farSpan);
  ctx.save();
  ctx.fillStyle = theme.farMountain;

  if (theme.decorStyle === 'city') {
    for (let x = farOffset - farSpan; x < width + farSpan; x += 90) {
      const idx = Math.abs(Math.floor((x - farOffset + scrollDist * 0.12) / 90));
      const bh = 95 + ((idx * 53) % 115);
      ctx.fillStyle = idx % 2 === 0 ? '#1e293b' : '#26354d';
      ctx.fillRect(x, groundY - bh, 78, bh + 40);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.55)';
      for (let wy = groundY - bh + 16; wy < groundY - 22; wy += 20) {
        for (let wx = x + 12; wx < x + 64; wx += 18) {
          if ((idx + Math.floor(wy)) % 3 !== 0) {
            ctx.fillRect(wx, wy, 8, 10);
          }
        }
      }
    }
  } else if (theme.decorStyle === 'stadium') {
    // Arquibancada colorida ao fundo
    for (let x = farOffset - farSpan; x < width + farSpan; x += farSpan) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(x, groundY - 120, farSpan + 2, 120);
      ctx.fillStyle = '#475569';
      ctx.fillRect(x, groundY - 102, farSpan + 2, 14);
      ctx.fillRect(x, groundY - 76, farSpan + 2, 14);
      ctx.fillRect(x, groundY - 50, farSpan + 2, 14);
      // Pontinhos representando torcida alegre
      for (let px = x + 12; px < x + farSpan; px += 22) {
        const c = (Math.floor(px) % 3 === 0) ? '#facc15' : (Math.floor(px) % 2 === 0 ? '#ffffff' : '#60a5fa');
        ctx.fillStyle = c;
        ctx.fillRect(px, groundY - 110, 8, 8);
        ctx.fillRect(px + 6, groundY - 84, 8, 8);
        ctx.fillRect(px + 2, groundY - 58, 8, 8);
      }
    }
  } else {
    for (let x = farOffset - farSpan; x < width + farSpan; x += farSpan) {
      ctx.fillStyle = theme.farMountain;
      ctx.beginPath();
      ctx.moveTo(x, groundY + 40);
      ctx.lineTo(x + farSpan * 0.5, groundY - 155);
      ctx.lineTo(x + farSpan, groundY + 40);
      ctx.closePath();
      ctx.fill();

      if (theme.farMountainCap) {
        ctx.fillStyle = theme.farMountainCap;
        ctx.beginPath();
        ctx.moveTo(x + farSpan * 0.34, groundY - 96);
        ctx.lineTo(x + farSpan * 0.5, groundY - 155);
        ctx.lineTo(x + farSpan * 0.66, groundY - 96);
        ctx.lineTo(x + farSpan * 0.56, groundY - 86);
        ctx.lineTo(x + farSpan * 0.5, groundY - 102);
        ctx.lineTo(x + farSpan * 0.42, groundY - 86);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  // Camada 2: Colinas médias em ondas alegres
  const hillSpan = 190;
  const hillOffset = -((scrollDist * 0.28) % hillSpan);
  for (let x = hillOffset - hillSpan; x < width + hillSpan; x += hillSpan) {
    if (theme.decorStyle === 'pixel') {
      ctx.fillStyle = theme.midHill;
      ctx.fillRect(x, groundY - 64, hillSpan + 2, 104);
      ctx.fillStyle = theme.midHillHighlight;
      ctx.fillRect(x + 28, groundY - 90, 96, 26);
    } else if (theme.decorStyle === 'beach') {
      // Mar azul com ondas brilhantes
      ctx.fillStyle = theme.midHill;
      ctx.fillRect(x, groundY - 56, hillSpan + 2, 96);
      ctx.fillStyle = theme.midHillHighlight;
      ctx.beginPath();
      ctx.arc(x + hillSpan * 0.5, groundY - 52, 26, Math.PI, 0, false);
      ctx.fill();
    } else {
      ctx.fillStyle = theme.midHill;
      ctx.beginPath();
      ctx.arc(x + hillSpan * 0.5, groundY + 12, hillSpan * 0.58, Math.PI, 0, false);
      ctx.lineTo(x + hillSpan, groundY + 40);
      ctx.lineTo(x, groundY + 40);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.midHillHighlight;
      ctx.beginPath();
      ctx.arc(x + hillSpan * 0.5, groundY + 18, hillSpan * 0.42, Math.PI * 1.15, Math.PI * 1.85, false);
      ctx.lineWidth = 6;
      ctx.strokeStyle = theme.midHillHighlight;
      ctx.globalAlpha = 0.45;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}

export function drawBgDecors(
  ctx: CanvasRenderingContext2D,
  decors: BgDecor[],
  groundY: number,
  theme: CorreCorreTheme,
  time: number
) {
  ctx.save();
  for (const d of decors) {
    ctx.save();
    ctx.translate(d.x, groundY);
    ctx.scale(d.scale, d.scale);
    const sway = Math.sin(time * 2.2 + d.kind) * 3;

    if (theme.decorStyle === 'palm' || theme.decorStyle === 'beach') {
      // Coqueiro tropical / Green Hill
      ctx.strokeStyle = theme.treeTrunk;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(8, -42, 2 + sway, -76);
      ctx.stroke();

      const topX = 2 + sway;
      const topY = -76;
      const angles = [-2.5, -1.9, -1.2, -0.5, 0.2, 0.8];
      for (let i = 0; i < angles.length; i++) {
        ctx.save();
        ctx.translate(topX, topY);
        ctx.rotate(angles[i]);
        ctx.fillStyle = i % 2 === 0 ? theme.treeLeafA : theme.treeLeafB;
        ctx.beginPath();
        ctx.ellipse(20, 0, 22, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Cocos pequenos
      ctx.fillStyle = '#5c3416';
      ctx.beginPath();
      ctx.arc(topX - 4, topY + 6, 4, 0, Math.PI * 2);
      ctx.arc(topX + 4, topY + 7, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme.decorStyle === 'pixel') {
      // Árvore quadrada pixelada
      ctx.fillStyle = theme.treeTrunk;
      ctx.fillRect(-8, -54, 16, 54);
      ctx.fillStyle = theme.treeLeafA;
      ctx.fillRect(-30, -96, 60, 44);
      ctx.fillStyle = theme.treeLeafB;
      ctx.fillRect(-20, -108, 40, 20);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(-10, -76, 12, 12);
      ctx.fillRect(10, -88, 10, 10);
    } else if (theme.decorStyle === 'ice') {
      // Pinheiro nevado
      ctx.fillStyle = theme.treeTrunk;
      ctx.fillRect(-5, -20, 10, 20);
      ctx.fillStyle = '#0284c7';
      for (let i = 0; i < 3; i++) {
        const y = -18 - i * 20;
        const w = 26 - i * 6;
        ctx.beginPath();
        ctx.moveTo(0, y - 28);
        ctx.lineTo(-w, y);
        ctx.lineTo(w, y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(0, y - 28);
        ctx.lineTo(-w * 0.48, y - 12);
        ctx.lineTo(w * 0.48, y - 12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#0284c7';
      }
    } else if (theme.decorStyle === 'stadium') {
      // Bandeirinha / refletor estilizado
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-4, -84, 8, 84);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-18, -94, 36, 14);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-14, -90, 28, 6);
    } else if (theme.decorStyle === 'city') {
      // Poste estilizado com teiazinha
      ctx.fillStyle = '#334155';
      ctx.fillRect(-4, -72, 8, 72);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(0, -76, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme.decorStyle === 'candy' || theme.decorStyle === 'rainbow') {
      // Pirulito / árvore doce colorida
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-4, -62, 8, 62);
      ctx.fillStyle = d.kind % 2 === 0 ? theme.treeLeafA : theme.treeLeafB;
      ctx.beginPath();
      ctx.arc(0, -72, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -72, 12, 0, Math.PI * 1.4);
      ctx.stroke();
    } else {
      // Flor / palmeira alegre Green Hill
      ctx.fillStyle = theme.treeTrunk;
      ctx.fillRect(-7, -58, 14, 58);
      ctx.fillStyle = theme.treeLeafA;
      ctx.beginPath();
      ctx.arc(0, -70, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = theme.treeLeafB;
      ctx.beginPath();
      ctx.arc(-8, -76, 13, 0, Math.PI * 2);
      ctx.arc(10, -72, 11, 0, Math.PI * 2);
      ctx.fill();
      // Girassol/florzinha na base
      if (d.kind % 2 === 0) {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(22, -16, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(22, -16, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawGroundSegments(
  ctx: CanvasRenderingContext2D,
  segments: GroundSegment[],
  groundY: number,
  canvasHeight: number,
  theme: CorreCorreTheme,
  time: number,
  scrollDist: number,
  viewWidth?: number
) {
  const tile = 28;
  const period = tile * 2;
  const scrollShift = ((scrollDist % period) + period) % period;
  const bottomH = Math.max(80, canvasHeight - groundY + 20);
  const maxX = (viewWidth ?? ctx.canvas.width) + 60;

  for (const seg of segments) {
    const sx = seg.x;
    const sw = seg.width;
    if (sx + sw < -60 || sx > maxX) continue;

    const firstK = Math.floor((sx + scrollShift) / tile);

    // Terra com quadriculado clássico estilo Sonic/Green Hill ancorado no scrollDist
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx, groundY, sw, bottomH);
    ctx.clip();

    ctx.fillStyle = theme.dirtA;
    ctx.fillRect(sx, groundY, sw, bottomH);

    // Padrão quadriculado acompanhando exatamente o movimento do mundo
    const rows = Math.ceil(bottomH / tile) + 1;
    ctx.fillStyle = theme.dirtB;
    for (let k = firstK; k * tile - scrollShift < sx + sw + tile; k++) {
      const cx = k * tile - scrollShift;
      for (let r = 0; r < rows; r++) {
        if (((k + r) & 1) === 0) {
          ctx.fillRect(cx, groundY + r * tile, tile, tile);
        }
      }
    }

    // Faixa superior de grama / piso
    ctx.fillStyle = theme.grassLip;
    ctx.fillRect(sx, groundY + 12, sw, 10);
    ctx.fillStyle = theme.grassTop;
    ctx.fillRect(sx, groundY, sw, 14);
    ctx.fillStyle = theme.grassHighlight;
    ctx.fillRect(sx, groundY, sw, 5);

    // Tufinhos/ondas sutis na borda da grama ancorados no scrollDist para reforçar movimento
    for (let k = firstK; k * tile - scrollShift < sx + sw + tile; k++) {
      const cx = k * tile - scrollShift;
      // Recorte ondulado da grama descendo sobre a sombra
      ctx.fillStyle = theme.grassTop;
      ctx.beginPath();
      ctx.moveTo(cx, groundY + 13);
      ctx.lineTo(cx + tile * 0.5, groundY + 21);
      ctx.lineTo(cx + tile, groundY + 13);
      ctx.closePath();
      ctx.fill();

      // Pontinhos de textura/brilho acompanhando a corrida
      if ((k & 1) === 0) {
        ctx.fillStyle = theme.grassHighlight;
        ctx.fillRect(cx + 5, groundY + 1, 9, 4);
      } else {
        ctx.fillStyle = theme.grassLip;
        ctx.globalAlpha = 0.28;
        ctx.fillRect(cx + 8, groundY + 8, 7, 3);
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();

    // Pequenos tufos acima da grama ancorados no scrollDist (movimento bem perceptível)
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx + 2, groundY - 8, Math.max(0, sw - 4), 10);
    ctx.clip();
    for (let k = firstK; k * tile - scrollShift < sx + sw + tile; k++) {
      if ((k & 1) !== 0) continue;
      const cx = k * tile - scrollShift;
      ctx.fillStyle = theme.grassTop;
      ctx.beginPath();
      ctx.moveTo(cx + 6, groundY + 1);
      ctx.lineTo(cx + 9, groundY - 5);
      ctx.lineTo(cx + 12, groundY + 1);
      ctx.lineTo(cx + 16, groundY - 4);
      ctx.lineTo(cx + 19, groundY + 1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Contorno lateral sutil para destacar bordas do abismo
    if (seg.hasGapAfter) {
      const edgeX = sx + sw;
      const warnW = Math.min(46, sw * 0.35);
      // Faixa zebrada amarelo/preto avisando o buraco
      ctx.save();
      ctx.beginPath();
      ctx.rect(edgeX - warnW, groundY, warnW, 14);
      ctx.clip();
      ctx.fillStyle = theme.hazardLabelColor;
      ctx.fillRect(edgeX - warnW, groundY, warnW, 14);
      ctx.fillStyle = '#1f2937';
      for (let wx = edgeX - warnW - 14; wx < edgeX + 14; wx += 14) {
        ctx.beginPath();
        ctx.moveTo(wx, groundY + 14);
        ctx.lineTo(wx + 7, groundY + 14);
        ctx.lineTo(wx + 14, groundY);
        ctx.lineTo(wx + 7, groundY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Placa de alerta com seta de pulo pulsando antes do abismo
      const bob = Math.sin(time * 8) * 3;
      const signX = edgeX - 28;
      const signY = groundY - 46 + bob;
      ctx.save();
      ctx.fillStyle = '#78350f';
      ctx.fillRect(signX - 3, groundY - 26, 6, 26);

      ctx.translate(signX, signY);
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 3.5;
      drawRoundedRect(ctx, -16, -16, 32, 28, 7);
      ctx.fill();
      ctx.stroke();

      // Seta pra cima "PULE!"
      ctx.strokeStyle = '#b91c1c';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 5);
      ctx.lineTo(0, -8);
      ctx.moveTo(-6, -2);
      ctx.lineTo(0, -8);
      ctx.lineTo(6, -2);
      ctx.stroke();
      ctx.restore();
    }

    if (seg.hasGapBefore) {
      // Borda esquerda brilhante para indicar local seguro de aterrissagem
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.55;
      ctx.fillRect(sx, groundY, 6, 18);
      ctx.globalAlpha = 1;
    }
  }
}

export function drawPlatforms(
  ctx: CanvasRenderingContext2D,
  platforms: Platform[],
  theme: CorreCorreTheme
) {
  for (const p of platforms) {
    ctx.save();
    // Sombra suave
    ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
    drawRoundedRect(ctx, p.x + 3, p.y + 5, p.width, p.height, 8);
    ctx.fill();

    // Corpo
    ctx.fillStyle = theme.platformBody;
    drawRoundedRect(ctx, p.x, p.y, p.width, p.height, 8);
    ctx.fill();

    // Detalhe de listras internas
    ctx.save();
    drawRoundedRect(ctx, p.x, p.y, p.width, p.height, 8);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let sx = p.x; sx < p.x + p.width; sx += 22) {
      ctx.fillRect(sx, p.y + 9, 10, p.height);
    }
    ctx.restore();

    // Topo colorido
    ctx.fillStyle = theme.platformTop;
    drawRoundedRect(ctx, p.x, p.y, p.width, 10, 6);
    ctx.fill();

    // Contorno estilo adesivo
    ctx.strokeStyle = theme.platformTrim;
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, p.x, p.y, p.width, p.height, 8);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawSprings(
  ctx: CanvasRenderingContext2D,
  springs: Spring[]
) {
  for (const s of springs) {
    const ext = s.bounceAnim * 16;
    const baseY = s.y + s.height;
    ctx.save();
    // Base amarela
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, s.x + 2, baseY - 8, s.width - 4, 8, 3);
    ctx.fill();
    ctx.stroke();

    // Mola metálica em zig-zag
    const topY = s.y - ext;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(s.x + 8, baseY - 8);
    ctx.lineTo(s.x + s.width - 8, (baseY - 8 + topY + 12) * 0.5);
    ctx.lineTo(s.x + 8, topY + 12);
    ctx.stroke();

    // Topo vermelho clássico com brilho
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, s.x - 2, topY, s.width + 4, 13, 6);
    ctx.fill();
    ctx.stroke();

    // Faixa amarela central
    ctx.fillStyle = '#fde047';
    ctx.fillRect(s.x + 6, topY + 4, s.width - 12, 4);
    ctx.restore();
  }
}

export function drawSpikes(ctx: CanvasRenderingContext2D, spikes: Spike[]) {
  for (const sp of spikes) {
    const singleW = sp.width / sp.count;
    ctx.save();
    // Base vermelha de alerta
    ctx.fillStyle = '#991b1b';
    drawRoundedRect(ctx, sp.x - 2, sp.y + sp.height - 7, sp.width + 4, 7, 3);
    ctx.fill();

    for (let i = 0; i < sp.count; i++) {
      const tx = sp.x + i * singleW;
      ctx.beginPath();
      ctx.moveTo(tx + 2, sp.y + sp.height - 5);
      ctx.lineTo(tx + singleW * 0.5, sp.y);
      ctx.lineTo(tx + singleW - 2, sp.y + sp.height - 5);
      ctx.closePath();

      const grad = ctx.createLinearGradient(tx, sp.y, tx + singleW, sp.y + sp.height);
      grad.addColorStop(0, '#f8fafc');
      grad.addColorStop(0.55, '#cbd5e1');
      grad.addColorStop(1, '#64748b');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Pontinha brilhante vermelha pra criança identificar rápido
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(tx + singleW * 0.34, sp.y + 10);
      ctx.lineTo(tx + singleW * 0.5, sp.y + 1);
      ctx.lineTo(tx + singleW * 0.66, sp.y + 10);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawEnemies(
  ctx: CanvasRenderingContext2D,
  enemies: Enemy[],
  time: number
) {
  for (const e of enemies) {
    if (!e.alive) continue;
    ctx.save();
    ctx.translate(e.x, e.y);
    const bounce = Math.sin(time * 9 + e.phase) * 3;
    ctx.translate(0, bounce);

    // Sombra suave se estiver no chão
    if (e.kind !== 'bee') {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.ellipse(0, e.height * 0.52 - bounce, e.width * 0.42, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (e.kind === 'bee') {
      // Asinhas batendo
      const wing = Math.sin(time * 28 + e.phase) * 6;
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-6, -14 + wing * 0.4, 11, 7, -0.5, 0, Math.PI * 2);
      ctx.ellipse(6, -14 - wing * 0.4, 11, 7, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Corpo amarelinho com listras
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-4, -13, 6, 26);
      ctx.fillRect(6, -11, 5, 22);
    } else if (e.kind === 'crab') {
      // Garra fofinha / robô caranguejo vermelho
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, -22, -16, 44, 30, 12);
      ctx.fill();
      ctx.stroke();

      // Perninhas andando
      const step = Math.sin(time * 16 + e.phase) * 4;
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, 14);
      ctx.lineTo(-18, 20 + step);
      ctx.moveTo(14, 14);
      ctx.lineTo(18, 20 - step);
      ctx.stroke();
    } else if (e.kind === 'slime') {
      // Slime roxinho bobo
      const squash = 1 + Math.sin(time * 10 + e.phase) * 0.08;
      ctx.scale(squash, 1 / squash);
      ctx.fillStyle = '#a855f7';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 4, 20, Math.PI, 0, false);
      ctx.lineTo(20, 16);
      ctx.quadraticCurveTo(0, 22, -20, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Joaninha/besouro robô bobo
      ctx.fillStyle = '#f97316';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 2, 19, Math.PI, 0, false);
      ctx.lineTo(19, 15);
      ctx.lineTo(-19, 15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-6, -4, 4, 0, Math.PI * 2);
      ctx.arc(7, -6, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Olhinhos bobos arregalados olhando na direção do movimento
    const eyeDir = e.dir * 2;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-7, -3, 5.5, 0, Math.PI * 2);
    ctx.arc(7, -3, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-7 + eyeDir, -3, 2.6, 0, Math.PI * 2);
    ctx.arc(7 + eyeDir, -3, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // Sobrancelha marota leve
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, -9);
    ctx.lineTo(-3, -7);
    ctx.moveTo(12, -9);
    ctx.lineTo(3, -7);
    ctx.stroke();

    ctx.restore();
  }
}

export function drawRings(
  ctx: CanvasRenderingContext2D,
  rings: Ring[],
  theme: CorreCorreTheme,
  time: number
) {
  for (const r of rings) {
    if (r.collected) continue;
    // Anéis espalhados piscam no final da vida
    if (r.scattered && r.life !== undefined && r.life < 1.0 && Math.floor(r.life * 16) % 2 === 0) {
      continue;
    }

    ctx.save();
    const bob = r.scattered ? 0 : Math.sin(time * 5 + r.phase) * 3.5;
    ctx.translate(r.x, r.y + bob);

    const spinX = Math.max(0.32, Math.abs(Math.cos(time * 3.8 + r.phase)));
    ctx.scale(spinX, 1);

    // Glow suave
    ctx.fillStyle = 'rgba(255, 224, 102, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, r.radius + 5, 0, Math.PI * 2);
    ctx.fill();

    if (theme.ringLabel === 'estrela') {
      drawStarPath(ctx, 0, 0, 5, r.radius + 2, r.radius * 0.48);
      ctx.fillStyle = theme.ringColor;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (theme.ringLabel === 'moeda') {
      ctx.fillStyle = theme.ringColor;
      ctx.beginPath();
      ctx.arc(0, 0, r.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = theme.ringInner;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(-2.5, -r.radius * 0.48, 5, r.radius * 0.96);
    } else {
      // Anel dourado clássico estilo Sonic
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 8.5;
      ctx.beginPath();
      ctx.arc(0, 0, r.radius * 0.78, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = theme.ringColor;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(0, 0, r.radius * 0.78, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = theme.ringInner;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, r.radius * 0.56, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawTurboItems(
  ctx: CanvasRenderingContext2D,
  items: TurboItem[],
  time: number
) {
  for (const t of items) {
    if (t.collected) continue;
    ctx.save();
    const bob = Math.sin(time * 5.2 + t.phase) * 5;
    ctx.translate(t.x, t.y + bob);

    // Aura pulsante arco-íris/dourada
    const pulse = 1 + Math.sin(time * 9) * 0.14;
    const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, t.radius * 1.45 * pulse);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.5, 'rgba(250, 204, 21, 0.65)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, t.radius * 1.45 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Bolha brilhante
    ctx.fillStyle = '#0ea5e9';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, t.radius * 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Raio dourado
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(3, -12);
    ctx.lineTo(-8, 1);
    ctx.lineTo(-1, 1);
    ctx.lineTo(-4, 12);
    ctx.lineTo(8, -2);
    ctx.lineTo(1, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

export function drawHeartItems(
  ctx: CanvasRenderingContext2D,
  items: HeartItem[],
  time: number
) {
  for (const h of items) {
    if (h.collected) continue;
    ctx.save();
    const bob = Math.sin(time * 4.6 + h.phase) * 5;
    const pulse = 1 + Math.sin(time * 7.5 + h.phase) * 0.1;
    ctx.translate(h.x, h.y + bob);

    // Aura luminosa rara rosa/dourada
    const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, h.radius * 1.85 * pulse);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.45, 'rgba(251, 113, 133, 0.6)');
    grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, h.radius * 1.85 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Estrelinhas girando ao redor pra mostrar que é raro e especial
    ctx.fillStyle = '#fef08a';
    for (let i = 0; i < 3; i++) {
      const ang = time * 2.8 + h.phase + (i * Math.PI * 2) / 3;
      const sx = Math.cos(ang) * (h.radius + 9);
      const sy = Math.sin(ang) * (h.radius + 6);
      drawStarPath(ctx, sx, sy, 4, 5, 2.2);
      ctx.fill();
    }

    // Desenho do coração estilo adesivo com contorno branco
    ctx.scale(pulse, pulse);
    ctx.beginPath();
    const s = h.radius * 0.85;
    ctx.moveTo(0, s * 0.92);
    ctx.bezierCurveTo(-s * 1.25, s * 0.15, -s * 1.32, -s * 0.88, -s * 0.56, -s * 0.96);
    ctx.bezierCurveTo(-s * 0.18, -s * 1.0, 0, -s * 0.65, 0, -s * 0.45);
    ctx.bezierCurveTo(0, -s * 0.65, s * 0.18, -s * 1.0, s * 0.56, -s * 0.96);
    ctx.bezierCurveTo(s * 1.32, -s * 0.88, s * 1.25, s * 0.15, 0, s * 0.92);
    ctx.closePath();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    ctx.stroke();

    const heartGrad = ctx.createLinearGradient(0, -s, 0, s);
    heartGrad.addColorStop(0, '#fb7185');
    heartGrad.addColorStop(0.55, '#ef4444');
    heartGrad.addColorStop(1, '#be123c');
    ctx.fillStyle = heartGrad;
    ctx.fill();

    // Brilho fofo no lado esquerdo do coração
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.45, -s * 0.36, s * 0.22, s * 0.13, -0.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export function drawRescueCloud(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y + 26);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-18, 4, 14, 0, Math.PI * 2);
  ctx.arc(0, -2, 18, 0, Math.PI * 2);
  ctx.arc(18, 4, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawStarPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number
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
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  for (const p of particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    if (p.shape === 'star') {
      drawStarPath(ctx, 0, 0, 5, p.size, p.size * 0.45);
      ctx.fillStyle = p.color;
      ctx.fill();
    } else if (p.shape === 'ring') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * (1.8 - alpha * 0.8), 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.shape === 'square') {
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawAmbientMotes(
  ctx: CanvasRenderingContext2D,
  motes: AmbientMote[],
  theme: CorreCorreTheme
) {
  if (theme.ambientType === 'none') return;
  ctx.save();
  for (const m of motes) {
    ctx.globalAlpha = m.alpha;
    if (theme.ambientType === 'snow') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme.ambientType === 'bubbles') {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
      ctx.stroke();
    } else if (theme.ambientType === 'pixels') {
      ctx.fillStyle = m.color;
      ctx.fillRect(m.x, m.y, m.size * 1.4, m.size * 1.4);
    } else if (theme.ambientType === 'confetti') {
      ctx.fillStyle = m.color;
      ctx.fillRect(m.x, m.y, m.size * 1.6, m.size * 0.9);
    } else {
      drawStarPath(ctx, m.x, m.y, 4, m.size * 1.4, m.size * 0.5);
      ctx.fillStyle = m.color;
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawFloatingTexts(ctx: CanvasRenderingContext2D, texts: FloatingText[]) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const t of texts) {
    const alpha = Math.max(0, Math.min(1, (t.life / t.maxLife) * 1.6));
    ctx.globalAlpha = alpha;
    const fontSize = Math.round(22 * t.scale);
    ctx.font = `900 ${fontSize}px "Fredoka", "Baloo 2", sans-serif`;
    ctx.lineWidth = 5;
    ctx.strokeStyle = t.stroke;
    ctx.lineJoin = 'round';
    ctx.strokeText(t.text, t.x, t.y);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.restore();
}
