import { useEffect, useRef, useState } from 'react'
import { REDUCED } from './gl'

// A mutable { on } flag that follows the element's visibility without re-rendering.
export function useVisible(ref, margin = '0px', onChange) {
  const state = useRef({ on: false })
  const cb = useRef(onChange)
  cb.current = onChange
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => {
      state.current.on = e.isIntersecting
      cb.current && cb.current(e.isIntersecting)
    }), { rootMargin: margin })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [ref, margin])
  return state.current
}

// Animates a number toward `value` with an ease-out curve.
export function useTween(value, duration = 900) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    if (REDUCED) { setShown(value); from.current = value; return }
    const start = from.current, t0 = performance.now()
    let raf
    const f = t => {
      const k = Math.min(1, (t - t0) / duration), e = 1 - Math.pow(1 - k, 3)
      const v = start + (value - start) * e
      from.current = v
      setShown(v)
      if (k < 1) raf = requestAnimationFrame(f)
    }
    raf = requestAnimationFrame(f)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])
  return shown
}

// Reveal on scroll, from a visible resting state.
export function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
    }), { rootMargin: '0px 0px -8% 0px' })
    document.querySelectorAll('.rv').forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])
}

// Edge light on cards and the glow under buttons follow the pointer.
export function usePointerLights() {
  useEffect(() => {
    const move = e => {
      const t = e.target.closest && e.target.closest('.card,.ghost,.btn')
      if (!t) return
      const r = t.getBoundingClientRect()
      if (t.classList.contains('btn')) t.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * 0.5).toFixed(0) + 'px')
      else {
        t.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px')
        t.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px')
      }
    }
    document.addEventListener('pointermove', move, { passive: true })
    return () => document.removeEventListener('pointermove', move)
  }, [])
}

export const wait = ms => new Promise(r => setTimeout(r, ms))
