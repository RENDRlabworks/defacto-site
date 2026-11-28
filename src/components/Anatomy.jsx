import { useLayoutEffect, useRef, useState } from 'react'
import { useTween } from '../lib/hooks'
import { Chip, Spark } from './ui'

// The kit's reference component, Storage, as one state object and derived values:
// every toggle moves the projection, the hatch, the ring and the status line together.
const PLAN = 4000
const CATS = [
  { key: 'video', name: 'Video', gb: 1120 },
  { key: 'design', name: 'Design files', gb: 690 },
  { key: 'images', name: 'Images', gb: 430 },
  { key: 'docs', name: 'Documents', gb: 150 },
  { key: 'other', name: 'Other', gb: 220 },
]
const ITEMS = [
  { key: 'trash', name: 'Trash', meta: 'Deleted over 30 days ago', gb: 64, cat: 'other' },
  { key: 'exports', name: 'Superseded exports', meta: 'Exports · newer version exists', gb: 88, cat: 'design' },
  { key: 'dupes', name: 'Duplicate renders', meta: 'Renders · identical files', gb: 47, cat: 'images' },
  { key: 'raw', name: 'Idle raw footage', meta: 'Not opened in 12 months', gb: 236, cat: 'video' },
]
const TOTAL = CATS.reduce((s, c) => s + c.gb, 0)
// Where each category starts around the ring, as a share of what is used.
const START = CATS.map((_, i) => CATS.slice(0, i).reduce((s, c) => s + c.gb, 0) / TOTAL)
const fmt = gb => (gb >= 1000 ? (gb / 1000).toFixed(2) + ' TB' : Math.round(gb) + ' GB')

const PARTS = [
  ['header', 'Header', 'Title, one context chip, up to two icon buttons, and close last.', 'size-header · 56 px'],
  ['summary', 'Summary panel', 'The hero number in display, one secondary stat, then the bar and the one chart.', 'space-7 padding'],
  ['list', 'List panel', 'A heading with its count, then two to five rows. The whole row is the switch.', 'size-row · 52 px'],
  ['footer', 'Footer', 'Overflow, a status line that says what will happen, and the one primary button.', 'size-footer · 64 px'],
]
const MODES = [['rest', 'At rest'], ['pending', 'Pending'], ['applied', 'Applied']]

// Annular sector, angles in radians from twelve o'clock, clockwise.
function arc(r0, r1, a0, a1) {
  const p = (r, a) => [(110 + r * Math.sin(a)).toFixed(2), (110 - r * Math.cos(a)).toFixed(2)]
  const large = a1 - a0 > Math.PI ? 1 : 0
  const [x0, y0] = p(r1, a0), [x1, y1] = p(r1, a1), [x2, y2] = p(r0, a1), [x3, y3] = p(r0, a0)
  return `M${x0} ${y0}A${r1} ${r1} 0 ${large} 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${large} 0 ${x3} ${y3}Z`
}

const Info = () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6.2" /><path d="M8 7.4v3.4" /><path d="M8 5.1v0.1" /></svg>
const Sliders = () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true"><path d="M2.5 5.5h4" /><path d="M10.5 5.5h5" /><circle cx="8.5" cy="5.5" r="2" /><path d="M2.5 12.5h6" /><path d="M12.5 12.5h3" /><circle cx="10.5" cy="12.5" r="2" /></svg>
const Close = () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M4.5 4.5l9 9" /><path d="M13.5 4.5l-9 9" /></svg>
const More = () => <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="8" cy="3.5" r="1.2" /><circle cx="8" cy="8" r="1.2" /><circle cx="8" cy="12.5" r="1.2" /></svg>
const Arrow = () => <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 6h8" /><path d="M7 3l3 3-3 3" /></svg>

function Storage({ state, setState, part }) {
  const { on, done, hover, focus } = state
  const picked = ITEMS.filter(i => on[i.key])
  const freed = picked.reduce((s, i) => s + i.gb, 0)
  const freedBy = {}
  picked.forEach(i => { freedBy[i.cat] = (freedBy[i.cat] || 0) + i.gb })
  const used = done ? TOTAL - freed : TOTAL
  const shownUsed = useTween(used, 450)
  const active = hover || focus
  const activeCat = CATS.find(c => c.key === active)
  const n = picked.length

  // Ring: one arc per category over what is used, the pending part hatched at its end.
  const GAP = 2 / 86
  const arcs = CATS.map((c, i) => {
    const start = START[i] * Math.PI * 2, span = c.gb / TOTAL * Math.PI * 2
    const f = (freedBy[c.key] || 0) / c.gb
    const a0 = start + GAP / 2, a1 = start + span - GAP / 2, split = a1 - (a1 - a0) * f
    return { ...c, solid: arc(72, 100, a0, f ? split : a1), pend: f ? arc(72, 100, split, a1) : null }
  })

  const setOn = key => setState(s => (s.done ? s : { ...s, on: { ...s.on, [key]: !s.on[key] } }))
  const apply = () => setState(s => (!s.done && !ITEMS.some(i => s.on[i.key]) ? s : { ...s, done: !s.done }))

  const status = n ? (done ? 'Freed ' : 'Freeing ') + fmt(freed) + ' · ' + n + (n === 1 ? ' item' : ' items') : 'Pick what to clean up'
  const centerShare = activeCat ? Math.round((activeCat.gb - (done ? freedBy[activeCat.key] || 0 : 0)) / used * 100) + '% of used' : Math.round(used / PLAN * 100) + '% used'

  return (
    <section className="nk-shell storage" aria-label="Storage">
      <header className={`nk-header part${part === 'header' ? ' lit' : ''}`}>
        <div className="nk-header-group"><h3 className="nk-title">Storage</h3><button type="button" className="nk-icon-btn nk-icon-btn--sm" aria-label="About storage"><Info /></button></div>
        <div className="nk-header-group"><span className="nk-chip">Design team</span><button type="button" className="nk-icon-btn" aria-label="Storage settings"><Sliders /></button><button type="button" className="nk-icon-btn" aria-label="Close"><Close /></button></div>
      </header>

      <div className={`nk-panel part${part === 'summary' ? ' lit' : ''}`}>
        <div className="nk-stat">
          <div className="nk-stat-main">
            <div className="nk-label">Used of 4 TB · Studio plan</div>
            <div className="nk-stat-value">
              <div className="nk-display">{fmt(shownUsed)}</div>
              {n > 0 && !done && <div className="nk-figure-sm nk-delta"><Arrow /><span>{fmt(TOTAL - freed)}</span></div>}
            </div>
          </div>
          <div className="nk-stat-side"><div className="nk-label">Free</div><div className="nk-value-lg">{fmt(PLAN - shownUsed)}</div></div>
        </div>
        <div className="nk-bar" role="img" aria-label="Storage used by category">
          {CATS.map((c, i) => {
            const f = freedBy[c.key] || 0
            return (
              <div key={c.key} className={`nk-bar-seg nk-data-${i + 1}`} style={{ width: (done ? c.gb - f : c.gb) / PLAN * 100 + '%' }}>
                <div className="nk-bar-fill" />
                <div className="nk-bar-pending nk-hatch" style={{ width: (done ? 0 : f / c.gb * 100) + '%' }} />
              </div>
            )
          })}
        </div>
        <div className="nk-viz">
          <div className="nk-chart" style={{ width: 220, height: 220 }}>
            <svg width="220" height="220" viewBox="0 0 220 220" role="img" aria-label="Storage by category">
              <defs><pattern id="an-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect className="nk-hatch-stripe" width="2.2" height="5" /></pattern></defs>
              {arcs.map((c, i) => (
                <g key={c.key} className={`nk-data-${i + 1} nk-dimmable${active && active !== c.key ? ' nk-dim' : ''}`}>
                  <path className="nk-fill" d={c.solid} />
                  {c.pend && (done
                    ? <path className="nk-fill nk-cleared" d={c.pend} />
                    : <g><path className="nk-hatch-base" d={c.pend} /><path d={c.pend} fill="url(#an-hatch)" /></g>)}
                </g>
              ))}
            </svg>
            <div className="nk-chart-center">
              <div className="nk-small">{activeCat ? activeCat.name : 'Drive'}</div>
              <div className="nk-value">{fmt(activeCat ? activeCat.gb - (done ? freedBy[activeCat.key] || 0 : 0) : used)}</div>
              <div className="nk-micro">{centerShare}</div>
            </div>
          </div>
          <div className="nk-legend" onPointerLeave={() => setState(s => ({ ...s, hover: null }))}>
            <div className="nk-label" style={{ padding: '0 var(--space-3) var(--space-4)', color: 'var(--text-soft)' }}>Drive</div>
            {CATS.map((c, i) => (
              <button key={c.key} type="button" className={`nk-legend-row nk-data-${i + 1}${active === c.key ? ' is-active' : ''}`}
                onPointerEnter={() => setState(s => ({ ...s, hover: c.key }))}
                onClick={() => setState(s => ({ ...s, focus: s.focus === c.key ? null : c.key }))}>
                <span className="nk-swatch" aria-hidden="true" />
                <span className="nk-legend-name nk-body">{c.name}</span>
                <span className="nk-figure-sm">{fmt(done ? c.gb - (freedBy[c.key] || 0) : c.gb)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={`nk-panel nk-panel--list part${part === 'list' ? ' lit' : ''}`}>
        <div className="nk-panel-head"><h4 className="nk-heading">Suggested cleanup</h4><span className="nk-label">4 found · 435 GB</span></div>
        {ITEMS.map(i => (
          <button key={i.key} type="button" className="nk-row" role="switch" aria-checked={!!on[i.key]} onClick={() => setOn(i.key)}>
            <span className="nk-row-text"><span className="nk-body-strong">{i.name}</span><span className="nk-meta">{i.meta}</span></span>
            <span className="nk-figure">{i.gb} GB</span>
            <span className="nk-toggle" aria-hidden="true" />
          </button>
        ))}
      </div>

      <footer className={`nk-footer part${part === 'footer' ? ' lit' : ''}`}>
        <button type="button" className="nk-icon-btn" aria-label="More options"><More /></button>
        <span className="nk-divider" aria-hidden="true" />
        <div className="nk-status nk-label" aria-live="polite">{status}</div>
        <button type="button" className={`nk-btn${done ? ' nk-btn--quiet' : n ? '' : ' is-idle'}`} onClick={apply}>
          {!done && <Spark />}<span>{done ? 'Undo' : 'Clean up'}</span>
        </button>
      </footer>
    </section>
  )
}

export default function Anatomy() {
  const [state, setState] = useState({ on: {}, done: false, hover: null, focus: null })
  const [part, setPart] = useState(null)
  const anyOn = ITEMS.some(i => state.on[i.key])
  const mode = state.done ? 'applied' : anyOn ? 'pending' : 'rest'

  const pick = m => setState(s => {
    const on = m === 'rest' ? {} : ITEMS.some(i => s.on[i.key]) ? s.on : { trash: true, exports: true }
    return { ...s, on, done: m === 'applied' }
  })

  const btns = useRef({})
  const [thumb, setThumb] = useState({ w: 80, x: 0 })
  useLayoutEffect(() => {
    const place = () => { const b = btns.current[mode]; if (b) setThumb({ w: b.offsetWidth, x: b.offsetLeft }) }
    place()
    document.fonts && document.fonts.ready.then(place)
  }, [mode])

  return (
    <section id="anatomy">
      <div className="wrap">
        <div className="head rv">
          <Chip>Anatomy</Chip>
          <h2>Four parts.<br /><span className="fade">Always in this order.</span></h2>
          <div className="nk-segmented sw" role="radiogroup" aria-label="Component state">
            <i style={{ '--w': thumb.w + 'px', '--x': thumb.x + 'px' }} aria-hidden="true" />
            {MODES.map(([k, label]) => (
              <button key={k} type="button" className="nk-segment" role="radio" aria-checked={mode === k} ref={el => { btns.current[k] = el }} onClick={() => pick(k)}>{label}</button>
            ))}
          </div>
        </div>
        <div className="anat">
          <ol className="parts">
            {PARTS.map(([key, name, text, spec], i) => (
              <li key={key} className={`part-card card rv${part === key ? ' on' : ''}`} style={i ? { '--d': i } : undefined}
                tabIndex={0} onPointerEnter={() => setPart(key)} onPointerLeave={() => setPart(null)} onFocus={() => setPart(key)} onBlur={() => setPart(null)}>
                <span className="nk-label">{String(i + 1).padStart(2, '0')}</span>
                <h3>{name}</h3>
                <p>{text}</p>
                <span className="nk-code">{spec}</span>
              </li>
            ))}
          </ol>
          <div className="exhibit rv" style={{ '--d': 1 }}>
            <Storage state={state} setState={setState} part={part} />
          </div>
        </div>
      </div>
    </section>
  )
}
