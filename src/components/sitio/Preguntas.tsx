/* Cinco preguntas, cortas y sin promesas. */
const PREGUNTAS: [string, string][] = [
  ["¿La beta es gratis?", "Sí. Creas tu cuenta y, cuando te toque, te damos acceso sin pagar nada."],
  ["¿Puede romper mi PC?", "Cada cambio guarda cómo estaba antes y se regresa con un clic. Lo delicado viene marcado y apagado de fábrica."],
  ["¿Sube mis FPS?", "Depende de tu PC y de lo que tuvieras prendido, así que no lo prometemos. Lo que sí hace es quitar lo que estorba mientras juegas."],
  ["¿Qué Windows necesito?", "Windows 10 o Windows 11, de 64 bits."],
  ["¿Cómo me llega la invitación?", "Entras a tu cuenta en esta página. Cuando tu acceso esté listo, ahí te aparece."],
];

export function Preguntas() {
  return (
    <section className="vt-seccion" id="preguntas" aria-labelledby="vt-preguntas-titulo">
      <div className="vt-ancho vt-preguntas">
        <h2 id="vt-preguntas-titulo">Preguntas</h2>
        <div>
          {PREGUNTAS.map(([pregunta, respuesta]) => (
            <details key={pregunta}>
              <summary>{pregunta}</summary>
              <p>{respuesta}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
