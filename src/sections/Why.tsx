import './Why.css'

export default function Why() {
  return (
    <section className="why" aria-labelledby="why-t">
      <div className="wrap why-in">
        <h2 id="why-t" className="why-t">Hecho para los que juegan en serio</h2>
        <div>
          <p className="lead">Windows decide muchas cosas por ti. VTweaks te las enseña, te deja apagarlas y guarda todo para que puedas regresar.</p>
          <ul className="why-pr">
            <li>Tú decides qué se apaga</li>
            <li>Cada cambio se regresa</li>
            <li>Sin promesas de FPS que no podemos medir</li>
          </ul>
        </div>
      </div>
    </section>
  )
}
