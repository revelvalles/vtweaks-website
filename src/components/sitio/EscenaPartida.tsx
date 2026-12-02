import { useEffect, useRef, useState } from "react";

/* La escena: una partida dibujada por nosotros (no es arte de ningún juego) y los avisos de Windows que la tapan.
   El interruptor «Con VTweaks» los quita. Es una demostración: no toca el equipo de quien visita. */
const AVISOS: [string, string][] = [
  ["Actualizaciones", "Reinicia tu equipo para terminar de instalar las actualizaciones"],
  ["Captura", "Grabación de fondo activada"],
];

export function EscenaPartida() {
  const [conVTweaks, setConVTweaks] = useState(false),
    [visto, setVisto] = useState(false),
    escena = useRef<HTMLDivElement>(null);
  // Los avisos entran una sola vez, cuando la escena aparece en pantalla.
  useEffect(() => {
    const el = escena.current;
    if (visto || !el) return;
    if (typeof IntersectionObserver === "undefined") return setVisto(true);
    const ojo = new IntersectionObserver(([e]) => e?.isIntersecting && setVisto(true), { threshold: 0.5 });
    ojo.observe(el);
    return () => ojo.disconnect();
  }, [visto]);
  return (
    <section className="vt-seccion" id="la-app" aria-labelledby="vt-escena-titulo">
      <div className="vt-ancho vt-escena-rejilla">
        <div>
          <h2 id="vt-escena-titulo">Te salió una notificación justo en el 1v1.</h2>
          <p className="vt-texto">
            Mientras juegas, Windows se queda callado. Cuando cierras el juego, te vuelve a avisar.
          </p>
          <button type="button" className="vt-interruptor" role="switch" aria-checked={conVTweaks} onClick={() => setConVTweaks((v) => !v)}>
            <i aria-hidden="true" />
            Con VTweaks
          </button>
        </div>
        <div className="vt-partida" ref={escena}>
          <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <radialGradient id="vt-luz" cx="50%" cy="46%" r="58%">
                <stop offset="0" stopColor="#3a4250" />
                <stop offset=".45" stopColor="#161a21" />
                <stop offset="1" stopColor="#050607" />
              </radialGradient>
              <linearGradient id="vt-piso" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1b2027" />
                <stop offset="1" stopColor="#06070a" />
              </linearGradient>
            </defs>
            <rect width="1600" height="900" fill="url(#vt-luz)" />
            <path d="M0 900 L640 520 H960 L1600 900Z" fill="url(#vt-piso)" />
            <path d="M0 0 L640 330 V520 L0 900Z" fill="#0b0d11" />
            <path d="M1600 0 L960 330 V520 L1600 900Z" fill="#0d1014" />
            <path d="M0 0 L640 330 H960 L1600 0Z" fill="#08090c" />
            <g stroke="rgba(255,255,255,.07)" strokeWidth="2" fill="none">
              <path d="M640 330 V520 H960 V330Z M0 0 L640 330 M1600 0 L960 330 M0 900 L640 520 M1600 900 L960 520" />
              <path d="M180 93 V795 M380 196 V675 M1420 93 V795 M1220 196 V675" />
            </g>
            <rect x="700" y="356" width="200" height="164" fill="#232a33" />
            {/* el rival: asoma abajo a la derecha, justo donde caen los avisos */}
            <g fill="#05060a">
              <ellipse cx="1118" cy="548" rx="30" ry="34" />
              <path d="M1066 900 C1066 690 1080 596 1118 596 C1158 596 1176 690 1182 900Z" />
              <path d="M1150 640 l96 -22 l6 20 l-94 30Z" />
            </g>
            <g stroke="#e9e8ee" strokeWidth="3" strokeLinecap="round">
              <path d="M800 426 V440 M800 460 V474 M776 450 H790 M810 450 H824" />
            </g>
            <circle cx="800" cy="450" r="2.5" fill="#e9e8ee" />
          </svg>
          <div className="vt-hud" style={{ left: "3.2%", bottom: "5.5%" }}>
            <small>VIDA</small>
            <b>100</b>
          </div>
          <div className="vt-hud" style={{ left: "50%", top: "4.5%", transform: "translateX(-50%)" }}>1:12</div>
          <div className="vt-hud" style={{ left: "clamp(64px, 16%, 220px)", bottom: "5.5%" }}>
            <small>BALAS</small>
            <b>24</b> / 90
          </div>
          <div className="vt-avisos" aria-hidden={conVTweaks} data-visto={visto}>
            {AVISOS.map(([origen, texto]) => (
              <div className="vt-aviso" key={texto}>
                <i />
                <div>
                  <small>{origen} · ahora</small>
                  {texto}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
