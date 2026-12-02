import { useLanguage } from "@/lib/i18n";
import { useEffect, useRef, type CSSProperties } from "react";
import { useMotion } from "./motion";

/* VT on the sign-in card. It mirrors what the person is doing and never decides anything:
   idle  · follows the pointer           read  · reads along the e-mail as it is typed
   cover · covers its eyes (password)    peek  · peeks through a paw (password shown)
   think · request in progress           sad   · the service returned an error
   happy · request accepted          locked · a page the account cannot open
   Decorative: the form's own labels, alerts and status messages carry the information. */
export type BuddyMood = "idle" | "read" | "cover" | "peek" | "think" | "sad" | "happy" | "locked";

const lines: Record<BuddyMood, string> = {
  idle: "Hola. Te estaba esperando.",
  read: "Escribe tu correo…",
  cover: "No estoy viendo, lo prometo.",
  peek: "Bueno… solo un poquito.",
  think: "Comprobando…",
  sad: "Algo no cuadró. Revisa el mensaje.",
  happy: "¡Listo!",
  locked: "Aquí no puedo dejarte pasar.",
};

export function LoginBuddy({
  mood,
  look = 0,
  valid = false,
  register = false,
}: {
  mood: BuddyMood;
  /** 0–1: how far along the e-mail the eyes are while reading. */
  look?: number;
  valid?: boolean;
  register?: boolean;
}) {
  const { t: tr } = useLanguage();
  const { enabled } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  // Idle: the eyes follow the pointer anywhere on the page (one listener, one frame at a time).
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || mood !== "idle") {
      el?.style.removeProperty("--ex");
      el?.style.removeProperty("--ey");
      return;
    }
    let frame = 0,
      x = 0,
      y = 0;
    const paint = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const dx = x - (r.left + r.width / 2),
        dy = y - (r.top + r.height / 2),
        d = Math.hypot(dx, dy) || 1,
        k = Math.min(1, d / 360);
      el.style.setProperty("--ex", ((dx / d) * k * 7).toFixed(1) + "px");
      el.style.setProperty("--ey", ((dy / d) * k * 5).toFixed(1) + "px");
    };
    const move = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, [enabled, mood]);
  const line =
    mood === "idle" && register
      ? "¿Nuevo por aquí? Bienvenido."
      : mood === "read" && valid
        ? "Correo con buena pinta."
        : lines[mood];
  return (
    <div
      ref={ref}
      className="login-buddy"
      data-mood={mood}
      data-valid={valid || undefined}
      style={{ "--look": look.toFixed(3) } as CSSProperties}
      aria-hidden="true"
    >
      <span className="login-buddy-halo" />
      <span className="login-buddy-body">
        <span className="login-buddy-eyes">
          <i />
          <i />
        </span>
        <span className="login-buddy-blush">
          <i />
          <i />
        </span>
        <span className="login-buddy-paws">
          <i />
          <i />
        </span>
        <span className="login-buddy-dots">
          <i />
          <i />
          <i />
        </span>
      </span>
      <span className="login-buddy-hearts">
        <i>♥</i>
        <i>♥</i>
        <i>♥</i>
      </span>
      <span className="login-buddy-bubble" key={line}>
        {tr(line)}
      </span>
    </div>
  );
}
