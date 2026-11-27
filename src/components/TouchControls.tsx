import { ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { useRef, useState } from 'react';
import { Translations } from '../i18n';

interface TouchControlsProps {
  t: Translations;
  onLeftChange: (pressed: boolean) => void;
  onRightChange: (pressed: boolean) => void;
  onJumpChange: (pressed: boolean) => void;
}

export function TouchControls({
  t,
  onLeftChange,
  onRightChange,
  onJumpChange,
}: TouchControlsProps) {
  const [leftActive, setLeftActive] = useState(false);
  const [rightActive, setRightActive] = useState(false);
  const [jumpActive, setJumpActive] = useState(false);

  const leftPointers = useRef<Set<number>>(new Set());
  const rightPointers = useRef<Set<number>>(new Set());
  const jumpPointers = useRef<Set<number>>(new Set());

  const handlePointer = (
    setRef: React.MutableRefObject<Set<number>>,
    setVisual: (v: boolean) => void,
    callback: (v: boolean) => void,
    isDown: boolean,
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();

    if (isDown) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
      setRef.current.add(e.pointerId);
    } else {
      setRef.current.delete(e.pointerId);
    }

    const active = setRef.current.size > 0;
    setVisual(active);
    callback(active);
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 safe-bottom safe-x">
      <div className="mx-auto flex max-w-6xl items-end justify-between">
        {/* Left-thumb directional cluster */}
        <div className="pointer-events-auto flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            aria-label={t.ariaLeft}
            onPointerDown={(e) => handlePointer(leftPointers, setLeftActive, onLeftChange, true, e)}
            onPointerUp={(e) => handlePointer(leftPointers, setLeftActive, onLeftChange, false, e)}
            onPointerCancel={(e) => handlePointer(leftPointers, setLeftActive, onLeftChange, false, e)}
            onContextMenu={(e) => e.preventDefault()}
            className={`flex h-16 w-16 items-center justify-center rounded-2xl border-2 transition-transform duration-100 sm:h-[72px] sm:w-[72px] ${
              leftActive
                ? 'scale-95 border-white bg-slate-900/90 text-white'
                : 'border-white/40 bg-slate-900/65 text-white/95'
            }`}
          >
            <ArrowLeft className="h-8 w-8" />
          </button>

          <button
            type="button"
            aria-label={t.ariaRight}
            onPointerDown={(e) => handlePointer(rightPointers, setRightActive, onRightChange, true, e)}
            onPointerUp={(e) => handlePointer(rightPointers, setRightActive, onRightChange, false, e)}
            onPointerCancel={(e) => handlePointer(rightPointers, setRightActive, onRightChange, false, e)}
            onContextMenu={(e) => e.preventDefault()}
            className={`flex h-16 w-16 items-center justify-center rounded-2xl border-2 transition-transform duration-100 sm:h-[72px] sm:w-[72px] ${
              rightActive
                ? 'scale-95 border-white bg-slate-900/90 text-white'
                : 'border-white/40 bg-slate-900/65 text-white/95'
            }`}
          >
            <ArrowRight className="h-8 w-8" />
          </button>
        </div>

        {/* Right-thumb jump button */}
        <div className="pointer-events-auto">
          <button
            type="button"
            aria-label={t.ariaJump}
            onPointerDown={(e) => handlePointer(jumpPointers, setJumpActive, onJumpChange, true, e)}
            onPointerUp={(e) => handlePointer(jumpPointers, setJumpActive, onJumpChange, false, e)}
            onPointerCancel={(e) => handlePointer(jumpPointers, setJumpActive, onJumpChange, false, e)}
            onContextMenu={(e) => e.preventDefault()}
            className={`flex h-[74px] w-[74px] items-center justify-center rounded-full border-2 transition-transform duration-100 sm:h-20 sm:w-20 ${
              jumpActive
                ? 'scale-95 border-rose-200 bg-rose-600 text-white'
                : 'border-rose-300/60 bg-rose-600/85 text-white'
            }`}
          >
            <ArrowUp className="h-9 w-9" />
          </button>
        </div>
      </div>
    </div>
  );
}
