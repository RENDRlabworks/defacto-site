import { useState } from 'react'
import tokensCss from '../kit/tokens.css?raw'
import kitCss from '../kit/defacto.css?raw'
import { Glow } from './Bento'
import { Button, Ghost } from './ui'

const SNIPPET = `<link rel="stylesheet" href="kit/tokens.css">
<link rel="stylesheet" href="kit/defacto.css">`

// The kit files exactly as they ship, offered as downloads.
const fileUrl = text => URL.createObjectURL(new Blob([text], { type: 'text/css' }))
const tokensUrl = fileUrl(tokensCss)
const kitUrl = fileUrl(kitCss)

const CopyIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true"><path d="M5.5 5.5h7v7h-7z" /><path d="M3.5 10.5v-7h7" /></svg>
)

export default function Final() {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    const done = () => { setCopied(true); setTimeout(() => setCopied(false), 2400) }
    if (navigator.clipboard) navigator.clipboard.writeText(SNIPPET).then(done, () => {})
  }
  return (
    <section id="kit" style={{ paddingTop: 20 }}>
      <div className="wrap">
        <div className="final rv">
          <Glow c1="accent" c2="data-2" seed={8} spread={1.2} />
          <h2>Build the next one in the same language.</h2>
          <p className="lede">Load the tokens first, then the components, and write markup from the docs. Plain HTML and CSS. No build step and no framework.</p>
          <div className="nk-codeblock code">
            <div className="nk-codeblock-head"><span className="nk-label">HTML</span><button type="button" className="nk-icon-btn nk-icon-btn--sm" aria-label="Copy code" onClick={copy}><CopyIcon /></button></div>
            <pre className="nk-code"><span className="nk-code-muted">{'<!-- Tokens first, then every nk- class -->'}</span>{'\n' + SNIPPET}</pre>
          </div>
          <div className="final-bar">
            <Ghost href={tokensUrl} download="tokens.css" small>Download tokens</Ghost>
            <Ghost href={kitUrl} download="defacto.css" small>Download kit</Ghost>
            <span className="nk-divider" aria-hidden="true" />
            <span className="nk-label status" aria-live="polite">{copied ? 'Copied · 2 lines' : 'Tokens load first'}</span>
            <Button onClick={copy}><CopyIcon /><span>Copy links</span></Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer>
      <div className="wrap fl">
        <span className="nk-label">© 2026 Defacto · One language for small components</span>
        <nav aria-label="Footer">
          <a href="#principles">Principles</a><a href="#shades">Shades</a><a href="#anatomy">Anatomy</a><a href="#top">Back to top</a>
        </nav>
      </div>
      <div className="word" aria-hidden="true">Defacto</div>
    </footer>
  )
}
