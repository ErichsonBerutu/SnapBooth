"use client";

interface CountdownOverlayProps {
  secondsLeft: number | null;
  currentShotNumber: number;
  requiredCount: number;
}

export function CountdownOverlay({
  secondsLeft,
  currentShotNumber,
  requiredCount,
}: CountdownOverlayProps) {
  if (secondsLeft === null || secondsLeft <= 0) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#1e172f]/28 backdrop-blur-[2px]"
      role="status"
      aria-live="assertive"
      aria-label={`Capturing shot ${currentShotNumber} of ${requiredCount} in ${secondsLeft}`}
    >
      <div className="mb-3 rounded-full border border-white/60 bg-white/85 px-4 py-1 text-xs font-semibold text-foreground shadow-sm backdrop-blur-md">
        Shot {currentShotNumber} of {requiredCount} · Smile!
      </div>

      <div
        key={`${currentShotNumber}-${secondsLeft}`}
        className="animate-countdown-pop flex size-28 items-center justify-center rounded-full border-4 border-white/85 bg-gradient-to-br from-lavender-500/90 to-blush-400/90 shadow-[0_18px_45px_-12px_rgba(124,92,250,0.6)] sm:size-32"
      >
        <span className="font-display text-6xl font-extrabold leading-none text-white sm:text-7xl">
          {secondsLeft}
        </span>
      </div>
    </div>
  );
}
