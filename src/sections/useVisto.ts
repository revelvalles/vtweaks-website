import { useEffect, useState, type RefObject } from 'react'

// true la primera vez que el elemento entra a la pantalla; después ya no cambia
export function useVisto(ref: RefObject<Element | null>, rootMargin = '0px 0px -15% 0px') {
  const [visto, setVisto] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || visto) return
    if (!('IntersectionObserver' in window)) { setVisto(true); return }
    const io = new IntersectionObserver((entradas) => {
      if (entradas.some((e) => e.isIntersecting)) { setVisto(true); io.disconnect() }
    }, { rootMargin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, rootMargin, visto])
  return visto
}

// Animaciones forzosas: se ignora "reducir movimiento" de Windows, todo se anima siempre
export const sinMovimiento = () => false
