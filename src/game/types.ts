export type GameState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'LEVEL_COMPLETE'
  | 'GAME_OVER'
  | 'VICTORY';

export type TileType =
  | 'EMPTY'
  | 'BRICK'
  | 'SLOPE_UP_RIGHT'   // ◢ solid bottom-right
  | 'SLOPE_UP_LEFT'    // ◣ solid bottom-left
  | 'WATER'
  | 'BOUNCE_PAD'
  | 'SPIKE_UP'
  | 'SPIKE_DOWN'
  | 'SPIKE_LEFT'
  | 'SPIKE_RIGHT'
  | 'PUMP'
  | 'DEFLATE';

export interface RingEntity {
  id: number;
  x: number; // center x in world px
  y: number; // center y in world px
  orientation: 'vertical' | 'horizontal';
  collected: boolean;
  collectAnim: number; // 0..1 animation progress
}

export interface CheckpointEntity {
  id: number;
  x: number;
  y: number;
  activated: boolean;
  pulseAnim: number;
}

export interface LifeOrbEntity {
  id: number;
  x: number;
  y: number;
  collected: boolean;
}

export interface SpiderEntity {
  id: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  axis: 'horizontal' | 'vertical';
  dir: 1 | -1;
  speed: number;
  radius: number;
  minBound: number;
  maxBound: number;
  phase: number;
}

export interface ExitGate {
  x: number; // center x
  y: number; // bottom-aligned center y
  width: number;
  height: number;
  isOpen: boolean;
  openAnim: number; // 0..1
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
}

export type BallFaceMood =
  | 'normal'
  | 'wink'
  | 'impact'
  | 'happy'
  | 'surprised'
  | 'puffed';

export interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  targetRadius: number;
  isBig: boolean;
  grounded: boolean;
  inWater: boolean;
  rotation: number;
  squashX: number;
  squashY: number;
  coyoteTimer: number;
  jumpBufferTimer: number;
  invulnTimer: number;
  dead: boolean;
  respawnTimer: number;
  spawnX: number;
  spawnY: number;
  spawnIsBig: boolean;
  faceMood: BallFaceMood;
  faceTimer: number;
  blinkTimer: number;
  grimaceCooldown: number;
}

export interface LevelDefinition {
  id: number;
  name: string;
  subtitle: string;
  skyTop: string;
  skyBottom: string;
  brickColor: string;
  brickDark: string;
  grid: string[];
}

export interface LevelRuntime {
  def: LevelDefinition;
  cols: number;
  rows: number;
  tiles: TileType[][];
  rings: RingEntity[];
  checkpoints: CheckpointEntity[];
  lifeOrbs: LifeOrbEntity[];
  spiders: SpiderEntity[];
  exitGate: ExitGate;
  startX: number;
  startY: number;
}

export interface HudSnapshot {
  gameState: GameState;
  levelIndex: number;
  totalLevels: number;
  levelName: string;
  lives: number;
  ringsCollected: number;
  totalRings: number;
  score: number;
  bestScore: number;
  isBig: boolean;
  gateOpen: boolean;
  completedLevels: number[];
  levelBestScores: Record<number, number>;
}

export interface InputState {
  left: boolean;
  right: boolean;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
}
