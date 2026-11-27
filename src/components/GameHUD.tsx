import { Gamepad2, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { HudSnapshot } from '../game/types';
import { Translations } from '../i18n';

interface GameHUDProps {
  hud: HudSnapshot;
  t: Translations;
  muted: boolean;
  showTouchControls: boolean;
  onToggleMute: () => void;
  onToggleTouchControls: () => void;
  onRestartLevel: () => void;
  onPause: () => void;
}

export function GameHUD({
  hud,
  t,
  muted,
  showTouchControls,
  onToggleMute,
  onToggleTouchControls,
  onRestartLevel,
  onPause,
}: GameHUDProps) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 safe-top safe-x">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        {/* Left status cluster — clean unboxed world-matched typography */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-slate-900/85 px-3.5 py-2 text-white shadow-sm">
          {/* Lives */}
          <div className="flex items-center gap-1.5" title={t.livesLeft}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <defs>
                <radialGradient id="hudBallGrad" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#FB7185" />
                  <stop offset="65%" stopColor="#E11D48" />
                  <stop offset="100%" stopColor="#9F1239" />
                </radialGradient>
              </defs>
              <circle cx="12" cy="12" r="9.5" fill="url(#hudBallGrad)" stroke="#881337" strokeWidth="1.5" />
              <ellipse cx="9" cy="8.5" rx="2.5" ry="1.5" transform="rotate(-30 9 8.5)" fill="rgba(255,255,255,0.75)" />
            </svg>
            <span className="font-mono-num text-sm font-bold tracking-tight">×{hud.lives}</span>
          </div>

          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>

          {/* Rings */}
          <div className="flex items-center gap-1.5" title={t.ringsCollected}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <ellipse
                cx="12"
                cy="12"
                rx="4.5"
                ry="8.5"
                fill="none"
                stroke={hud.gateOpen ? '#38BDF8' : '#FBBF24'}
                strokeWidth="3"
              />
            </svg>
            <span
              className={`font-mono-num text-sm font-bold tracking-tight ${
                hud.gateOpen ? 'text-sky-300' : 'text-amber-300'
              }`}
            >
              {hud.ringsCollected}/{hud.totalRings}
            </span>
          </div>

          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>

          {/* Level */}
          <div className="flex items-center gap-1 text-sm" title={t.levelLabel}>
            <span className="hidden text-slate-400 sm:inline">{t.levelShort}</span>
            <span className="font-mono-num font-bold text-white">
              {hud.levelIndex + 1}/{hud.totalLevels}
            </span>
          </div>

          <span className="hidden text-slate-600 md:inline" aria-hidden="true">
            ·
          </span>

          {/* Score */}
          <div className="hidden items-center gap-1.5 text-sm md:flex">
            <span className="text-slate-400">{t.scoreLabel}</span>
            <span className="font-mono-num font-bold text-white">
              {hud.score.toString().padStart(5, '0')}
            </span>
          </div>
        </div>

        {/* Right utility action cluster */}
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-xl bg-slate-900/85 p-1 shadow-sm">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? t.ariaUnmute : t.ariaMute}
            title={muted ? t.ariaUnmute : t.ariaMute}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-200 transition-colors duration-150 hover:bg-slate-800 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onToggleTouchControls}
            aria-label={showTouchControls ? t.ariaHideTouch : t.ariaShowTouch}
            title={showTouchControls ? t.ariaHideTouch : t.ariaShowTouch}
            className={`flex h-11 w-11 items-center justify-center rounded-lg transition-colors duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-sky-400 ${
              showTouchControls
                ? 'bg-sky-600/30 text-sky-300 hover:bg-sky-600/40'
                : 'text-slate-200 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Gamepad2 className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onRestartLevel}
            aria-label={t.ariaRestart}
            title={t.ariaRestart}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-200 transition-colors duration-150 hover:bg-slate-800 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <RotateCcw className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onPause}
            aria-label={t.ariaPause}
            title={t.ariaPause}
            className="flex h-11 w-11 items-center justify-center rounded-lg bg-rose-600 text-white transition-colors duration-150 hover:bg-rose-500 active:scale-95 focus-visible:outline-2 focus-visible:outline-rose-300"
          >
            <Pause className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
