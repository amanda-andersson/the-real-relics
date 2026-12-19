import { RelicDialog } from './RelicDialog'
import { useState } from 'react'
import { drawRelic } from './drawRelic'
import relics from './collectibles.json'

type Relic = typeof relics[number]
type Counts = Record<string, number>
const storageKey = 'real-relics-v1'
const image = (item: Relic) => `/relics/${item.id}.png`

function load() {
  const counts: Counts = {}
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    for (const { id } of relics) {
      const n = saved?.counts?.[id]
      if (Number.isSafeInteger(n) && n > 0) counts[id] = n
    }
    return { counts, muted: saved?.muted === true }
  } catch {
    return { counts, muted: false }
  }
}

let audio: AudioContext | undefined
function fanfare() {
  try {
    const ctx = audio ??= new AudioContext()
    void ctx.resume().catch(() => {})
    const start = ctx.currentTime
    for (const [i, note] of [523, 659, 784, 1047, 784, 1319].entries()) {
      const tone = ctx.createOscillator()
      const gain = ctx.createGain()
      const at = start + i * .105
      tone.type = 'triangle'
      tone.frequency.value = note
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(.17, at + .015)
      gain.gain.exponentialRampToValueAtTime(.0001, at + .55)
      tone.connect(gain).connect(ctx.destination)
      tone.start(at)
      tone.stop(at + .56)
    }
  } catch {
    // Audio may be unavailable in embedded browsers.
  }
}

export function useRelics() {
  const [save, setSave] = useState(load)
  const [offline, setOffline] = useState(false)
  const [view, setView] = useState<'collection' | 'reveal'>()
  const [latest, setLatest] = useState<Relic>()
  const { counts, muted } = save
  const progress = `${Object.keys(counts).length}/${relics.length} collected`

  function persist(next: typeof save) {
    setSave(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setOffline(false)
    } catch {
      setOffline(true)
    }
  }

  function reveal() {
    const item = drawRelic()
    persist({ muted, counts: { ...counts, [item.id]: (counts[item.id] ?? 0) + 1 } })
    setLatest(item)
    setView('reveal')
    if (!muted) fanfare()
  }

  const panel = <header>
    <nav>
      <button onClick={() => setView('collection')}>My collection <small>{progress}</small></button>
      <button aria-label="Sound" aria-pressed={!muted} onClick={() => persist({ counts, muted: !muted })}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 9h4l6-5v16l-6-5H2Z"/>
          <path d={muted ? 'M16 9l6 6m0-6-6 6' : 'M16 9q3 3 0 6M19 5q7 7 0 14'}/>
        </svg>
      </button>
    </nav>
    {offline && <div role="alert">Storage unavailable. Progress lasts for this session.</div>}
    <h1><span>The Real</span> Relics</h1>
    <p>Grab a capsule. Uncover the drama.</p>
    <figure>
      <div className="pedestal">
        {latest && <img key={latest.id} src={image(latest)} alt={latest.name} />}
      </div>
      {latest && <figcaption><small>Latest catch ✦ {latest.rarity}</small>{latest.name}</figcaption>}
    </figure>
    {!latest && <div className="guide">Drag the joystick or use the arrow keys.<br />Press DROP or Space to play.</div>}
  </header>

  const modal = view && <RelicDialog counts={counts} progress={progress}
    prize={view === 'reveal' ? latest : undefined} close={() => setView(undefined)} />
  return { panel, modal, reveal }
}

