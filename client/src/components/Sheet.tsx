import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, type AnimationPlaybackControls, useMotionValue, usePresence, useReducedMotion, useTransform } from "framer-motion";
import { momentum, project, releaseVelocity, rubberband, settle } from "@/lib/fluid";

type Origin = { x: number; y: number } | null | undefined;
type Mode = "sheet" | "card" | "fade";

/**
 * A modal surface that behaves like a physical object.
 * - Phones: a bottom sheet. Grab the handle area and it tracks 1:1 from where you grabbed it,
 *   rubber-bands at the top, and a flick is projected forward to decide close vs. stay.
 *   Release velocity is handed to the spring, and it can be grabbed again mid-flight.
 * - Wider screens: a card that grows out of the thing you tapped and returns along the same path.
 * - Reduced motion: a plain cross-fade.
 * Must be rendered inside <AnimatePresence>.
 */
export function Sheet({ onClose, labelledBy, className, origin, children }: { onClose: () => void; labelledBy: string; className: string; origin?: Origin; children: ReactNode }) {
  const reduce = useReducedMotion();
  const [mode] = useState<Mode>(() => (reduce ? "fade" : window.matchMedia("(max-width: 700px)").matches ? "sheet" : "card"));
  const [isPresent, safeToRemove] = usePresence();
  const panel = useRef<HTMLElement>(null);
  const height = useRef(window.innerHeight);
  const y = useMotionValue(mode === "sheet" ? window.innerHeight : 0);
  const scrimOpacity = useTransform(y, v => Math.max(0, Math.min(1, 1 - v / height.current)));
  const anim = useRef<AnimationPlaybackControls | null>(null);
  const closing = useRef(false);
  const drag = useRef<{ offset: number; samples: { t: number; v: number }[] } | null>(null);

  const dismiss = (velocity = 0) => {
    if (mode !== "sheet") return onClose();
    anim.current?.stop();
    closing.current = true;
    const out = animate(y, height.current, { ...settle, velocity });
    anim.current = out;
    out.then(() => { if (closing.current) onClose(); });
  };

  // Enter: slide up from just below the screen, critically damped.
  useLayoutEffect(() => {
    if (mode !== "sheet" || !panel.current) return;
    height.current = panel.current.offsetHeight;
    y.set(height.current);
    anim.current = animate(y, 0, settle);
  }, []);

  // Exit (closed from outside, e.g. "Add to plate"): leave along the same path it arrived.
  useEffect(() => {
    if (isPresent || mode !== "sheet") return;
    anim.current?.stop();
    closing.current = false;
    if (y.get() >= height.current - 1) { safeToRemove?.(); return; }
    const out = animate(y, height.current, { ...settle, velocity: y.getVelocity() });
    out.then(() => safeToRemove?.());
    return () => out.stop();
  }, [isPresent]);

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") dismiss(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (mode !== "sheet" || !isPresent) return;
    const target = e.target as Element;
    if (!target.closest("[data-sheet-grab]") || target.closest("button,input,textarea,a,select")) return;
    // Interrupt whatever is running and continue from the on-screen value.
    anim.current?.stop();
    closing.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { offset: e.clientY - y.get(), samples: [{ t: e.timeStamp, v: y.get() }] };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const raw = e.clientY - d.offset;
    y.set(raw < 0 ? -rubberband(-raw, height.current) : raw);
    d.samples.push({ t: e.timeStamp, v: raw });
    if (d.samples.length > 10) d.samples.shift();
  };
  const onPointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    const velocity = releaseVelocity(d.samples);
    const landing = y.get() + project(velocity);
    if (landing > height.current * 0.5 && velocity > -100) return dismiss(velocity);
    // Stay open. A little bounce only because the release carried momentum.
    anim.current = animate(y, 0, { ...(Math.abs(velocity) > 400 ? momentum : settle), velocity });
  };

  const dx = origin ? (origin.x - window.innerWidth / 2) * 0.35 : 0;
  const dy = origin ? (origin.y - window.innerHeight / 2) * 0.35 : 24;
  const hidden = mode === "fade" ? { opacity: 0 } : { opacity: 0, scale: 0.9, x: dx, y: dy };
  const shown = mode === "fade" ? { opacity: 1 } : { opacity: 1, scale: 1, x: 0, y: 0 };
  const cardTransition = mode === "fade" ? { duration: 0.2 } : { ...settle, opacity: { duration: 0.2, ease: "easeOut" as const } };

  return (
    <div className={`modal-backdrop ${mode === "sheet" ? "is-sheet" : "is-card"}`} style={{ pointerEvents: isPresent ? undefined : "none" }}>
      {mode === "sheet"
        ? <motion.div className="sheet-scrim" style={{ opacity: scrimOpacity }} onClick={() => dismiss()} />
        : <motion.div className="sheet-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: "easeOut" }} onClick={() => dismiss()} />}
      {mode === "sheet"
        ? <motion.section ref={panel} tabIndex={-1} className={className} role="dialog" aria-modal="true" aria-labelledby={labelledBy} style={{ y }} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
            <div className="sheet-grabber" data-sheet-grab aria-hidden="true"><span /></div>
            {children}
          </motion.section>
        : <motion.section ref={panel} tabIndex={-1} className={className} role="dialog" aria-modal="true" aria-labelledby={labelledBy} initial={hidden} animate={shown} exit={hidden} transition={cardTransition} onAnimationComplete={() => { if (!isPresent) safeToRemove?.(); }}>
            {children}
          </motion.section>}
    </div>
  );
}
