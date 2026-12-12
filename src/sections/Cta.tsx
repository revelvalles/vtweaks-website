import './Cta.css'

export default function Cta() {
  return (
    <section className="cta wrap" aria-labelledby="cta-t">
      <div className="cta-card">
        <span className="vt-mask cta-logo" />
        <h2 id="cta-t">Entra a la beta cerrada</h2>
        <p>Crea tu cuenta y quedas en la lista. Cuando te toque, te avisamos y aparece el botón para descargar VTweaks.</p>
        <div className="cta-btns">
          <a href="/cuenta" className="btn cta-primary">Crear cuenta para la beta</a>
          <a href="/cuenta" className="btn cta-secondary">Iniciar sesión</a>
        </div>
        <small>Gratis · Windows 10 y 11</small>
      </div>
    </section>
  )
}
