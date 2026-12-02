import { Link } from "@tanstack/react-router";

export function Cierre() {
  return (
    <section className="vt-seccion vt-cierre" aria-label="Regístrate a la beta">
      <img src="/seda/logo-vt.webp" alt="" width="1200" height="617" loading="lazy" />
      <p>No siempre te matan por malo. A veces es tu configuración.</p>
      <Link to="/cuenta" className="vt-btn vt-btn-claro">
        Crear cuenta para la beta
      </Link>
    </section>
  );
}
