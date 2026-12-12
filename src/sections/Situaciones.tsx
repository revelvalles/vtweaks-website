import { useState } from 'react'
import './Situaciones.css'

type Ajuste = { nombre: string; desc: string }
const CASOS: { titulo: string; texto: string; ajustes: Ajuste[] }[] = [
  {
    titulo: 'La mira va a donde apuntas',
    texto: 'Windows le mete aceleración al mouse sin avisarte. Mouse preciso se la quita y el puntero sigue a tu mano.',
    ajustes: [{ nombre: 'Mouse preciso', desc: 'El puntero se mueve igual, sin importar qué tan rápido muevas el mouse.' }],
  },
  {
    titulo: 'Ningún aviso en el 1v1',
    texto: 'Windows deja de interrumpirte con notificaciones. Cuando las quieras de vuelta, las regresas.',
    ajustes: [{ nombre: 'Sin notificaciones', desc: 'Windows deja de interrumpirte con avisos.' }],
  },
  {
    titulo: 'Nada corriendo a tus espaldas',
    texto: 'Sin grabación de fondo y sin apps que no abriste. Ves cada una y apagas las que quieras.',
    ajustes: [
      { nombre: 'Sin grabación de fondo', desc: 'Windows deja de grabar mientras juegas.' },
      { nombre: 'Menos apps en segundo plano', desc: 'Las apps de Windows no corren cuando no las usas.' },
    ],
  },
]

function Fila({ a }: { a: Ajuste }) {
  const [on, setOn] = useState(false)
  return (
    <div className="si-fila">
      <div><b>{a.nombre}</b><small>{a.desc}</small></div>
      <button type="button" role="switch" className="sw" aria-checked={on} aria-label={a.nombre} onClick={() => setOn(!on)} />
    </div>
  )
}

export default function Situaciones() {
  return (
    <section className="si" aria-labelledby="si-t">
      <div className="wrap">
        <h2 id="si-t" className="h2 si-t">Windows está lleno de cosas que no pediste</h2>
        {CASOS.map((c) => (
          <div className="si-caso" key={c.titulo}>
            <div className="si-txt">
              <h3>{c.titulo}</h3>
              <p>{c.texto}</p>
            </div>
            <div className="si-pieza">{c.ajustes.map((a) => <Fila a={a} key={a.nombre} />)}</div>
          </div>
        ))}
        <p className="si-nota">Los interruptores de esta página son de muestra: no cambian nada en tu PC.</p>
      </div>
    </section>
  )
}
