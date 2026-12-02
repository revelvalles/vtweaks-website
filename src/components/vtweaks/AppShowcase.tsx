import { useLanguage } from "@/lib/i18n";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useMotion } from "./motion";

/* Real app screens laid out in diagonal perspective. The chosen screen comes to the
   front. While site animations are on, the stack straightens as it scrolls into view,
   leans toward the pointer with a glare that follows it, floats and catches a passing
   shine. Screens: app v3.2 design preview with example data. */
const appScreens = [
  { id: "inicio", label: "Inicio", caption: "El pulso de tu equipo: CPU, memoria y gráficos." },
  {
    id: "ajustes",
    label: "Optimización",
    caption: "Cada ajuste con su estado, su efecto y su original.",
  },
  {
    id: "dispositivos",
    label: "Dispositivos",
    caption: "Tu mando en vivo: botones, gatillos y sticks.",
  },
  {
    id: "asistente",
    label: "VT Intelligence",
    caption: "Pregunta qué hace un ajuste antes de aplicarlo.",
  },
  {
    id: "mantenimiento",
    label: "Mantenimiento",
    caption: "Temporales y arranque, siempre revisando antes.",
  },
] as const;

export function AppShowcase({ initial = 0 }: { initial?: number }) {
  const { t: tr } = useLanguage();
  const { enabled } = useMotion();
  const [front, setFront] = useState(initial);
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    if (!enabled) {
      el.style.setProperty("--flat", "1");
      return;
    }
    let frame = 0;
    const measure = () => {
      frame = 0;
      const r = scene.current?.getBoundingClientRect();
      if (!r) return;
      const vh = window.innerHeight || 1;
      const p = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.65)));
      el.style.setProperty("--flat", p.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [enabled]);
  const lean = (event: PointerEvent<HTMLDivElement>) => {
    if (!enabled || event.pointerType === "touch") return;
    const r = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - r.left) / r.width - 0.5;
    const y = (event.clientY - r.top) / r.height - 0.5;
    stage.current?.style.setProperty("--lean-y", (x * 10).toFixed(2) + "deg");
    stage.current?.style.setProperty("--lean-x", (-y * 8).toFixed(2) + "deg");
    stage.current?.style.setProperty("--gx", ((x + 0.5) * 100).toFixed(0) + "%");
    stage.current?.style.setProperty("--gy", ((y + 0.5) * 100).toFixed(0) + "%");
  };
  const rest = () => {
    stage.current?.style.removeProperty("--lean-y");
    stage.current?.style.removeProperty("--lean-x");
    stage.current?.style.removeProperty("--gx");
    stage.current?.style.removeProperty("--gy");
  };
  // Order back-to-front: the chosen screen last so it paints on top.
  const order = appScreens
    .map((_, i) => i)
    .filter((i) => i !== front)
    .slice(0, 2)
    .concat(front);
  const current = appScreens[front] ?? appScreens[0];
  return (
    <div className="app-showcase">
      <div className="showcase-tabs" role="group" aria-label={tr("Pantallas de la app")}>
        {appScreens.map((screen, i) => (
          <button
            key={screen.id}
            type="button"
            className="showcase-tab"
            aria-pressed={i === front}
            onClick={() => setFront(i)}
          >
            {tr(screen.label)}
          </button>
        ))}
      </div>
      <div className="showcase-scene" ref={scene} onPointerMove={lean} onPointerLeave={rest}>
        <div className="showcase-stack" ref={stage}>
          {order.map((index, depth) => {
            const screen = appScreens[index];
            if (!screen) return null;
            const layer = order.length - 1 - depth;
            return (
              <figure
                key={screen.id}
                className={`showcase-shot layer-${layer}`}
                aria-hidden={layer !== 0}
              >
                <img
                  src={`/app/${screen.id}.webp`}
                  width={1520}
                  height={950}
                  alt={layer === 0 ? tr(`Captura de ${screen.label} en VTweaks`) : ""}
                  loading={layer === 0 ? "eager" : "lazy"}
                  decoding="async"
                />
                {layer === 0 && <span className="showcase-shine" aria-hidden="true" />}
                {layer === 0 && <span className="showcase-glare" aria-hidden="true" />}
              </figure>
            );
          })}
        </div>
      </div>
      <p className="showcase-caption" aria-live="polite">
        <strong>{tr(current.label)}</strong>
        <span>{tr(current.caption)}</span>
      </p>
      <p className="small-note showcase-note">
        {tr("Capturas de la app v3.2 con datos de ejemplo.")}
      </p>
    </div>
  );
}
