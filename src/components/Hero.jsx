import { useRef } from 'react'
import HeroLight from './HeroLight'
import Dashboard from './Dashboard'
import { Arrow, Button, Chip, Ghost } from './ui'

export default function Hero() {
  const hero = useRef(null)
  const dash = useRef(null)
  return (
    <section className="hero" ref={hero}>
      <HeroLight heroRef={hero} dashRef={dash} />
      <div className="wrap">
        <Chip>New: AI and agent components</Chip>
        <h1><span>One language,</span><span className="fade">every component.</span></h1>
        <p className="lede">
          Defacto is a dark, dense design language for small single-purpose components. One question,
          one number, one chart, one action, and a single white accent that only marks what is about to change.
        </p>
        <div className="cta-row">
          <Button href="#kit">Start building <Arrow /></Button>
          <Ghost href="#principles" dot>Read principles</Ghost>
        </div>
        <p className="note nk-label">78 kit components · 5 shades · 1 accent</p>
        <Dashboard ref={dash} />
      </div>
    </section>
  )
}
