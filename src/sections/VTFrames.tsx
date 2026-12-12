import { useEffect, useRef } from 'react'

/** El VT en cromo líquido: un loop renderizado en Blender (el estudio gira y los reflejos fluyen).
 *  Se reproduce solo, mezclando cada cuadro con el siguiente; se pausa fuera de pantalla. */
export const FRAME_COUNT = 48
const FPS = 9
const src = (i: number) => `./vt/vt_${String(i + 1).padStart(4, '0')}.webp`

export default function VTFrames({ onReady }: { onReady?: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = canvas.current
    if (!cv) return
    const ctx = cv.getContext('2d')!
    const imgs: HTMLImageElement[] = []
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, alive = true, visible = true, t0 = performance.now(), last = -1
    const ok = (i: number) => { const im = imgs[i]; return !!im && im.complete && im.naturalWidth > 0 }
    const draw = (a: number, b: number, mix: number) => {
      if (!ok(a)) return
      const im = imgs[a]
      if (cv.width !== im.naturalWidth) { cv.width = im.naturalWidth; cv.height = im.naturalHeight }
      ctx.globalAlpha = 1
      ctx.drawImage(im, 0, 0)
      if (mix > 0.01 && ok(b)) { ctx.globalAlpha = mix; ctx.drawImage(imgs[b], 0, 0); ctx.globalAlpha = 1 }
    }
    const loop = (now: number) => {
      if (!alive) return
      if (visible && !document.hidden) {
        const t = (((now - t0) / 1000) * FPS) % FRAME_COUNT
        const a = Math.floor(t), b = (a + 1) % FRAME_COUNT
        const key = Math.round(t * 12)
        if (key !== last && ok(a)) { draw(a, b, t - a); last = key }
      }
      raf = requestAnimationFrame(loop)
    }
    const first = new Image()
    first.decoding = 'async'
    first.src = src(0)
    imgs[0] = first
    first.onload = () => {
      if (!alive) return
      draw(0, 0, 0)
      cv.classList.add('listo')
      onReady?.()
      if (quieto) return
      // el resto se baja después del primero; el loop arranca cuando ya están todos
      let listos = 1
      for (let i = 1; i < FRAME_COUNT; i++) {
        const im = new Image(); im.decoding = 'async'; im.src = src(i); imgs[i] = im
        const done = () => { if (++listos === FRAME_COUNT && alive) { t0 = performance.now(); raf = requestAnimationFrame(loop) } }
        im.onload = done; im.onerror = done
      }
    }
    first.onerror = () => onReady?.()
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { threshold: 0 })
    io.observe(cv)
    return () => { alive = false; cancelAnimationFrame(raf); io.disconnect() }
  }, [onReady])
  return <canvas ref={canvas} className="vt-frames" aria-label="Logo VT en metal líquido" role="img" />
}
