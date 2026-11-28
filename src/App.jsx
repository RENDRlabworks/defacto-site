import Nav from './components/Nav'
import Hero from './components/Hero'
import Subjects from './components/Subjects'
import Bento from './components/Bento'
import Prism from './components/Prism'
import Anatomy from './components/Anatomy'
import Final, { Footer } from './components/Final'
import { usePointerLights, useReveal } from './lib/hooks'
import { useSmoothScroll } from './lib/smoothScroll'

export default function App() {
  useSmoothScroll()
  useReveal()
  usePointerLights()
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <Nav />
      <main id="top">
        <Hero />
        <Subjects />
        <Bento />
        <Prism />
        <Anatomy />
        <Final />
      </main>
      <Footer />
    </>
  )
}
