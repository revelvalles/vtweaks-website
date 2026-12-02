import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

/* Portada (versión corta, 2-dic-2026): una sola pantalla. El VT, la pregunta, lo que hay que saber de la beta y el botón.
   Entrada: primero aparece el logo solo, al centro de la pantalla; luego sube a su lugar y debajo aparece «¿Estás listo?».
   El movimiento es CSS (vt.css); aquí solo se mide cuánto tiene que bajar el logo para quedar al centro. */
export function Portada() {
  const seccion = useRef<HTMLElement>(null),
    logo = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const s = seccion.current,
      l = logo.current;
    if (!s || !l) return;
    // offsetTop y offsetHeight no cuentan la animación en curso, así que la medida es la del lugar final.
    const baja = s.clientHeight / 2 - (l.offsetTop + l.offsetHeight / 2);
    l.style.setProperty("--vt-baja", `${Math.round(baja)}px`);
  }, []);
  return (
    <section className="vt-portada vt-portada-sola" ref={seccion} aria-labelledby="vt-titulo">
      <img ref={logo} className="vt-portada-vt vt-logo-entra" src="/seda/logo-vt.webp" alt="VTweaks" width="1200" height="617" fetchPriority="high" />
      <h1 id="vt-titulo" className="vt-tras-logo">
        ¿Estás listo?
      </h1>
      <p className="vt-portada-sub vt-tras-logo vt-tras-2">
        VTweaks apaga lo que Windows deja corriendo mientras juegas. Todo se regresa con un clic.
      </p>
      <Link to="/cuenta" className="vt-btn vt-btn-claro vt-tras-logo vt-tras-3">
        Crear cuenta para la beta
      </Link>
      <ul className="vt-datos vt-mono vt-tras-logo vt-tras-4">
        <li>Beta cerrada</li>
        <li>Windows 10 y 11</li>
        <li>Gratis durante la beta</li>
      </ul>
      <p className="vt-portada-nota vt-mono vt-tras-logo vt-tras-4">Te avisamos cuando te toque entrar</p>
    </section>
  );
}
