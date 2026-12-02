import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";

/* Barra de arriba y pie de la web nueva (2-dic-2026). Solo cuatro enlaces: la web presenta la app y registra a la beta. */
export function Marco({ children }: { children: ReactNode }) {
  const auth = useAuth(),
    navigate = useNavigate(),
    pathname = useRouterState({ select: (s) => s.location.pathname });
  // Igual que antes: un enlace de recuperación de contraseña manda a su página.
  useEffect(() => {
    if (auth.recovery && pathname !== "/recuperar") void navigate({ to: "/recuperar", replace: true });
  }, [auth.recovery, pathname, navigate]);
  return (
    <>
      <a className="vt-salto" href="#contenido">
        Saltar al contenido
      </a>
      <header className="vt-nav">
        <div className="vt-ancho">
          <Link to="/" className="vt-marca" aria-label="VTweaks, inicio">
            <img src="/seda/logo-vt-chico.png" alt="" width="33" height="17" />
            VTweaks
          </Link>
          <nav aria-label="Principal">
            <Link className="vt-enlace" to="/cuenta">
              {auth.account ? "Mi cuenta" : "Iniciar sesión"}
            </Link>
            {!auth.account && (
              <Link className="vt-btn vt-btn-quieto" to="/cuenta">
                Quiero la beta
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main id="contenido" tabIndex={-1}>
        {children}
      </main>
      <footer className="vt-pie">
        <div className="vt-ancho">
          <span>© 2026 VTweaks</span>
          <nav aria-label="Legal">
            <Link to="/legal">Términos y privacidad</Link>
            <Link to="/cuenta">Cuenta</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
