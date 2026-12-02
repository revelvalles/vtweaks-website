import { useLanguage } from "@/lib/i18n";
import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { Mascot } from "./Mascot";

/* VT as a small helper in the corner of every page. Hover or focus opens a short
   suggestion that leads to the right place: plans on the plans page, help elsewhere.
   On narrow screens it steps aside while the page scrolls down (it used to cover text) and when
   the footer is in view, and comes back when scrolling up or after a short pause. */
export function FloatingVT() {
  const { t: tr } = useLanguage();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const narrow = matchMedia("(max-width: 900px)");
    let last = window.scrollY,
      frame = 0,
      idle = 0;
    const footerInView = () => {
      const footer = document.querySelector(".site-footer");
      return Boolean(footer && footer.getBoundingClientRect().top < window.innerHeight - 40);
    };
    const update = () => {
      frame = 0;
      const y = window.scrollY,
        down = y > last + 4;
      if (Math.abs(y - last) > 4) last = y;
      const tuck = narrow.matches && (footerInView() || (down && y > 120));
      el.classList.toggle("is-tucked", tuck);
      clearTimeout(idle);
      if (tuck && !footerInView())
        idle = window.setTimeout(() => {
          if (!footerInView()) el.classList.remove("is-tucked");
        }, 1400);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    narrow.addEventListener("change", update);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      narrow.removeEventListener("change", update);
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      el.classList.remove("is-tucked");
    };
  }, [pathname]);
  if (pathname === "/cuenta" || pathname === "/recuperar" || pathname === "/administracion")
    return null;
  const onPlans = pathname === "/planes";
  return (
    <div className="floating-vt" ref={ref}>
      <Link
        to="/ayuda"
        className="floating-vt-link"
        aria-label={tr(
          onPlans ? "¿Dudas con un plan? Abre la ayuda" : "¿Dudas con un ajuste? Abre la ayuda",
        )}
      >
        <span className="floating-vt-tip">
          {tr(onPlans ? "¿Dudas con un plan? Te ayudo." : "¿Dudas con un ajuste? Te ayudo.")}
        </span>
        <Mascot size={54} className="floating-vt-mascot" />
      </Link>
    </div>
  );
}
