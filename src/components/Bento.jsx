import { useEffect, useRef, useState } from 'react'
import { registerGlow } from '../lib/tileGlow'
import { REDUCED, token } from '../lib/gl'
import { useTween, useVisible, wait } from '../lib/hooks'
import { Chip, Spark } from './ui'

// Light at the bottom of a tile. Colors are token names, resolved at runtime.
function Glow(props) {
  const ref = useRef(null)
  const { c1, c2, seed, spread } = props
  useEffect(() => {
    const col = n => (n.startsWith('#') ? n : token(n))
    return registerGlow(ref.current, { c1: col(c1), c2: col(c2), seed, spread })
  }, [c1, c2, seed, spread])
  return <canvas className="glow" ref={ref} aria-hidden="true" />
}
export { Glow }

function Tile({ span, glow, d, children }) {
  return (
    <article className={`tile card ${span} rv`} style={d ? { '--d': d } : undefined}>
      <Glow {...glow} />
      {children}
    </article>
  )
}

const Terminal = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 4.5l3.5 3.5L3 11.5" /><path d="M8 12h5" /></svg>
)
const Spinner = () => <span className="nk-spinner" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /></span>

const RUNS = [
  ['Find what I can clean up before the Q3 export', [['files.search', 'Found 312 files'], ['files.hash', '48 renders are identical'], ['storage.plan', '199 GB can go']], '3 tool calls · 2.1 s'],
  ['Which exports are still rendering?', [['exports.list', '14 this week'], ['render.status', '3 rendering · 2 queued'], ['team.notify', 'Sent to Jo Kim']], '3 tool calls · 1.4 s'],
]

function AgentRun() {
  const ref = useRef(null)
  const vis = useVisible(ref)
  const [run, setRun] = useState(0)
  const [typed, setTyped] = useState(REDUCED ? RUNS[0][0] : '')
  const [shown, setShown] = useState(REDUCED ? 3 : 0)
  const [done, setDone] = useState(REDUCED ? 3 : 0)
  useEffect(() => {
    if (REDUCED) return
    let alive = true, ri = 0
    ;(async () => {
      while (alive) {
        const k = ri++ % RUNS.length, [q, calls] = RUNS[k]
        setRun(k); setTyped(''); setShown(0); setDone(0)
        while (alive && !vis.on) await wait(400)
        for (let i = 1; alive && i <= q.length; i++) { setTyped(q.slice(0, i)); await wait(28 + Math.random() * 40) }
        await wait(450); if (!alive) return
        for (let i = 1; alive && i <= calls.length; i++) { setShown(i); await wait(620); setDone(i); await wait(160) }
        await wait(4200); if (!alive) return
        setShown(0); setDone(0); await wait(500)
      }
    })()
    return () => { alive = false }
  }, [vis])
  const [q, calls, facts] = RUNS[run]
  const running = shown > done
  const status = done === calls.length ? facts : shown ? 'Running · step ' + shown + ' of 3' : typed ? 'Ready' : 'Ask about your workspace'
  return (
    <div className="viz agent" ref={ref}>
      <div className="nk-prompt">
        <div className="typed nk-body">{typed}<span className="caret" /></div>
        <div className="nk-prompt-bar">
          <span className="nk-agent-tile"><Spark size={12} /></span>
          <span className="nk-label nk-spacer" aria-live="polite">{status}</span>
          <span className={`nk-send${typed.length === q.length && !shown ? '' : ' is-idle'}`} aria-hidden="true">
            {running ? <span className="nk-send-stop" /> : <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M8 13V3" /><path d="M4 7l4-4 4 4" /></svg>}
          </span>
        </div>
      </div>
      <div className="calls">
        {calls.map(([name, summary], i) => (
          <div key={run + name} className={`nk-tool-call${i < shown ? ' show' : ''}`}>
            <Terminal />
            <span className="nk-label" style={{ color: 'var(--text-soft)' }}>{name}</span>
            <span className="nk-tool-call-summary nk-body">{summary}</span>
            <span className="nk-status-mark">{i < done ? <span className="nk-mark-check" /> : <Spinner />}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

const FIGURES = [
  [2.61, 2, ' TB', 'Used of 4 TB · Studio plan', 65],
  [42, 0, ' km', 'This week · goal 50 km', 84],
  [7.2, 1, ' h', 'Average sleep · 7 nights', 90],
  [38, 0, '', 'Exports · November', 76],
]

function HeroNumber() {
  const ref = useRef(null)
  const [i, setI] = useState(-1)
  const vis = useVisible(ref, '0px', on => on && setI(k => (k < 0 ? 0 : k)))
  useEffect(() => {
    if (REDUCED) return
    const iv = setInterval(() => { if (vis.on && !document.hidden) setI(k => (k < 0 ? k : k + 1)) }, 3600)
    return () => clearInterval(iv)
  }, [vis])
  const [value, dp, unit, label, share] = FIGURES[Math.max(0, i) % FIGURES.length]
  const n = useTween(i < 0 ? 0 : value, 1200)
  return (
    <div className="viz score" ref={ref}>
      <div className="ring">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle className="tr" cx="20" cy="20" r="15.915" />
          <circle className="vl" cx="20" cy="20" r="15.915" pathLength="100" style={{ strokeDashoffset: 100 - (i < 0 ? 0 : share) }} />
        </svg>
        <span className="nk-display num">{n.toFixed(dp)}{unit}</span>
      </div>
      <span className="nk-label">{label}</span>
    </div>
  )
}

const SEGS = [['data-1', 28], ['data-2', 17.25], ['data-3', 10.75], ['data-4', 3.75], ['data-5', 5.5]]
const PICKS = [
  { key: 'exports', name: 'Superseded exports', meta: 'Exports · newer version exists', gb: 88, seg: 1, share: 12.75 },
  { key: 'trash', name: 'Trash', meta: 'Deleted over 30 days ago', gb: 64, seg: 4, share: 29 },
]
const DEMO = [{}, { exports: true }, { exports: true, trash: true }, { trash: true }]

function Pending() {
  const ref = useRef(null)
  const vis = useVisible(ref)
  const [on, setOn] = useState(REDUCED ? DEMO[1] : {})
  const auto = useRef(!REDUCED)
  useEffect(() => {
    if (REDUCED) return
    let k = 0
    const iv = setInterval(() => { if (auto.current && vis.on && !document.hidden) setOn(DEMO[++k % DEMO.length]) }, 2400)
    return () => clearInterval(iv)
  }, [vis])
  const picked = PICKS.filter(p => on[p.key])
  const gb = picked.reduce((s, p) => s + p.gb, 0)
  const toggle = key => { auto.current = false; setOn(o => ({ ...o, [key]: !o[key] })) }
  return (
    <div className="viz pend" ref={ref}>
      <div className="nk-bar" role="img" aria-label={gb ? `${gb} GB pending` : 'Nothing pending'}>
        {SEGS.map(([d, w], i) => {
          const p = PICKS.find(x => x.seg === i)
          return (
            <div key={d} className={`nk-bar-seg nk-${d}`} style={{ width: w + '%' }}>
              <div className="nk-bar-fill" />
              <div className="nk-bar-pending nk-hatch" style={{ width: (p && on[p.key] ? p.share : 0) + '%' }} />
            </div>
          )
        })}
      </div>
      <div className="rows">
        {PICKS.map(p => (
          <button key={p.key} type="button" className="nk-row" role="switch" aria-checked={!!on[p.key]} onClick={() => toggle(p.key)}>
            <span className="nk-row-text"><span className="nk-body-strong">{p.name}</span><span className="nk-meta">{p.meta}</span></span>
            <span className="nk-figure">{p.gb} GB</span>
            <span className="nk-toggle" aria-hidden="true" />
          </button>
        ))}
      </div>
      <span className="nk-label" aria-live="polite">{gb ? `Freeing ${gb} GB · ${picked.length} ${picked.length === 1 ? 'item' : 'items'}` : 'Pick what to clean up'}</span>
    </div>
  )
}

const CATS = [['Video', 'data-1'], ['Design files', 'data-2'], ['Images', 'data-3'], ['Documents', 'data-4'], ['Other', 'data-5']]
const WEEKS = Array.from({ length: 12 }, (_, w) => CATS.map((_, c) => 4 + ((w * 7 + c * 13) % 9) * (5 - c) * 0.9 + w * (5 - c) * 0.35))

function Shades() {
  const ref = useRef(null)
  const vis = useVisible(ref)
  const [active, setActive] = useState(-1)
  const [v, setV] = useState(1286)
  const shown = useTween(v, 700)
  useEffect(() => {
    if (REDUCED) return
    const iv = setInterval(() => { if (vis.on) setV(x => x + Math.round(Math.random() * 18 - 4)) }, 2400)
    return () => clearInterval(iv)
  }, [vis])
  const max = Math.max(...WEEKS.map(w => w.reduce((a, b) => a + b, 0)))
  const totals = CATS.map((_, c) => WEEKS.reduce((s, w) => s + w[c], 0))
  const all = totals.reduce((a, b) => a + b, 0)
  return (
    <div className="viz shades" ref={ref}>
      <div className="fig">
        <span className="nk-label">Uploads · 12 weeks</span>
        <span className="big num">{Math.round(shown).toLocaleString('en-US')}</span>
        <div className="nk-legend" onPointerLeave={() => setActive(-1)}>
          {CATS.map(([name, d], c) => (
            <button key={name} type="button" className={`nk-legend-row nk-${d}${active === c ? ' is-active' : ''}`}
              onPointerEnter={() => setActive(c)} onFocus={() => setActive(c)} onBlur={() => setActive(-1)}>
              <span className="nk-swatch" aria-hidden="true" />
              <span className="nk-legend-name nk-body">{name}</span>
              <span className="nk-figure-sm">{Math.round(totals[c] / all * 100)}%</span>
            </button>
          ))}
        </div>
      </div>
      <div className="cols">
        <div className="nk-columns" role="img" aria-label="Uploads per week by type, over 12 weeks">
          {WEEKS.map((w, i) => (
            <div key={i} className="nk-column">
              {[...w].reverse().map((h, r) => {
                const c = 4 - r
                return <span key={c} className={`nk-${CATS[c][1]}${active >= 0 && active !== c ? ' nk-dim' : ''}`} style={{ height: (h / max * 100).toFixed(1) + '%' }} />
              })}
            </div>
          ))}
        </div>
        <div className="nk-axis">{WEEKS.map((_, i) => <span key={i} className="nk-meta">W{i + 1}</span>)}</div>
      </div>
    </div>
  )
}

const LINES = [
  ['Suggested cleanup', '4 found · 435 GB'], ['Long run', 'Sunday · easy pace'], ['Superseded exports', 'Newer version exists'],
  ['Q3 launch film', 'Delivered · 64 GB'], ['Wind-down reminder', 'Daily · 30 min'], ['Hash renders', 'Running · 0:42'],
]

function Voices() {
  return (
    <div className="viz voices">
      <div className="spec">
        <div><span className="aa sans">Aa</span><span className="nk-meta">Inter · 400 500 600</span></div>
        <div><span className="aa mono">Aa</span><span className="nk-meta">JetBrains Mono · 400 500</span></div>
      </div>
      <div className="roll"><ul>
        {[...LINES, ...LINES].map(([n, m], k) => (
          <li key={k}><span className="nk-body-strong">{n}</span><span className="nk-meta">{m}</span></li>
        ))}
      </ul></div>
    </div>
  )
}

function Tokens() {
  const rows = [['Color', 36], ['Type styles', 14], ['Spacing', 9], ['Radius', 7], ['Size', 7], ['Opacity', 4]]
  return (
    <div className="viz"><div className="imp">
      {rows.map(([n, v], i) => (
        <div key={n}><span className="nk-label">{n}</span><div className="bar"><b style={{ '--w': v / 36 * 100 + '%', '--i': i }} /></div><span className="nk-figure num">{v}</span></div>
      ))}
    </div></div>
  )
}

export default function Bento() {
  return (
    <section id="principles">
      <div className="wrap">
        <div className="head rv">
          <Chip>Principles</Chip>
          <h2>One question.<br /><span className="fade">One action.</span></h2>
          <p className="lede">Every component answers one question and offers one action. The subject changes the words and the numbers. It never changes the structure, the colors or the type.</p>
        </div>
        <div className="bento">
          <Tile span="s4" glow={{ c1: 'accent', c2: 'data-3', seed: 1 }}>
            <h3>Agents speak the same language</h3>
            <p>Prompt, tool calls and answers use the same greys, the same two voices and the same marks as every other component.</p>
            <AgentRun />
          </Tile>
          <Tile span="s2" d={1} glow={{ c1: 'data-1', c2: 'data-4', seed: 2 }}>
            <h3>One hero number</h3>
            <p>Every component is about one figure with its unit, set in display.</p>
            <HeroNumber />
          </Tile>
          <Tile span="s2" glow={{ c1: 'data-2', c2: 'accent', seed: 3 }}>
            <h3>Pending is hatched</h3>
            <p>Chosen but not yet applied. The hatch means nothing else.</p>
            <Pending />
          </Tile>
          <Tile span="s4" d={1} glow={{ c1: 'data-1', c2: 'data-5', seed: 4 }}>
            <h3>Five shades, no hues</h3>
            <p>Categories step from data-1 down to data-5, the catch-all. Hover a name and every other category dims. Nothing is recolored.</p>
            <Shades />
          </Tile>
          <Tile span="s3" glow={{ c1: 'data-3', c2: 'accent', seed: 5 }}>
            <h3>Two voices</h3>
            <p>Sans names things and states values. Mono, uppercase and tracked, carries units, counts, conditions and status.</p>
            <Voices />
          </Tile>
          <Tile span="s3" d={1} glow={{ c1: 'accent', c2: 'data-2', seed: 6 }}>
            <h3>Tokens, not values</h3>
            <p>Every color, space, radius and size is a custom property. Two stylesheets and you have the whole kit.</p>
            <Tokens />
          </Tile>
        </div>
      </div>
    </section>
  )
}
