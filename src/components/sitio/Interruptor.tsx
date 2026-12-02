/* Interruptor de demostración, igual al de la app. No cambia nada en el equipo de quien visita. */
export function Interruptor({ nombre, activo, alCambiar }: { nombre: string; activo: boolean; alCambiar: () => void }) {
  return (
    <button type="button" className="vt-interruptor vt-interruptor-solo" role="switch" aria-checked={activo} aria-label={nombre} onClick={alCambiar}>
      <i aria-hidden="true" />
    </button>
  );
}
