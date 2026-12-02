import { useState } from "react";
import { Interruptor } from "./Interruptor";

/* Las otras dos situaciones, cada una junto a la pieza de la app que la resuelve (copias de demostración). */
const FONDO: [string, string][] = [
  ["Grabación de fondo", "Windows deja de grabar tu pantalla sin que se lo pidas."],
  ["Apps en segundo plano", "Las apps de Windows no corren cuando no las usas."],
  ["Widgets de noticias y clima", "Quita el panel de noticias y clima."],
  ["Navegador abierto al cerrarlo", "El navegador se cierra de verdad."],
];

export function Situaciones() {
  const [puntero, setPuntero] = useState(false),
    [apagadas, setApagadas] = useState<boolean[]>(() => FONDO.map(() => false));
  return (
    <section className="vt-seccion vt-seccion-junta" aria-label="Otras situaciones">
      <div className="vt-ancho vt-par">
        <div>
          <h2>Apuntaste bien y la mira se te pasó.</h2>
          <p className="vt-texto">
            Windows le mete aceleración al mouse sin avisarte. Aquí se la quitas y el puntero se mueve igual que tu mano.
          </p>
        </div>
        <div className="vt-pieza">
          <div className="vt-fila">
            <div>
              <strong>Puntero 1:1</strong>
              <span>El puntero se mueve igual que tu mano, sin que Windows lo escale.</span>
            </div>
            <em className="vt-mono">{puntero ? "Activo" : "Sin aplicar"}</em>
            <Interruptor nombre="Puntero 1:1" activo={puntero} alCambiar={() => setPuntero((v) => !v)} />
          </div>
        </div>
      </div>
      <div className="vt-ancho vt-par vt-par-invertido">
        <div>
          <h2>Asomaste y tu PC andaba en otra cosa.</h2>
          <p className="vt-texto">
            Grabando, actualizando, con apps que ni abriste. Te las enseña en una lista y apagas las que quieras.
          </p>
        </div>
        <div className="vt-pieza">
          {FONDO.map(([nombre, detalle], i) => (
            <div className="vt-fila" key={nombre}>
              <div>
                <strong>{nombre}</strong>
                <span>{detalle}</span>
              </div>
              <em className="vt-mono">{apagadas[i] ? "Apagado" : "Prendido"}</em>
              <Interruptor nombre={nombre} activo={apagadas[i] === true} alCambiar={() => setApagadas((l) => l.map((v, j) => (j === i ? !v : v)))} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
