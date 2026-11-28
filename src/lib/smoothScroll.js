import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { REDUCED } from './gl'

const easeOutQuart = x => 1 - Math.pow(1 - x, 4)

// Lenis smooth scroll for the whole page; anchor links scroll through it too.
export function useSmoothScroll() {
  useEffect(() => {
    if (REDUCED) return
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.4, autoRaf: true })
    window.__lenis = lenis

    const onClick = e => {
      const a = e.target.closest && e.target.closest('a[href^="#"]')
      if (!a) return
      const id = a.getAttribute('href')
      const target = id === '#top' ? 0 : id.length > 1 && document.querySelector(id)
      if (target === false || target === null) return
      e.preventDefault()
      lenis.scrollTo(target, { offset: target === 0 ? 0 : -40, duration: 1.6, easing: easeOutQuart })
    }
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('click', onClick)
      lenis.destroy()
      delete window.__lenis
    }
  }, [])
}
