import {
  CheckpointEntity,
  ExitGate,
  LevelDefinition,
  LevelRuntime,
  LifeOrbEntity,
  RingEntity,
  SpiderEntity,
  TileType,
} from './types';

export const TILE_SIZE = 40;

export const LEVELS: LevelDefinition[] = [
  {
    id: 1,
    name: 'Premiers Rebonds',
    subtitle: 'Collectez tous les anneaux dorés pour ouvrir la porte de sortie.',
    skyTop: '#CFE8FF',
    skyBottom: '#F2F9FF',
    brickColor: '#C84B31',
    brickDark: '#862917',
    grid: [
      '############################################',
      '#..........................................#',
      '#..........................................#',
      '#......................L...................#',
      '#.....................###..................#',
      '#.................R..........R.............#',
      '#...............#####.......###............#',
      '#......R..............C.............R......#',
      '#.S...###....H.......###...........###...E.#',
      '#.....###...........#####..B.......###...###',
      '###########..^^..###########..^^..##########',
      '############################################',
    ],
  },
  {
    id: 2,
    name: 'Pentes et Ressorts',
    subtitle: 'Utilisez les rampes inclinées et les coussins bleus pour prendre de la hauteur.',
    skyTop: '#D7EEFF',
    skyBottom: '#F5FAFF',
    brickColor: '#B85038',
    brickDark: '#7C2B1A',
    grid: [
      '################################################',
      '#..............................................#',
      '#............R.................................#',
      '#...........###..........vvvv..................#',
      '#........................####.......R..........#',
      '#.......R..........................###.........#',
      '#....../##\\.....R.....C........................#',
      '#...../####\\...###...###........./###\\......E..#',
      '#.S../######\\.................../#####\\....###.#',
      '#.../########\\..B........B...../#######\\...###.#',
      '################################################',
    ],
  },
  {
    id: 3,
    name: "L'Épreuve de l'Eau",
    subtitle: 'Gonflez la balle pour flotter sur l’eau, puis dégonflez pour passer les tunnels.',
    skyTop: '#CBE6FA',
    skyBottom: '#EEF7FD',
    brickColor: '#A84B3B',
    brickDark: '#6E281D',
    grid: [
      '##################################################',
      '#................................................#',
      '#..........................R.....................#',
      '#.........................###....D...............#',
      '#..........R.....................####............#',
      '#.........###...............C....................#',
      '#...............WWWWWWWWWW.###......####.......E.#',
      '#.S..P....R.....WWWWWWWWWW...........R....H...####',
      '#...###..###....WWWWWWWWWW..........####.###..####',
      '#...............WWWWWWWWWW..........####.###..####',
      '##################################################',
    ],
  },
  {
    id: 4,
    name: 'Les Araignées',
    subtitle: 'Observez le rythme des araignées mécaniques avant de sauter.',
    skyTop: '#DAE8F5',
    skyBottom: '#F4F8FC',
    brickColor: '#9E4234',
    brickDark: '#632219',
    grid: [
      '##################################################',
      '#................................................#',
      '#....................R...........................#',
      '#..........N........###........N.................#',
      '#................................................#',
      '#.....R.................C................R.......#',
      '#....###......M........###......M.......###......#',
      '#.S........########..........########..........E.#',
      '#...###....########....B.....########....H....####',
      '#..........########..#####...########...###...####',
      '########^^##########^^^^^^^##########^^###########',
      '##################################################',
    ],
  },
  {
    id: 5,
    name: 'Labyrinthe Hydraulique',
    subtitle: 'Plongez en petite balle ou remontez le puits d’eau en grosse balle.',
    skyTop: '#C5E2F6',
    skyBottom: '#E9F4FC',
    brickColor: '#3B6E8C',
    brickDark: '#234559',
    grid: [
      '####################################################',
      '#..................................................#',
      '#............................R.....................#',
      '#...................#####...###........R...........#',
      '#...................#WWWW.............###........E.#',
      '#.S...D.....C.......#WWWW.....C..................###',
      '#....###...###......#WWWW....###......M..........###',
      '#...........WWWWWWWW#WWWW...........######...P...###',
      '#...........WWWWWWWW#WWWW..P................###..###',
      '#...........WWWRWWWW#WWWW.###......########......###',
      '#...........WWWWWWWWWWWWWWWWWW..^^.########..^^..###',
      '####################################################',
    ],
  },
  {
    id: 6,
    name: 'La Tour aux Ressorts',
    subtitle: 'Grimpez la tour verticale en enchaînant les ressorts et les corniches.',
    skyTop: '#D4E4F7',
    skyBottom: '#F2F7FD',
    brickColor: '#8B4A39',
    brickDark: '#56291E',
    grid: [
      '##############################',
      '#............................#',
      '#......................R...E.#',
      '#.....................######.#',
      '#...........R......C.........#',
      '#..........####...###........#',
      '#......N.....................#',
      '#....................R.......#',
      '#....###............####.....#',
      '#...........B................#',
      '#..........####.......B......#',
      '#....R...............####....#',
      '#...####.....C...............#',
      '#...........####.............#',
      '#.................B..........#',
      '#.S......R.......####........#',
      '#...B...###..................#',
      '#####^^#####^^^^######^^######',
      '##############################',
    ],
  },
  {
    id: 7,
    name: 'Chute Libre',
    subtitle: 'Plongez avec précision dans les puits verticaux sans toucher les pointes.',
    skyTop: '#CBE0F5',
    skyBottom: '#EEF5FC',
    brickColor: '#7A4E6D',
    brickDark: '#4D2D44',
    grid: [
      '####################################',
      '#..................................#',
      '#.S....R...........................#',
      '#.....###..........................#',
      '#..........#...#...................#',
      '#..........#.R.#...................#',
      '#..........#...#...................#',
      '#..........#..>#...................#',
      '#..........#...#.......C...........#',
      '#..........#.<........###..........#',
      '#..........#...............#...#...#',
      '#..........#.B.............#.R.#...#',
      '#..........#####...........#...#...#',
      '#..........................#.>.#...#',
      '#..................R.......#...#...#',
      '#.................###......#.<...E.#',
      '#..........................#.B.#####',
      '###########^^^^^^^##################',
      '####################################',
    ],
  },
  {
    id: 8,
    name: 'Le Sanctuaire Final',
    subtitle: 'Maîtrisez rampes, flottaison, ressorts et araignées pour triompher.',
    skyTop: '#C4DDF7',
    skyBottom: '#EDF5FD',
    brickColor: '#A23E3E',
    brickDark: '#622020',
    grid: [
      '########################################################',
      '#......................................................#',
      '#.........................R............................#',
      '#........................###........N..................#',
      '#..............R.......................................#',
      '#.............###.............C...........R............#',
      '#......P.............WWWWWW..###.........###.........E.#',
      '#.S...###.../##\\.....WWWWWW.......................######',
      '#........../####\\....WWWWWW....D....M........B....######',
      '#........./######\\...WWWWWW...###.######...#####..######',
      '#......../########\\..WWWRWW.......######..........######',
      '#......./##########\\.WWWWWW........R..............######',
      '######^^##################^^^####^^####^^^^#######^^^^##',
      '########################################################',
    ],
  },
];

function isSolidForPatrol(ch: string): boolean {
  return ch === '#' || ch === '/' || ch === '\\' || ch === '^' || ch === 'v' || ch === '<' || ch === '>';
}

export function buildLevelRuntime(levelIndex: number): LevelRuntime {
  const def = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, levelIndex))];
  const rows = def.grid.length;
  const cols = Math.max(...def.grid.map((r) => r.length));

  const tiles: TileType[][] = [];
  const rings: RingEntity[] = [];
  const checkpoints: CheckpointEntity[] = [];
  const lifeOrbs: LifeOrbEntity[] = [];
  const spiders: SpiderEntity[] = [];

  let startX = TILE_SIZE * 2.5;
  let startY = TILE_SIZE * 2.5;
  let exitGate: ExitGate = {
    x: TILE_SIZE * (cols - 3),
    y: TILE_SIZE * (rows - 2),
    width: TILE_SIZE * 1.15,
    height: TILE_SIZE * 1.65,
    isOpen: false,
    openAnim: 0,
  };

  let ringId = 1;
  let cpId = 1;
  let lifeId = 1;
  let spiderId = 1;

  for (let r = 0; r < rows; r++) {
    const rowArr: TileType[] = [];
    const rowStr = def.grid[r].padEnd(cols, '#');

    for (let c = 0; c < cols; c++) {
      const ch = rowStr[c];
      const cx = (c + 0.5) * TILE_SIZE;
      const cy = (r + 0.5) * TILE_SIZE;

      switch (ch) {
        case '#':
          rowArr.push('BRICK');
          break;
        case '/':
          rowArr.push('SLOPE_UP_RIGHT');
          break;
        case '\\':
          rowArr.push('SLOPE_UP_LEFT');
          break;
        case 'W':
          rowArr.push('WATER');
          break;
        case 'B':
          rowArr.push('BOUNCE_PAD');
          break;
        case '^':
          rowArr.push('SPIKE_UP');
          break;
        case 'v':
          rowArr.push('SPIKE_DOWN');
          break;
        case '<':
          rowArr.push('SPIKE_LEFT');
          break;
        case '>':
          rowArr.push('SPIKE_RIGHT');
          break;
        case 'P':
          rowArr.push('PUMP');
          break;
        case 'D':
          rowArr.push('DEFLATE');
          break;
        case 'R':
          rowArr.push('EMPTY');
          rings.push({
            id: ringId++,
            x: cx,
            y: cy,
            orientation: 'vertical',
            collected: false,
            collectAnim: 0,
          });
          break;
        case 'H':
          rowArr.push('EMPTY');
          rings.push({
            id: ringId++,
            x: cx,
            y: cy,
            orientation: 'horizontal',
            collected: false,
            collectAnim: 0,
          });
          break;
        case 'C':
          rowArr.push('EMPTY');
          checkpoints.push({
            id: cpId++,
            x: cx,
            y: cy,
            activated: false,
            pulseAnim: 0,
          });
          break;
        case 'L':
          rowArr.push('EMPTY');
          lifeOrbs.push({
            id: lifeId++,
            x: cx,
            y: cy,
            collected: false,
          });
          break;
        case 'S':
          rowArr.push('EMPTY');
          startX = cx;
          startY = cy;
          break;
        case 'E':
          rowArr.push('EMPTY');
          exitGate = {
            x: cx,
            y: (r + 1) * TILE_SIZE,
            width: TILE_SIZE * 1.15,
            height: TILE_SIZE * 1.65,
            isOpen: false,
            openAnim: 0,
          };
          break;
        case 'M': {
          rowArr.push('EMPTY');
          let minC = c;
          while (minC > 0 && !isSolidForPatrol(def.grid[r].padEnd(cols, '#')[minC - 1])) {
            minC--;
            if (c - minC >= 3) break;
          }
          let maxC = c;
          while (maxC < cols - 1 && !isSolidForPatrol(def.grid[r].padEnd(cols, '#')[maxC + 1])) {
            maxC++;
            if (maxC - c >= 3) break;
          }
          const minBound = (minC + 0.55) * TILE_SIZE;
          const maxBound = (maxC + 0.45) * TILE_SIZE;
          spiders.push({
            id: spiderId++,
            x: cx,
            y: cy,
            startX: cx,
            startY: cy,
            axis: 'horizontal',
            dir: 1,
            speed: 95,
            radius: 15,
            minBound: Math.min(minBound, cx - 16),
            maxBound: Math.max(maxBound, cx + 16),
            phase: spiderId * 1.1,
          });
          break;
        }
        case 'N': {
          rowArr.push('EMPTY');
          let minR = r;
          while (minR > 0 && !isSolidForPatrol(def.grid[minR - 1].padEnd(cols, '#')[c])) {
            minR--;
            if (r - minR >= 3) break;
          }
          let maxR = r;
          while (maxR < rows - 1 && !isSolidForPatrol(def.grid[maxR + 1].padEnd(cols, '#')[c])) {
            maxR++;
            if (maxR - r >= 3) break;
          }
          const minBound = (minR + 0.55) * TILE_SIZE;
          const maxBound = (maxR + 0.45) * TILE_SIZE;
          spiders.push({
            id: spiderId++,
            x: cx,
            y: cy,
            startX: cx,
            startY: cy,
            axis: 'vertical',
            dir: 1,
            speed: 90,
            radius: 15,
            minBound: Math.min(minBound, cy - 16),
            maxBound: Math.max(maxBound, cy + 16),
            phase: spiderId * 1.3,
          });
          break;
        }
        default:
          rowArr.push('EMPTY');
          break;
      }
    }
    tiles.push(rowArr);
  }

  return {
    def,
    cols,
    rows,
    tiles,
    rings,
    checkpoints,
    lifeOrbs,
    spiders,
    exitGate,
    startX,
    startY,
  };
}
