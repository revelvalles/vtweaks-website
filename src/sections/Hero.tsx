import VTFrames from './VTFrames'
import './Hero.css'

export default function Hero() {
  return (
    <header className="hero" id="top">
      <nav className="nav wrap" aria-label="Principal">
        <a href="#top" className="nav-logo" aria-label="VTweaks, inicio"><span className="vt-mask" /></a>
        <div className="nav-links">
          <a href="#app">La app</a>
          <a href="#faq">Preguntas</a>
        </div>
        <div className="nav-right">
          <a href="/cuenta" className="nav-login">Iniciar sesión</a>
          <a href="/cuenta" className="btn btn-primary btn-sm">Quiero la beta</a>
        </div>
      </nav>
      <div className="hero-copy wrap">
        <h1 className="hero-title entra" style={{ ['--d' as string]: '0ms' }}>
          Windows bajo tu control
        </h1>
        <p className="lead hero-lead entra" style={{ ['--d' as string]: '60ms' }}>
          Apaga lo que te sobra mientras juegas.
        </p>
        <div className="hero-actions entra" style={{ ['--d' as string]: '120ms' }}>
          <a href="/cuenta" className="btn btn-primary">Crear cuenta para la beta</a>
          <a href="#app" className="btn btn-secondary">Ver la app</a>
        </div>
        <p className="hero-meta entra" style={{ ['--d' as string]: '120ms' }}>Gratis · beta cerrada · Windows 10 y 11</p>
      </div>
      <div className="hero-stage">
        <VTFrames />
      </div>
    </header>
  )
}
