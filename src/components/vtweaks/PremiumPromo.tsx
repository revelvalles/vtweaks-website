import { useLanguage } from "@/lib/i18n";
import { Link } from "@tanstack/react-router";
import { useEffect, useState, type PointerEvent } from "react";
import { ArrowRight, Gamepad2, Network, SlidersHorizontal, Star, X } from "lucide-react";
import { useAuth } from "@/lib/auth";

/* The app's Premium banner, ported to the website. Hidden for accounts whose plan is
   premium; the X hides it until the tab closes. The aura spins on its own and grows
   brighter under the pointer; all motion stops when site animations are paused. */
const HIDE_KEY = "vtweaks.premium-promo-hidden";

export function PremiumPromo() {
  const { t: tr } = useLanguage();
  const { account } = useAuth();
  const [hidden, setHidden] = useState(false);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    try {
      if (sessionStorage.getItem(HIDE_KEY) === "1") setHidden(true);
    } catch {
      /* Storage can be blocked; the banner simply stays. */
    }
  }, []);
  if (hidden || account?.plan === "premium") return null;
  const glow = (event: PointerEvent<HTMLElement>) => {
    const r = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--mx",
      (((event.clientX - r.left) / r.width) * 100).toFixed(1) + "%",
    );
    event.currentTarget.style.setProperty(
      "--my",
      (((event.clientY - r.top) / r.height) * 100).toFixed(1) + "%",
    );
  };
  const close = () => {
    try {
      sessionStorage.setItem(HIDE_KEY, "1");
    } catch {
      /* Hide for this view only. */
    }
    setLeaving(true);
    setTimeout(() => setHidden(true), 260);
  };
  return (
    <section
      className={`vt-promo${leaving ? " is-leaving" : ""}`}
      aria-labelledby="vt-promo-title"
      onPointerMove={glow}
    >
      <span className="vt-promo-aura" aria-hidden="true" />
      <span className="vt-promo-ring" aria-hidden="true" />
      <div className="vt-promo-body">
        <span className="vt-promo-glow" aria-hidden="true" />
        <span className="vt-promo-shine" aria-hidden="true" />
        <span className="vt-promo-sparks" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
        <div className="vt-promo-copy">
          <p className="vt-promo-eyebrow">
            <Star className="vt-promo-star" aria-hidden="true" />
            {tr("VTweaks Premium")}
          </p>
          <h2 id="vt-promo-title">
            {tr("Conviértete en Premium y exprime todo el rendimiento de tu PC.")}
          </h2>
          <p className="vt-promo-text">
            {tr(
              "Desbloquea el catálogo completo de ajustes, los paquetes para juego y mantenimiento, y las herramientas de red y energía. Pago único.",
            )}
          </p>
        </div>
        <ul className="vt-promo-perks" aria-label={tr("Qué incluye Premium")}>
          <li>
            <span>
              <SlidersHorizontal aria-hidden="true" />
            </span>
            <b>{tr("Catálogo completo")}</b>
            <small>{tr("Todos los ajustes")}</small>
          </li>
          <li>
            <span>
              <Gamepad2 aria-hidden="true" />
            </span>
            <b>{tr("Paquetes")}</b>
            <small>{tr("Juego y mantenimiento")}</small>
          </li>
          <li>
            <span>
              <Network aria-hidden="true" />
            </span>
            <b>{tr("Red y energía")}</b>
            <small>{tr("Herramientas avanzadas")}</small>
          </li>
        </ul>
        <div className="vt-promo-cta">
          <Link to="/planes" className="vt-promo-go">
            <span>{tr("Hazte Premium")}</span>
            <ArrowRight className="vt-promo-arrow" aria-hidden="true" />
          </Link>
          <Link to="/cuenta" className="vt-promo-link">
            {tr(account ? "Ver mi plan" : "¿Ya eres Premium? Inicia sesión")}
          </Link>
        </div>
        <button
          className="vt-promo-close"
          type="button"
          onClick={close}
          title={tr("Ocultar por ahora")}
          aria-label={tr("Ocultar el anuncio de Premium por ahora")}
        >
          <X aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
