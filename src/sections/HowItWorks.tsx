import './HowItWorks.css'

const PASOS = [
  ['Revisa', 'Cada ajuste te dice qué hace antes de activarlo.'],
  ['Activa', 'Un interruptor por ajuste. Prendes solo lo que quieres.'],
  ['Regresa', 'Restaurar original lo deja como estaba, con un clic.'],
]

export default function HowItWorks() {
  return (
    <section id="como" className="hw" aria-labelledby="hw-t">
      <div className="wrap">
        <h2 id="hw-t" className="h2">Tres pasos. Cero sorpresas</h2>
        <ol className="hw-pasos">
          {PASOS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
        </ol>
      </div>
    </section>
  )
}
