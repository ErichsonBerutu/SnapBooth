"use client";

import * as React from "react";

export function useCountdown() {
  const [secondsLeft, setSecondsLeft] = React.useState<number | null>(null);
  const timerRef = React.useRef<number | null>(null);
  const resolveRef = React.useRef<((completed: boolean) => void) | null>(null);
  const mountedRef = React.useRef(true);

  const clearActive = React.useCallback((completed: boolean) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (resolveRef.current) {
      const resolve = resolveRef.current;
      resolveRef.current = null;
      resolve(completed);
    }

    if (mountedRef.current) {
      setSecondsLeft(null);
    }
  }, []);

  const cancel = React.useCallback(() => {
    clearActive(false);
  }, [clearActive]);

  const start = React.useCallback(
    (durationSeconds = 3): Promise<boolean> => {
      // Cancel any prior countdown before starting a fresh one.
      clearActive(false);

      const safeDuration = Math.max(1, Math.floor(durationSeconds));

      return new Promise<boolean>((resolve) => {
        resolveRef.current = resolve;

        const tick = (remaining: number) => {
          if (!mountedRef.current) {
            clearActive(false);
            return;
          }

          setSecondsLeft(remaining);

          if (remaining <= 0) {
            timerRef.current = null;
            const done = resolveRef.current;
            resolveRef.current = null;
            setSecondsLeft(null);
            done?.(true);
            return;
          }

          timerRef.current = window.setTimeout(() => {
            tick(remaining - 1);
          }, 1000);
        };

        tick(safeDuration);
      });
    },
    [clearActive]
  );

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (resolveRef.current) {
        const resolve = resolveRef.current;
        resolveRef.current = null;
        resolve(false);
      }
    };
  }, []);

  return {
    secondsLeft,
    isCounting: secondsLeft !== null && secondsLeft > 0,
    start,
    cancel,
  };
}
