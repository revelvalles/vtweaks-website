import { useEffect, useId, useRef, useState } from 'react'
import { Bell } from '@phosphor-icons/react'
import { useVisto, sinMovimiento } from './useVisto'
import './Situaciones.css'

type Ajuste = { nombre: string; desc: string }
type Escena = 'mira' | 'aviso' | 'fondo'
const CASOS: { titulo: string; texto: string; escena: Escena; ajustes: Ajuste[] }[] = [
  {
    titulo: 'La mira va a donde apuntas',
    texto: 'Windows le mete aceleración al mouse sin avisarte. Mouse preciso se la quita y el puntero sigue a tu mano.',
    escena: 'mira',
    ajustes: [{ nombre: 'Mouse preciso', desc: 'El puntero se mueve igual, sin importar qué tan rápido muevas el mouse.' }],
  },
  {
    titulo: 'Ningún aviso en el 1v1',
    texto: 'Windows deja de interrumpirte con notificaciones. Cuando las quieras de vuelta, las regresas.',
    escena: 'aviso',
    ajustes: [{ nombre: 'Sin notificaciones', desc: 'Windows deja de interrumpirte con avisos.' }],
  },
  {
    titulo: 'Nada corriendo a tus espaldas',
    texto: 'Sin grabación de fondo y sin apps que no abriste. Ves cada una y apagas las que quieras.',
    escena: 'fondo',
    ajustes: [
      { nombre: 'Sin grabación de fondo', desc: 'Windows deja de grabar mientras juegas.' },
      { nombre: 'Menos apps en segundo plano', desc: 'Las apps de Windows no corren cuando no las usas.' },
    ],
  },
]

// Escena 1: el puntero viaja hacia la mira; con aceleración se pasa, con Mouse preciso llega al centro
const curva = (x1: number, y1: number, x2: number, y2: number) => {
  const b = (t: number, a: number, c: number) => 3 * a * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + t ** 3
  return (x: number) => {
    let lo = 0, hi = 1, t = x
    for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; if (b(t, x1, x2) < x) lo = t; else hi = t }
    return b(t, y1, y2)
  }
}
const enMovimiento = curva(0.77, 0, 0.175, 1)
const salida = 'cubic-bezier(0.22, 1, 0.36, 1)'
const TRAZAS = { mal: 'M88 124C188 120 318 62 404 58', bien: 'M88 124C180 124 262 104 336 96' }

function Mira({ on }: { on: boolean }) {
  const id = 'm' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const svg = useRef<SVGSVGElement>(null)
  const visto = useVisto(svg)
  useEffect(() => {
    const s = svg.current
    if (!s || !visto) return
    const cual = on ? 'bien' : 'mal'
    const ruta = s.querySelector<SVGPathElement>(`.si-${cual} .si-ruta`)!
    const revela = s.querySelector<SVGPathElement>(`#${id}-${cual} path`)!
    const fin = s.querySelector<SVGCircleElement>(`.si-${cual} .si-fin`)!
    const cursor = s.querySelector<SVGPathElement>('.si-cursor')!
    const largo = ruta.getTotalLength()
    const colocar = (p: number) => {
      const e = ruta.getPointAtLength(p * largo)
      cursor.setAttribute('transform', `translate(${e.x - 88} ${e.y - 124})`)
      revela.style.strokeDashoffset = String(1 - p)
    }
    fin.classList.remove('ver')
    if (sinMovimiento()) { colocar(1); fin.classList.add('ver'); return }
    let raf = 0
    const t0 = performance.now()
    const paso = (t: number) => {
      const x = Math.min(1, (t - t0) / 900)
      colocar(enMovimiento(x))
      if (x < 1) { raf = requestAnimationFrame(paso); return }
      fin.classList.add('ver')
      if (on) s.querySelector('.si-pulso')?.animate(
        [{ opacity: 0.7, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.4)' }],
        { duration: 500, easing: salida },
      )
    }
    raf = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(raf)
  }, [on, visto, id])
  return (
    <>
      <svg ref={svg} className="si-svg" viewBox="0 0 480 200" aria-hidden="true">
        <defs>
          {(['mal', 'bien'] as const).map((k) => (
            <mask key={k} id={`${id}-${k}`} maskUnits="userSpaceOnUse" x="0" y="0" width="480" height="200">
              <path d={TRAZAS[k]} stroke="#fff" strokeWidth="12" strokeLinecap="butt" fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset="1" />
            </mask>
          ))}
        </defs>
        <g className="si-diana">
          <circle cx="336" cy="96" r="30" />
          <circle cx="336" cy="96" r="11" />
          <path d="M336 56v-12M336 136v12M296 96h-12M376 96h12" />
          <circle className="si-centro" cx="336" cy="96" r="2.5" />
        </g>
        <circle className="si-pulso" cx="336" cy="96" r="30" />
        {(['mal', 'bien'] as const).map((k) => (
          <g key={k} className={`si-traza si-${k}` + ((k === 'bien') === on ? ' ver' : '')}>
            <path className="si-ruta" d={TRAZAS[k]} mask={`url(#${id}-${k})`} />
            <circle className="si-fin" cx={k === 'bien' ? 336 : 404} cy={k === 'bien' ? 96 : 58} r="4.5" />
          </g>
        ))}
        <path className="si-cursor" d="M88 124l0 22 6-6 4 9 4-2-4-9h8z" />
      </svg>
      <span className="si-etq">{on ? 'Aceleración de Windows: apagada' : 'Aceleración de Windows: activa'}</span>
    </>
  )
}

// Escena 2: a media partida entra el aviso de Windows por la derecha, como en Windows
function Aviso({ on }: { on: boolean }) {
  const svg = useRef<SVGSVGElement>(null)
  const visto = useVisto(svg)
  const [llego, setLlego] = useState(false)
  useEffect(() => {
    if (!visto) return
    const t = setTimeout(() => setLlego(true), sinMovimiento() ? 0 : 700)
    return () => clearTimeout(t)
  }, [visto])
  return (
    <>
      <svg ref={svg} className="si-svg" viewBox="0 0 480 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path className="si-piso" d="M0 124H480M-40 140H520M-80 162H560M-120 196H600M240 124L-200 200M240 124L40 200M240 124L170 200M240 124L310 200M240 124L440 200M240 124L680 200" />
        <path className="si-cruz" d="M240 84v8M240 108v8M224 100h8M248 100h8" />
      </svg>
      <div className={'si-toast' + (on || !llego ? ' fuera' : '')}>
        <Bell size={16} />
        <div><b>Windows</b><span>Reinicia para terminar de actualizar</span></div>
      </div>
      <span className="si-etq">{on ? 'Avisos: en silencio' : 'Avisos: activados'}</span>
      <span className="si-hud">1 v 1</span>
    </>
  )
}

// Escena 3: lo que corre de fondo; cada interruptor apaga lo suyo
const FONDO: [string, number][] = [['Grabación de fondo', 0], ['Fotos', 1], ['Clima', 1], ['Microsoft Store', 1]]
function Fondo({ on }: { on: boolean[] }) {
  const corriendo = FONDO.filter(([, i]) => !on[i]).length
  return (
    <>
      <span className="si-etq">Corriendo mientras juegas: <b className="si-num" key={corriendo}>{corriendo}</b></span>
      <ul className="si-procs">
        {FONDO.map(([n, i], k) => (
          <li key={n} className={on[i] ? 'off' : ''} style={{ transitionDelay: i ? `${(k - 1) * 50}ms` : undefined }}>
            <span>{n}</span>
            <small>{on[i] ? 'apagado' : 'corriendo'}</small>
          </li>
        ))}
      </ul>
    </>
  )
}

function Caso({ c }: { c: (typeof CASOS)[number] }) {
  const [on, setOn] = useState(c.ajustes.map(() => false))
  const cambiar = (i: number) => setOn(on.map((v, j) => (j === i ? !v : v)))
  return (
    <div className="si-caso">
      <div className="si-txt">
        <h3>{c.titulo}</h3>
        <p>{c.texto}</p>
      </div>
      <div className="si-pieza">
        <div className={'si-escena si-' + c.escena}>
          {c.escena === 'mira' && <Mira on={on[0]} />}
          {c.escena === 'aviso' && <Aviso on={on[0]} />}
          {c.escena === 'fondo' && <Fondo on={on} />}
        </div>
        {c.ajustes.map((a, i) => (
          <div className="si-fila" key={a.nombre}>
            <div><b>{a.nombre}</b><small>{a.desc}</small></div>
            <button type="button" role="switch" className="sw" aria-checked={on[i]} aria-label={a.nombre} onClick={() => cambiar(i)} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Situaciones() {
  return (
    <section className="si" aria-labelledby="si-t">
      <div className="wrap">
        <h2 id="si-t" className="h2 si-t">Windows está lleno de cosas que no pediste</h2>
        {CASOS.map((c) => <Caso c={c} key={c.titulo} />)}
        <p className="si-nota">Los interruptores de esta página son de muestra: no cambian nada en tu PC.</p>
      </div>
    </section>
  )
}
