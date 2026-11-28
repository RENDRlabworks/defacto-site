import { Button, LogoMark } from './ui'

export default function Nav() {
  return (
    <header className="nav">
      <div className="nav-in">
        <a className="logo" href="#top" aria-label="Defacto home"><LogoMark /><span className="nk-title">Defacto</span></a>
        <nav className="nk-nav-links" aria-label="Sections">
          <a className="nk-nav-link l" href="#principles">Principles</a>
          <a className="nk-nav-link l" href="#shades">Shades</a>
          <a className="nk-nav-link l" href="#anatomy">Anatomy</a>
          <a className="nk-nav-link l" href="#kit">Kit</a>
        </nav>
        <Button href="#kit" small>Start building</Button>
      </div>
    </header>
  )
}
