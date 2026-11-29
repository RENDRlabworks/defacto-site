import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { REDUCED } from '../lib/gl'
import { useTween, useVisible } from '../lib/hooks'
import { SectionHead, Spark } from './ui'

// One component, three subjects. The structure, the colors and the type stay put;
// only the words and the numbers change. Each subject is plain data, and every
// value on screen is derived from it and one state object.
const bytes = v => (v >= 1000 ? (v / 1000).toFixed(2) + ' TB' : Math.round(v) + ' GB')
const km = v => Math.round(v) + ' km'
const usd = v => '$' + Math.round(v).toLocaleString('en-US')

// cats: [name, amount], largest first, catch-all last.
// items: [name, condition, amount, category index].
// add: the rows add to the total (planned sessions) rather than take from it.
const SUBJECTS = {
  storage: {
    name: 'Storage', chip: 'Design team', fmt: bytes, add: false,
    cap: 4000, capLabel: 'Used of 4 TB · Studio plan', side: 'Free', capWord: 'used',
    center: 'Drive', heading: 'Suggested cleanup', found: 'found',
    cats: [['Video', 1120], ['Design files', 690], ['Images', 430], ['Documents', 150], ['Other', 220]],
    items: [
      ['Trash', 'Deleted over 30 days ago', 64, 4],
      ['Superseded exports', 'Exports · newer version exists', 88, 1],
      ['Duplicate renders', 'Renders · identical files', 47, 2],
      ['Idle raw footage', 'Not opened in 12 months', 236, 0],
    ],
    empty: 'Pick what to clean up', doing: 'Freeing', did: 'Freed', noun: ['item', 'items'], button: 'Clean up',
  },
  training: {
    name: 'Training', chip: 'Week 48', fmt: km, add: true,
    cap: 50, capLabel: 'This week · Goal 50 km', side: 'Left', capWord: 'of goal',
    center: 'Week', heading: 'Planned sessions', found: 'planned',
    cats: [['Run', 14], ['Ride', 11], ['Walk', 4], ['Swim', 2], ['Other', 1]],
    items: [
      ['Long run', 'Sunday · easy pace', 18, 0],
      ['Recovery ride', 'Saturday · zone 2', 12, 1],
      ['Tempo run', 'Thursday · 40 min', 8, 0],
      ['Evening walk', 'Friday · after work', 3, 2],
    ],
    empty: 'Pick sessions to plan', doing: 'Adding', did: 'Added', noun: ['session', 'sessions'], button: 'Plan week',
  },
  budget: {
    name: 'Budget', chip: 'November', fmt: usd, add: false,
    cap: 3200, capLabel: 'Forecast of $3,200 · November', side: 'Left', capWord: 'of budget',
    center: 'Month', heading: 'Suggested cuts', found: 'found',
    cats: [['Rent', 1200], ['Groceries', 520], ['Travel', 340], ['Subscriptions', 180], ['Other', 240]],
    items: [
      ['Meal kits', '2 boxes left this month', 120, 1],
      ['Train upgrade', 'Friday · first class', 85, 2],
      ['Gym day passes', 'Weekly · switch to monthly', 60, 4],
      ['Unused streaming', 'Not opened in 60 days', 36, 3],
    ],
    empty: 'Pick what to cut', doing: 'Saving', did: 'Saved', noun: ['item', 'items'], button: 'Trim budget',
  },
}
const KEYS = Object.keys(SUBJECTS)
const PARTS = [
  ['header', 'Header', 'Title, one context chip, up to two icon buttons, and close last.', 'size-header · 56 px'],
  ['summary', 'Summary panel', 'The hero number in display, one secondary stat, then the bar and the one chart.', 'space-7 padding'],
  ['list', 'List panel', 'A heading with its count, then two to five rows. The whole row is the switch.', 'size-row · 52 px'],
  ['footer', 'Footer', 'Overflow, a status line that says what will happen, and the one primary button.', 'size-footer · 64 px'],
]
const MODES = [['rest', 'At rest'], ['pending', 'Pending'], ['applied', 'Applied']]
const EMPTY = { on: {}, done: false, hover: null, focus: null }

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

function Component({ subject, state, setState, part, swap }) {
  const S = SUBJECTS[subject]
  const { fmt, cats, items, add, cap } = S
  const { on, done, hover, focus } = state
  const total = cats.reduce((s, c) => s + c[1], 0)
  const picked = items.filter((_, k) => on[k])
  const delta = picked.reduce((s, i) => s + i[2], 0)
  const by = cats.map((_, c) => picked.filter(i => i[3] === c).reduce((s, i) => s + i[2], 0))
  const sign = add ? 1 : -1
  const projected = total + sign * delta
  const value = done ? projected : total
  const shown = useTween(value, 450)
  const active = hover ?? focus
  const n = picked.length

  // What a category holds now: its amount, plus or minus what has been applied.
  const now = c => cats[c][1] + (done ? sign * by[c] : 0)
  // Ring: one arc per category. Cuts are hatched at the end of their category;
  // additions are hatched after it, and the ring makes room for them.
  const ringTotal = add ? total + delta : total
  const spans = cats.map(([, v], c) => (add ? v + by[c] : v) / ringTotal)
  const starts = spans.map((_, c) => spans.slice(0, c).reduce((s, x) => s + x, 0))
  const GAP = 2 / 86
  const arcs = cats.map(([name, v], c) => {
    const a0 = starts[c] * Math.PI * 2 + GAP / 2, a1 = (starts[c] + spans[c]) * Math.PI * 2 - GAP / 2
    const f = by[c] / (add ? v + by[c] : v)
    const split = a1 - (a1 - a0) * f
    return { name, solid: arc(72, 100, a0, f ? split : a1), pend: f ? arc(72, 100, split, a1) : null }
  })
  // Bar: against the cap, or against the projection when an addition runs past it.
  const scale = Math.max(cap, total + (add ? delta : 0))

  const toggle = k => setState(s => (s.done ? s : { ...s, on: { ...s.on, [k]: !s.on[k] } }))
  const apply = () => setState(s => (!s.done && !items.some((_, k) => s.on[k]) ? s : { ...s, done: !s.done }))

  const status = n ? (done ? S.did : S.doing) + ' ' + fmt(delta) + ' · ' + n + ' ' + S.noun[n === 1 ? 0 : 1] : S.empty
  const micro = active != null
    ? Math.round(now(active) / value * 100) + '% of ' + S.center.toLowerCase()
    : Math.round(value / cap * 100) + '% ' + S.capWord
  const lit = p => `part${part === p ? ' lit' : ''}`

  return (
    <section className={`nk-shell storage${swap ? ' swap' : ''}`} aria-label={S.name}>
      <header className={`nk-header ${lit('header')}`}>
        <div className="nk-header-group"><h3 className="nk-title sw-in">{S.name}</h3><button type="button" className="nk-icon-btn nk-icon-btn--sm" aria-label={'About ' + S.name.toLowerCase()}><Info /></button></div>
        <div className="nk-header-group"><span className="nk-chip sw-in">{S.chip}</span><button type="button" className="nk-icon-btn" aria-label="Settings"><Sliders /></button><button type="button" className="nk-icon-btn" aria-label="Close"><Close /></button></div>
      </header>

      <div className={`nk-panel ${lit('summary')}`}>
        <div className="nk-stat">
          <div className="nk-stat-main">
            <div className="nk-label sw-in">{S.capLabel}</div>
            <div className="nk-stat-value">
              <div className="nk-display sw-in">{fmt(shown)}</div>
              {n > 0 && !done && <div className="nk-figure-sm nk-delta"><Arrow /><span>{fmt(projected)}</span></div>}
            </div>
          </div>
          <div className="nk-stat-side"><div className="nk-label sw-in">{S.side}</div><div className="nk-value-lg sw-in">{fmt(Math.max(0, cap - shown))}</div></div>
        </div>
        <div className="nk-bar" role="img" aria-label={S.name + ' by category'}>
          {cats.map(([name, v], c) => {
            const whole = add ? v + by[c] : done ? v - by[c] : v
            return (
              <div key={name} className={`nk-bar-seg nk-data-${c + 1}`} style={{ width: whole / scale * 100 + '%' }}>
                <div className="nk-bar-fill" />
                <div className="nk-bar-pending nk-hatch" style={{ width: (done || !whole ? 0 : by[c] / whole * 100) + '%' }} />
              </div>
            )
          })}
        </div>
        <div className="nk-viz">
          <div className="nk-chart" style={{ width: 220, height: 220 }}>
            <svg className="sw-in" width="220" height="220" viewBox="0 0 220 220" role="img" aria-label={S.name + ' by category'}>
              <defs><pattern id="an-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect className="nk-hatch-stripe" width="2.2" height="5" /></pattern></defs>
              {arcs.map((a, c) => (
                <g key={a.name} className={`nk-data-${c + 1} nk-dimmable${active != null && active !== c ? ' nk-dim' : ''}`}>
                  <path className="nk-fill" d={a.solid} />
                  {a.pend && (done
                    ? <path className={add ? 'nk-fill' : 'nk-fill nk-cleared'} d={a.pend} />
                    : <g><path className="nk-hatch-base" d={a.pend} /><path d={a.pend} fill="url(#an-hatch)" /></g>)}
                </g>
              ))}
            </svg>
            <div className="nk-chart-center sw-in">
              <div className="nk-small">{active != null ? cats[active][0] : S.center}</div>
              <div className="nk-value">{fmt(active != null ? now(active) : value)}</div>
              <div className="nk-micro">{micro}</div>
            </div>
          </div>
          <div className="nk-legend" onPointerLeave={() => setState(s => ({ ...s, hover: null }))}>
            <div className="nk-label sw-in" style={{ padding: '0 var(--space-3) var(--space-4)', color: 'var(--text-soft)' }}>{S.center}</div>
            {cats.map(([name], c) => (
              <button key={name} type="button" className={`nk-legend-row nk-data-${c + 1}${active === c ? ' is-active' : ''}`}
                onPointerEnter={() => setState(s => ({ ...s, hover: c }))}
                onClick={() => setState(s => ({ ...s, focus: s.focus === c ? null : c }))}>
                <span className="nk-swatch" aria-hidden="true" />
                <span className="nk-legend-name nk-body sw-in">{name}</span>
                <span className="nk-figure-sm sw-in">{fmt(now(c))}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={`nk-panel nk-panel--list ${lit('list')}`}>
        <div className="nk-panel-head"><h4 className="nk-heading sw-in">{S.heading}</h4><span className="nk-label sw-in">{items.length} {S.found} · {fmt(items.reduce((s, i) => s + i[2], 0))}</span></div>
        {items.map(([name, meta, v], k) => (
          <button key={name} type="button" className="nk-row" role="switch" aria-checked={!!on[k]} onClick={() => toggle(k)}>
            <span className="nk-row-text sw-in"><span className="nk-body-strong">{name}</span><span className="nk-meta">{meta}</span></span>
            <span className="nk-figure sw-in">{fmt(v)}</span>
            <span className="nk-toggle" aria-hidden="true" />
          </button>
        ))}
      </div>

      <footer className={`nk-footer ${lit('footer')}`}>
        <button type="button" className="nk-icon-btn" aria-label="More options"><More /></button>
        <span className="nk-divider" aria-hidden="true" />
        <div className="nk-status nk-label" aria-live="polite">{status}</div>
        <button type="button" className={`nk-btn${done ? ' nk-btn--quiet' : n ? '' : ' is-idle'}`} onClick={apply}>
          {!done && <Spark />}<span>{done ? 'Undo' : S.button}</span>
        </button>
      </footer>
    </section>
  )
}

// A segmented control whose thumb slides to the picked option.
function Segmented({ label, options, value, onPick }) {
  const btns = useRef({})
  const [thumb, setThumb] = useState({ w: 0, x: 0 })
  useLayoutEffect(() => {
    const place = () => { const b = btns.current[value]; if (b) setThumb({ w: b.offsetWidth, x: b.offsetLeft }) }
    place()
    if (document.fonts) document.fonts.ready.then(place)
  }, [value])
  return (
    <div className="nk-segmented sw" role="radiogroup" aria-label={label}>
      <i style={{ '--w': thumb.w + 'px', '--x': thumb.x + 'px' }} aria-hidden="true" />
      {options.map(([k, name]) => (
        <button key={k} type="button" className="nk-segment" role="radio" aria-checked={value === k} ref={el => { btns.current[k] = el }} onClick={() => onPick(k)}>{name}</button>
      ))}
    </div>
  )
}

export default function Anatomy() {
  const [subject, setSubject] = useState('storage')
  const [state, setState] = useState(EMPTY)
  const [part, setPart] = useState(null)
  const [swaps, setSwaps] = useState(0)
  const items = SUBJECTS[subject].items
  const mode = state.done ? 'applied' : items.some((_, k) => state.on[k]) ? 'pending' : 'rest'

  const toSubject = k => { setSubject(k); setState(EMPTY); setSwaps(x => x + 1) }
  const toMode = m => setState(s => ({
    ...s,
    on: m === 'rest' ? {} : items.some((_, k) => s.on[k]) ? s.on : { 0: true, 1: true },
    done: m === 'applied',
  }))

  // Until someone touches it, the section walks itself: rest, pending, applied, next subject.
  const box = useRef(null)
  const vis = useVisible(box)
  const touched = useRef(REDUCED)
  const tick = useRef(null)
  useEffect(() => {
    tick.current = () => {
      if (mode === 'rest') toMode('pending')
      else if (mode === 'pending') toMode('applied')
      else toSubject(KEYS[(KEYS.indexOf(subject) + 1) % KEYS.length])
    }
  })
  useEffect(() => {
    const id = setInterval(() => { if (!touched.current && vis.on) tick.current() }, 2200)
    return () => clearInterval(id)
  }, [vis])
  const touch = () => { touched.current = true }

  return (
    <section id="anatomy" ref={box} onPointerDown={touch} onKeyDown={touch}>
      <div className="wrap">
        <SectionHead n="03" name="Anatomy" title="Four parts, any subject." fade="Always in this order.">
          The same shell holds a drive, a training week and a monthly budget. The words and the numbers change. The parts, their order and the one action never do.
        </SectionHead>
        <div className="anat">
          <div className="anat-side">
            <div className="anat-tools rv">
              <Segmented label="Subject" options={KEYS.map(k => [k, SUBJECTS[k].name])} value={subject} onPick={toSubject} />
              <Segmented label="Component state" options={MODES} value={mode} onPick={toMode} />
            </div>
            <ol className="parts rv">
              {PARTS.map(([key, name, text, spec], i) => (
                <li key={key} className={`part-row${part === key ? ' on' : ''}`}
                  tabIndex={0} onPointerEnter={() => setPart(key)} onPointerLeave={() => setPart(null)} onFocus={() => setPart(key)} onBlur={() => setPart(null)}>
                  <span className="nk-label">{String(i + 1).padStart(2, '0')}</span>
                  <div><h3>{name}</h3><p>{text}</p></div>
                  <span className="nk-code">{spec}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="exhibit rv" style={{ '--d': 1 }}>
            <Component key={subject} subject={subject} state={state} setState={setState} part={part} swap={swaps > 0} />
          </div>
        </div>
      </div>
    </section>
  )
}
