import { Check, Play, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';
import { HudSnapshot } from '../game/types';
import { Language, Translations } from '../i18n';

interface OverlaysProps {
  hud: HudSnapshot;
  lang: Language;
  t: Translations;
  muted: boolean;
  onChangeLang: (lang: Language) => void;
  onStartLevel: (index: number) => void;
  onResume: () => void;
  onRestartLevel: () => void;
  onNextLevel: () => void;
  onGoToTitle: () => void;
  onToggleMute: () => void;
}

function LanguageSwitch({
  lang,
  onChangeLang,
}: {
  lang: Language;
  onChangeLang: (lang: Language) => void;
}) {
  return (
    <div
      className="inline-flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5 text-xs font-semibold"
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => onChangeLang('fr')}
        className={`rounded-md px-2 py-1 transition-colors ${
          lang === 'fr'
            ? 'bg-white text-slate-900 shadow-xs'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        FR
      </button>
      <button
        type="button"
        onClick={() => onChangeLang('en')}
        className={`rounded-md px-2 py-1 transition-colors ${
          lang === 'en'
            ? 'bg-white text-slate-900 shadow-xs'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        EN
      </button>
    </div>
  );
}

export function Overlays({
  hud,
  lang,
  t,
  muted,
  onChangeLang,
  onStartLevel,
  onResume,
  onRestartLevel,
  onNextLevel,
  onGoToTitle,
  onToggleMute,
}: OverlaysProps) {
  if (hud.gameState === 'PLAYING') return null;

  const localizedLevel = t.levels[hud.levelIndex + 1] ?? {
    name: hud.levelName,
    subtitle: '',
  };
  const numberLocale = lang === 'fr' ? 'fr-FR' : 'en-US';

  if (hud.gameState === 'TITLE_MENU') {
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-6">
        <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-xl sm:p-8">
          {/* Soft top utility row: subtle language toggle + sound toggle */}
          <div className="mb-6 flex items-center justify-between">
            <LanguageSwitch lang={lang} onChangeLang={onChangeLang} />

            <button
              type="button"
              onClick={onToggleMute}
              className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-rose-500"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span>{muted ? t.soundOff : t.soundOn}</span>
            </button>
          </div>

          {/* Bespoke inline SVG Title Lockup with playful animated-style ball face */}
          <div className="mb-7 flex flex-col items-center text-center">
            <svg
              viewBox="0 0 380 86"
              className="mb-3 h-16 w-auto sm:h-20"
              role="img"
              aria-label="BOUNCE"
            >
              <defs>
                <radialGradient id="titleBall" cx="35%" cy="30%" r="65%">
                  <stop offset="0%" stopColor="#FB7185" />
                  <stop offset="60%" stopColor="#E11D48" />
                  <stop offset="100%" stopColor="#9F1239" />
                </radialGradient>
              </defs>
              {/* B */}
              <text
                x="14"
                y="64"
                fill="#0F172A"
                fontFamily="Outfit, sans-serif"
                fontWeight="800"
                fontSize="60"
                letterSpacing="-2"
              >
                B
              </text>
              {/* Red rubber ball replacing O — with a cheeky winking face */}
              <circle cx="88" cy="44" r="24" fill="url(#titleBall)" stroke="#881337" strokeWidth="3.5" />
              <ellipse cx="78" cy="31" rx="6" ry="3.2" transform="rotate(-28 78 31)" fill="rgba(255,255,255,0.72)" />
              {/* Wink left eye */}
              <path
                d="M75 39 L82 42 L75 45"
                fill="none"
                stroke="#1E293B"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Wide right eye */}
              <circle cx="96" cy="41" r="4.6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.6" />
              <circle cx="97" cy="41" r="2.3" fill="#0F172A" />
              {/* Crooked smile + tongue */}
              <path
                d="M80 51 Q88 57 96 50"
                fill="none"
                stroke="#1E293B"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <ellipse cx="91" cy="55" rx="3.2" ry="4" transform="rotate(12 91 55)" fill="#FDA4AF" stroke="#881337" strokeWidth="1.4" />

              {/* UNCE */}
              <text
                x="120"
                y="64"
                fill="#0F172A"
                fontFamily="Outfit, sans-serif"
                fontWeight="800"
                fontSize="60"
                letterSpacing="-1.5"
              >
                UNCE
              </text>
              {/* Golden ring accent */}
              <ellipse
                cx="352"
                cy="44"
                rx="8"
                ry="21"
                fill="none"
                stroke="#F59E0B"
                strokeWidth="5"
              />
            </svg>

            <p className="max-w-md text-sm text-slate-600 sm:text-base" style={{ textWrap: 'balance' }}>
              {t.tagline}
            </p>
          </div>

          {/* Primary Start CTA */}
          <div className="mb-5 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => onStartLevel(0)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-8 text-base font-bold text-white shadow-sm transition-colors duration-150 hover:bg-rose-500 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 sm:w-auto sm:min-w-[220px]"
            >
              <Play className="h-5 w-5 fill-current" />
              <span className="whitespace-nowrap">{t.play}</span>
            </button>

            {hud.bestScore > 0 && (
              <div className="text-xs font-medium text-slate-500">
                {t.bestScore} :{' '}
                <span className="font-mono-num font-bold text-slate-800">
                  {hud.bestScore.toLocaleString(numberLocale)}
                </span>
              </div>
            )}
          </div>

          {/* Single flat control-hint line */}
          <p className="border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
            {t.controlsHint}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-7">
        {hud.gameState === 'PAUSED' && (
          <>
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h2 className="mb-1 text-2xl font-extrabold text-slate-900">{t.pauseTitle}</h2>
                <p className="text-sm text-slate-600">
                  {t.levelLabel} {hud.levelIndex + 1} · {localizedLevel.name}
                </p>
              </div>
              <LanguageSwitch lang={lang} onChangeLang={onChangeLang} />
            </div>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 font-bold text-white transition-colors hover:bg-rose-500"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{t.resume}</span>
              </button>
              <button
                type="button"
                onClick={onRestartLevel}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 font-semibold text-slate-800 transition-colors hover:bg-slate-100"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.restartLevel}</span>
              </button>
              <button
                type="button"
                onClick={onGoToTitle}
                className="flex h-11 items-center justify-center rounded-xl px-5 font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                {t.mainMenu}
              </button>
            </div>
          </>
        )}

        {hud.gameState === 'LEVEL_COMPLETE' && (
          <>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Check className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">{t.levelCompleteTitle}</h2>
                <p className="text-sm text-slate-600">
                  {t.levelLabel} {hud.levelIndex + 1} · {localizedLevel.name}
                </p>
              </div>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm">
              <div>
                <div className="text-xs text-slate-500">{t.scoreLabel}</div>
                <div className="font-mono-num text-lg font-bold text-slate-900">
                  {hud.score.toLocaleString(numberLocale)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{t.livesLeft}</div>
                <div className="font-mono-num text-lg font-bold text-slate-900">×{hud.lives}</div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onNextLevel}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 font-bold text-white transition-colors hover:bg-rose-500"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{t.nextLevel}</span>
              </button>
              <button
                type="button"
                onClick={onRestartLevel}
                className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-5 font-semibold text-slate-800 transition-colors hover:bg-slate-100"
              >
                {t.replayLevel}
              </button>
              <button
                type="button"
                onClick={onGoToTitle}
                className="flex h-11 items-center justify-center rounded-xl px-5 font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                {t.mainMenu}
              </button>
            </div>
          </>
        )}

        {hud.gameState === 'GAME_OVER' && (
          <>
            <h2 className="mb-1 text-2xl font-extrabold text-slate-900">{t.gameOverTitle}</h2>
            <p className="mb-5 text-sm text-slate-600">
              {t.gameOverDesc} {hud.levelIndex + 1}.
            </p>

            <div className="mb-6 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm">
              <div>
                <div className="text-xs text-slate-500">{t.scoreLabel}</div>
                <div className="font-mono-num text-lg font-bold text-slate-900">
                  {hud.score.toLocaleString(numberLocale)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{t.bestScore}</div>
                <div className="font-mono-num text-lg font-bold text-slate-900">
                  {hud.bestScore.toLocaleString(numberLocale)}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onRestartLevel}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 font-bold text-white transition-colors hover:bg-rose-500"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.retryLevel}</span>
              </button>
              <button
                type="button"
                onClick={onGoToTitle}
                className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-5 font-semibold text-slate-800 transition-colors hover:bg-slate-100"
              >
                {t.mainMenu}
              </button>
            </div>
          </>
        )}

        {hud.gameState === 'VICTORY' && (
          <>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                <Trophy className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">{t.victoryTitle}</h2>
                <p className="text-sm text-slate-600">{t.victoryDesc}</p>
              </div>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm">
              <div>
                <div className="text-xs text-slate-500">{t.totalScore}</div>
                <div className="font-mono-num text-lg font-bold text-slate-900">
                  {hud.score.toLocaleString(numberLocale)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{t.record}</div>
                <div className="font-mono-num text-lg font-bold text-slate-900">
                  {hud.bestScore.toLocaleString(numberLocale)}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => onStartLevel(0)}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 font-bold text-white transition-colors hover:bg-rose-500"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.playAgain}</span>
              </button>
              <button
                type="button"
                onClick={onGoToTitle}
                className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-5 font-semibold text-slate-800 transition-colors hover:bg-slate-100"
              >
                {t.mainMenu}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
