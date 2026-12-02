import { useEffect, useRef } from "react";
import { useMotion } from "./motion";

/* Site-wide Aurora motion (aurora-site.css). All of it is decoration: content is complete and
   readable without it, and every effect stops when site animations are paused, the tab is
   hidden or the pointer is coarse.
   · Route change: an aurora line crosses the top and the new page rises in.
   · Cards and banners: a light follows the pointer (--mx/--my, --px/--py).
   · Section titles: their aurora stroke draws when they scroll into view.
   · Primary buttons lean toward the pointer (magnetic).
   · A soft aurora light follows the pointer over the dark page.
   · Document indexes (legal, guías) mark the section being read with aria-current; this one also
     runs with animations paused, because it is navigation, not decoration. */
const CARD =
  ".guide-row,.process-item,.release-entry,.limit-card,.reading-card,.legal-card,.faq-items .faq-item,.faq-items details";
const MAGNETIC =
  "#contenido .bg-primary,#contenido .bg-foreground,#contenido .vt-promo-go,.site-header .availability-nav";
const INDEX = ".legal-sidebar a[href^='#'],.reading-layout > aside a[href^='#']";

export function AuroraMotion({ pathname }: { pathname: string }) {
  const { enabled } = useMotion();
  const first = useRef(true);

  // Route change: line + entrance of the new page.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!enabled || document.hidden) return;
    let line = document.querySelector<HTMLElement>(".aur-route-line");
    if (!line) {
      line = document.createElement("i");
      line.className = "aur-route-line";
      line.setAttribute("aria-hidden", "true");
      document.body.appendChild(line);
    }
    line.classList.remove("is-running");
    void line.offsetWidth;
    line.classList.add("is-running");
    const page = document.querySelector<HTMLElement>("#contenido > *");
    const animation = page?.animate(
      [
        { opacity: 0, transform: "translateY(18px)", filter: "blur(6px)" },
        { opacity: 1, transform: "none", filter: "blur(0)" },
      ],
      { duration: 620, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" },
    );
    return () => animation?.cancel();
  }, [pathname, enabled]);

  // Section titles: draw the stroke when they enter the view (only those still below the fold).
  useEffect(() => {
    const root = document.getElementById("contenido");
    if (!root) return;
    const titles = () => [...root.querySelectorAll<HTMLElement>(".section-head h2,.faq-intro h2")];
    if (!enabled) {
      titles().forEach((t) => t.removeAttribute("data-aur-in"));
      return;
    }
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          (e.target as HTMLElement).dataset["aurIn"] = "in";
          io.unobserve(e.target);
        }),
      { threshold: 0.6 },
    );
    const register = () =>
      titles().forEach((t) => {
        if (seen.has(t)) return;
        seen.add(t);
        if (t.getBoundingClientRect().top > window.innerHeight) {
          t.dataset["aurIn"] = "out";
          io.observe(t);
        }
      });
    register();
    const mo = new MutationObserver(register);
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      titles().forEach((t) => t.removeAttribute("data-aur-in"));
    };
  }, [pathname, enabled]);

  // Document index: the link of the section crossing the upper third of the view is current.
  useEffect(() => {
    const root = document.getElementById("contenido");
    if (!root) return;
    let links: HTMLAnchorElement[] = [];
    let io: IntersectionObserver | null = null;
    const visible = new Map<Element, boolean>();
    const mark = () => {
      const current = links.find((a) => {
        const target = document.getElementById(decodeURIComponent(a.hash.slice(1)));
        return target && visible.get(target);
      });
      links.forEach((a) =>
        a === current
          ? a.setAttribute("aria-current", "location")
          : a.removeAttribute("aria-current"),
      );
    };
    const setup = () => {
      const next = [...root.querySelectorAll<HTMLAnchorElement>(INDEX)];
      if (next.length === links.length && next.every((a, i) => a === links[i])) return;
      io?.disconnect();
      visible.clear();
      links = next;
      if (!links.length) return;
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => visible.set(e.target, e.isIntersecting));
          mark();
        },
        { rootMargin: "-20% 0px -60% 0px" },
      );
      links.forEach((a) => {
        const target = document.getElementById(decodeURIComponent(a.hash.slice(1)));
        if (target) io?.observe(target);
      });
    };
    setup();
    const mo = new MutationObserver(setup);
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      io?.disconnect();
      links.forEach((a) => a.removeAttribute("aria-current"));
    };
  }, [pathname]);

  // Pointer: card light, banner light, magnetic buttons and the page light.
  useEffect(() => {
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    if (!enabled || !fine.matches) return;
    const light = document.createElement("i");
    light.className = "aur-cursor-light";
    light.setAttribute("aria-hidden", "true");
    document.body.prepend(light);
    let frame = 0,
      x = 0,
      y = 0,
      target: Element | null = null,
      magnet: HTMLElement | null = null;
    const release = () => {
      if (magnet) magnet.style.removeProperty("translate");
      magnet = null;
    };
    const paint = () => {
      frame = 0;
      light.style.setProperty("--cx", x + "px");
      light.style.setProperty("--cy", y + "px");
      light.classList.add("is-on");
      const card = target?.closest<HTMLElement>(CARD);
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", x - r.left + "px");
        card.style.setProperty("--my", y - r.top + "px");
      }
      const head = target?.closest<HTMLElement>(".page-head.aurora-panel");
      if (head) {
        const r = head.getBoundingClientRect();
        head.style.setProperty("--px", ((x - r.left) / r.width) * 100 + "%");
        head.style.setProperty("--py", ((y - r.top) / r.height) * 100 + "%");
      }
      const button = target?.closest<HTMLElement>(MAGNETIC) ?? null;
      if (button !== magnet) release();
      if (button && !button.matches(":disabled")) {
        magnet = button;
        const r = button.getBoundingClientRect();
        const dx = (x - (r.left + r.width / 2)) / (r.width / 2),
          dy = (y - (r.top + r.height / 2)) / (r.height / 2);
        button.style.translate = `${(dx * 5).toFixed(1)}px ${(dy * 4).toFixed(1)}px`;
      }
    };
    const move = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      target = event.target instanceof Element ? event.target : null;
      if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
    };
    const leave = () => {
      light.classList.remove("is-on");
      release();
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      release();
      light.remove();
    };
  }, [enabled]);

  return null;
}
