import { useEffect, useRef } from 'react'
import { REDUCED } from '../lib/gl'

// The kit's sparkle, drawn as a stroke icon like every other Defacto icon.
export function Spark({ size = 16 }) {
  return (
    <svg className="spark" width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M7 2.2l1.4 3.5 3.5 1.4-3.5 1.4L7 12l-1.4-3.5-3.5-1.4 3.5-1.4z" /><path d="M12.5 10.5v3" /><path d="M11 12h3" />
    </svg>
  )
}

// Shell in shell: an accent square, a shell inset, an accent core.
export function LogoMark() {
  return (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--accent)" />
      <rect x="7" y="7" width="18" height="18" rx="4" fill="var(--shell)" />
      <rect x="11" y="11" width="10" height="10" rx="2" fill="var(--accent)" />
    </svg>
  )
}

export function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h10" /><path d="M9 4l4 4-4 4" />
    </svg>
  )
}

export function TrendArrow() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 6h8" /><path d="M7 3l3 3-3 3" />
    </svg>
  )
}

export function Chip({ children }) {
  return <span className="nk-chip chip"><Spark size={12} />{children}</span>
}

// Primary button: the kit's accent button, with a rim light that travels round it,
// a glow that follows the pointer, and sparks while hovered.
export function Button({ href, onClick, small, download, className = '', children }) {
  const ref = useRef(null)
  const fx = useRef(null)
  useEffect(() => {
    if (REDUCED) return
    const b = ref.current
    let iv = 0
    const spawn = () => {
      const s = document.createElement('i')
      const w = b.offsetWidth, h = b.offsetHeight, sz = 4 + Math.random() * 7, top = Math.random() < 0.5
      const dx = (Math.random() - 0.5) * 50, dy = (top ? -1 : 1) * (12 + Math.random() * 28)
      s.style.cssText = `width:${sz}px;height:${sz}px;left:${Math.random() * w}px;top:${top ? -6 : h + 6}px`
      fx.current.append(s)
      s.animate([
        { transform: 'translate(0,0) scale(0) rotate(0)', opacity: 0 },
        { transform: `translate(${dx * 0.5}px,${dy * 0.5}px) scale(1) rotate(60deg)`, opacity: 1, offset: 0.4 },
        { transform: `translate(${dx}px,${dy}px) scale(0) rotate(140deg)`, opacity: 0 },
      ], { duration: 1100 + Math.random() * 900, easing: 'ease-out' }).onfinish = () => s.remove()
    }
    const enter = () => { spawn(); spawn(); iv = setInterval(spawn, 170) }
    const leave = () => clearInterval(iv)
    b.addEventListener('pointerenter', enter)
    b.addEventListener('pointerleave', leave)
    return () => { clearInterval(iv); b.removeEventListener('pointerenter', enter); b.removeEventListener('pointerleave', leave) }
  }, [])
  const inner = (
    <>
      <span className="bloom" aria-hidden="true" /><span className="fx" ref={fx} aria-hidden="true" />
      {children}
    </>
  )
  const cls = `nk-btn btn${small ? ' nk-btn--sm' : ''} ${className}`.trim()
  return href
    ? <a ref={ref} className={cls} href={href} download={download}>{inner}</a>
    : <button ref={ref} className={cls} type="button" onClick={onClick}>{inner}</button>
}

// Quiet button that lights up under the pointer.
export function Ghost({ href, dot, download, small, children }) {
  return (
    <a className={`nk-btn nk-btn--quiet ghost${small ? ' nk-btn--sm' : ''}`} href={href} download={download}>
      {dot && <span className="dot" aria-hidden="true" />}{children}
    </a>
  )
}

// Section opening: a hairline, a mono index and name, the headline left and its one paragraph right.
export function SectionHead({ n, name, title, fade, children }) {
  return (
    <header className="head rv">
      <div className="head-idx"><span className="nk-label">{n}</span><span className="nk-label">{name}</span></div>
      <h2>{title}{fade && <><br /><span className="fade">{fade}</span></>}</h2>
      {children && <p className="lede">{children}</p>}
    </header>
  )
}
