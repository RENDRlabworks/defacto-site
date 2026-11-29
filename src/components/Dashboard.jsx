import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { TrendArrow } from './ui'
import { useTween, useVisible } from '../lib/hooks'
import { REDUCED } from '../lib/gl'

// A Defacto app screen, built from kit classes only: sidebar, page header, metric cards,
// a line chart, a timeline and a kanban board that moves on its own.
const PEOPLE = [['JK', 'Jo Kim'], ['AM', 'Ana Mori'], ['RN', 'Ravi Nair'], ['TS', 'Tess Sato']]
const EXPORTS = ['Q3 launch film', 'Brand refresh', 'Interview selects', 'Teaser cut', 'Colour pass', 'Product stills',
  'Event recap', 'Founder story', 'Social loops', 'Podcast clips', 'Trailer v2', 'Case study film']
const STAGES = [['Queued', 24], ['Rendering', 6], ['In review', 4], ['Delivered', null]]
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const PREV = [30, 33, 37, 40, 46, 49, 52, 58, 61, 66, 70, 77]
const MAXV = 135

const makeCard = i => ({ id: i, name: EXPORTS[i % EXPORTS.length], who: PEOPLE[i % PEOPLE.length], v: 12 + (i * 17) % 60 })
const px = i => i / 11 * 600
const py = v => 196 - v / MAXV * 186
function smooth(p) {
  let d = `M${p[0][0]},${p[0][1]}`
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c
    d += `C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c[0]},${c[1]}`
  }
  return d
}
const PREV_PATH = smooth(PREV.map((v, i) => [px(i), py(v)]))

function initialBoard() {
  const cards = {}
  for (let i = 0; i < 9; i++) cards[i] = makeCard(i)
  return { cards, cols: [[0, 1, 2], [3, 4], [5, 6], [7, 8]], next: 9 }
}
let feedId = 0
const feedItem = (title, meta) => ({ id: feedId++, title, meta })
const INITIAL_FEED = [
  feedItem('Interview selects', 'Moved to In review · Ravi Nair'),
  feedItem('Founder story', 'Render started · 42 GB'),
  feedItem('Social loops', 'Queued · Ana Mori'),
  feedItem('Brand refresh', 'Review requested · Jo Kim'),
]

const Icon = ({ d }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)
const NAV = [
  ['Home', null, <path d="M2.5 7.5L8 3l5.5 4.5M4 6.5V13h8V6.5" />],
  ['Files', '128', <path d="M2.5 4.5h4l1.5 1.5h5.5v7h-11z" />],
  ['Exports', '14', <><path d="M8 2.5v7" /><path d="M5 6.5l3 3 3-3" /><path d="M3 11.5v2h10v-2" /></>],
  ['Activity', '4', <><circle cx="8" cy="8" r="6.2" /><path d="M8 4.8V8l2.2 1.4" /></>],
  ['Agents', '2', <><path d="M7 2.2l1.4 3.5 3.5 1.4-3.5 1.4L7 12l-1.4-3.5-3.5-1.4 3.5-1.4z" /></>],
]

function Kpi({ label, trend, value, flash, spark }) {
  return (
    <div className={`nk-metric kpi card${flash ? ' flash' : ''}`}>
      <span className="nk-label">{label}</span>
      <div className="nk-metric-row">
        <span className="nk-display">{value}</span>
        {spark && (
          <svg className="nk-sparkline" viewBox="0 0 96 28" role="img" aria-label="Rising over 28 days">
            <path className="nk-area" d="M0 18L10.7 14.3L21.3 16.4L32 11.2L42.7 14.3L53.3 8.2L64 11.2L74.7 6.2L85.3 10.7L96 3.6L96 28H0Z" />
            <path className="nk-line" d="M0 18L10.7 14.3L21.3 16.4L32 11.2L42.7 14.3L53.3 8.2L64 11.2L74.7 6.2L85.3 10.7L96 3.6" />
          </svg>
        )}
      </div>
      <span className="nk-trend nk-trend--up"><TrendArrow />{trend}</span>
    </div>
  )
}

function Chart({ values, visible }) {
  const [hover, setHover] = useState(-1)
  const ref = useRef(null)
  const i = hover < 0 ? values.length - 1 : hover
  const line = smooth(values.map((v, k) => [px(k), py(v)]))
  const left = px(i) / 6 + '%', top = py(values[i]) / 2 + '%'
  const onMove = e => {
    const r = ref.current.getBoundingClientRect()
    setHover(Math.max(0, Math.min(11, Math.round((e.clientX - r.left) / r.width * 11))))
  }
  return (
    <div className="nk-panel pane card">
      <header className="pane-head">
        <span className="nk-heading">Delivered</span>
        <span className="legend">
          <span className="nk-label"><i className="nk-swatch nk-data-1" />2026</span>
          <span className="nk-label"><i className="nk-swatch nk-data-3" />2025</span>
        </span>
      </header>
      <div className={`chart${visible ? ' in' : ''}`} ref={ref} onPointerMove={onMove} onPointerLeave={() => setHover(-1)}
        role="img" aria-label={`Delivered per month in 2026, ${Math.round(values[11])} GB in December`}>
        <div className="grid-l" />
        <svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop style={{ stopColor: 'var(--data-1)' }} stopOpacity=".16" /><stop offset="1" style={{ stopColor: 'var(--data-1)' }} stopOpacity="0" /></linearGradient></defs>
          <path className="c-area" d={line + 'L600,200L0,200Z'} fill="url(#ag)" />
          <path className="nk-line nk-line--compare c-prev" d={PREV_PATH} />
          <path className="nk-line c-line" d={line} pathLength="1" />
        </svg>
        <div className="cline" style={{ left }} />
        <div className="cdot" style={{ left, top }} />
        <div className="ctip nk-figure-sm" style={{ left, top, '--tx': i > 9 ? '-100%' : i < 2 ? '0%' : '-50%', '--ty': py(values[i]) < 60 ? '60%' : '-160%' }}>{Math.round(values[i])} GB · {MONTHS[i]}</div>
      </div>
      <div className="months">{MONTHS.map(m => <span key={m} className="nk-meta">{m}</span>)}</div>
    </div>
  )
}

export default function Dashboard({ ref: outerRef }) {
  const tiltRef = useRef(null)
  const dashRef = useRef(null)
  const setRefs = useCallback(el => {
    dashRef.current = el
    if (typeof outerRef === 'function') outerRef(el)
    else if (outerRef) outerRef.current = el
  }, [outerRef])

  const [chartIn, setChartIn] = useState(REDUCED)
  const vis = useVisible(dashRef, '0px', on => on && setChartIn(true))

  const [board, setBoard] = useState(initialBoard)
  const boardRef = useRef(board)
  boardRef.current = board
  const [feed, setFeed] = useState(INITIAL_FEED)
  const [moving, setMoving] = useState(-1)
  const [win, setWin] = useState(-1)
  const [flash, setFlash] = useState(false)
  const [stats, setStats] = useState({ queue: 2840, delivered: 412, rate: 91, goal: 71, deliveredN: 12 })
  const [values, setValues] = useState([38, 44, 41, 56, 62, 58, 74, 81, 78, 96, 104, 118])

  const queue = useTween(stats.queue), delivered = useTween(stats.delivered), rate = useTween(stats.rate)

  // FLIP: remember where every card was, animate from there after the DOM changes.
  const cardEls = useRef(new Map())
  const before = useRef(null)
  const snapshot = () => { before.current = new Map([...cardEls.current].map(([id, el]) => [id, el.getBoundingClientRect()])) }
  useLayoutEffect(() => {
    const prev = before.current
    if (!prev || REDUCED) return
    before.current = null
    cardEls.current.forEach((el, id) => {
      const a = prev.get(id)
      if (!a) { el.animate([{ opacity: 0, transform: 'scale(.85)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)' }); return }
      const b = el.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top
      if (Math.abs(dx) + Math.abs(dy) > 1) el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 800, easing: 'cubic-bezier(.2,.8,.2,1)' })
    })
  }, [board])

  const say = item => setFeed(f => [item, ...f].slice(0, 6))

  const bump = useCallback(v => {
    const t0 = performance.now()
    let from = null
    const f = t => {
      const k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - k, 3)
      setValues(vals => {
        if (from === null) from = vals[11]
        const to = Math.min(130, from + v / 14)
        const n = vals.slice(); n[11] = from + (to - from) * e
        return n
      })
      if (k < 1) requestAnimationFrame(f)
    }
    requestAnimationFrame(f)
  }, [])

  useEffect(() => {
    if (REDUCED) return
    let step = 0
    const timers = new Set()
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn() }, ms); timers.add(t) }
    const tick = () => {
      const s = step++ % 4
      const b = boardRef.current
      snapshot()
      if (s === 3) {
        const card = makeCard(b.next)
        setBoard({ cards: { ...b.cards, [card.id]: card }, cols: [[card.id, ...b.cols[0]], ...b.cols.slice(1)], next: b.next + 1 })
        setStats(st => ({ ...st, queue: st.queue + 20 }))
        return
      }
      const from = 2 - s
      const id = b.cols[from][b.cols[from].length - 1]
      if (id === undefined) return
      const cols = b.cols.map(c => c.slice())
      cols[from].pop()
      cols[from + 1].unshift(id)
      if (from === 2 && cols[3].length > 3) cols[3].pop()
      setBoard({ ...b, cols })
      setMoving(id)
      later(() => setMoving(m => (m === id ? -1 : m)), 900)
      const card = b.cards[id]
      if (from === 2) {
        say(feedItem(card.name, `Delivered · ${card.v} GB · ${card.who[1]}`))
        later(() => {
          setWin(id); setFlash(true)
          later(() => setFlash(false), 1000)
          later(() => setWin(w => (w === id ? -1 : w)), 1600)
          setStats(st => ({ ...st, delivered: st.delivered + card.v, deliveredN: st.deliveredN + 1, rate: Math.min(98, st.rate + 0.3), goal: Math.min(96, st.goal + 1) }))
          bump(card.v)
        }, 700)
      } else {
        say(feedItem(card.name, `Moved to ${STAGES[from + 1][0]} · ${card.who[1]}`))
      }
    }
    const iv = setInterval(() => { if (vis.on && !document.hidden) tick() }, 1700)
    return () => { clearInterval(iv); timers.forEach(clearTimeout) }
  }, [vis, bump])

  // Light tilt toward the cursor, with a soft light and a faint dot field under it.
  useEffect(() => {
    const tilt = tiltRef.current, d = dashRef.current
    if (REDUCED || !matchMedia('(hover:hover)').matches) return
    let tx = 0, ty = 0, rx = 0, ry = 0, raf = 0
    const run = () => {
      rx += (tx - rx) * 0.07; ry += (ty - ry) * 0.07
      d.style.transform = `rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`
      raf = Math.abs(tx - rx) + Math.abs(ty - ry) > 0.003 ? requestAnimationFrame(run) : 0
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(run) }
    const move = e => {
      const r = tilt.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      ty = (x / r.width - 0.5) * 3.6; tx = -(y / r.height - 0.5) * 2.4
      d.style.setProperty('--dx', x.toFixed(0) + 'px'); d.style.setProperty('--dy', y.toFixed(0) + 'px')
      kick()
    }
    const leave = () => { tx = ty = 0; kick() }
    tilt.addEventListener('pointermove', move, { passive: true })
    tilt.addEventListener('pointerleave', leave)
    return () => { cancelAnimationFrame(raf); tilt.removeEventListener('pointermove', move); tilt.removeEventListener('pointerleave', leave) }
  }, [])

  return (
    <div className="tilt" ref={tiltRef}>
      <div className="dash" ref={setRefs} role="group" aria-label="Animated preview of a Defacto app screen">
        <div className="dash-top" /><div className="dash-fx" />
        <aside className="nk-sidebar side">
          <div className="nk-sidebar-user"><span className="nk-avatar">DT</span><div className="nk-list-text"><span className="nk-body-strong">Design team</span><span className="nk-meta">Studio plan</span></div></div>
          <span className="nk-input nk-input--sm search"><Icon d={<><circle cx="7" cy="7" r="4.6" /><path d="M10.5 10.5l3 3" /></>} /><span className="nk-body">Search</span><span className="nk-kbd">K</span></span>
          <span className="nk-label nk-sidebar-heading">Workspace</span>
          {NAV.map(([n, count, d]) => (
            <span key={n} className="nk-sidebar-item" aria-current={n === 'Exports' ? 'page' : undefined}><Icon d={d} /><span>{n}</span>{count && <span className="nk-figure-sm">{count}</span>}</span>
          ))}
          <span className="nk-spacer" />
          <div className="nk-progress">
            <div className="nk-progress-head"><span className="nk-label">Goal · Nov</span><span className="nk-figure" style={{ color: 'var(--text)' }}>{stats.goal}%</span></div>
            <div className="nk-progress-track" style={{ '--nk-value': stats.goal + '%' }} />
          </div>
        </aside>
        <div className="main">
          <div className="nk-page-header">
            <ol className="nk-breadcrumb"><li><span>Workspace</span></li><li aria-current="page">Exports</li></ol>
            <div className="nk-page-header-row">
              <div><h2 className="nk-page-title">Exports</h2><span className="nk-label">14 this week · 312 GB · Updated now</span></div>
              <span className="nk-btn nk-btn--quiet nk-btn--sm">Share</span>
              <span className="nk-btn nk-btn--sm">New export</span>
            </div>
          </div>
          <div className="kpis">
            <Kpi label="Queued now" trend="Up 12%" value={(queue / 1000).toFixed(2) + ' TB'} spark />
            <Kpi label="Delivered" trend="Up 31%" value={Math.round(delivered) + ' GB'} flash={flash} />
            <Kpi label="On time · 30 days" trend="Up 4 pts" value={Math.round(rate) + '%'} />
          </div>
          <div className="mid">
            <Chart values={values} visible={chartIn} />
            <div className="nk-panel pane card">
              <header className="pane-head"><span className="nk-heading">Activity</span><span className="nk-label">Live</span></header>
              <ol className="nk-timeline feed">
                {feed.map((f, i) => (
                  <li key={f.id} className={i === 0 ? 'is-current' : undefined}>
                    <div className="nk-timeline-body"><span className="nk-body-strong">{f.title}</span><span className="nk-meta">{f.meta}</span></div>
                    <span className="nk-figure-sm">{i === 0 ? 'Now' : `${i * 2}m`}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="kan">
            {STAGES.map(([name, count], c) => (
              <div key={name} className="nk-kanban-col kcol">
                <div className="nk-kanban-head"><span className="nk-body-strong">{name}</span><span className="nk-figure-sm nk-spacer">{count ?? stats.deliveredN}</span></div>
                <div className="klist">
                  {board.cols[c].map(id => {
                    const k = board.cards[id]
                    return (
                      <div key={id} className={`nk-kanban-card${moving === id ? ' is-dragging' : ''}${win === id ? ' win' : ''}`}
                        ref={el => { if (el) cardEls.current.set(id, el); else cardEls.current.delete(id) }}>
                        <span className="nk-body-strong kname">{k.name}</span>
                        <div className="nk-kanban-meta"><span className="nk-avatar nk-avatar--sm">{k.who[0]}</span><span className="nk-meta nk-spacer">{k.who[1]}</span><span className="nk-meta">{k.v} GB</span></div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
