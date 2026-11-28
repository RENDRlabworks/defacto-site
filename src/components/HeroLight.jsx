import { useEffect, useRef } from 'react'
import { createGL, runLoop, observeSize, watchVisible, tokenRGB, REDUCED } from '../lib/gl'

// White light from above, fog, the canvas dot grid lit only where light falls,
// dust, and a glowing horizon arc right behind the dashboard. Grounded on the canvas token.
const FRAG = `uniform vec2 R;uniform float T,S,HY;uniform vec2 M;uniform vec3 BG,DOT;
void main(){vec2 px=gl_FragCoord.xy/S;px.y=R.y-px.y;
  vec2 uv=(px-vec2(R.x*.5,0.))/clamp(R.x*.7,520.,1000.);
  vec2 d=uv-vec2((M.x-.5)*.1,-.2);float r=length(d),ang=atan(d.x,d.y);
  float rays=n2(vec2(ang*8.+T*.05,T*.06))*.55+n2(vec2(ang*21.-T*.035,3.+T*.05))*.3+n2(vec2(ang*47.+T*.02,9.))*.15;
  rays=smoothstep(.3,.85,rays);
  float fog=fbm(uv*2.4+vec2(T*.02,-T*.035));
  float cone=exp(-ang*ang*2.6),fall=exp(-r*1.75);
  float L=cone*fall*(.3+rays)*(.55+.75*fog)+exp(-ang*ang*40.)*exp(-r*2.4)*.35;
  vec3 col=vec3(.42)*L*1.1+vec3(1.)*L*L*1.2;
  vec2 gq=fract(px/16.)-.5;float gd=smoothstep(.1,.045,length(gq));
  col+=vec3(1.)*gd*L*.8*smoothstep(700.,100.,px.y);
  vec2 cp=vec2(px.x,px.y+T*7.)/64.;vec2 id=floor(cp);vec2 o=vec2(h21(id),h21(id+7.3));float tw=.5+.5*sin(T*(1.+o.x*2.)+o.y*40.);
  float sp=smoothstep(.035,.0,length(fract(cp)-.15-.7*o))*step(.55,h21(id+3.1));col+=vec3(1.)*sp*tw*(.1+L*2.);
  float Rad=max(R.x*1.25,1700.);vec2 cc=vec2(R.x*.5,HY+4.+Rad);float dl=Rad-length(px-cc);
  float xf=exp(-pow((px.x-R.x*.5)/(R.x*.36+220.),2.));
  float a=dl>0.?exp(-dl/130.)*.42+exp(-dl/26.)*.55:exp(dl/10.);
  float br=.9+.1*sin(T*.7)+.25*(fog-.5);
  col+=(vec3(.34)*a+vec3(1.)*exp(-abs(dl)/2.)*1.05+vec3(.62)*exp(-abs(dl)/9.)*.5)*xf*br;
  col=1.-exp(-col*1.3);
  col+=(h21(px+fract(T)*61.)-.5)*.04*(.2+length(col));
  col*=1.-smoothstep(R.y-380.,R.y-40.,px.y);
  vec3 base=BG+DOT*gd*smoothstep(R.y-40.,R.y-380.,px.y);
  gl_FragColor=vec4(col+base,1.);}`

export default function HeroLight({ heroRef, dashRef }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current, hero = heroRef.current, dash = dashRef.current
    const g = createGL(c, FRAG)
    if (!g) { document.documentElement.classList.add('no-gl'); return }
    const { gl, u, draw } = g
    const bg = tokenRGB('canvas')
    // canvas-dot is white at 5.5%: the dots of the kit's stage, drawn into the same pass.
    const dotLift = bg.map(v => (1 - v) * 0.055)
    let W = 0, H = 0, s = 1, hy = 0, mx = 0.5, tx = 0.5
    const size = () => {
      W = hero.clientWidth; H = hero.clientHeight; s = Math.min(devicePixelRatio || 1, 1)
      c.width = W * s; c.height = H * s; gl.viewport(0, 0, c.width, c.height)
      hy = dash.getBoundingClientRect().top - hero.getBoundingClientRect().top
    }
    const frame = t => {
      mx += (tx - mx) * 0.06
      gl.uniform2f(u('R'), W, H); gl.uniform1f(u('T'), t); gl.uniform1f(u('S'), s)
      gl.uniform1f(u('HY'), hy); gl.uniform2f(u('M'), mx, 0)
      gl.uniform3fv(u('BG'), bg); gl.uniform3fv(u('DOT'), dotLift)
      draw()
    }
    const onMove = e => { tx = e.clientX / innerWidth }
    addEventListener('pointermove', onMove, { passive: true })
    const [vis, unwatch] = watchVisible(c)
    size()
    const unsize = observeSize(hero, () => { size(); if (REDUCED) frame(0) })
    const stop = runLoop(() => vis.on, frame)
    document.fonts && document.fonts.ready.then(() => { size(); if (REDUCED) frame(0) })
    return () => { stop(); unsize(); unwatch(); removeEventListener('pointermove', onMove) }
  }, [heroRef, dashRef])
  return <canvas id="light" ref={ref} aria-hidden="true" />
}
