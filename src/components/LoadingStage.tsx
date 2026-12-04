import React, { useEffect, useRef, useState } from 'react';
import { getWhiteLogoCanvas, TAL_LOGO_ASSET } from '../utils/studioDrinkRenderer';

interface LoadingStageProps {
  onComplete: () => void;
}

export const LoadingStage: React.FC<LoadingStageProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const [cutoutUrl, setCutoutUrl] = useState<string | null>(null);
  const doneRef = useRef(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setProgress(100);
    setFadingOut(true);
    window.setTimeout(() => {
      onComplete();
    }, 320);
  };

  useEffect(() => {
    let alive = true;
    getWhiteLogoCanvas().then((canvas) => {
      if (alive && canvas) {
        setCutoutUrl(canvas.toDataURL('image/png'));
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let startTime: number | null = null;
    const duration = 1450;

    const tick = (now: number) => {
      if (doneRef.current) return;
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const raw = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - raw, 2);
      setProgress(Math.min(100, Math.round(eased * 100)));

      if (raw >= 1) {
        finish();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#1f3b28] px-6 py-8 text-[#faf8f5] transition-opacity duration-300 ${
        fadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex w-full max-w-[680px] items-center justify-between text-xs text-white/60">
        <span>التل · ريف دمشق</span>
        <button
          type="button"
          onClick={finish}
          className="rounded-full border border-white/20 px-3.5 py-1 text-[11px] font-medium text-white/80 transition-colors hover:border-white/50 hover:text-white"
        >
          تخطي
        </button>
      </div>

      {/* Centered Genuine Tal Cafe Logo & Clean Loading Bar */}
      <div className="flex w-full max-w-xs flex-col items-center text-center">
        <div className="h-44 w-44 overflow-hidden sm:h-52 sm:w-52">
          <img
            src={cutoutUrl || TAL_LOGO_ASSET}
            alt="شعار تل كافيه"
            className="h-full w-full object-contain select-none"
            style={
              cutoutUrl
                ? undefined
                : {
                    mixBlendMode: 'lighten',
                    maskImage: 'radial-gradient(closest-side, black 62%, transparent 98%)',
                    WebkitMaskImage: 'radial-gradient(closest-side, black 62%, transparent 98%)',
                  }
            }
            draggable={false}
          />
        </div>

        {/* Calm Minimal Progress Bar */}
        <div className="mt-3 w-48 space-y-2">
          <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-[#d4bc88] transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-medium text-white/65">
            <span>تل للقهوة المختصة</span>
            <span className="tabular-nums">{progress}%</span>
          </div>
        </div>
      </div>

      <p className="text-[11px] text-white/45">
        تل كافيه × بلوم روم
      </p>
    </div>
  );
};
