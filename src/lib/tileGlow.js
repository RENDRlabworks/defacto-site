// One offscreen WebGL renderer draws the light of every visible tile,
// then copies it into each tile's own 2D canvas.
import { createGL, runLoop, hex, observeSize, watchVisible, REDUCED } from './gl'

const FRAG = `uniform vec2 R;uniform float T,S,K;uniform vec3 C1,C2;
void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=vec2((uv.x-.5)*R.x/R.y,uv.y);
  float w1=fbm(p*1.5+vec2(S*3.1,T*.05)),w2=fbm(p*1.3+vec2(T*.04,S*5.7+4.));
  vec2 q=p+(vec2(w1,w2)-.5)*.7;
  float a=length((q-vec2(.22*sin(T*.11+S),-.3))*vec2(.62,1.))/K;
  float b=length((q-vec2(.55*cos(T*.08+S*2.),-.12))*vec2(.9,1.2))/K;
  float g1=exp(-a*a*3.4),g2=exp(-b*b*6.5);
  vec3 col=C1*g1*1.25+C2*g2*.9+vec3(1.)*pow(g1,5.)*.22;
  col*=.75+.5*fbm(p*3.+vec2(-T*.03,S));
  col=1.-exp(-col*1.3);gl_FragColor=vec4(col,1.);}`

let renderer = null
let stop = null
const items = new Set()

function ensure() {
  if (renderer !== null) return renderer
  const off = document.createElement('canvas')
  off.width = 420
  off.height = 320
  renderer = createGL(off, FRAG, { preserveDrawingBuffer: true }) || false
  if (renderer) renderer.canvas = off
  return renderer
}

function drawAll(t) {
  const { gl, u, draw, canvas } = renderer
  for (const it of items) {
    if (!it.vis.on && !REDUCED) continue
    gl.viewport(0, 0, it.w, it.h)
    gl.uniform2f(u('R'), it.w, it.h)
    gl.uniform1f(u('T'), t + it.seed * 13)
    gl.uniform1f(u('S'), it.seed)
    gl.uniform1f(u('K'), it.spread)
    gl.uniform3fv(u('C1'), it.c1)
    gl.uniform3fv(u('C2'), it.c2)
    draw()
    it.ctx.drawImage(canvas, 0, canvas.height - it.h, it.w, it.h, 0, 0, it.w, it.h)
  }
}

export function registerGlow(canvas, { c1, c2, seed = 1, spread = 1 }) {
  if (!ensure()) return () => {}
  const [vis, unwatch] = watchVisible(canvas, '80px')
  const it = { canvas, ctx: canvas.getContext('2d'), vis, c1: hex(c1), c2: hex(c2), seed, spread, w: 8, h: 8 }
  const size = () => {
    const r = canvas.getBoundingClientRect()
    const sc = Math.min(1, 380 / Math.max(1, r.width)) * 0.5
    it.w = Math.max(8, Math.round(r.width * sc))
    it.h = Math.max(8, Math.round(r.height * sc))
    canvas.width = it.w
    canvas.height = it.h
    if (REDUCED) drawAll(0)
  }
  size()
  const unsize = observeSize(canvas, size)
  items.add(it)
  if (!stop) stop = runLoop(() => [...items].some(i => i.vis.on), drawAll)
  else if (REDUCED) drawAll(0)
  return () => {
    items.delete(it)
    unwatch()
    unsize()
    if (!items.size && stop) { stop(); stop = null }
  }
}
