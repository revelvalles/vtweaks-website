import { useState, type CSSProperties } from "react";

/* Tus juegos: el único momento de color de la página. Al elegir otro juego, la sección toma su color,
   como la pestaña Juegos de la app. Son juegos de ejemplo con arte propio, no portadas reales. */
const JUEGOS = [
  { id: "costa", nombre: "Costa Brava", color: "#c96a3d" },
  { id: "orbita", nombre: "Órbita 9", color: "#3d6fc9" },
  { id: "bosque", nombre: "Bosque Hondo", color: "#3f9a68" },
];

export function TusJuegos() {
  const [elegido, setElegido] = useState("costa");
  const juego = JUEGOS.find((j) => j.id === elegido) ?? { id: "costa", nombre: "Costa Brava", color: "#c96a3d" };
  return (
    <section className="vt-seccion vt-juegos" data-juego={juego.id} style={{ "--juego": juego.color } as CSSProperties} aria-labelledby="vt-juegos-titulo">
      <div className="vt-ancho">
        <h2 id="vt-juegos-titulo">Tus juegos, con su color.</h2>
        <p className="vt-texto">VTweaks encuentra lo que tienes instalado y prepara la PC cuando le das a Jugar.</p>
        <div className="vt-escenario">
          <div className="vt-escenario-arte" aria-hidden="true" />
          <div className="vt-escenario-pie">
            <strong>{juego.nombre}</strong>
            <span className="vt-btn vt-btn-claro" aria-hidden="true">
              Jugar
            </span>
          </div>
        </div>
        <div className="vt-juegos-lista">
          {JUEGOS.map((j) => (
            <button key={j.id} type="button" className="vt-juego" aria-pressed={j.id === elegido} style={{ "--juego": j.color } as CSSProperties} onClick={() => setElegido(j.id)}>
              <i aria-hidden="true" />
              {j.nombre}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
