import './Faq.css'
const Q: [string, string][] = [
  ['¿Es gratis la beta?', 'Sí. La beta es cerrada y no se cobra nada.'],
  ['¿Puede romper mi PC?', 'VTweaks guarda cómo estaba cada cosa antes de cambiarla, y Restaurar original la regresa con un clic. Además, cada ajuste dice qué hace antes de que lo actives.'],
  ['¿Sube mis FPS?', 'No lo prometemos. No hemos medido resultados que podamos garantizar; lo que sí hace es quitar lo que Windows deja corriendo mientras juegas.'],
  ['¿Qué Windows necesito?', 'Windows 10 u 11.'],
  ['¿Cómo me llega la invitación?', 'Creas tu cuenta y quedas en la lista. Cuando te toque, te avisamos y aparece el botón para descargar.'],
]
export default function Faq() {
  return (
    <section id="faq" className="fq" aria-label="Preguntas">
      <div className="wrap fq-in">
        <h2 className="h2">Preguntas frecuentes</h2>
        <div className="fq-l">
          {Q.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </div>
    </section>
  )
}
