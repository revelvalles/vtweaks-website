import { useLanguage } from "@/lib/i18n";
import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Cpu,
  History,
  Monitor,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMotion } from "./motion";
import { Mascot, type MascotMood } from "./Mascot";

/* Home hero, style C (Aurora): brand gradient panel, copy on the left and VT on the right.
   First visit of the session, with site animations on: bloat-style notices fly into VT,
   the page drains to grey, VT overloads, runs the optimisation and a shockwave paints
   everything purple again. Skippable, once per session, never with animations paused. */
const INTRO_KEY = "vtweaks.intro-seen";
const BLOAT = [
  "37 procesos en segundo plano",
  "Telemetría activa",
  "Inicio lento · 14 apps",
  "Temporales · 4.2 GB",
  "Game DVR grabando",
  "Widgets cargando noticias",
  "Sugerencias en Inicio",
  "OneDrive sincronizando",
  "Actualizador en segundo plano",
  "Notificaciones del navegador",
  "Efectos visuales al máximo",
  "Apps que se abren solas",
];
type Phase = "idle" | "flood" | "overload" | "optimize" | "wave" | "done";

export function AuroraHero() {
  const { t: tr } = useLanguage();
  const { enabled } = useMotion();
  const [mood, setMood] = useState<MascotMood>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [load, setLoad] = useState(12);
  const [waveAt, setWaveAt] = useState<{ x: number; y: number } | null>(null);
  const hero = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    stage.current?.querySelectorAll(".bloat-note").forEach((n) => n.remove());
  };

  const finish = useCallback((instant: boolean) => {
    clear();
    document.documentElement.classList.remove("vt-intro-dull");
    if (instant) {
      hero.current?.style.setProperty("--dull", "0");
      setPhase("done");
      return;
    }
    // The shockwave starts at VT: a page-wide ring plus a hole in the grey layer of the hero.
    const m = stage.current?.querySelector(".aurora-mascot")?.getBoundingClientRect();
    const h = hero.current?.getBoundingClientRect();
    if (m && h) {
      const x = m.left + m.width / 2,
        y = m.top + m.height / 2;
      hero.current?.style.setProperty("--wx", `${(x - h.left).toFixed(0)}px`);
      hero.current?.style.setProperty("--wy", `${(y - h.top).toFixed(0)}px`);
      setWaveAt({ x, y });
    }
    setPhase("wave");
    setMood("happy");
    later(() => setWaveAt(null), 1400);
    later(() => {
      hero.current?.style.setProperty("--dull", "0");
      setPhase("done");
      setMood(null);
    }, 2600);
  }, []);

  const skip = () => {
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* Session only. */
    }
    setMood(null);
    finish(true);
  };

  useEffect(() => {
    if (!enabled) {
      if (phase !== "idle" && phase !== "done") finish(true);
      return;
    }
    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_KEY) === "1";
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      seen = false;
    }
    if (seen || phase !== "idle") return;
    // Flood: notices fly from around the hero into VT while the page drains to grey.
    setPhase("flood");
    document.documentElement.classList.add("vt-intro-dull");
    const box = stage.current;
    if (box) {
      const target = box.querySelector(".aurora-mascot")?.getBoundingClientRect();
      const base = box.getBoundingClientRect();
      const cx = target ? target.left + target.width / 2 - base.left : base.width / 2;
      const cy = target ? target.top + target.height / 2 - base.top : base.height / 2;
      BLOAT.forEach((text, i) => {
        later(
          () => {
            const note = document.createElement("span");
            note.className = "bloat-note";
            note.setAttribute("aria-hidden", "true");
            note.textContent = tr(text);
            box.appendChild(note);
            const angle = (i / BLOAT.length) * Math.PI * 2 + Math.random() * 0.5;
            const radius = Math.max(base.width, base.height) * (0.75 + Math.random() * 0.25);
            const sx = cx + Math.cos(angle) * radius - 90;
            const sy = cy + Math.sin(angle) * radius * 0.7 - 16;
            note.animate(
              [
                { transform: `translate(${sx}px, ${sy}px) scale(1)`, opacity: 0 },
                { opacity: 1, offset: 0.15 },
                {
                  transform: `translate(${cx - 90 + (Math.random() * 40 - 20)}px, ${cy - 16 + (Math.random() * 30 - 15)}px) scale(.9)`,
                  opacity: 1,
                  offset: 0.78,
                },
                { transform: `translate(${cx - 90}px, ${cy - 16}px) scale(.15)`, opacity: 0 },
              ],
              { duration: 1100, easing: "cubic-bezier(.45,.05,.55,.95)", fill: "forwards" },
            ).onfinish = () => note.remove();
            setLoad(Math.min(99, 12 + Math.round(((i + 1) / BLOAT.length) * 87)));
            hero.current?.style.setProperty("--dull", ((i + 1) / BLOAT.length).toFixed(2));
          },
          250 + i * 150,
        );
      });
    }
    later(() => setPhase("overload"), 250 + BLOAT.length * 150 + 500);
    later(() => setPhase("optimize"), 250 + BLOAT.length * 150 + 1400);
    later(
      () => {
        setLoad(18);
        finish(false);
      },
      250 + BLOAT.length * 150 + 2300,
    );
    return clear;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  useEffect(
    () => () => {
      clear();
      document.documentElement.classList.remove("vt-intro-dull");
    },
    [],
  );

  const poke = () => {
    if (phase !== "idle" && phase !== "done") return;
    setMood(null);
    requestAnimationFrame(() => setMood("love"));
    timers.current.push(setTimeout(() => setMood(null), 2200));
  };
  const follow = (event: PointerEvent<HTMLElement>) => {
    if (!enabled || event.pointerType === "touch") return;
    const r = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--ax", (event.clientX - r.left).toFixed(0) + "px");
    event.currentTarget.style.setProperty("--ay", (event.clientY - r.top).toFixed(0) + "px");
  };
  const busy = phase === "flood" || phase === "overload" || phase === "optimize";
  const mascotState =
    phase === "overload" || phase === "flood"
      ? "is-overload"
      : phase === "optimize"
        ? "is-charging"
        : "";
  return (
    <section
      ref={hero}
      className={`aurora-hero phase-${phase}`}
      aria-labelledby="hero-title"
      onPointerMove={follow}
    >
      <div className="aurora-dull" aria-hidden="true" />
      <div className="aurora-follow" aria-hidden="true" />
      <div className="aurora-grid" aria-hidden="true" />
      <div className="aurora-hero-inner">
        <div className="aurora-copy" data-reveal>
          <span className="aurora-pill">
            <span className="release-dot" />
            {tr("WINDOWS x64 ")}
            <span aria-hidden="true">·</span>
            {tr(" v3.2 · En desarrollo")}
          </span>
          <h1 id="hero-title">
            {tr("Tu Windows.")}
            <br />
            {tr("Bajo control.")}
          </h1>
          <p className="aurora-description">
            {tr(
              "Consulta lo que está activo, entiende cada ajuste y vuelve al original cuando quieras. VT te acompaña en cada paso.",
            )}
          </p>
          <div className="aurora-actions">
            <Button asChild className="aurora-btn-white">
              <a href="#la-app">
                {tr("Explorar la app ")}
                <ArrowRight />
              </a>
            </Button>
            <Button variant="outline" asChild className="aurora-btn-glass">
              <Link to="/como-funciona">
                {tr("Cómo funciona ")}
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <p className="aurora-note">
            <Monitor size={13} aria-hidden="true" />
            {tr("Windows · x64 ")}
            <span aria-hidden="true">—</span>
            {tr(" Instalador público en preparación")}
          </p>
          <div className="aurora-capabilities">
            <span>
              <SlidersHorizontal aria-hidden="true" />
              {tr("Inspecciona")}
            </span>
            <span>
              <Cpu aria-hidden="true" />
              {tr("Ajusta")}
            </span>
            <span>
              <History aria-hidden="true" />
              {tr("Restaura")}
            </span>
          </div>
        </div>
        <div className="aurora-stage" ref={stage}>
          <span className="aurora-glow" aria-hidden="true" />
          <span className="aurora-halo h3" aria-hidden="true" />
          <span className="aurora-halo" aria-hidden="true" />
          <span className="aurora-halo h2" aria-hidden="true" />
          <Mascot
            size={210}
            mood={mood}
            onPoke={poke}
            label={tr("Saludar a VT")}
            className={`aurora-mascot ${mascotState}`}
          />
          {busy && (
            <div className="intro-meter" aria-hidden="true">
              <span>{tr(phase === "optimize" ? "Optimizando…" : "Carga del sistema")}</span>
              <b>{load} %</b>
              <i style={{ width: `${phase === "optimize" ? 100 : load}%` }} />
            </div>
          )}
          {waveAt &&
            createPortal(
              <span
                className="intro-wave"
                style={{ left: waveAt.x, top: waveAt.y }}
                aria-hidden="true"
              />,
              document.body,
            )}
          {phase === "wave" && (
            <span className="aurora-bubble" role="status">
              {tr("¡Listo! Todo bajo control.")}
            </span>
          )}
          {mood === "love" && (
            <>
              <span
                className="aurora-heart"
                style={{ left: "45%", top: "30%", ["--hx" as string]: "-40px" }}
                aria-hidden="true"
              />
              <span
                className="aurora-heart soft"
                style={{
                  left: "52%",
                  top: "28%",
                  animationDelay: ".2s",
                  ["--hx" as string]: "30px",
                }}
                aria-hidden="true"
              />
              <span
                className="aurora-heart"
                style={{
                  left: "49%",
                  top: "26%",
                  animationDelay: ".4s",
                  ["--hx" as string]: "6px",
                }}
                aria-hidden="true"
              />
              <span className="aurora-bubble" role="status">
                {tr("¡Hola! Te ayudo con tus ajustes.")}
              </span>
            </>
          )}
          <div className={`aurora-chips${busy ? " is-hidden" : ""}`} aria-hidden="true">
            <span className="aurora-chip c1">{tr("CPU · 23 %")}</span>
            <span className="aurora-chip c2">
              <Check />
              {tr("Original guardado")}
            </span>
            <span className="aurora-chip c3">{tr("Game DVR · desactivado")}</span>
          </div>
          {busy && (
            <button type="button" className="intro-skip" onClick={skip}>
              {tr("Saltar animación")}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
