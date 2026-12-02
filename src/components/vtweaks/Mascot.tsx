import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useMotion } from "./motion";

/* VT, the app's mascot. Every instance shares one pointer listener; its eyes turn toward
   the cursor while site animations are on. With animations paused (motion toggle or
   reduced-motion preference) the eyes stay centred and nothing floats. */
type Watcher = (x: number, y: number) => void;
const watchers = new Set<Watcher>();
let bound = false;
let frame = 0;
let pointerX = 0;
let pointerY = 0;
function bindPointer() {
  if (bound || typeof window === "undefined") return;
  bound = true;
  window.addEventListener(
    "pointermove",
    (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        watchers.forEach((watch) => watch(pointerX, pointerY));
      });
    },
    { passive: true },
  );
}

export type MascotMood = "love" | "happy" | "wave" | null;

export function Mascot({
  size = 96,
  label,
  onPoke,
  mood = null,
  className = "",
  children,
}: {
  size?: number;
  /** Accessible name. Without it (or without onPoke) the mascot is decorative. */
  label?: string;
  onPoke?: () => void;
  mood?: MascotMood;
  className?: string;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const { enabled } = useMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!enabled) {
      el.style.removeProperty("--ex");
      el.style.removeProperty("--ey");
      return;
    }
    bindPointer();
    const watch: Watcher = (x, y) => {
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      const dx = x - (r.left + r.width / 2);
      const dy = y - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 380);
      const s = r.width / 96;
      el.style.setProperty("--ex", ((dx / d) * k * 6 * s).toFixed(1) + "px");
      el.style.setProperty("--ey", ((dy / d) * k * 4.5 * s).toFixed(1) + "px");
    };
    watchers.add(watch);
    return () => {
      watchers.delete(watch);
    };
  }, [enabled]);
  const classes = ["vt-mascot", mood ? `is-${mood}` : "", className].filter(Boolean).join(" ");
  const style = { "--s": `${size}px` } as CSSProperties;
  const eyes = (
    <span className="vt-mascot-eyes">
      <i />
      <i />
    </span>
  );
  if (!onPoke || !label)
    return (
      <span
        ref={(node) => {
          ref.current = node;
        }}
        className={classes}
        style={style}
        aria-hidden="true"
      >
        {eyes}
        {children}
      </span>
    );
  return (
    <button
      ref={(node) => {
        ref.current = node;
      }}
      type="button"
      className={classes}
      style={style}
      onClick={onPoke}
      aria-label={label}
    >
      {eyes}
      {children}
    </button>
  );
}
