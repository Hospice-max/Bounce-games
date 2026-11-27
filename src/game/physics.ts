import { sound } from './audio';
import { TILE_SIZE } from './levels';
import { BallState, InputState, LevelRuntime, Particle, TileType } from './types';

export const R_SMALL = 13;
export const R_BIG = 22;

const GRAVITY = 1280;
const JUMP_VEL_SMALL = -545;
const JUMP_VEL_BIG = -585;
const BOUNCE_PAD_VEL = -790;
const MAX_VX = 285;
const GROUND_ACCEL = 2050;
const AIR_ACCEL = 1520;
const GROUND_FRICTION = 1450;

export interface SimulationFX {
  hitstop: number;
  shakeTime: number;
  shakeMag: number;
  particles: Particle[];
}

export function createParticlePool(size: number = 120): Particle[] {
  const pool: Particle[] = [];
  for (let i = 0; i < size; i++) {
    pool.push({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      radius: 3,
      color: '#E11D48',
      life: 0,
      maxLife: 0.5,
      gravity: 400,
    });
  }
  return pool;
}

export function spawnParticles(
  pool: Particle[],
  x: number,
  y: number,
  count: number,
  color: string,
  speedMin: number = 60,
  speedMax: number = 220,
  radius: number = 4,
  gravity: number = 500
): void {
  let spawned = 0;
  for (let i = 0; i < pool.length && spawned < count; i++) {
    const p = pool[i];
    if (!p.active) {
      const angle = (Math.PI * 2 * spawned) / count + (Math.random() - 0.5) * 0.5;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed - 35;
      p.radius = radius * (0.7 + Math.random() * 0.6);
      p.color = color;
      p.maxLife = 0.35 + Math.random() * 0.35;
      p.life = p.maxLife;
      p.gravity = gravity;
      spawned++;
    }
  }
}

export function createBallState(level: LevelRuntime): BallState {
  return {
    x: level.startX,
    y: level.startY,
    vx: 0,
    vy: 0,
    radius: R_SMALL,
    targetRadius: R_SMALL,
    isBig: false,
    grounded: false,
    inWater: false,
    rotation: 0,
    squashX: 1,
    squashY: 1,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    invulnTimer: 0.4,
    dead: false,
    respawnTimer: 0,
    spawnX: level.startX,
    spawnY: level.startY,
    spawnIsBig: false,
    faceMood: 'normal',
    faceTimer: 0,
    blinkTimer: 2.2,
    grimaceCooldown: 3.5,
  };
}

function closestPointOnSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): { x: number; y: number } {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq < 1e-6) return { x: ax, y: ay };
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
  return { x: ax + t * abx, y: ay + t * aby };
}

function pointInTriangle(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number
): boolean {
  const v0x = cx - ax;
  const v0y = cy - ay;
  const v1x = bx - ax;
  const v1y = by - ay;
  const v2x = px - ax;
  const v2y = py - ay;

  const dot00 = v0x * v0x + v0y * v0y;
  const dot01 = v0x * v1x + v0y * v1y;
  const dot02 = v0x * v2x + v0y * v2y;
  const dot11 = v1x * v1x + v1y * v1y;
  const dot12 = v1x * v2x + v1y * v2y;

  const invDenom = 1 / (dot00 * dot11 - dot01 * dot01);
  const u = (dot11 * dot02 - dot01 * dot12) * invDenom;
  const v = (dot00 * dot12 - dot01 * dot02) * invDenom;
  return u >= 0 && v >= 0 && u + v <= 1;
}

function closestPointOnTriangle(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number
): { x: number; y: number; inside: boolean } {
  if (pointInTriangle(px, py, ax, ay, bx, by, cx, cy)) {
    return { x: px, y: py, inside: true };
  }
  const p1 = closestPointOnSegment(px, py, ax, ay, bx, by);
  const p2 = closestPointOnSegment(px, py, bx, by, cx, cy);
  const p3 = closestPointOnSegment(px, py, cx, cy, ax, ay);

  const d1 = (px - p1.x) ** 2 + (py - p1.y) ** 2;
  const d2 = (px - p2.x) ** 2 + (py - p2.y) ** 2;
  const d3 = (px - p3.x) ** 2 + (py - p3.y) ** 2;

  if (d1 <= d2 && d1 <= d3) return { ...p1, inside: false };
  if (d2 <= d3) return { ...p2, inside: false };
  return { ...p3, inside: false };
}

function isSolidTile(t: TileType): boolean {
  return (
    t === 'BRICK' ||
    t === 'BOUNCE_PAD' ||
    t === 'SLOPE_UP_RIGHT' ||
    t === 'SLOPE_UP_LEFT' ||
    t === 'PUMP' ||
    t === 'DEFLATE'
  );
}

export interface StepCallbacks {
  onAddScore: (pts: number) => void;
  onRingCollected: () => void;
  onGateOpened: () => void;
  onCheckpoint: () => void;
  onLifeGain: () => void;
  onBallPop: () => void;
  onRespawn: () => void;
  onLevelComplete: () => void;
}

export function updateParticles(particles: Particle[], dt: number): void {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (!p.active) continue;
    p.life -= dt;
    if (p.life <= 0) {
      p.active = false;
      continue;
    }
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
}

export function stepSimulation(
  level: LevelRuntime,
  ball: BallState,
  input: InputState,
  fx: SimulationFX,
  dt: number,
  callbacks: StepCallbacks
): void {
  // Update spiders even during brief hitstop/respawn? Freeze on hitstop, move normally otherwise
  if (fx.shakeTime > 0) {
    fx.shakeTime = Math.max(0, fx.shakeTime - dt);
  }

  if (fx.hitstop > 0) {
    fx.hitstop = Math.max(0, fx.hitstop - dt);
    updateParticles(fx.particles, dt);
    return;
  }

  updateParticles(fx.particles, dt);

  // Update rings & checkpoint & gate animations
  for (const r of level.rings) {
    if (r.collected && r.collectAnim < 1) {
      r.collectAnim = Math.min(1, r.collectAnim + dt * 4);
    }
  }
  for (const c of level.checkpoints) {
    if (c.activated && c.pulseAnim < 1) {
      c.pulseAnim = Math.min(1, c.pulseAnim + dt * 2.5);
    }
  }
  if (level.exitGate.isOpen && level.exitGate.openAnim < 1) {
    level.exitGate.openAnim = Math.min(1, level.exitGate.openAnim + dt * 2.2);
  }

  // Update spiders
  for (const sp of level.spiders) {
    if (sp.axis === 'horizontal') {
      sp.x += sp.dir * sp.speed * dt;
      if (sp.x >= sp.maxBound) {
        sp.x = sp.maxBound;
        sp.dir = -1;
      } else if (sp.x <= sp.minBound) {
        sp.x = sp.minBound;
        sp.dir = 1;
      }
    } else {
      sp.y += sp.dir * sp.speed * dt;
      if (sp.y >= sp.maxBound) {
        sp.y = sp.maxBound;
        sp.dir = -1;
      } else if (sp.y <= sp.minBound) {
        sp.y = sp.minBound;
        sp.dir = 1;
      }
    }
    sp.phase += dt * 7;
  }

  // Handle dead / respawning ball
  if (ball.dead) {
    ball.respawnTimer -= dt;
    if (ball.respawnTimer <= 0) {
      ball.dead = false;
      ball.x = ball.spawnX;
      ball.y = ball.spawnY;
      ball.vx = 0;
      ball.vy = 0;
      ball.isBig = ball.spawnIsBig;
      ball.targetRadius = ball.spawnIsBig ? R_BIG : R_SMALL;
      ball.radius = ball.targetRadius;
      ball.invulnTimer = 0.9;
      ball.squashX = 1.25;
      ball.squashY = 0.75;
      callbacks.onRespawn();
    }
    return;
  }

  if (ball.invulnTimer > 0) {
    ball.invulnTimer = Math.max(0, ball.invulnTimer - dt);
  }

  // Smoothly animate ball radius when pumped/deflated
  if (Math.abs(ball.radius - ball.targetRadius) > 0.2) {
    const dir = ball.targetRadius > ball.radius ? 1 : -1;
    const prevRadius = ball.radius;
    ball.radius += dir * 130 * dt;
    if ((dir > 0 && ball.radius > ball.targetRadius) || (dir < 0 && ball.radius < ball.targetRadius)) {
      ball.radius = ball.targetRadius;
    }
    // Keep bottom aligned when growing on ground
    if (ball.grounded && dir > 0) {
      ball.y -= ball.radius - prevRadius;
    }
  }

  // Recover squash & stretch smoothly back to 1.0
  ball.squashX += (1 - ball.squashX) * Math.min(1, dt * 14);
  ball.squashY += (1 - ball.squashY) * Math.min(1, dt * 14);

  // Update facial expression, natural blinks, and playful grimaces
  ball.blinkTimer -= dt;
  if (ball.blinkTimer < -0.11) {
    ball.blinkTimer = 1.8 + Math.random() * 2.6;
  }

  if (ball.faceTimer > 0) {
    ball.faceTimer -= dt;
    if (ball.faceTimer <= 0) {
      ball.faceMood = 'normal';
    }
  } else {
    ball.grimaceCooldown -= dt;
    if (ball.grimaceCooldown <= 0) {
      ball.faceMood = 'wink';
      ball.faceTimer = 0.75;
      ball.grimaceCooldown = 3.2 + Math.random() * 3.0;
    }
  }

  // Check if ball center is in water
  const centerCol = Math.floor(ball.x / TILE_SIZE);
  const centerRow = Math.floor(ball.y / TILE_SIZE);
  const wasInWater = ball.inWater;
  const centerTile =
    centerRow >= 0 && centerRow < level.rows && centerCol >= 0 && centerCol < level.cols
      ? level.tiles[centerRow][centerCol]
      : 'EMPTY';
  ball.inWater = centerTile === 'WATER';

  if (ball.inWater && !wasInWater && Math.abs(ball.vy) > 90) {
    sound.playSplash();
    spawnParticles(fx.particles, ball.x, ball.y, 10, '#38BDF8', 50, 160, 3.5, 380);
  }

  // Timers for coyote time & jump buffer
  if (ball.grounded) {
    ball.coyoteTimer = 0.095;
  } else {
    ball.coyoteTimer = Math.max(0, ball.coyoteTimer - dt);
  }

  if (input.jumpJustPressed) {
    ball.jumpBufferTimer = 0.12;
  } else {
    ball.jumpBufferTimer = Math.max(0, ball.jumpBufferTimer - dt);
  }

  // Horizontal movement
  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const accel = ball.grounded ? GROUND_ACCEL : AIR_ACCEL;

  if (moveDir !== 0) {
    ball.vx += moveDir * accel * dt;
    if (ball.vx > MAX_VX) ball.vx = MAX_VX;
    if (ball.vx < -MAX_VX) ball.vx = -MAX_VX;
  } else {
    const decel = (ball.grounded ? GROUND_FRICTION : GROUND_FRICTION * 0.35) * dt;
    if (Math.abs(ball.vx) <= decel) {
      ball.vx = 0;
    } else {
      ball.vx -= Math.sign(ball.vx) * decel;
    }
  }

  // Vertical forces (gravity vs water buoyancy)
  if (ball.inWater) {
    // Water drag
    ball.vx *= Math.pow(0.28, dt);
    ball.vy *= Math.pow(0.16, dt);

    if (ball.isBig) {
      // Big ball floats strongly upward in water
      ball.vy -= 1480 * dt;
      // Check if near top surface of water so it doesn't rocket out wildly unless jumping
      const aboveRow = Math.floor((ball.y - ball.radius * 0.6) / TILE_SIZE);
      const aboveTile =
        aboveRow >= 0 && aboveRow < level.rows && centerCol >= 0 && centerCol < level.cols
          ? level.tiles[aboveRow][centerCol]
          : 'EMPTY';
      if (aboveTile !== 'WATER' && ball.vy < -180 && !input.jumpHeld && ball.jumpBufferTimer <= 0) {
        ball.vy *= 0.65;
      }
      if ((input.jumpHeld || ball.jumpBufferTimer > 0) && aboveTile !== 'WATER') {
        ball.vy = JUMP_VEL_BIG * 0.92;
        ball.jumpBufferTimer = 0;
        sound.playBounce(0.7, true);
      }
    } else {
      // Normal ball sinks gently in water, can swim up on jump
      ball.vy += 380 * dt;
      if (input.jumpJustPressed || (input.jumpHeld && ball.vy > 40)) {
        ball.vy = -290;
        ball.jumpBufferTimer = 0;
        sound.playSplash();
      }
    }
  } else {
    ball.vy += GRAVITY * dt;
    if (ball.vy > 860) ball.vy = 860;
  }

  // Execute buffered / coyote jump when grounded
  const jumpVel = ball.isBig ? JUMP_VEL_BIG : JUMP_VEL_SMALL;
  if ((ball.jumpBufferTimer > 0 || input.jumpHeld) && ball.coyoteTimer > 0 && !ball.inWater) {
    ball.vy = jumpVel;
    ball.grounded = false;
    ball.coyoteTimer = 0;
    ball.jumpBufferTimer = 0;
    ball.squashX = 0.78;
    ball.squashY = 1.24;
    sound.playBounce(0.75, ball.isBig);
  }

  // Sub-step integration for rock-solid collision at high speed
  const steps = 2;
  const subDt = dt / steps;

  let wasGroundedThisFrame = false;

  for (let s = 0; s < steps; s++) {
    ball.x += ball.vx * subDt;
    ball.y += ball.vy * subDt;
    ball.rotation += (ball.vx * subDt) / Math.max(10, ball.radius);

    // Resolve tile collisions around ball bounding box
    const minC = Math.max(0, Math.floor((ball.x - ball.radius - 4) / TILE_SIZE));
    const maxC = Math.min(level.cols - 1, Math.floor((ball.x + ball.radius + 4) / TILE_SIZE));
    const minR = Math.max(0, Math.floor((ball.y - ball.radius - 4) / TILE_SIZE));
    const maxR = Math.min(level.rows - 1, Math.floor((ball.y + ball.radius + 4) / TILE_SIZE));

    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        const tile = level.tiles[r][c];
        if (!isSolidTile(tile)) continue;

        const tx = c * TILE_SIZE;
        const ty = r * TILE_SIZE;

        if (tile === 'SLOPE_UP_RIGHT') {
          // ◢ vertices: (tx + TILE, ty), (tx + TILE, ty + TILE), (tx, ty + TILE)
          const cp = closestPointOnTriangle(
            ball.x,
            ball.y,
            tx + TILE_SIZE,
            ty,
            tx + TILE_SIZE,
            ty + TILE_SIZE,
            tx,
            ty + TILE_SIZE
          );
          let dx = ball.x - cp.x;
          let dy = ball.y - cp.y;
          let dist = Math.hypot(dx, dy);

          if (cp.inside) {
            // Push out along slope normal (-1/sqrt2, -1/sqrt2)
            const nx = -Math.SQRT1_2;
            const ny = -Math.SQRT1_2;
            ball.x += nx * (ball.radius + 2);
            ball.y += ny * (ball.radius + 2);
            wasGroundedThisFrame = true;
          } else if (dist < ball.radius && dist > 1e-5) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = ball.radius - dist;
            ball.x += nx * overlap;
            ball.y += ny * overlap;

            const vn = ball.vx * nx + ball.vy * ny;
            if (vn < 0) {
              if (ny < -0.45) {
                wasGroundedThisFrame = true;
                if (input.jumpHeld || ball.jumpBufferTimer > 0) {
                  ball.vy = jumpVel;
                  ball.jumpBufferTimer = 0;
                  ball.squashX = 0.78;
                  ball.squashY = 1.24;
                  sound.playBounce(0.75, ball.isBig);
                } else {
                  const restitution = Math.abs(vn) > 170 ? 0.35 : 0;
                  ball.vx -= (1 + restitution) * vn * nx;
                  ball.vy -= (1 + restitution) * vn * ny;
                  if (Math.abs(vn) > 170) {
                    sound.playBounce(Math.min(1, Math.abs(vn) / 480), ball.isBig);
                  }
                }
              } else {
                ball.vx -= 1.2 * vn * nx;
                ball.vy -= 1.2 * vn * ny;
              }
            }
          }
          continue;
        }

        if (tile === 'SLOPE_UP_LEFT') {
          // ◣ vertices: (tx, ty), (tx + TILE, ty + TILE), (tx, ty + TILE)
          const cp = closestPointOnTriangle(
            ball.x,
            ball.y,
            tx,
            ty,
            tx + TILE_SIZE,
            ty + TILE_SIZE,
            tx,
            ty + TILE_SIZE
          );
          let dx = ball.x - cp.x;
          let dy = ball.y - cp.y;
          let dist = Math.hypot(dx, dy);

          if (cp.inside) {
            const nx = Math.SQRT1_2;
            const ny = -Math.SQRT1_2;
            ball.x += nx * (ball.radius + 2);
            ball.y += ny * (ball.radius + 2);
            wasGroundedThisFrame = true;
          } else if (dist < ball.radius && dist > 1e-5) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = ball.radius - dist;
            ball.x += nx * overlap;
            ball.y += ny * overlap;

            const vn = ball.vx * nx + ball.vy * ny;
            if (vn < 0) {
              if (ny < -0.45) {
                wasGroundedThisFrame = true;
                if (input.jumpHeld || ball.jumpBufferTimer > 0) {
                  ball.vy = jumpVel;
                  ball.jumpBufferTimer = 0;
                  ball.squashX = 0.78;
                  ball.squashY = 1.24;
                  sound.playBounce(0.75, ball.isBig);
                } else {
                  const restitution = Math.abs(vn) > 170 ? 0.35 : 0;
                  ball.vx -= (1 + restitution) * vn * nx;
                  ball.vy -= (1 + restitution) * vn * ny;
                  if (Math.abs(vn) > 170) {
                    sound.playBounce(Math.min(1, Math.abs(vn) / 480), ball.isBig);
                  }
                }
              } else {
                ball.vx -= 1.2 * vn * nx;
                ball.vy -= 1.2 * vn * ny;
              }
            }
          }
          continue;
        }

        // Standard AABB tile collision
        const closestX = Math.max(tx, Math.min(ball.x, tx + TILE_SIZE));
        const closestY = Math.max(ty, Math.min(ball.y, ty + TILE_SIZE));
        const dx = ball.x - closestX;
        const dy = ball.y - closestY;
        const distSq = dx * dx + dy * dy;

        if (distSq < ball.radius * ball.radius) {
          let nx = 0;
          let ny = 0;
          let overlap = 0;

          if (distSq > 1e-6) {
            const dist = Math.sqrt(distSq);
            nx = dx / dist;
            ny = dy / dist;
            overlap = ball.radius - dist;
          } else {
            // Ball center inside tile: push out via shortest axis
            const leftPen = ball.x - tx;
            const rightPen = tx + TILE_SIZE - ball.x;
            const topPen = ball.y - ty;
            const bottomPen = ty + TILE_SIZE - ball.y;
            const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
            if (minPen === topPen) {
              nx = 0;
              ny = -1;
              overlap = topPen + ball.radius;
            } else if (minPen === bottomPen) {
              nx = 0;
              ny = 1;
              overlap = bottomPen + ball.radius;
            } else if (minPen === leftPen) {
              nx = -1;
              ny = 0;
              overlap = leftPen + ball.radius;
            } else {
              nx = 1;
              ny = 0;
              overlap = rightPen + ball.radius;
            }
          }

          ball.x += nx * overlap;
          ball.y += ny * overlap;

          // Pump & Deflate triggers when touching special blocks
          if (tile === 'PUMP' && !ball.isBig) {
            ball.isBig = true;
            ball.targetRadius = R_BIG;
            sound.playSizeChange(true);
            spawnParticles(fx.particles, tx + TILE_SIZE / 2, ty, 14, '#10B981', 70, 180, 4, 250);
          } else if (tile === 'DEFLATE' && ball.isBig) {
            ball.isBig = false;
            ball.targetRadius = R_SMALL;
            sound.playSizeChange(false);
            spawnParticles(fx.particles, tx + TILE_SIZE / 2, ty, 14, '#F97316', 70, 180, 4, 250);
          }

          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            if (ny < -0.6) {
              // Floor impact
              if (tile === 'BOUNCE_PAD') {
                ball.vy = BOUNCE_PAD_VEL;
                ball.grounded = false;
                ball.squashX = 1.32;
                ball.squashY = 0.68;
                ball.faceMood = 'surprised';
                ball.faceTimer = 0.48;
                sound.playSpring();
                spawnParticles(fx.particles, ball.x, ty, 10, '#38BDF8', 60, 170, 3.5, 420);
              } else if ((input.jumpHeld || ball.jumpBufferTimer > 0) && !ball.inWater) {
                ball.vy = jumpVel;
                ball.grounded = false;
                ball.jumpBufferTimer = 0;
                ball.squashX = 1.28;
                ball.squashY = 0.72;
                ball.faceMood = 'impact';
                ball.faceTimer = 0.16;
                sound.playBounce(0.75, ball.isBig);
              } else {
                wasGroundedThisFrame = true;
                const impact = Math.abs(vn);
                if (impact > 165 && !ball.inWater) {
                  const rebound = Math.min(240, impact * 0.36);
                  ball.vy = -rebound;
                  ball.squashX = 1 + Math.min(0.3, impact / 1500);
                  ball.squashY = 1 - Math.min(0.25, impact / 1700);
                  if (impact > 260) {
                    ball.faceMood = 'impact';
                    ball.faceTimer = 0.24;
                  }
                  sound.playBounce(Math.min(1, impact / 500), ball.isBig);
                } else {
                  ball.vx -= vn * nx;
                  ball.vy -= vn * ny;
                }
              }
            } else if (ny > 0.6) {
              // Ceiling impact
              ball.vy = Math.abs(vn) * 0.25;
              if (Math.abs(vn) > 200) {
                ball.faceMood = 'impact';
                ball.faceTimer = 0.25;
              }
            } else {
              // Wall impact
              const impact = Math.abs(vn);
              ball.vx = -vn * nx * 0.25;
              if (impact > 180) {
                ball.squashX = 0.82;
                ball.squashY = 1.18;
                ball.faceMood = 'impact';
                ball.faceTimer = 0.22;
                sound.playBounce(Math.min(0.8, impact / 550), ball.isBig);
              }
            }
          }
        }
      }
    }
  }

  ball.grounded = wasGroundedThisFrame;

  // Also check if standing just above a floor within 2px for crisp coyote/ground feel
  if (!ball.grounded && ball.vy >= 0 && !ball.inWater) {
    const footRow = Math.floor((ball.y + ball.radius + 3) / TILE_SIZE);
    const leftCol = Math.floor((ball.x - ball.radius * 0.6) / TILE_SIZE);
    const rightCol = Math.floor((ball.x + ball.radius * 0.6) / TILE_SIZE);
    if (footRow >= 0 && footRow < level.rows) {
      for (let c = Math.max(0, leftCol); c <= Math.min(level.cols - 1, rightCol); c++) {
        const t = level.tiles[footRow][c];
        if (t === 'BRICK' || t === 'PUMP' || t === 'DEFLATE') {
          ball.grounded = true;
          break;
        }
      }
    }
  }

  // Check spike hazards (forgiving inset hitboxes)
  if (ball.invulnTimer <= 0) {
    const sMinC = Math.max(0, Math.floor((ball.x - ball.radius) / TILE_SIZE));
    const sMaxC = Math.min(level.cols - 1, Math.floor((ball.x + ball.radius) / TILE_SIZE));
    const sMinR = Math.max(0, Math.floor((ball.y - ball.radius) / TILE_SIZE));
    const sMaxR = Math.min(level.rows - 1, Math.floor((ball.y + ball.radius) / TILE_SIZE));

    let hitHazard = false;
    for (let r = sMinR; r <= sMaxR && !hitHazard; r++) {
      for (let c = sMinC; c <= sMaxC && !hitHazard; c++) {
        const t = level.tiles[r][c];
        const tx = c * TILE_SIZE;
        const ty = r * TILE_SIZE;

        let hx = 0;
        let hy = 0;
        let hw = 0;
        let hh = 0;
        if (t === 'SPIKE_UP') {
          hx = tx + 7;
          hy = ty + 14;
          hw = TILE_SIZE - 14;
          hh = TILE_SIZE - 14;
        } else if (t === 'SPIKE_DOWN') {
          hx = tx + 7;
          hy = ty;
          hw = TILE_SIZE - 14;
          hh = TILE_SIZE - 14;
        } else if (t === 'SPIKE_LEFT') {
          hx = tx + 14;
          hy = ty + 7;
          hw = TILE_SIZE - 14;
          hh = TILE_SIZE - 14;
        } else if (t === 'SPIKE_RIGHT') {
          hx = tx;
          hy = ty + 7;
          hw = TILE_SIZE - 14;
          hh = TILE_SIZE - 14;
        }

        if (hw > 0) {
          const cx = Math.max(hx, Math.min(ball.x, hx + hw));
          const cy = Math.max(hy, Math.min(ball.y, hy + hh));
          const dSq = (ball.x - cx) ** 2 + (ball.y - cy) ** 2;
          if (dSq < (ball.radius - 2) ** 2) {
            hitHazard = true;
          }
        }
      }
    }

    // Check spider hazards
    if (!hitHazard) {
      for (const sp of level.spiders) {
        const dSq = (ball.x - sp.x) ** 2 + (ball.y - sp.y) ** 2;
        const hitDist = ball.radius + sp.radius - 4;
        if (dSq < hitDist * hitDist) {
          hitHazard = true;
          break;
        }
      }
    }

    if (hitHazard) {
      ball.dead = true;
      ball.respawnTimer = 0.72;
      fx.hitstop = 0.06;
      fx.shakeTime = 0.34;
      fx.shakeMag = 9;
      sound.playPop();
      spawnParticles(fx.particles, ball.x, ball.y, 24, '#E11D48', 90, 290, 4.5, 580);
      callbacks.onBallPop();
      return;
    }
  }

  // Collect rings
  for (const ring of level.rings) {
    if (ring.collected) continue;
    const dx = Math.abs(ball.x - ring.x);
    const dy = Math.abs(ball.y - ring.y);
    const hitX = ring.orientation === 'vertical' ? ball.radius + 10 : ball.radius + 20;
    const hitY = ring.orientation === 'vertical' ? ball.radius + 20 : ball.radius + 10;

    if (dx < hitX && dy < hitY) {
      ring.collected = true;
      ring.collectAnim = 0.01;
      ball.faceMood = 'happy';
      ball.faceTimer = 0.65;
      const collectedCount = level.rings.filter((r) => r.collected).length;
      const total = level.rings.length;
      sound.playRing(collectedCount / Math.max(1, total));
      spawnParticles(fx.particles, ring.x, ring.y, 16, '#F59E0B', 70, 210, 3.8, 320);
      callbacks.onAddScore(500);
      callbacks.onRingCollected();

      if (collectedCount === total && !level.exitGate.isOpen) {
        level.exitGate.isOpen = true;
        sound.playGateOpen();
        spawnParticles(
          fx.particles,
          level.exitGate.x,
          level.exitGate.y - level.exitGate.height * 0.5,
          24,
          '#38BDF8',
          80,
          240,
          4.2,
          240
        );
        callbacks.onGateOpened();
      }
    }
  }

  // Activate checkpoints
  for (const cp of level.checkpoints) {
    if (cp.activated) continue;
    const dSq = (ball.x - cp.x) ** 2 + (ball.y - cp.y) ** 2;
    if (dSq < (ball.radius + 16) ** 2) {
      cp.activated = true;
      cp.pulseAnim = 0.01;
      ball.spawnX = cp.x;
      ball.spawnY = cp.y;
      ball.spawnIsBig = ball.isBig;
      ball.faceMood = 'happy';
      ball.faceTimer = 0.55;
      sound.playCheckpoint();
      spawnParticles(fx.particles, cp.x, cp.y, 14, '#10B981', 60, 170, 3.5, 250);
      callbacks.onAddScore(200);
      callbacks.onCheckpoint();
    }
  }

  // Collect extra life orbs
  for (const orb of level.lifeOrbs) {
    if (orb.collected) continue;
    const dSq = (ball.x - orb.x) ** 2 + (ball.y - orb.y) ** 2;
    if (dSq < (ball.radius + 14) ** 2) {
      orb.collected = true;
      ball.faceMood = 'happy';
      ball.faceTimer = 0.7;
      sound.playLife();
      spawnParticles(fx.particles, orb.x, orb.y, 16, '#EC4899', 70, 180, 3.8, 280);
      callbacks.onAddScore(300);
      callbacks.onLifeGain();
    }
  }

  // Enter open Exit Gate
  if (level.exitGate.isOpen) {
    const gx = level.exitGate.x;
    const gyTop = level.exitGate.y - level.exitGate.height;
    const halfW = level.exitGate.width * 0.48;
    if (
      ball.x > gx - halfW &&
      ball.x < gx + halfW &&
      ball.y > gyTop &&
      ball.y < level.exitGate.y
    ) {
      sound.playLevelClear();
      spawnParticles(fx.particles, gx, gyTop + level.exitGate.height * 0.5, 30, '#FBBF24', 90, 280, 4.5, 220);
      callbacks.onLevelComplete();
    }
  }
}
