import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHUD } from './components/GameHUD';
import { Overlays } from './components/Overlays';
import { TouchControls } from './components/TouchControls';
import { sound } from './game/audio';
import { buildLevelRuntime, LEVELS, TILE_SIZE } from './game/levels';
import {
  createBallState,
  createParticlePool,
  SimulationFX,
  stepSimulation,
} from './game/physics';
import { createCameraState, renderGameWorld, updateCamera } from './game/renderer';
import { BallState, GameState, HudSnapshot, InputState, LevelRuntime } from './game/types';
import { detectInitialLanguage, Language, saveLanguage, TRANSLATIONS } from './i18n';

const STORAGE_BEST_KEY = 'bounce_best_score';
const STORAGE_COMPLETED_KEY = 'bounce_completed_levels';

function loadBestScore(): number {
  try {
    return Number(localStorage.getItem(STORAGE_BEST_KEY) || '0') || 0;
  } catch {
    return 0;
  }
}

function loadCompletedLevels(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_COMPLETED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [lang, setLang] = useState<Language>(() => detectInitialLanguage());
  const t = TRANSLATIONS[lang];
  const [muted, setMuted] = useState<boolean>(() => sound.isMuted());
  const [showTouchControls, setShowTouchControls] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(pointer: coarse)').matches ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0
    );
  });
  const [levelBanner, setLevelBanner] = useState<{ title: string; subtitle: string } | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === 'fr' ? 'Bounce — Le Classique Nokia' : 'Bounce — Classic Nokia Game';
  }, [lang]);

  const handleChangeLang = useCallback((nextLang: Language) => {
    setLang(nextLang);
    saveLanguage(nextLang);
  }, []);

  // Mutable simulation refs (never trigger 60fps React re-renders)
  const gameStateRef = useRef<GameState>('TITLE_MENU');
  const levelIndexRef = useRef<number>(0);
  const levelRef = useRef<LevelRuntime>(buildLevelRuntime(0));
  const ballRef = useRef<BallState>(createBallState(levelRef.current));
  const camRef = useRef(createCameraState());
  const fxRef = useRef<SimulationFX>({
    hitstop: 0,
    shakeTime: 0,
    shakeMag: 0,
    particles: createParticlePool(140),
  });

  const livesRef = useRef<number>(3);
  const scoreRef = useRef<number>(0);
  const bestScoreRef = useRef<number>(loadBestScore());
  const completedLevelsRef = useRef<number[]>(loadCompletedLevels());

  // Input state merging keyboard + touch cleanly
  const keysHeldRef = useRef<{ left: boolean; right: boolean; jump: boolean }>({
    left: false,
    right: false,
    jump: false,
  });
  const touchHeldRef = useRef<{ left: boolean; right: boolean; jump: boolean }>({
    left: false,
    right: false,
    jump: false,
  });
  const prevJumpHeldRef = useRef<boolean>(false);
  const jumpQueuedRef = useRef<boolean>(false);
  const touchToggleRef = useRef<boolean>(showTouchControls);
  touchToggleRef.current = showTouchControls;

  const [hud, setHud] = useState<HudSnapshot>(() => ({
    gameState: 'TITLE_MENU',
    levelIndex: 0,
    totalLevels: LEVELS.length,
    levelName: LEVELS[0].name,
    lives: 3,
    ringsCollected: 0,
    totalRings: levelRef.current.rings.length,
    score: 0,
    bestScore: bestScoreRef.current,
    isBig: false,
    gateOpen: false,
    completedLevels: completedLevelsRef.current,
    levelBestScores: {},
  }));

  const syncHud = useCallback(() => {
    const lvl = levelRef.current;
    const ringsCollected = lvl.rings.filter((r) => r.collected).length;
    if (scoreRef.current > bestScoreRef.current) {
      bestScoreRef.current = scoreRef.current;
      try {
        localStorage.setItem(STORAGE_BEST_KEY, String(bestScoreRef.current));
      } catch {
        // Ignore storage errors
      }
    }
    setHud({
      gameState: gameStateRef.current,
      levelIndex: levelIndexRef.current,
      totalLevels: LEVELS.length,
      levelName: lvl.def.name,
      lives: livesRef.current,
      ringsCollected,
      totalRings: lvl.rings.length,
      score: scoreRef.current,
      bestScore: bestScoreRef.current,
      isBig: ballRef.current.isBig,
      gateOpen: lvl.exitGate.isOpen,
      completedLevels: [...completedLevelsRef.current],
      levelBestScores: {},
    });
  }, []);

  const showBanner = useCallback(
    (idx: number) => {
      const def = LEVELS[idx];
      const localized = TRANSLATIONS[lang].levels[def.id];
      setLevelBanner({
        title: `${TRANSLATIONS[lang].levelLabel} ${def.id} — ${localized ? localized.name : def.name}`,
        subtitle: localized ? localized.subtitle : def.subtitle,
      });
    },
    [lang]
  );

  useEffect(() => {
    if (!levelBanner) return;
    const timer = window.setTimeout(() => setLevelBanner(null), 2800);
    return () => window.clearTimeout(timer);
  }, [levelBanner]);

  const loadLevel = useCallback(
    (index: number, resetScoreAndLives: boolean) => {
      sound.unlock();
      const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
      levelIndexRef.current = clamped;
      const runtime = buildLevelRuntime(clamped);
      levelRef.current = runtime;
      ballRef.current = createBallState(runtime);
      fxRef.current.hitstop = 0;
      fxRef.current.shakeTime = 0;
      fxRef.current.particles.forEach((p) => (p.active = false));

      if (resetScoreAndLives) {
        livesRef.current = 3;
        scoreRef.current = 0;
      }

      keysHeldRef.current = { left: false, right: false, jump: false };
      touchHeldRef.current = { left: false, right: false, jump: false };
      prevJumpHeldRef.current = false;
      jumpQueuedRef.current = false;

      // Snap camera immediately to start position
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        camRef.current.x = runtime.startX - rect.width / 2;
        camRef.current.y = runtime.startY - rect.height / 2;
        updateCamera(
          camRef.current,
          runtime,
          runtime.startX,
          runtime.startY,
          rect.width || 800,
          rect.height || 600,
          touchToggleRef.current,
          1
        );
      }

      gameStateRef.current = 'PLAYING';
      syncHud();
      showBanner(clamped);
    },
    [showBanner, syncHud]
  );

  const handleStartLevel = useCallback(
    (index: number) => {
      loadLevel(index, true);
    },
    [loadLevel]
  );

  const handleRestartLevel = useCallback(() => {
    loadLevel(levelIndexRef.current, gameStateRef.current === 'GAME_OVER');
  }, [loadLevel]);

  const handleNextLevel = useCallback(() => {
    const nextIdx = levelIndexRef.current + 1;
    if (nextIdx < LEVELS.length) {
      loadLevel(nextIdx, false);
    } else {
      gameStateRef.current = 'VICTORY';
      syncHud();
    }
  }, [loadLevel, syncHud]);

  const handlePause = useCallback(() => {
    if (gameStateRef.current === 'PLAYING') {
      gameStateRef.current = 'PAUSED';
      keysHeldRef.current = { left: false, right: false, jump: false };
      touchHeldRef.current = { left: false, right: false, jump: false };
      syncHud();
    } else if (gameStateRef.current === 'PAUSED') {
      gameStateRef.current = 'PLAYING';
      syncHud();
    }
  }, [syncHud]);

  const handleGoToTitle = useCallback(() => {
    const runtime = buildLevelRuntime(0);
    levelRef.current = runtime;
    ballRef.current = createBallState(runtime);
    gameStateRef.current = 'TITLE_MENU';
    setLevelBanner(null);
    syncHud();
  }, [syncHud]);

  const handleToggleMute = useCallback(() => {
    const next = sound.toggleMute();
    setMuted(next);
  }, []);

  // Keyboard & Blur Listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;

      if (
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'Space'
      ) {
        e.preventDefault();
      }

      if (gameStateRef.current === 'TITLE_MENU') {
        if (code === 'Enter' || code === 'Space') {
          handleStartLevel(0);
        }
        return;
      }

      if (gameStateRef.current === 'LEVEL_COMPLETE') {
        if (code === 'Enter' || code === 'Space') {
          handleNextLevel();
        }
        return;
      }

      if (gameStateRef.current === 'GAME_OVER') {
        if (code === 'Enter' || code === 'Space') {
          handleRestartLevel();
        }
        return;
      }

      if (code === 'Escape' || code === 'KeyP') {
        if (gameStateRef.current === 'PLAYING' || gameStateRef.current === 'PAUSED') {
          handlePause();
        }
        return;
      }

      if (code === 'KeyR' && gameStateRef.current === 'PLAYING') {
        handleRestartLevel();
        return;
      }

      if (code === 'ArrowLeft' || code === 'KeyA' || code === 'KeyQ') {
        keysHeldRef.current.left = true;
      }
      if (code === 'ArrowRight' || code === 'KeyD') {
        keysHeldRef.current.right = true;
      }
      if (code === 'ArrowUp' || code === 'Space' || code === 'KeyW' || code === 'KeyZ') {
        if (!keysHeldRef.current.jump) {
          jumpQueuedRef.current = true;
        }
        keysHeldRef.current.jump = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      if (code === 'ArrowLeft' || code === 'KeyA' || code === 'KeyQ') {
        keysHeldRef.current.left = false;
      }
      if (code === 'ArrowRight' || code === 'KeyD') {
        keysHeldRef.current.right = false;
      }
      if (code === 'ArrowUp' || code === 'Space' || code === 'KeyW' || code === 'KeyZ') {
        keysHeldRef.current.jump = false;
      }
    };

    const onBlur = () => {
      keysHeldRef.current = { left: false, right: false, jump: false };
      touchHeldRef.current = { left: false, right: false, jump: false };
    };

    const onFirstTouch = () => {
      setShowTouchControls(true);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    window.addEventListener('touchstart', onFirstTouch, { once: true, passive: true });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('touchstart', onFirstTouch);
    };
  }, [handleNextLevel, handlePause, handleRestartLevel, handleStartLevel]);

  // Main 60fps Canvas Loop + ResizeObserver
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let viewW = container.clientWidth || window.innerWidth;
    let viewH = container.clientHeight || window.innerHeight;

    const updateCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewW = container.clientWidth || window.innerWidth;
      viewH = container.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(viewW * dpr));
      canvas.height = Math.max(1, Math.floor(viewH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateCanvasSize();
    const resizeObserver = new ResizeObserver(updateCanvasSize);
    resizeObserver.observe(container);
    window.addEventListener('resize', updateCanvasSize);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let demoDir: 1 | -1 = 1;

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      elapsed += dt;

      const state = gameStateRef.current;
      const level = levelRef.current;
      const ball = ballRef.current;

      if (state === 'TITLE_MENU') {
        // Live autonomous scenic bounce demo on Title Screen
        const demoInput: InputState = {
          left: demoDir === -1,
          right: demoDir === 1,
          jumpHeld: true,
          jumpJustPressed: false,
        };
        if (ball.x > level.cols * TILE_SIZE * 0.62) demoDir = -1;
        if (ball.x < TILE_SIZE * 3) demoDir = 1;

        stepSimulation(level, ball, demoInput, fxRef.current, dt, {
          onAddScore: () => {},
          onRingCollected: () => {},
          onGateOpened: () => {},
          onCheckpoint: () => {},
          onLifeGain: () => {},
          onBallPop: () => {
            ball.dead = false;
            ball.x = level.startX;
            ball.y = level.startY;
            ball.vx = 0;
            ball.vy = 0;
          },
          onRespawn: () => {},
          onLevelComplete: () => {
            ball.x = level.startX;
            ball.y = level.startY;
          },
        });
        updateCamera(camRef.current, level, ball.x, ball.y, viewW, viewH, false, dt);
      } else if (state === 'PLAYING') {
        const left = keysHeldRef.current.left || touchHeldRef.current.left;
        const right = keysHeldRef.current.right || touchHeldRef.current.right;
        const jumpHeld = keysHeldRef.current.jump || touchHeldRef.current.jump;
        const jumpJustPressed = jumpQueuedRef.current || (jumpHeld && !prevJumpHeldRef.current);
        prevJumpHeldRef.current = jumpHeld;
        jumpQueuedRef.current = false;

        let needsHudSync = false;

        stepSimulation(
          level,
          ball,
          { left, right, jumpHeld, jumpJustPressed },
          fxRef.current,
          dt,
          {
            onAddScore: (pts) => {
              scoreRef.current += pts;
              needsHudSync = true;
            },
            onRingCollected: () => {
              needsHudSync = true;
            },
            onGateOpened: () => {
              needsHudSync = true;
            },
            onCheckpoint: () => {
              needsHudSync = true;
            },
            onLifeGain: () => {
              livesRef.current += 1;
              needsHudSync = true;
            },
            onBallPop: () => {
              livesRef.current = Math.max(0, livesRef.current - 1);
              needsHudSync = true;
            },
            onRespawn: () => {
              if (livesRef.current <= 0) {
                gameStateRef.current = 'GAME_OVER';
              }
              needsHudSync = true;
            },
            onLevelComplete: () => {
              scoreRef.current += 1000 + livesRef.current * 250;
              const lvlId = level.def.id;
              if (!completedLevelsRef.current.includes(lvlId)) {
                completedLevelsRef.current = [...completedLevelsRef.current, lvlId];
                try {
                  localStorage.setItem(
                    STORAGE_COMPLETED_KEY,
                    JSON.stringify(completedLevelsRef.current)
                  );
                } catch {
                  // Ignore storage errors
                }
              }
              if (levelIndexRef.current >= LEVELS.length - 1) {
                gameStateRef.current = 'VICTORY';
              } else {
                gameStateRef.current = 'LEVEL_COMPLETE';
              }
              needsHudSync = true;
            },
          }
        );

        if (needsHudSync) {
          syncHud();
        }

        updateCamera(
          camRef.current,
          level,
          ball.x,
          ball.y,
          viewW,
          viewH,
          touchToggleRef.current,
          dt
        );
      }

      renderGameWorld(ctx, level, ball, camRef.current, fxRef.current, viewW, viewH, elapsed);

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateCanvasSize);
    };
  }, [syncHud]);

  return (
    <main
      ref={containerRef}
      className="relative h-[100dvh] w-full overflow-hidden bg-[#CFE8FF]"
    >
      {/* Isolated 60fps Game Viewport Canvas */}
      <canvas
        ref={canvasRef}
        className="block h-full w-full touch-none"
      />

      {/* Minimal Perimeter HUD during active play */}
      {hud.gameState !== 'TITLE_MENU' && (
        <GameHUD
          hud={hud}
          t={t}
          muted={muted}
          showTouchControls={showTouchControls}
          onToggleMute={handleToggleMute}
          onToggleTouchControls={() => setShowTouchControls((v) => !v)}
          onRestartLevel={handleRestartLevel}
          onPause={handlePause}
        />
      )}

      {/* Brief Non-Blocking Level Intro Banner */}
      {hud.gameState === 'PLAYING' && levelBanner && (
        <div className="pointer-events-none fixed inset-x-0 top-16 z-10 flex justify-center px-4 sm:top-20">
          <div className="rounded-xl bg-slate-900/80 px-4 py-2 text-center text-white shadow-sm">
            <div className="text-sm font-bold sm:text-base">{levelBanner.title}</div>
            <div className="text-xs text-slate-300">{levelBanner.subtitle}</div>
          </div>
        </div>
      )}

      {/* Ergonomic Multi-Touch Virtual Controls */}
      {hud.gameState === 'PLAYING' && showTouchControls && (
        <TouchControls
          t={t}
          onLeftChange={(v) => {
            touchHeldRef.current.left = v;
          }}
          onRightChange={(v) => {
            touchHeldRef.current.right = v;
          }}
          onJumpChange={(v) => {
            if (v && !touchHeldRef.current.jump) {
              jumpQueuedRef.current = true;
            }
            touchHeldRef.current.jump = v;
          }}
        />
      )}

      {/* Title Screen / Pause / Level Complete / Game Over / Victory Overlays */}
      <Overlays
        hud={hud}
        lang={lang}
        t={t}
        muted={muted}
        onChangeLang={handleChangeLang}
        onStartLevel={handleStartLevel}
        onResume={handlePause}
        onRestartLevel={handleRestartLevel}
        onNextLevel={handleNextLevel}
        onGoToTitle={handleGoToTitle}
        onToggleMute={handleToggleMute}
      />
    </main>
  );
}
