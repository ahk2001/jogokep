import { isMobileDevice } from '../../utils/device';
import type { ItemKind } from './types';

function drawWholeItemShape(
  ctx: CanvasRenderingContext2D,
  kind: ItemKind,
  r: number,
  time: number
) {
  switch (kind) {
    case 'melancia': {
      // Striped green outer rind
      const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#4ade80');
      g.addColorStop(0.65, '#16a34a');
      g.addColorStop(1, '#14532d');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Dark green stripes clipped to circle
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = 'rgba(20, 83, 45, 0.72)';
      ctx.lineWidth = r * 0.18;
      for (const offset of [-0.62, -0.22, 0.22, 0.62]) {
        ctx.beginPath();
        ctx.arc(offset * r * 1.45, 0, r * 1.15, -Math.PI * 0.48, Math.PI * 0.48);
        ctx.stroke();
      }
      ctx.restore();

      // Glossy sticker outline & highlight
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.34, -r * 0.34, r * 0.26, r * 0.14, -Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'abacaxi': {
      // Crown of green leaves on top
      ctx.save();
      ctx.fillStyle = '#16a34a';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      for (const a of [-0.55, -0.25, 0, 0.25, 0.55]) {
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(-r * 0.14, -r * 0.62);
        ctx.quadraticCurveTo(0, -r * 1.38, r * 0.14, -r * 0.62);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // Golden oval body
      const g = ctx.createRadialGradient(-r * 0.22, -r * 0.1, r * 0.1, 0, r * 0.08, r * 0.95);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.55, '#facc15');
      g.addColorStop(1, '#ca8a04');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.12, r * 0.72, r * 0.86, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cross-hatch texture
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, r * 0.12, r * 0.7, r * 0.84, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.45)';
      ctx.lineWidth = 2.5;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(i * r * 0.32 - r, -r);
        ctx.lineTo(i * r * 0.32 + r, r * 1.2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i * r * 0.32 + r, -r);
        ctx.lineTo(i * r * 0.32 - r, r * 1.2);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.12, r * 0.72, r * 0.86, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.36)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.25, -r * 0.2, r * 0.16, r * 0.28, -0.25, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'morango': {
      // Cute heart-berry body
      const g = ctx.createRadialGradient(-r * 0.25, -r * 0.2, r * 0.08, 0, 0, r * 1.05);
      g.addColorStop(0, '#fb7185');
      g.addColorStop(0.5, '#ef4444');
      g.addColorStop(1, '#b91c1c');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.96);
      ctx.bezierCurveTo(-r * 0.98, r * 0.48, -r * 0.98, -r * 0.56, 0, -r * 0.58);
      ctx.bezierCurveTo(r * 0.98, -r * 0.56, r * 0.98, r * 0.48, 0, r * 0.96);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny yellow seeds
      ctx.fillStyle = '#fef08a';
      const seeds = [
        [-0.36, -0.15],
        [0, -0.22],
        [0.36, -0.15],
        [-0.45, 0.18],
        [-0.16, 0.22],
        [0.16, 0.22],
        [0.45, 0.18],
        [-0.22, 0.52],
        [0.22, 0.52],
        [0, 0.65],
      ];
      for (const [sx, sy] of seeds) {
        ctx.beginPath();
        ctx.ellipse(sx * r, sy * r, r * 0.06, r * 0.09, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Leaf cap
      ctx.fillStyle = '#22c55e';
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 2;
      for (const a of [-0.65, -0.22, 0.22, 0.65]) {
        ctx.save();
        ctx.translate(0, -r * 0.54);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.2, r * 0.18, r * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // Stem
      ctx.strokeStyle = '#166534';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.62);
      ctx.lineTo(r * 0.08, -r * 0.92);
      ctx.stroke();
      break;
    }

    case 'laranja': {
      const g = ctx.createRadialGradient(-r * 0.26, -r * 0.26, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#fde047');
      g.addColorStop(0.45, '#fb923c');
      g.addColorStop(1, '#ea580c');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, r * 0.04, r * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Subtle orange dimples
      ctx.fillStyle = 'rgba(194, 65, 12, 0.28)';
      for (const [dx, dy] of [
        [-0.35, 0.25],
        [0.15, 0.4],
        [0.42, 0.08],
        [0.05, 0.05],
        [-0.1, -0.32],
      ]) {
        ctx.beginPath();
        ctx.arc(dx * r, dy * r, r * 0.06, 0, Math.PI * 2);
        ctx.fill();
      }

      // Leaf & stem
      ctx.fillStyle = '#22c55e';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(r * 0.28, -r * 0.85, r * 0.34, r * 0.16, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.82);
      ctx.lineTo(-r * 0.04, -r * 1.02);
      ctx.stroke();

      // Shine
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.34, -r * 0.3, r * 0.22, r * 0.12, -0.7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'estrela': {
      // Soft glowing aura
      const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.35);
      aura.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
      aura.addColorStop(1, 'rgba(244, 114, 182, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createLinearGradient(-r, -r, r, r);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.5, '#facc15');
      g.addColorStop(1, '#f472b6');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.lineJoin = 'round';
      drawStarPath(ctx, 0, 0, 5, r * 1.04, r * 0.48);
      ctx.fill();
      ctx.stroke();

      // Cute eyes & smile
      ctx.fillStyle = '#4c1d95';
      ctx.beginPath();
      ctx.arc(-r * 0.18, -r * 0.06, r * 0.08, 0, Math.PI * 2);
      ctx.arc(r * 0.18, -r * 0.06, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4c1d95';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, r * 0.06, r * 0.16, 0.2, Math.PI - 0.2);
      ctx.stroke();
      break;
    }

    case 'cupcake': {
      // Wrapper base
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, r * 0.05);
      ctx.lineTo(-r * 0.45, r * 0.85);
      ctx.lineTo(r * 0.45, r * 0.85);
      ctx.lineTo(r * 0.62, r * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wrapper stripes
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2.5;
      for (const tx of [-0.28, 0, 0.28]) {
        ctx.beginPath();
        ctx.moveTo(tx * r * 1.15, r * 0.1);
        ctx.lineTo(tx * r * 0.85, r * 0.8);
        ctx.stroke();
      }

      // Pink frosting puffs
      const fg = ctx.createRadialGradient(-r * 0.2, -r * 0.35, r * 0.08, 0, -r * 0.1, r * 0.9);
      fg.addColorStop(0, '#fbcfe8');
      fg.addColorStop(0.55, '#f472b6');
      fg.addColorStop(1, '#db2777');
      ctx.fillStyle = fg;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-r * 0.36, -r * 0.04, r * 0.38, 0, Math.PI * 2);
      ctx.arc(r * 0.36, -r * 0.04, r * 0.38, 0, Math.PI * 2);
      ctx.arc(0, -r * 0.26, r * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, r * 0.08);
      ctx.quadraticCurveTo(-r * 0.82, -r * 0.42, -r * 0.2, -r * 0.66);
      ctx.quadraticCurveTo(0, -r * 0.78, r * 0.22, -r * 0.64);
      ctx.quadraticCurveTo(r * 0.82, -r * 0.42, r * 0.72, r * 0.08);
      ctx.quadraticCurveTo(0, r * 0.22, -r * 0.72, r * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sprinkles
      const sprinkles = [
        [-0.3, -0.25, '#fde047', 0.4],
        [0.24, -0.18, '#38bdf8', -0.5],
        [-0.08, -0.02, '#4ade80', 0.8],
        [0.38, 0.0, '#fef08a', 0.2],
        [-0.4, 0.02, '#ffffff', -0.6],
      ] as const;
      for (const [sx, sy, col, ang] of sprinkles) {
        ctx.save();
        ctx.translate(sx * r, sy * r);
        ctx.rotate(ang);
        ctx.fillStyle = col;
        ctx.fillRect(-r * 0.1, -r * 0.04, r * 0.2, r * 0.08);
        ctx.restore();
      }

      // Cherry on top
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -r * 0.72, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.arc(-r * 0.07, -r * 0.78, r * 0.06, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'rosquinha': {
      // Golden dough base
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Strawberry frosting ring
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.arc(0, -r * 0.04, r * 0.84, 0, Math.PI * 2);
      ctx.fill();

      // Sprinkles
      const spr = [
        [-0.5, -0.25, '#fde047', 0.4],
        [0.48, -0.28, '#38bdf8', -0.4],
        [-0.45, 0.36, '#4ade80', 0.9],
        [0.44, 0.34, '#fef08a', -0.8],
        [0, -0.58, '#ffffff', 0.1],
        [0, 0.56, '#c084fc', 0.3],
      ] as const;
      for (const [sx, sy, col, ang] of spr) {
        ctx.save();
        ctx.translate(sx * r, sy * r);
        ctx.rotate(ang);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.roundRect(-r * 0.12, -r * 0.045, r * 0.24, r * 0.09, r * 0.045);
        ctx.fill();
        ctx.restore();
      }

      // Inner hole (destination look using dark warm shade)
      ctx.fillStyle = '#7c2d12';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'futebol': {
      // Classic glossy soccer ball
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.75, '#e2e8f0');
      g.addColorStop(1, '#94a3b8');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // White sticker border outside
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.98, 0, Math.PI * 2);
      ctx.stroke();

      // Center black pentagon
      ctx.fillStyle = '#0f172a';
      drawPolygon(ctx, 0, 0, 5, r * 0.34, -Math.PI / 2);
      ctx.fill();

      // Outer pentagon patches + connecting lines
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        const ix = Math.cos(a) * r * 0.34;
        const iy = Math.sin(a) * r * 0.34;
        const ox = Math.cos(a) * r * 0.78;
        const oy = Math.sin(a) * r * 0.78;
        ctx.beginPath();
        ctx.moveTo(ix, iy);
        ctx.lineTo(ox, oy);
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
        ctx.clip();
        drawPolygon(ctx, ox * 1.12, oy * 1.12, 5, r * 0.28, a);
        ctx.fill();
        ctx.restore();
      }

      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.32, -r * 0.32, r * 0.22, r * 0.12, -0.7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'bloco': {
      // Minecraft grass block styled as crisp sticker cube
      const s = r * 1.54;
      const half = s / 2;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-half, -half, s, s, r * 0.16);
      ctx.clip();

      // Dirt base
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-half, -half, s, s);

      // Pixel dirt shading
      const cell = s / 6;
      const dirtPalette = ['#78350f', '#b45309', '#92400e', '#a16207'];
      for (let gx = 0; gx < 6; gx++) {
        for (let gy = 2; gy < 6; gy++) {
          ctx.fillStyle = dirtPalette[(gx * 3 + gy * 5) % dirtPalette.length];
          ctx.fillRect(-half + gx * cell, -half + gy * cell, cell + 0.5, cell + 0.5);
        }
      }

      // Bright grass top
      const grassH = [2, 2.6, 1.8, 2.7, 2.1, 2.4];
      for (let gx = 0; gx < 6; gx++) {
        ctx.fillStyle = gx % 2 === 0 ? '#22c55e' : '#4ade80';
        ctx.fillRect(-half + gx * cell, -half, cell + 0.5, cell * grassH[gx]);
        ctx.fillStyle = '#15803d';
        ctx.fillRect(
          -half + gx * cell,
          -half + cell * grassH[gx] - cell * 0.28,
          cell + 0.5,
          cell * 0.3
        );
      }

      // Sparkling diamond pixels
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-half + cell * 2, -half + cell * 3.5, cell * 0.7, cell * 0.7);
      ctx.fillRect(-half + cell * 4, -half + cell * 4.3, cell * 0.6, cell * 0.6);
      ctx.restore();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-half, -half, s, s, r * 0.16);
      ctx.stroke();
      break;
    }

    case 'anel': {
      // Bonus spinning golden ring!
      const pulse = 1 + 0.08 * Math.sin(time * 9);
      const aura = ctx.createRadialGradient(0, 0, r * 0.35, 0, 0, r * 1.45 * pulse);
      aura.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
      aura.addColorStop(0.6, 'rgba(245, 158, 11, 0.28)');
      aura.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.45 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Outer white sticker ring
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = r * 0.44;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.stroke();

      // Golden metallic body
      const rg = ctx.createLinearGradient(-r, -r, r, r);
      rg.addColorStop(0, '#fef08a');
      rg.addColorStop(0.4, '#facc15');
      rg.addColorStop(0.75, '#f59e0b');
      rg.addColorStop(1, '#fef08a');
      ctx.strokeStyle = rg;
      ctx.lineWidth = r * 0.3;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.stroke();

      // Gleam highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = r * 0.09;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, -Math.PI * 0.85, -Math.PI * 0.42);
      ctx.stroke();

      // Tiny "+3" badge sparkle
      ctx.fillStyle = '#ffffff';
      drawStarPath(ctx, r * 0.68, -r * 0.68, 4, r * 0.3, r * 0.1);
      ctx.fill();
      break;
    }

    case 'bomba': {
      // Unmistakable pulsing red warning aura
      const warnPulse = 0.55 + 0.35 * Math.sin(time * 14);
      const aura = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.55);
      aura.addColorStop(0, `rgba(239, 68, 68, ${warnPulse})`);
      aura.addColorStop(0.65, `rgba(239, 68, 68, ${warnPulse * 0.35})`);
      aura.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
      ctx.fill();

      // Danger dashed ring
      ctx.save();
      ctx.strokeStyle = `rgba(254, 202, 202, ${0.55 + 0.35 * Math.sin(time * 12)})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 6]);
      ctx.rotate(time * 2.5);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Fuse cord
      ctx.strokeStyle = '#d6d3d1';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.85);
      ctx.quadraticCurveTo(r * 0.25, -r * 1.25, r * 0.55, -r * 1.16);
      ctx.stroke();

      // Lit blinking spark on fuse
      const sp = 0.85 + 0.35 * Math.sin(time * 26);
      ctx.fillStyle = '#f97316';
      drawStarPath(ctx, r * 0.58, -r * 1.16, 6, r * 0.36 * sp, r * 0.16 * sp);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      drawStarPath(ctx, r * 0.58, -r * 1.16, 6, r * 0.2 * sp, r * 0.09 * sp);
      ctx.fill();

      // Metal cap on top
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-r * 0.26, -r * 1.0, r * 0.52, r * 0.26, 4);
      ctx.fill();
      ctx.stroke();

      // Big glossy dark body
      const bg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      bg.addColorStop(0, '#475569');
      bg.addColorStop(0.45, '#1e293b');
      bg.addColorStop(1, '#020617');
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, r * 0.04, r * 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Clear cartoon skull/danger X icon
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.32, -r * 0.24);
      ctx.lineTo(r * 0.32, r * 0.32);
      ctx.moveTo(r * 0.32, -r * 0.24);
      ctx.lineTo(-r * 0.32, r * 0.32);
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.32, -r * 0.24);
      ctx.lineTo(r * 0.32, r * 0.32);
      ctx.moveTo(r * 0.32, -r * 0.24);
      ctx.lineTo(-r * 0.32, r * 0.32);
      ctx.stroke();

      // Specular shine
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.38, -r * 0.34, r * 0.2, r * 0.11, -0.7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
}

export function drawItem(
  ctx: CanvasRenderingContext2D,
  kind: ItemKind,
  x: number,
  y: number,
  radius: number,
  angle: number,
  time: number
) {
  ctx.save();
  ctx.translate(x, y);

  // No iOS/mobile evita shadowBlur caro por fruta em cada frame; usa halo simples para bomba
  if (isMobileDevice()) {
    ctx.beginPath();
    if (kind === 'bomba') {
      ctx.arc(0, 0, radius * 1.18, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239,68,68,0.28)';
    } else {
      ctx.arc(0, 5, radius * 0.96, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15,23,42,0.22)';
    }
    ctx.fill();
  } else {
    ctx.shadowColor = kind === 'bomba' ? 'rgba(239,68,68,0.65)' : 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = kind === 'bomba' ? 18 : 10;
    ctx.shadowOffsetY = kind === 'bomba' ? 0 : 6;
  }

  ctx.rotate(angle);
  drawWholeItemShape(ctx, kind, radius, time);
  ctx.restore();
}

export function drawSlicedHalf(
  ctx: CanvasRenderingContext2D,
  kind: ItemKind,
  side: -1 | 1,
  x: number,
  y: number,
  radius: number,
  angle: number,
  sliceAngle: number,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Clip left or right half along the slice axis
  ctx.save();
  ctx.rotate(sliceAngle);
  ctx.beginPath();
  if (side === -1) {
    ctx.rect(-radius * 2, -radius * 2, radius * 2, radius * 4);
  } else {
    ctx.rect(0, -radius * 2, radius * 2, radius * 4);
  }
  ctx.clip();
  ctx.rotate(-sliceAngle);

  drawWholeItemShape(ctx, kind, radius, 0);

  // Juicy inner cut face for fruits!
  if (kind === 'melancia') {
    ctx.fillStyle = '#ff3b5c';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.84, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f2937';
    for (const [sx, sy] of [
      [-0.35, -0.35],
      [0.35, -0.35],
      [-0.35, 0.35],
      [0.35, 0.35],
      [0, 0],
    ]) {
      ctx.beginPath();
      ctx.ellipse(sx * radius, sy * radius, radius * 0.06, radius * 0.1, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'laranja') {
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * radius * 0.76, Math.sin(a) * radius * 0.76);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Crisp glowing cut seam line
  ctx.save();
  ctx.rotate(sliceAngle);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -radius * 0.95);
  ctx.lineTo(0, radius * 0.95);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawStarPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerRadius: number,
  innerRadius: number
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerRadius);
  ctx.closePath();
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  sides: number,
  radius: number,
  startAngle: number
) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = startAngle + (i * Math.PI * 2) / sides;
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}
