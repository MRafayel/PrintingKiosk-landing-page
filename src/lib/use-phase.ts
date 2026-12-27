"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * Plays a small script: returns the index of the current phase, moving to
 * phase `n + 1` once `times[n]` milliseconds have passed since it started.
 * With `loopAfter` the script starts over that long after its last phase.
 *
 * While `active` is false the script waits at its first phase and starts
 * from the top when it becomes active again. Under reduced motion it goes
 * straight to the last phase and stays there, so the finished state is
 * what is shown.
 */
export function usePhase(times: readonly number[], active: boolean, loopAfter?: number): number {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState(0);
  const last = times.length;

  useEffect(() => {
    if (!active || reduceMotion) return;
    let timers: number[] = [];
    const play = () => {
      setPhase(0);
      timers = times.map((time, index) => window.setTimeout(() => setPhase(index + 1), time));
      if (loopAfter !== undefined) {
        timers.push(window.setTimeout(play, (times[times.length - 1] ?? 0) + loopAfter));
      }
    };
    play();
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      setPhase(0);
    };
    // `times` is a module constant at every call site; its length is enough to key on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, reduceMotion, last, loopAfter]);

  return reduceMotion ? last : phase;
}
