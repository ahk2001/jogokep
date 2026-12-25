import * as THREE from 'three';
import type { CharacterId, Expression } from '../../types/arcade';
import {
  CHARACTERS,
  drawCharacterOnCanvas,
  getCachedImage,
  hasFacePhoto,
} from '../../utils/assets';
import { isMobileDevice } from '../../utils/device';
import type { RunnerTheme } from './themes';

export interface ThemeTextures {
  road: THREE.CanvasTexture;
  ground: THREE.CanvasTexture;
  curb: THREE.CanvasTexture;
  hazard: THREE.CanvasTexture;
  sky: THREE.CanvasTexture;
  building: THREE.CanvasTexture;
  tnt?: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function createRoadTexture(theme: RunnerTheme): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);

  if (theme.isRainbowRoad) {
    const colors = ['#FF4D7D', '#FF9B26', '#FFE047', '#3DDC84', '#38BDF8', '#A855F7'];
    const bandH = 512 / colors.length;
    colors.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, i * bandH, 512, bandH + 1);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(0, i * bandH, 512, 8);
    });
    // Brilho metálico suave
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = `rgba(255,255,255,${(Math.random() * 0.25).toFixed(2)})`;
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 10);
    }
  } else {
    ctx.fillStyle = theme.roadBase;
    ctx.fillRect(0, 0, 512, 512);

    // Listras de gramado no estádio
    if (theme.propStyle === 'stadium') {
      ctx.fillStyle = theme.roadAlt;
      ctx.fillRect(0, 0, 512, 256);
    }

    // Textura granulada realista (asfalto, areia ou terra)
    const pixelSize = theme.isPixel ? 16 : 3;
    const count = theme.isPixel ? 520 : 3200;
    for (let i = 0; i < count; i++) {
      const dark = Math.random() < 0.5;
      ctx.fillStyle = dark ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.07)';
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.fillRect(
        theme.isPixel ? Math.floor(x / 16) * 16 : x,
        theme.isPixel ? Math.floor(y / 16) * 16 : y,
        pixelSize,
        pixelSize
      );
    }

    // Marcas sutis de pneu nas 3 faixas
    if (theme.propStyle === 'park' || theme.propStyle === 'city' || theme.propStyle === 'glam') {
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      [85, 256, 427].forEach((laneCx) => {
        ctx.fillRect(laneCx - 34, 0, 14, 512);
        ctx.fillRect(laneCx + 20, 0, 14, 512);
      });
    }

    // Setas de velocidade sutil no tema Sonic
    if (theme.propStyle === 'speed') {
      ctx.fillStyle = 'rgba(0, 229, 255, 0.25)';
      [85, 256, 427].forEach((lx) => {
        ctx.beginPath();
        ctx.moveTo(lx, 180);
        ctx.lineTo(lx - 42, 280);
        ctx.lineTo(lx - 18, 280);
        ctx.lineTo(lx, 232);
        ctx.lineTo(lx + 18, 280);
        ctx.lineTo(lx + 42, 280);
        ctx.closePath();
        ctx.fill();
      });
    }
  }

  // Bordas externas da pista
  ctx.fillStyle = theme.roadStripe;
  ctx.fillRect(10, 0, 8, 512);
  ctx.fillRect(494, 0, 8, 512);

  // Linhas divisórias das 3 faixas (1/3 e 2/3)
  const divColor = theme.roadStripe;
  ctx.fillStyle = divColor;
  const dxs = [171, 341];
  dxs.forEach((dx) => {
    if (theme.propStyle === 'stadium') {
      ctx.fillRect(dx - 5, 0, 10, 512);
    } else {
      ctx.fillRect(dx - 5, 20, 10, 180);
      ctx.fillRect(dx - 5, 276, 10, 180);
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = isMobileDevice() ? 2 : 4;
  return tex;
}

function createGroundTexture(theme: RunnerTheme): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = theme.groundBase;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = theme.groundAlt;
  if (theme.isPixel) {
    for (let y = 0; y < 256; y += 32) {
      for (let x = 0; x < 256; x += 32) {
        if ((x / 32 + y / 32) % 2 === 0) {
          ctx.fillRect(x, y, 32, 32);
        }
      }
    }
  } else {
    ctx.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.07)';
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 4, 4);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCurbTexture(theme: RunnerTheme): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(64, 256);
  const segs = 4;
  const sh = 256 / segs;
  for (let i = 0; i < segs; i++) {
    ctx.fillStyle = i % 2 === 0 ? theme.curbA : theme.curbB;
    ctx.fillRect(0, i * sh, 64, sh + 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHazardTexture(theme: RunnerTheme): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 64);
  ctx.fillStyle = theme.obstacleLowMain;
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = theme.obstacleLowStripe;
  for (let x = -64; x < 320; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 24, 0);
    ctx.lineTo(x - 16, 64);
    ctx.lineTo(x - 40, 64);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkyTexture(theme: RunnerTheme): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(64, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, theme.skyTop);
  grad.addColorStop(0.36, theme.skyMid);
  grad.addColorStop(0.55, theme.skyBottom);
  grad.addColorStop(1.0, theme.fogColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBuildingTexture(theme: RunnerTheme): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 256);
  const isNight = theme.propStyle === 'city';
  ctx.fillStyle = isNight ? '#1E2538' : '#CBD5E1';
  ctx.fillRect(0, 0, 128, 256);
  for (let r = 0; r < 10; r++) {
    for (let col = 0; col < 4; col++) {
      const lit = (r * 7 + col * 3) % 5 !== 0;
      ctx.fillStyle = isNight
        ? lit
          ? '#FDE047'
          : '#0F172A'
        : lit
        ? '#E0F2FE'
        : '#94A3B8';
      ctx.fillRect(12 + col * 28, 12 + r * 24, 18, 14);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTntTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#B91C1C';
  for (let x = 0; x < 128; x += 16) {
    ctx.fillRect(x, 0, 6, 128);
  }
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 42, 128, 44);
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TNT', 64, 65);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createThemeTextures(theme: RunnerTheme): ThemeTextures {
  const road = createRoadTexture(theme);
  const ground = createGroundTexture(theme);
  const curb = createCurbTexture(theme);
  const hazard = createHazardTexture(theme);
  const sky = createSkyTexture(theme);
  const building = createBuildingTexture(theme);
  const tnt = theme.highObsStyle === 'tnt' ? createTntTexture() : undefined;

  return {
    road,
    ground,
    curb,
    hazard,
    sky,
    building,
    tnt,
    dispose: () => {
      road.dispose();
      ground.dispose();
      curb.dispose();
      hazard.dispose();
      sky.dispose();
      building.dispose();
      tnt?.dispose();
    },
  };
}

/**
 * Gera uma CanvasTexture com o rosto real da criança ou o avatar estilizado do personagem
 * para ser aplicada no medalhão/cabeça 3D.
 */
export function paintCharacterFaceTexture(
  canvas: HTMLCanvasElement,
  characterId: CharacterId,
  expression: Expression
): boolean {
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const s = canvas.width;
  ctx.clearRect(0, 0, s, s);

  const meta = CHARACTERS[characterId];
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, s, s);

  if (hasFacePhoto(characterId)) {
    const img = getCachedImage(characterId, expression);
    if (img) {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const scale = Math.max(s / iw, s / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.save();
      ctx.beginPath();
      ctx.arc(s / 2, s / 2, s * 0.45, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, (s - dw) / 2, (s - dh) * 0.25, dw, dh);
      ctx.restore();
      // Borda adesivo
      ctx.strokeStyle = meta.primaryColor;
      ctx.lineWidth = s * 0.05;
      ctx.beginPath();
      ctx.arc(s / 2, s / 2, s * 0.46, 0, Math.PI * 2);
      ctx.stroke();
      return true;
    }
  }

  // Fallback / personagem especial desenhado pelo utilitário compartilhado
  drawCharacterOnCanvas(ctx, {
    characterId,
    expression,
    x: s / 2,
    y: s / 2,
    size: s * 0.88,
    showBody: false,
  });
  return hasFacePhoto(characterId) ? false : true;
}
