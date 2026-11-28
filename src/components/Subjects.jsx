// Components from the Defacto gallery, each with a stroke glyph in a raised tile.
const ITEMS = [
  ['Storage cleanup', <><path d="M3 4.5h14" /><path d="M5 4.5l1 11h8l1-11" /><path d="M8 4.5V3h4v1.5" /></>],
  ['Send money', <><path d="M3 10h12" /><path d="M11 6l4 4-4 4" /></>],
  ['Heart zones', <path d="M2.5 10.5h3l1.5-4 3 8 2-5.5 1.5 1.5h4" />],
  ['Deploy pipeline', <><rect x="2.5" y="7.5" width="4" height="5" rx="1" /><rect x="13.5" y="7.5" width="4" height="5" rx="1" /><path d="M6.5 10h7" /><path d="M10 6v8" /></>],
  ['Sleep week', <path d="M14.5 12.5A6 6 0 0 1 7.5 5.5a6 6 0 1 0 7 7z" />],
  ['Vault dial', <><circle cx="10" cy="10" r="6.5" /><circle cx="10" cy="10" r="2" /><path d="M10 3.5v2M16.5 10h-2M10 16.5v-2M3.5 10h2" /></>],
  ['Uptime strip', <path d="M3.5 15V8M6.5 15V5M9.5 15V9M12.5 15V6M15.5 15v-4" />],
  ['Split bill', <><circle cx="10" cy="10" r="6.5" /><path d="M10 3.5v13" /><path d="M10 10l4.6-4.6" /></>],
  ['Time slot', <><rect x="3" y="4" width="14" height="12" rx="2" /><path d="M3 8h14" /><path d="M7 2.5v3M13 2.5v3" /></>],
  ['Voice orb', <path d="M3 10h1.5M6 7v6M9 4.5v11M12 7v6M15 9v2M17 10h0" />],
  ['Inbox zero', <><path d="M3 11l2-6.5h10L17 11v4.5H3z" /><path d="M3 11h4l1 2h4l1-2h4" /></>],
  ['Cash runway', <><path d="M3 5c4 0 6 2 8 5s4 5 6 5" /><path d="M3 16.5h14" /></>],
]

function Row() {
  return ITEMS.map(([name, glyph]) => (
    <span key={name}>
      <i className="ico"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">{glyph}</svg></i>
      {name}
    </span>
  ))
}

export default function Subjects() {
  return (
    <div className="logos wrap">
      <span className="nk-label">72 components in the gallery · every subject · one structure</span>
      <div className="marq" aria-hidden="true">
        <div><Row /><Row /></div>
      </div>
    </div>
  )
}
