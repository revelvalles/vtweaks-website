import { useLanguage } from "@/lib/i18n";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useMotion } from "./motion";

/* Seda negra (2-dic-2026): la portada, la lista de lo que Windows corre y el cierre.
   La tela es una imagen; la única luz es una lámpara que sigue al mouse (solo transform). */

export function SedaHero() {
  const { t: tr } = useLanguage();
  const { enabled } = useMotion();
  const hero = useRef<HTMLElement>(null);
  const torch = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = hero.current,
      light = torch.current;
    if (!el || !light || !enabled) return;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    let tx = innerWidth * 0.64,
      ty = innerHeight * 0.46,
      x = tx,
      y = ty,
      on = true,
      raf = 0;
    const t0 = performance.now();
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
    };
    const tick = (now: number) => {
      raf = 0;
      if (!on) return;
      if (!fine) {
        const s = (now - t0) / 1000;
        tx = innerWidth * (0.5 + 0.22 * Math.sin(s * 0.21));
        ty = innerHeight * (0.4 + 0.12 * Math.sin(s * 0.13 + 1));
      }
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      light.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      raf = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(([e]) => {
      on = !!e?.isIntersecting;
      if (on && !raf) raf = requestAnimationFrame(tick);
    });
    seen.observe(el);
    if (fine) el.addEventListener("pointermove", move);
    raf = requestAnimationFrame(tick);
    return () => {
      on = false;
      cancelAnimationFrame(raf);
      seen.disconnect();
      el.removeEventListener("pointermove", move);
    };
  }, [enabled]);
  return (
    <section className="sd-hero" ref={hero} aria-labelledby="hero-title">
      <div className="sd-silk" aria-hidden="true" />
      <div className="sd-torch" ref={torch} aria-hidden="true" />
      <div className="wrap sd-hero-in">
        <div className="sd-hero-copy">
          <h1 id="hero-title">
            {tr("Optimizador de PC para jugar ")}
            <span>{tr("sin complicarte")}</span>
          </h1>
          <p className="sd-sub">
            {tr(
              "86 ajustes de Windows explicados en palabras simples. Los aplicas con un clic y vuelves al original cuando quieras.",
            )}
          </p>
          <div className="sd-actions">
            <Link to="/planes" className="sd-btn sd-solid">
              {tr("Ver planes")}
            </Link>
            <a href="#la-app" className="sd-btn sd-ghost">
              {tr("Ver la app")}
            </a>
          </div>
          <p className="sd-fact">
            <span>{tr("Windows x64 · v3.2 en desarrollo")}</span>
            <span>
              {tr("Pago único desde ")}
              <b>USD 14.99</b>
            </span>
          </p>
        </div>
        <div className="sd-logo">
          <img
            src="/seda/logo-vt.webp"
            alt="VTweaks"
            width="1200"
            height="617"
            fetchPriority="high"
          />
          <div className="sd-word sd-caps" aria-hidden="true">
            VTweaks
          </div>
        </div>
      </div>
    </section>
  );
}

const BLOAT = [
  "Grabación de fondo",
  "Notificaciones mientras juegas",
  "Apps en segundo plano",
  "Navegador abierto al cerrarlo",
  "Widgets de noticias y clima",
  "Anuncios de Windows",
  "Envío de datos a Microsoft",
];

/* Al llegar a la lista se apaga una cosa a la vez, una sola vez. Es una ilustración: no toca el equipo. */
export function SedaBloat() {
  const { t: tr } = useLanguage();
  const { enabled } = useMotion();
  const list = useRef<HTMLUListElement>(null);
  const [off, setOff] = useState(0);
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    if (!enabled || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOff(BLOAT.length);
      return;
    }
    const timers: ReturnType<typeof setTimeout>[] = [];
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        seen.disconnect();
        BLOAT.forEach((_, i) => timers.push(setTimeout(() => setOff(i + 1), 500 + i * 420)));
      },
      { threshold: 0.55 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [enabled]);
  return (
    <section className="wrap section sd-split" aria-labelledby="sd-bloat-title">
      <div>
        <h2 id="sd-bloat-title">
          {tr("Lo que Windows corre ")}
          <span>{tr("mientras juegas")}</span>
        </h2>
        <p className="sd-lead">
          {tr(
            "Windows trae cosas prendidas que tu juego no necesita. VTweaks te enseña cuáles son y las apaga por ti, una por una.",
          )}
        </p>
      </div>
      <div>
        <ul className="sd-bloat" ref={list}>
          {BLOAT.map((name, i) => (
            <li key={name} className={i < off ? "off" : ""}>
              <span>{tr(name)}</span>
              <i>{tr(i < off ? "Apagado" : "Prendido")}</i>
            </li>
          ))}
        </ul>
        <p className="sd-tally" aria-live="polite">
          <b>{off}</b>
          {tr(" de 7 apagadas. Todas se pueden volver a prender.")}
        </p>
      </div>
    </section>
  );
}

export function SedaClose() {
  const { t: tr } = useLanguage();
  return (
    <section className="sd-close" aria-labelledby="sd-close-title">
      <div className="sd-silk" aria-hidden="true" />
      <div>
        <h2 id="sd-close-title">
          {tr("Apaga la luz. ")}
          <span>{tr("Prende el juego.")}</span>
        </h2>
        <p>{tr("Requisitos, disponibilidad y notas de la app.")}</p>
        <Link to="/disponibilidad" className="sd-btn sd-solid">
          {tr("Consultar disponibilidad")}
        </Link>
      </div>
    </section>
  );
}
