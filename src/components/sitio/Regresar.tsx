import { useState } from "react";

/* «Lo regresas con un clic»: una copia del Historial de la app. */
const CAMBIOS: [string, string][] = [
  ["Puntero 1:1", "hace 2 min"],
  ["Grabación de fondo apagada", "hace 5 min"],
  ["Widgets apagados", "ayer"],
];

export function Regresar() {
  const [regresados, setRegresados] = useState<string[]>([]);
  return (
    <section className="vt-seccion" aria-labelledby="vt-regresar-titulo">
      <div className="vt-ancho vt-par">
        <div>
          <h2 id="vt-regresar-titulo">Y si algo no te gustó, lo regresas con un clic.</h2>
          <p className="vt-texto">Cada cambio guarda cómo estaba antes. No hay que acordarse de nada ni buscar en foros.</p>
        </div>
        <div className="vt-pieza">
          {CAMBIOS.map(([nombre, cuando]) => {
            const hecho = regresados.includes(nombre);
            return (
              <div className="vt-fila" key={nombre}>
                <div>
                  <strong>{nombre}</strong>
                  <span className="vt-mono">{cuando}</span>
                </div>
                {hecho ? (
                  <em className="vt-mono">Regresado</em>
                ) : (
                  <button type="button" className="vt-btn vt-btn-quieto" aria-label={`Deshacer ${nombre}`} onClick={() => setRegresados((l) => [...l, nombre])}>
                    Deshacer
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
