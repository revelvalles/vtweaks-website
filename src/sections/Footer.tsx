import './Footer.css'

const COLS: [string, [string, string][]][] = [
  ['Producto', [['La app', '#app'], ['Cómo se usa', '#como'], ['Preguntas', '#faq']]],
  ['Cuenta', [['Iniciar sesión', '/cuenta'], ['Crear cuenta', '/cuenta']]],
  ['Legal', [['Privacidad', '/legal'], ['Términos', '/legal']]],
]

export default function Footer() {
  return (
    <footer className="ft">
      <div className="wrap">
        <div className="ft-top">
          <div className="ft-brand"><span className="vt-mask" /><p>Windows bajo tu control. Gratis durante la beta.</p></div>
          <nav className="ft-cols" aria-label="Pie de página">{COLS.map(([h, ls]) => <div key={h}><h4>{h}</h4>{ls.map(([t, u]) => <a key={t} href={u}>{t}</a>)}</div>)}</nav>
        </div>
        <div className="ft-bot">© 2026 VTweaks</div>
      </div>
    </footer>
  )
}
