import { TILE_SIZE } from './levels';
import { SimulationFX } from './physics';
import { BallState, LevelRuntime } from './types';

export interface CameraState {
  x: number;
  y: number;
  scale: number;
}

export function createCameraState(): CameraState {
  return { x: 0, y: 0, scale: 1 };
}

export function updateCamera(
  cam: CameraState,
  level: LevelRuntime,
  focusX: number,
  focusY: number,
  viewW: number,
  viewH: number,
  touchControlsActive: boolean,
  dt: number
): void {
  const isPortrait = viewH > viewW * 1.05;
  const targetSpanX = isPortrait ? 430 : 740;
  const targetSpanY = isPortrait ? 520 : 450;

  const rawScale = Math.min(viewW / targetSpanX, viewH / targetSpanY);
  cam.scale = Math.max(0.65, Math.min(2.1, rawScale));

  const worldW = level.cols * TILE_SIZE;
  const worldH = level.rows * TILE_SIZE;
  const visibleW = viewW / cam.scale;
  const visibleH = viewH / cam.scale;

  // Shift focus slightly upward if touch controls occupy bottom corners on mobile
  const verticalBias = touchControlsActive && isPortrait ? visibleH * 0.08 : 0;

  let targetX = focusX - visibleW / 2;
  let targetY = focusY - visibleH / 2 + verticalBias;

  if (worldW <= visibleW) {
    targetX = (worldW - visibleW) / 2;
  } else {
    targetX = Math.max(0, Math.min(worldW - visibleW, targetX));
  }

  if (worldH <= visibleH) {
    targetY = (worldH - visibleH) / 2;
  } else {
    targetY = Math.max(0, Math.min(worldH - visibleH, targetY));
  }

  const lerp = Math.min(1, dt * 8.5);
  cam.x += (targetX - cam.x) * lerp;
  cam.y += (targetY - cam.y) * lerp;
}

function drawBrickTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  color: string,
  dark: string
): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, s + 0.5, s + 0.5);

  // Top bevel
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(x, y, s, 3);

  // Mortar lines
  ctx.fillStyle = dark;
  ctx.fillRect(x, y + s * 0.48, s, 2.5);
  ctx.fillRect(x, y + s - 2.5, s, 2.5);
  ctx.fillRect(x + s * 0.48, y, 2.5, s * 0.48);
  ctx.fillRect(x + s * 0.22, y + s * 0.5, 2.5, s * 0.48);
  ctx.fillRect(x + s * 0.78, y + s * 0.5, 2.5, s * 0.48);
}

function drawSpike(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'
): void {
  ctx.save();
  ctx.translate(x + s / 2, y + s / 2);
  if (dir === 'DOWN') ctx.rotate(Math.PI);
  else if (dir === 'LEFT') ctx.rotate(-Math.PI / 2);
  else if (dir === 'RIGHT') ctx.rotate(Math.PI / 2);

  // Draw two crisp metallic/crimson-tipped spikes per tile
  const half = s / 2;
  for (let i = 0; i < 2; i++) {
    const sx = -half + i * half + 2;
    const sw = half - 4;
    ctx.beginPath();
    ctx.moveTo(sx, half);
    ctx.lineTo(sx + sw / 2, -half + 6);
    ctx.lineTo(sx + sw, half);
    ctx.closePath();

    const grad = ctx.createLinearGradient(sx, -half + 6, sx, half);
    grad.addColorStop(0, '#F43F5E');
    grad.addColorStop(0.35, '#CBD5E1');
    grad.addColorStop(1, '#475569');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#1E293B';
    ctx.stroke();
  }
  ctx.restore();
}

function drawRingHalf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  orientation: 'vertical' | 'horizontal',
  collected: boolean,
  half: 'back' | 'front',
  time: number
): void {
  ctx.save();
  ctx.translate(x, y);

  const rx = orientation === 'vertical' ? 7 : 18;
  const ry = orientation === 'vertical' ? 18 : 7;

  const startAngle =
    half === 'back'
      ? orientation === 'vertical'
        ? Math.PI * 0.5
        : Math.PI
      : orientation === 'vertical'
        ? -Math.PI * 0.5
        : 0;
  const endAngle = startAngle + Math.PI;

  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, startAngle, endAngle);

  if (collected) {
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.stroke();
  } else {
    // Outer dark rim
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Inner gleaming gold
    const pulse = 0.85 + Math.sin(time * 4) * 0.15;
    ctx.strokeStyle = half === 'front' ? '#FBBF24' : '#D97706';
    ctx.lineWidth = 4.5;
    ctx.stroke();

    // Highlight spark
    if (half === 'front') {
      ctx.strokeStyle = `rgba(254, 240, 138, ${pulse})`;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawBallFace(ctx: CanvasRenderingContext2D, ball: BallState): void {
  const r = ball.radius;
  const lookX = Math.max(-1, Math.min(1, ball.vx / 260)) * r * 0.15;
  const lookY = Math.max(-1, Math.min(1, ball.vy / 480)) * r * 0.12;

  let mood = ball.faceMood;
  if (mood === 'normal') {
    if (ball.vy > 360 && !ball.inWater) {
      mood = 'surprised';
    } else if (ball.inWater || ball.isBig) {
      mood = 'puffed';
    }
  }

  ctx.save();
  ctx.translate(lookX, lookY);

  const eyeY = -r * 0.14;
  const eyeX = r * 0.31;
  const eyeR = Math.max(2.6, r * 0.2);
  const isBlinking = ball.blinkTimer < 0;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (mood === 'impact') {
    // Squinted > < grimace eyes
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = Math.max(1.8, r * 0.13);

    // Left >
    ctx.beginPath();
    ctx.moveTo(-eyeX - eyeR * 0.7, eyeY - eyeR * 0.65);
    ctx.lineTo(-eyeX + eyeR * 0.45, eyeY);
    ctx.lineTo(-eyeX - eyeR * 0.7, eyeY + eyeR * 0.65);
    ctx.stroke();

    // Right <
    ctx.beginPath();
    ctx.moveTo(eyeX + eyeR * 0.7, eyeY - eyeR * 0.65);
    ctx.lineTo(eyeX - eyeR * 0.45, eyeY);
    ctx.lineTo(eyeX + eyeR * 0.7, eyeY + eyeR * 0.65);
    ctx.stroke();

    // Wavy clenched grimace mouth
    const my = r * 0.3;
    ctx.beginPath();
    ctx.moveTo(-r * 0.34, my);
    ctx.lineTo(-r * 0.17, my - r * 0.1);
    ctx.lineTo(0, my + r * 0.08);
    ctx.lineTo(r * 0.17, my - r * 0.1);
    ctx.lineTo(r * 0.34, my);
    ctx.stroke();
  } else if (mood === 'happy') {
    // Happy ^ ^ curved eyes
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = Math.max(1.8, r * 0.14);
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(dir * eyeX, eyeY + eyeR * 0.25, eyeR * 0.85, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }

    // Wide cheerful D-grin + pink tongue
    const my = r * 0.18;
    ctx.fillStyle = '#4C0519';
    ctx.beginPath();
    ctx.arc(0, my, r * 0.34, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = Math.max(1.3, r * 0.09);
    ctx.stroke();

    ctx.fillStyle = '#FDA4AF';
    ctx.beginPath();
    ctx.ellipse(0, my + r * 0.22, r * 0.16, r * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === 'wink') {
    // Left eye winking >
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = Math.max(1.8, r * 0.13);
    ctx.beginPath();
    ctx.moveTo(-eyeX - eyeR * 0.65, eyeY - eyeR * 0.55);
    ctx.lineTo(-eyeX + eyeR * 0.45, eyeY);
    ctx.lineTo(-eyeX - eyeR * 0.65, eyeY + eyeR * 0.55);
    ctx.stroke();

    // Right eye wide open
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, eyeR * 1.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = Math.max(1.1, r * 0.08);
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(eyeX + lookX * 0.3, eyeY + lookY * 0.3, eyeR * 0.52, 0, Math.PI * 2);
    ctx.fill();

    // Cheeky crooked grin + tongue sticking out (:P)
    const my = r * 0.22;
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = Math.max(1.5, r * 0.11);
    ctx.beginPath();
    ctx.moveTo(-r * 0.3, my);
    ctx.quadraticCurveTo(0, my + r * 0.24, r * 0.32, my - r * 0.04);
    ctx.stroke();

    // Silly pink tongue
    ctx.fillStyle = '#FB7185';
    ctx.strokeStyle = '#881337';
    ctx.lineWidth = Math.max(1.1, r * 0.07);
    ctx.beginPath();
    ctx.ellipse(r * 0.14, my + r * 0.2, r * 0.13, r * 0.16, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (mood === 'surprised') {
    // Wide startled eyes
    for (const dir of [-1, 1]) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(dir * eyeX, eyeY - r * 0.04, eyeR * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = Math.max(1.1, r * 0.08);
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(dir * eyeX, eyeY - r * 0.04 + lookY * 0.35, eyeR * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }

    // Surprised "O" mouth
    ctx.fillStyle = '#4C0519';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.32, r * 0.16, r * 0.21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = Math.max(1.2, r * 0.09);
    ctx.stroke();
  } else if (mood === 'puffed') {
    // Big wide eyes (holding breath / inflated)
    for (const dir of [-1, 1]) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(dir * eyeX, eyeY, eyeR * 1.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = Math.max(1.1, r * 0.08);
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(dir * eyeX + lookX * 0.35, eyeY + lookY * 0.35, eyeR * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rosy puffed cheeks
    ctx.fillStyle = 'rgba(255, 228, 230, 0.55)';
    ctx.beginPath();
    ctx.arc(-r * 0.42, r * 0.22, r * 0.15, 0, Math.PI * 2);
    ctx.arc(r * 0.42, r * 0.22, r * 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Tight puffed mouth
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = Math.max(1.5, r * 0.11);
    ctx.beginPath();
    ctx.moveTo(-r * 0.22, r * 0.25);
    ctx.quadraticCurveTo(0, r * 0.34, r * 0.22, r * 0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-r * 0.24, r * 0.25, r * 0.08, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(r * 0.24, r * 0.25, r * 0.08, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
  } else {
    // Normal cheerful face with natural blink
    if (isBlinking) {
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = Math.max(1.6, r * 0.12);
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * eyeX - eyeR * 0.75, eyeY);
        ctx.lineTo(dir * eyeX + eyeR * 0.75, eyeY);
        ctx.stroke();
      }
    } else {
      for (const dir of [-1, 1]) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(dir * eyeX, eyeY, eyeR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = Math.max(1.1, r * 0.08);
        ctx.stroke();

        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(dir * eyeX + lookX * 0.35, eyeY + lookY * 0.35, eyeR * 0.52, 0, Math.PI * 2);
        ctx.fill();

        // Tiny eye glint
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(dir * eyeX + lookX * 0.35 - eyeR * 0.18, eyeY + lookY * 0.35 - eyeR * 0.18, eyeR * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Friendly smile
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = Math.max(1.5, r * 0.11);
    ctx.beginPath();
    ctx.arc(0, r * 0.16, r * 0.26, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
  }

  ctx.restore();
}

export function renderGameWorld(
  ctx: CanvasRenderingContext2D,
  level: LevelRuntime,
  ball: BallState,
  cam: CameraState,
  fx: SimulationFX,
  viewW: number,
  viewH: number,
  time: number
): void {
  // 1. Sky Background
  const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
  skyGrad.addColorStop(0, level.def.skyTop);
  skyGrad.addColorStop(1, level.def.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, viewW, viewH);

  // Subtle drifting clouds in screen-space parallax
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  for (let i = 0; i < 6; i++) {
    const cloudSpan = viewW + 260;
    const cx = (((i * 290 - cam.x * 0.18 + time * (8 + (i % 3) * 3)) % cloudSpan) + cloudSpan) % cloudSpan - 130;
    const cy = 55 + (i % 3) * 72;
    const cw = 74 + (i % 2) * 32;
    ctx.beginPath();
    ctx.arc(cx, cy, cw * 0.28, 0, Math.PI * 2);
    ctx.arc(cx + cw * 0.28, cy - 8, cw * 0.34, 0, Math.PI * 2);
    ctx.arc(cx + cw * 0.58, cy, cw * 0.26, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();

  // Camera shake offset
  let shakeX = 0;
  let shakeY = 0;
  if (fx.shakeTime > 0) {
    const decay = fx.shakeTime / 0.34;
    const mag = fx.shakeMag * decay;
    shakeX = (Math.random() - 0.5) * 2 * mag;
    shakeY = (Math.random() - 0.5) * 2 * mag;
  }

  ctx.scale(cam.scale, cam.scale);
  ctx.translate(-cam.x + shakeX / cam.scale, -cam.y + shakeY / cam.scale);

  // Determine visible tile bounds for fast rendering
  const visibleW = viewW / cam.scale;
  const visibleH = viewH / cam.scale;
  const cStart = Math.max(0, Math.floor(cam.x / TILE_SIZE) - 1);
  const cEnd = Math.min(level.cols - 1, Math.ceil((cam.x + visibleW) / TILE_SIZE) + 1);
  const rStart = Math.max(0, Math.floor(cam.y / TILE_SIZE) - 1);
  const rEnd = Math.min(level.rows - 1, Math.ceil((cam.y + visibleH) / TILE_SIZE) + 1);

  // 2. Exit Gate (behind ball)
  {
    const g = level.exitGate;
    const gx = g.x - g.width / 2;
    const gy = g.y - g.height;

    // Gate outer frame
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(gx - 4, gy - 4, g.width + 8, g.height + 4, [18, 18, 0, 0]);
    ctx.fill();

    // Inner portal glow
    const portalGrad = ctx.createLinearGradient(gx, gy, gx, g.y);
    if (g.isOpen) {
      portalGrad.addColorStop(0, '#38BDF8');
      portalGrad.addColorStop(0.5, '#0EA5E9');
      portalGrad.addColorStop(1, '#FDE047');
    } else {
      portalGrad.addColorStop(0, '#1E293B');
      portalGrad.addColorStop(1, '#0F172A');
    }
    ctx.fillStyle = portalGrad;
    ctx.beginPath();
    ctx.roundRect(gx, gy, g.width, g.height, [14, 14, 0, 0]);
    ctx.fill();

    // Sliding shutters when closed -> opening
    const shutterHeight = g.height * (1 - g.openAnim);
    if (shutterHeight > 2) {
      ctx.fillStyle = '#64748B';
      ctx.beginPath();
      ctx.roundRect(gx, gy, g.width, shutterHeight, [14, 14, 0, 0]);
      ctx.fill();

      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2;
      for (let barY = gy + 12; barY < gy + shutterHeight - 4; barY += 12) {
        ctx.beginPath();
        ctx.moveTo(gx + 4, barY);
        ctx.lineTo(gx + g.width - 4, barY);
        ctx.stroke();
      }
    } else {
      // Open portal sparkle swirl
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(g.x, g.y - g.height * 0.45, 10 + Math.sin(time * 5) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // 3. Solid Tiles, Slopes, Spikes, Pumps, Bounce Pads
  for (let r = rStart; r <= rEnd; r++) {
    for (let c = cStart; c <= cEnd; c++) {
      const tile = level.tiles[r][c];
      if (tile === 'EMPTY' || tile === 'WATER') continue;
      const tx = c * TILE_SIZE;
      const ty = r * TILE_SIZE;

      switch (tile) {
        case 'BRICK':
          drawBrickTile(ctx, tx, ty, TILE_SIZE, level.def.brickColor, level.def.brickDark);
          break;

        case 'SLOPE_UP_RIGHT':
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(tx + TILE_SIZE, ty);
          ctx.lineTo(tx + TILE_SIZE, ty + TILE_SIZE);
          ctx.lineTo(tx, ty + TILE_SIZE);
          ctx.closePath();
          ctx.clip();
          drawBrickTile(ctx, tx, ty, TILE_SIZE, level.def.brickColor, level.def.brickDark);
          ctx.restore();
          ctx.strokeStyle = level.def.brickDark;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(tx, ty + TILE_SIZE);
          ctx.lineTo(tx + TILE_SIZE, ty);
          ctx.stroke();
          break;

        case 'SLOPE_UP_LEFT':
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(tx + TILE_SIZE, ty + TILE_SIZE);
          ctx.lineTo(tx, ty + TILE_SIZE);
          ctx.closePath();
          ctx.clip();
          drawBrickTile(ctx, tx, ty, TILE_SIZE, level.def.brickColor, level.def.brickDark);
          ctx.restore();
          ctx.strokeStyle = level.def.brickDark;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(tx + TILE_SIZE, ty + TILE_SIZE);
          ctx.stroke();
          break;

        case 'BOUNCE_PAD':
          ctx.fillStyle = '#0369A1';
          ctx.fillRect(tx, ty + 6, TILE_SIZE, TILE_SIZE - 6);
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath();
          ctx.roundRect(tx - 1, ty, TILE_SIZE + 2, 12, 4);
          ctx.fill();
          // Chevron up arrows
          ctx.strokeStyle = '#E0F2FE';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(tx + 12, ty + 26);
          ctx.lineTo(tx + TILE_SIZE / 2, ty + 18);
          ctx.lineTo(tx + TILE_SIZE - 12, ty + 26);
          ctx.stroke();
          break;

        case 'PUMP':
          ctx.fillStyle = '#059669';
          ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = '#34D399';
          ctx.fillRect(tx + 3, ty + 3, TILE_SIZE - 6, 8);
          // Expand icon
          ctx.strokeStyle = '#ECFDF5';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(tx + TILE_SIZE / 2, ty + TILE_SIZE / 2 + 2, 8, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#ECFDF5';
          ctx.fillRect(tx + TILE_SIZE / 2 - 4, ty + TILE_SIZE / 2 + 1, 8, 2);
          ctx.fillRect(tx + TILE_SIZE / 2 - 1, ty + TILE_SIZE / 2 - 2, 2, 8);
          break;

        case 'DEFLATE':
          ctx.fillStyle = '#EA580C';
          ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = '#FDBA74';
          ctx.fillRect(tx + 3, ty + 3, TILE_SIZE - 6, 8);
          // Shrink icon
          ctx.strokeStyle = '#FFF7ED';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(tx + TILE_SIZE / 2, ty + TILE_SIZE / 2 + 2, 8, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#FFF7ED';
          ctx.fillRect(tx + TILE_SIZE / 2 - 4, ty + TILE_SIZE / 2 + 1, 8, 2);
          break;

        case 'SPIKE_UP':
          drawSpike(ctx, tx, ty, TILE_SIZE, 'UP');
          break;
        case 'SPIKE_DOWN':
          drawSpike(ctx, tx, ty, TILE_SIZE, 'DOWN');
          break;
        case 'SPIKE_LEFT':
          drawSpike(ctx, tx, ty, TILE_SIZE, 'LEFT');
          break;
        case 'SPIKE_RIGHT':
          drawSpike(ctx, tx, ty, TILE_SIZE, 'RIGHT');
          break;
      }
    }
  }

  // 4. Checkpoints
  for (const cp of level.checkpoints) {
    const floatY = Math.sin(time * 3 + cp.id) * 3;
    ctx.save();
    ctx.translate(cp.x, cp.y + floatY);

    if (cp.activated) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(11, 0);
    ctx.lineTo(0, 13);
    ctx.lineTo(-11, 0);
    ctx.closePath();

    ctx.fillStyle = cp.activated ? '#10B981' : '#FBBF24';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = cp.activated ? '#065F46' : '#92400E';
    ctx.stroke();
    ctx.restore();
  }

  // 5. Extra Life Orbs
  for (const orb of level.lifeOrbs) {
    if (orb.collected) continue;
    const floatY = Math.sin(time * 3.5 + orb.id) * 3;
    ctx.save();
    ctx.translate(orb.x, orb.y + floatY);

    ctx.fillStyle = 'rgba(225, 29, 72, 0.18)';
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-4, -1.2, 8, 2.4);
    ctx.fillRect(-1.2, -4, 2.4, 8);
    ctx.restore();
  }

  // 6. Back half of Rings
  for (const ring of level.rings) {
    drawRingHalf(ctx, ring.x, ring.y, ring.orientation, ring.collected, 'back', time);
  }

  // 7. Spiders (Patrolling Spike Hazards)
  for (const sp of level.spiders) {
    ctx.save();
    ctx.translate(sp.x, sp.y);

    // 8 metallic legs
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI * 2 * i) / 8 + Math.sin(sp.phase + i) * 0.15;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * 8, Math.sin(ang) * 8);
      ctx.lineTo(Math.cos(ang) * (sp.radius + 4), Math.sin(ang) * (sp.radius + 4));
      ctx.stroke();
    }

    // Body orb
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(0, 0, sp.radius - 3, 0, Math.PI * 2);
    ctx.fill();

    // Menacing glowing red eye core
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FCA5A5';
    ctx.beginPath();
    ctx.arc(-1.8, -1.8, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // 8. The Red Ball
  if (!ball.dead) {
    const blink = ball.invulnTimer > 0 && Math.floor(ball.invulnTimer * 18) % 2 === 0;
    if (!blink) {
      ctx.save();
      ctx.translate(ball.x, ball.y);
      ctx.scale(ball.squashX, ball.squashY);

      // Subtle bounce rim & gradient
      const grad = ctx.createRadialGradient(
        -ball.radius * 0.32,
        -ball.radius * 0.32,
        ball.radius * 0.12,
        0,
        0,
        ball.radius
      );
      grad.addColorStop(0, '#FB7185');
      grad.addColorStop(0.55, '#E11D48');
      grad.addColorStop(1, '#9F1239');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
      ctx.fill();

      // Rotating meridian seam so rolling feels physical
      ctx.save();
      ctx.rotate(ball.rotation);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, ball.radius * 0.58, -0.5, 0.9);
      ctx.stroke();
      ctx.restore();

      // Crisp dark ruby outline
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
      ctx.stroke();

      // Glossy specular catchlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.ellipse(-ball.radius * 0.34, -ball.radius * 0.36, ball.radius * 0.24, ball.radius * 0.14, -0.6, 0, Math.PI * 2);
      ctx.fill();

      // Expressive face with dynamic grimaces
      drawBallFace(ctx, ball);

      ctx.restore();
    }
  }

  // 9. Front half of Rings (so ball passes THROUGH the ring!)
  for (const ring of level.rings) {
    drawRingHalf(ctx, ring.x, ring.y, ring.orientation, ring.collected, 'front', time);
  }

  // 10. Translucent Water Pools (drawn over ball so submersion reads cleanly)
  for (let r = rStart; r <= rEnd; r++) {
    for (let c = cStart; c <= cEnd; c++) {
      if (level.tiles[r][c] !== 'WATER') continue;
      const tx = c * TILE_SIZE;
      const ty = r * TILE_SIZE;
      const isTopWater = r > 0 && level.tiles[r - 1][c] !== 'WATER';

      ctx.fillStyle = 'rgba(14, 165, 233, 0.34)';
      if (isTopWater) {
        const wave = Math.sin(time * 3.5 + c * 0.9) * 2.5;
        ctx.beginPath();
        ctx.moveTo(tx, ty + 4 + wave);
        ctx.quadraticCurveTo(tx + TILE_SIZE / 2, ty + 4 - wave, tx + TILE_SIZE, ty + 4 + wave);
        ctx.lineTo(tx + TILE_SIZE, ty + TILE_SIZE + 0.5);
        ctx.lineTo(tx, ty + TILE_SIZE + 0.5);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(tx, ty + 4 + wave);
        ctx.quadraticCurveTo(tx + TILE_SIZE / 2, ty + 4 - wave, tx + TILE_SIZE, ty + 4 + wave);
        ctx.stroke();
      } else {
        ctx.fillRect(tx, ty, TILE_SIZE + 0.5, TILE_SIZE + 0.5);
      }
    }
  }

  // 11. Pooled Particles
  for (let i = 0; i < fx.particles.length; i++) {
    const p = fx.particles[i];
    if (!p.active) continue;
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.restore();
}
