// Small helpers for fluid, Apple-style motion (WWDC "Designing Fluid Interfaces").
import type { Transition } from "framer-motion";

/** Critically damped: no overshoot. Default for anything that wasn't thrown. */
export const settle: Transition = { type: "spring", bounce: 0, duration: 0.4 };
/** Snappier critically damped spring for small UI (pills, badges). */
export const snap: Transition = { type: "spring", bounce: 0, duration: 0.3 };
/** Slight bounce (damping ~0.8). Only after a gesture that carried momentum. */
export const momentum: Transition = { type: "spring", bounce: 0.2, duration: 0.35 };

/** Where a flick will come to rest, using scroll-like exponential deceleration. */
export function project(velocity: number, decelerationRate = 0.998) {
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

/** Progressive resistance past a boundary: the further you pull, the less it follows. */
export function rubberband(overshoot: number, dimension: number, constant = 0.55) {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

/** Velocity (px/s) from the last ~100ms of pointer samples. */
export function releaseVelocity(samples: { t: number; v: number }[]) {
  const last = samples[samples.length - 1];
  if (!last) return 0;
  const first = samples.find(s => last.t - s.t <= 100) ?? last;
  const dt = last.t - first.t;
  return dt > 0 ? ((last.v - first.v) / dt) * 1000 : 0;
}

/** A light tap of haptic feedback, fired on the same frame as the visual change. Reserved for commits. */
export function haptic(pattern: number | number[] = 8) {
  try {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) navigator.vibrate?.(pattern);
  } catch {
    /* unsupported */
  }
}
