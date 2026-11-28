import { useEffect, useRef } from 'react'
import { createGL, runLoop, observeSize, watchVisible, tokenRGB, REDUCED } from '../lib/gl'
import { Chip } from './ui'

// The five data shades, brightest first, with their contrast against panel.
const SHADES = [
  ['data-1', '13.0:1', 'Largest category'],
  ['data-2', '9.0:1', 'Second'],
  ['data-3', '6.3:1', 'Third'],
  ['data-4', '4.5:1', 'Fourth'],
  ['data-5', '3.3:1', 'Catch-all · always last'],
]

// One white beam in, five shade beams out, data travelling along them.
const FRAG = `uniform vec2 R;uniform float T,S;uniform vec2 O;uniform vec2 E[5];uniform vec3 C[5];uniform vec3 BG;
float seg(vec2 p,vec2 a,vec2 b,out float t){vec2 ab=b-a;t=clamp(dot(p-a,ab)/dot(ab,ab),0.,1.);return length(p-a-ab*t);}
void main(){vec2 px=gl_FragCoord.xy/S;px.y=R.y-px.y;vec3 col=vec3(0.);float t;
  float fog=.55+.9*fbm(px*.005+vec2(-T*.06,T*.02));
  float d=seg(px,vec2(-80.,O.y+min(R.y*.2,O.x*.22)),O,t);
  col+=vec3(1.)*(16./(d*d+16.)*1.3+exp(-d/34.)*.2*fog)*smoothstep(0.,.3,t);
  for(int i=0;i<5;i++){float fi=float(i);d=seg(px,O,E[i],t);float w=mix(3.5,11.,t);
    float I=w*w/(d*d+w*w)+exp(-d/mix(16.,64.,t))*.34*fog;
    vec3 cc=mix(vec3(1.),C[i],smoothstep(0.,.2,t));
    col+=cc*I*(.8+.2*sin(T*.9+fi*1.7))*smoothstep(0.,.02,t);
    for(int k=0;k<2;k++){float u=fract(T*.055*(1.+fi*.13)+float(k)*.5+fi*.21);float dp=length(px-mix(O,E[i],u));
      col+=mix(vec3(1.),cc,.3)*(30./(dp*dp+30.))*1.5*smoothstep(0.,.12,u)*smoothstep(1.,.88,u);}
  }
  col+=vec3(1.)*exp(-length(px-O)/80.)*.35;
  col=1.-exp(-col*1.2);col+=(h21(px+fract(T)*91.)-.5)*.05*(.15+length(col));
  gl_FragColor=vec4(col+BG,1.);}`

export default function Prism() {
  const box = useRef(null), canvas = useRef(null), core = useRef(null), stages = useRef([])
  useEffect(() => {
    const c = canvas.current
    const g = createGL(c, FRAG)
    if (!g) return
    const { gl, u, draw } = g
    // Each beam fades toward its own shade; the light itself is the accent, white.
    gl.uniform3fv(u('C'), new Float32Array(SHADES.flatMap(s => tokenRGB(s[0]).map(v => v * v))))
    gl.uniform3fv(u('BG'), tokenRGB('canvas'))
    let W = 0, H = 0, s = 1, O = [0, 0]
    const E = new Float32Array(10)
    const size = () => {
      W = c.clientWidth; H = c.clientHeight; s = Math.min(devicePixelRatio || 1, 1)
      c.width = W * s; c.height = H * s; gl.viewport(0, 0, c.width, c.height)
      const b = c.getBoundingClientRect(), k = core.current.getBoundingClientRect()
      O = [k.left + k.width / 2 - b.left, core.current.offsetTop + core.current.offsetHeight / 2 + 60]
      stages.current.forEach((el, i) => { const r = el.getBoundingClientRect(); E[i * 2] = r.left - b.left + 4; E[i * 2 + 1] = r.top - b.top + r.height / 2 })
    }
    const frame = t => {
      gl.uniform2f(u('R'), W, H); gl.uniform1f(u('T'), t); gl.uniform1f(u('S'), s)
      gl.uniform2f(u('O'), O[0], O[1]); gl.uniform2fv(u('E'), E)
      draw()
    }
    const [vis, unwatch] = watchVisible(c, '100px')
    size()
    const unsize = observeSize(box.current, () => { size(); if (REDUCED) frame(0) })
    const stop = runLoop(() => vis.on, frame)
    const onEnd = () => size()
    box.current.addEventListener('transitionend', onEnd)
    document.fonts && document.fonts.ready.then(() => { size(); if (REDUCED) frame(0) })
    const el = box.current
    return () => { stop(); unsize(); unwatch(); el.removeEventListener('transitionend', onEnd) }
  }, [])

  return (
    <section id="shades">
      <div className="wrap">
        <div className="head rv">
          <Chip>Data</Chip>
          <h2>Data comes in white.<br /><span className="fade">It leaves in five shades.</span></h2>
          <p className="lede">There are no hues. Five shades of white, brightest first, with data-5 always last and always the catch-all. The accent is never one of them.</p>
        </div>
        <div className="prism rv" ref={box}>
          <canvas id="spec" ref={canvas} aria-hidden="true" />
          <div className="pin"><b className="num">1 accent</b><span className="nk-label">#FFFFFF · selected, projected, primary</span></div>
          <div className="pcore" ref={core}>
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <rect x="7" y="7" width="18" height="18" rx="4" fill="none" stroke="var(--accent)" strokeWidth="2" />
              <rect x="12" y="12" width="8" height="8" rx="2" fill="var(--accent)" />
            </svg>
          </div>
          <div className="stages">
            {SHADES.map(([name, ratio, sub], i) => (
              <div key={name} className={`st nk-${name}`} ref={el => { stages.current[i] = el }}>
                <i className="nk-swatch" /><b className="nk-code">{name}</b><strong className="num">{ratio}</strong><span className="nk-meta">{sub}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
