import { ChartLineUp, Lightning, Broom, ClockCounterClockwise, GearSix, MagnifyingGlass } from '@phosphor-icons/react'
import './Workspace.css'

// Pantalla de Optimización de la app, con ajustes y textos reales de VTweaks (datos de ejemplo en Actividad).
const NAV = [[ChartLineUp, 'Resumen'], [Lightning, 'Optimización'], [Broom, 'Mantenimiento'], [ClockCounterClockwise, 'Restauración'], [GearSix, 'Configuración']] as const
const AJUSTES: [string, string, boolean][] = [
  ['Mouse preciso', 'Windows', true],
  ['Modo Juego', 'Rendimiento general', true],
  ['Sin grabación de fondo', 'Gaming', true],
  ['Sin notificaciones', 'Gaming', false],
  ['Menos apps en segundo plano', 'Windows', false],
  ['Menos animaciones', 'Rendimiento general', false],
  ['Sin anuncios de Windows', 'Windows', true],
]
const ACTIVIDAD: [string, string][] = [
  ['Mouse preciso activado', 'hace 2 min'],
  ['Sin grabación de fondo activado', 'hace 2 min'],
  ['Modo Juego activado', 'ayer'],
]

export default function Workspace() {
  return (
    <section id="app" className="ws">
      <div className="ws-in wrap">
        <div className="ws-text">
          <h2 className="h2">Cada ajuste, a la vista</h2>
          <p className="lead">Cada ajuste te dice qué hace y qué cambia en tu PC. Lo prendes con un interruptor y queda anotado en Actividad.</p>
          <p className="lead">Antes de tocar algo, VTweaks guarda el original.</p>
        </div>
        <div className="ws-win" role="img" aria-label="Pantalla de Optimización de VTweaks con la lista de ajustes y el detalle de Mouse preciso">
          <div className="ws-bar">
            <span className="vt-mask ws-logo" />
            <div className="ws-search"><MagnifyingGlass size={14} />Buscar</div>
          </div>
          <div className="ws-body">
            <aside className="ws-side">
              {NAV.map(([I, t]) => <div key={t} className={'ws-nav' + (t === 'Optimización' ? ' on' : '')}><I size={16} />{t}</div>)}
            </aside>
            <div className="ws-list">
              <div className="ws-head">Ajustes</div>
              {AJUSTES.map(([t, g, on], i) => (
                <div key={t} className={'ws-row' + (i === 0 ? ' on' : '')}>
                  <div><b>{t}</b><small>{g}</small></div>
                  <span className="sw" aria-checked={on} />
                </div>
              ))}
            </div>
            <div className="ws-detail">
              <h3>Mouse preciso</h3>
              <p>El puntero se mueve igual, sin importar qué tan rápido muevas el mouse.</p>
              <dl>
                <dt>Estado</dt><dd>Activo</dd>
                <dt>Original</dt><dd>Guardado</dd>
              </dl>
              <span className="ws-btn">Restaurar original</span>
              <div className="ws-head ws-act-h">Actividad</div>
              {ACTIVIDAD.map(([t, c]) => <div className="ws-act" key={t}><span>{t}</span><time>{c}</time></div>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
