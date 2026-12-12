import { useRef } from 'react'
import { useVisto } from './useVisto'
import './Workspace.css'

// Captura real de la app (pantalla de Optimización, categoría Juegos y grabación).
// Los estados de los interruptores son de ejemplo.
export default function Workspace() {
  const foto = useRef<HTMLElement>(null)
  const visto = useVisto(foto, '0px 0px -10% 0px')
  return (
    <section id="app" className="ws">
      <div className="wrap">
        <div className="ws-text">
          <h2 className="h2">Cada ajuste, a la vista</h2>
          <div className="ws-leads">
            <p className="lead">Cada ajuste te dice qué hace y qué cambia en tu PC. Lo prendes con un interruptor y queda anotado en Actividad.</p>
            <p className="lead">Antes de tocar algo, VTweaks guarda el original.</p>
          </div>
        </div>
        <figure ref={foto} className={'ws-shot' + (visto ? ' visto' : '')}>
          <img
            src="./app/optimizacion-1280.webp"
            srcSet="./app/optimizacion-1280.webp 1280w, ./app/optimizacion-2560.webp 2560w"
            sizes="(max-width: 900px) calc(100vw - 40px), (max-width: 1200px) calc(100vw - 64px), 1136px"
            width={1280}
            height={800}
            loading="lazy"
            decoding="async"
            alt="Pantalla de Optimización de VTweaks: ajustes de Juegos y grabación como Modo Juego y Sin grabación de fondo, cada uno con su interruptor"
          />
        </figure>
      </div>
    </section>
  )
}
