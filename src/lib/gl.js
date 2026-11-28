// Minimal WebGL helpers: one full-screen triangle, a fragment shader, uniforms by name.
export const NOISE = `precision highp float;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+17.;a*=.5;}return s;}
`

export function createGL(canvas, frag, opts = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance', ...opts })
  if (!gl) return null
  const shader = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
    return s
  }
  const prog = gl.createProgram()
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'))
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, NOISE + frag))
  gl.linkProgram(prog)
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'a')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const cache = {}
  return {
    gl,
    u: name => cache[name] || (cache[name] = gl.getUniformLocation(prog, name)),
    draw: () => gl.drawArrays(gl.TRIANGLES, 0, 3),
  }
}

export const REDUCED = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

// Decorative loops run at ~30 fps and only while visible. Returns a stop function.
const FRAME = 1000 / 30 - 3
export function runLoop(isOn, draw) {
  if (REDUCED) { draw(0); return () => {} }
  let raf = 0, last = 0
  const frame = t => {
    raf = requestAnimationFrame(frame)
    if (!isOn() || document.hidden || t - last < FRAME) return
    last = t
    draw(t / 1000)
  }
  raf = requestAnimationFrame(frame)
  return () => cancelAnimationFrame(raf)
}

export const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255)

// Shader colors come from the kit's tokens, so the light is always the system's own grey and white.
export const token = name => getComputedStyle(document.documentElement).getPropertyValue('--' + name).trim()
export const tokenRGB = name => hex(token(name) || '#000000')

// Rebuild on a real size change only, debounced.
export function observeSize(el, cb) {
  let t = 0
  const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(cb, 150) })
  ro.observe(el)
  return () => { clearTimeout(t); ro.disconnect() }
}

export function watchVisible(el, margin = '0px') {
  const state = { on: false }
  const io = new IntersectionObserver(es => es.forEach(e => { state.on = e.isIntersecting }), { rootMargin: margin })
  io.observe(el)
  return [state, () => io.disconnect()]
}
