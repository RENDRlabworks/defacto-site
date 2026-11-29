import { useState } from 'react'
import tokensCss from '../kit/tokens.css?raw'
import kitCss from '../kit/defacto.css?raw'
import { Button, SectionHead } from './ui'

const SNIPPET = `<link rel="stylesheet" href="kit/tokens.css">
<link rel="stylesheet" href="kit/defacto.css">`

const MARKUP = `<section class="nk-shell">
  <header class="nk-header">…</header>
  <div class="nk-panel">…</div>
  <div class="nk-panel nk-panel--list">…</div>
  <footer class="nk-footer">…</footer>
</section>`

// The kit files exactly as they ship, offered as downloads.
const fileUrl = text => URL.createObjectURL(new Blob([text], { type: 'text/css' }))
const tokensUrl = fileUrl(tokensCss)
const kitUrl = fileUrl(kitCss)

const CopyIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true"><path d="M5.5 5.5h7v7h-7z" /><path d="M3.5 10.5v-7h7" /></svg>
)
const FileIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true"><path d="M4 2.5h5l3 3v8H4z" /><path d="M9 2.5v3h3" /></svg>
)
const DownIcon = () => (
  <svg className="nk-ico nk-ico--muted" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 3v8" /><path d="M4.5 7.5L8 11l3.5-3.5" /><path d="M3.5 13.5h9" /></svg>
)

// Facts about the two files, read from the files themselves.
const kb = text => (new Blob([text]).size / 1024).toFixed(1) + ' KB'
const TOKENS = new Set(tokensCss.match(/--[\w-]+(?=\s*:)/g)).size
const CLASSES = new Set(kitCss.match(/\.nk-[\w-]+/g)).size
const FILES = [
  ['tokens.css', tokensUrl, TOKENS + ' tokens · ' + kb(tokensCss)],
  ['defacto.css', kitUrl, CLASSES + ' classes · ' + kb(kitCss)],
]

export default function Final() {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    const done = () => { setCopied(true); setTimeout(() => setCopied(false), 2400) }
    if (navigator.clipboard) navigator.clipboard.writeText(SNIPPET).then(done, () => {})
  }
  return (
    <section id="kit">
      <div className="wrap">
        <SectionHead n="04" name="Kit" title="Build the next one" fade="in the same language.">
          Load the tokens first, then the components, and write markup from the docs. Plain HTML and CSS. No build step and no framework.
        </SectionHead>
        <div className="final">
          <div className="nk-codeblock code rv">
            <div className="nk-codeblock-head"><span className="nk-label">HTML</span><button type="button" className="nk-icon-btn nk-icon-btn--sm" aria-label="Copy code" onClick={copy}><CopyIcon /></button></div>
            <pre className="nk-code">
              <span className="nk-code-muted">{'<!-- Tokens first, then every nk- class -->'}</span>{'\n' + SNIPPET + '\n\n'}
              <span className="nk-code-muted">{'<!-- Then the four parts, always in this order -->'}</span>{'\n' + MARKUP}
            </pre>
          </div>
          <section className="nk-shell kit rv" style={{ '--d': 1 }} aria-label="Kit">
            <header className="nk-header">
              <div className="nk-header-group"><h3 className="nk-title">Kit</h3></div>
              <div className="nk-header-group"><span className="nk-chip">2 files</span></div>
            </header>
            <div className="nk-panel nk-panel--list">
              <div className="nk-panel-head"><h4 className="nk-heading">Stylesheets</h4><span className="nk-label">Load in this order</span></div>
              <div className="nk-list">
                {FILES.map(([name, url, facts]) => (
                  <a key={name} className="nk-list-item" href={url} download={name}>
                    <span className="nk-icon-tile"><FileIcon /></span>
                    <span className="nk-list-text"><span className="nk-body-strong">{name}</span><span className="nk-meta">{facts}</span></span>
                    <DownIcon />
                  </a>
                ))}
              </div>
            </div>
            <footer className="nk-footer">
              <span className="nk-status nk-label" aria-live="polite">{copied ? 'Copied · 2 lines' : 'Tokens load first'}</span>
              <Button onClick={copy}><CopyIcon /><span>Copy links</span></Button>
            </footer>
          </section>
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
